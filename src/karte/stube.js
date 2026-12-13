// Der Bau von innen (seit 0.51): Ansicht des Raums auf- und zumachen, den Pika hinein- und herausbringen.
//
// Der Raum ist ein Zustand, kein Ablauf: _roomOn (die Ansicht steht oder öffnet sich) und _roomPk (der Pika steht im
// Raum). Eine Station (src/karte/stube-*.js) ruft _roomIn und lässt ihn am Ende einfach stehen. Hinaus führt immer
// _step: Solange _roomOn gilt und nichts im Raum weitergeht, läuft zuerst die Aktion roomLeave (zur Tür, Ansicht zu),
// danach sitzt er wie nach dem Fernsehen verborgen im Bau (_inside, Haltung hidden), und von dort übernimmt, was es
// schon gibt (comeOut, hideout, goSleep …). Ein Abbruch (Füttern, Schlafenszeit, Haus-Bote) räumt in _cleanup nur
// Haltung und Werkzeug weg; die Ansicht bleibt, bis roomLeave sie schließt. Sofort zu (_roomShut) geht sie nur, wenn
// keine Zeit für den Weg ist: Die Schleife hält an, die Karte ändert ihre Größe, das Areal wechselt.
//
// Schnittstelle für eine Station:
//   await this._roomIn(S)          hinein (S: Fenster aus _slotFor); danach steht er an der Tür des Raums
//   await this._roomGo('cook', S)  zum Platz der Station (Maße: roomGeo().spots), Blick wie dort angegeben
//   this._roomTool('cook', …)      Werkzeug zeigen: Klassen t-cook und t-<zusatz> an beiden Schichten; null räumt weg
//   this._roomMark('w-dach', true) Zustand am Raum selbst (Klasse an .raum), bleibt bis zum Schließen der Ansicht
// Haltungen des Pikas (Klassen an .pika), die nur zu einer Station gehören, stehen in deren Liste (COOK_CLS,
// CRAFT_CLS, BED_CLS): _cleanup nimmt sie ihm über _roomTidy wieder ab, zusammen mit dem Werkzeug.

import { calmMotion } from '../logik/bewegung-reduzieren.js';
import { ACT_WALK, walkSpeed } from '../logik/beschaeftigungen.js';
import { ROOM_SET, ROOM_AREALE, RU, roomGeo, ROOM_T, roomSoup, roomMem } from '../logik/stube.js';
import { hayNow, MEM_BITS } from '../logik/tagesplan.js';
import { GIFT_TRE, giftLvs } from '../logik/paeckchen.js';
import { A2_KEYS } from '../logik/album2.js';
import { roomBack, roomFront, roomMemSvg } from '../grafik/stube.js';
import { COOK_CLS } from './stube-kochen.js';
import { CRAFT_CLS } from './stube-basteln.js';
import { BED_CLS } from './stube-bett.js';
import { TV_CLS } from './stube-tv.js';

export class Stube {
  // Hat diese Karte einen Raum? (Stufe 1: nur das Areal Erdhügel)
  _roomOk() {
    return !!this._g && ROOM_AREALE.has(this._arealKey);
  }

  // Wachzeit ab t (Planzeit, ms) bis zum Schlafengehen: 0, wenn dann Schlafenszeit ist
  _wakeLeft(t) {
    if (this._dbgSleep != null) return this._dbgSleep ? 0 : Infinity;
    const w = this._wakeWins(t, t).find(([ws, we]) => t >= ws && t < we);
    return w ? w[1] - t : 0;
  }

  // Raum-Einheiten → px der Szene (x; für y kommt die Oberkante der Bühne dazu)
  _roomPx(u) {
    return (u * this._H) / RU;
  }

  // Raum für die jetzige Größe der Karte zeichnen (nur, wenn sich die Maße geändert haben) und den Mittelpunkt des
  // Übergangs setzen: die Tür des Hügels, gemessen ab der Oberkante der Bühne.
  _roomDraw() {
    const { raum, raumv } = this._el;
    const G = roomGeo(this._W, this._H, this._g.pW);
    if (this._roomG?.key !== G.key) {
      this._roomG = G;
      raum.innerHTML = roomBack(G);
      raumv.innerHTML = roomFront(G);
      this._roomMemKey = null; // neu gezeichnet: Die Plätze der Erinnerungen sind wieder leer
    }
    this._roomMemSync();
    const { hole } = this._g;
    const mo = (new Date(this._festNow()).getMonth() + (this._viewN() ? 6 : 0)) % 12;
    for (const el of [raum, raumv]) {
      el.style.setProperty('--rx', `${hole.cx.toFixed(1)}px`);
      el.style.setProperty('--ry', `${((hole.top + hole.lip) / 2 - (this._Hs - this._H)).toFixed(1)}px`);
    }
    raum.style.setProperty('--suppe', roomSoup(mo).c);
    return G;
  }

  // Erinnerungen im Raum (seit 0.53): Bild des Tages, Blütenvorrat in den Gläsern, Schatzbrett, Plüsch-Pino. Alles
  // folgt aus dem Tagesplan (roomMem), darum zeigen alle Geräte dasselbe. Der Raum selbst wird nur bei neuer Größe
  // gezeichnet; hier wird nur gefüllt, was sich geändert hat (eigener Schlüssel): beim Öffnen der Ansicht und, solange
  // sie offen ist, mit jedem neuen Stand des Tagesplans und mit jedem Takt (_tickCore: Die Laterne draußen geht aus,
  // die Jahreszeit wechselt die Farben, der Vorrat verfällt, ohne dass sich der Plan ändert).
  // (Schal und Blatt am Haken hängen allein am Stil.)
  _roomMemSync() {
    const G = this._roomG;
    const P = this._plan;
    if (!G || !P || !this._el) return;
    const c = this._cuteToday();
    const pal = this._flowerPal();
    // (Vorrat wie in _hayFromPlan: Im Urlaub verfällt nichts)
    const hay = hayNow(P.hay, P.ur && P.ur.d == null ? Math.min(this._haNow(), P.ur.t) : this._haNow());
    // Schätze mit denselben Schranken wie draußen (_giftScene, _a2Lvs): ohne Päckchen (gifts: false) keine, und was
    // hier noch am Ballon hängt oder im Päckchen liegt (woanders schon ausgepackt), steht noch nicht im Raum
    const an = this._giftOn();
    const B = this._gb;
    const hide = this._giftHide ?? (B && !B.stowed && B.alb !== 2 && B.item < GIFT_TRE && P.gift && B.z === P.gift.z ? B.item : null);
    const lv1 = an ? giftLvs(P.gift, hide) : [];
    const lv2 = an ? [...this._a2Lvs()] : [];
    // Brennt die Laterne gerade draußen neben der Tür, steht sie nicht zugleich auf dem Brett. Das weiß nur dieses
    // Gerät (die Laterne steht in keinem Plan): Solange kann das Brett hier eins weniger zeigen als auf den anderen.
    if (this._a2LanternStand) lv2[A2_KEYS.indexOf('lantern')] = 0;
    const M = roomMem({
      d: c.d,
      mem: MEM_BITS.filter((k, i) => c.m & (1 << i)),
      farben: [...hay.c].map((z) => pal[Number(z) % pal.length]),
      lv1,
      lv2,
      slots: G.brett.n,
    });
    if (this._dbgRoomPic !== undefined) M.pic = this._dbgRoomPic; // Vorschau: genau dieses Motiv (null: das Blumenbild)
    const key = `${G.key}|${JSON.stringify(M)}`;
    if (key === this._roomMemKey) return;
    this._roomMemKey = key;
    const S = roomMemSvg(G, M);
    const { raum, raumv } = this._el;
    for (const [el, platz] of [[raum, 'bild'], [raum, 'glas'], [raum, 'brett'], [raum, 'pl'], [raumv, 'plv']]) {
      const g = el.querySelector(`.st-m-${platz}`);
      if (g) g.innerHTML = S[platz];
    }
  }

  // Ansicht auf oder zu. jetzt: ohne Übergang (Einstieg mitten in eine laufende Beschäftigung, Anhalten)
  _roomView(on, jetzt = false) {
    const { raum, raumv, scene } = this._el;
    for (const el of [raum, raumv]) {
      el.classList.toggle('cut', jetzt);
      el.classList.toggle('on', on);
    }
    if (!on) {
      // Werkzeug weg. Die Zustände des Raums (ein fertiges Werkstück) gelten für diesen Besuch: Sie bleiben, bis der
      // Kreis zu ist (_roomLeave), sonst spränge das Werkstück beim Schließen sichtbar zurück
      this._roomTool(null);
      if (jetzt) this._roomMarksOff();
    }
    scene.classList.toggle('stube', on);
    this._roomAuf = on;
    if (jetzt) void raum.offsetWidth;
  }

  _roomMarksOff() {
    for (const c of this._roomMarks || []) this._el.raum.classList.remove(c);
    this._roomMarks = null;
  }

  // Der Pika steht im Raum, bei x (px), in voller Größe und ohne den Ausschnitt der Tür
  _roomPkIn(x, dir = 1) {
    const p = this._el.pika;
    this._roomPk = true;
    this._inside = false;
    this._lift = 0;
    this._lane = 0;
    p.classList.add('inroom');
    this._pose('out', 0);
    this._setX(x, true);
    this._face(dir);
  }

  // … und wieder verborgen im Bau hinter der Tür des Hügels: Von dort geht es weiter wie nach dem Fernsehen
  _roomPkOut() {
    const p = this._el.pika;
    this._roomPk = false;
    p.classList.remove('inroom', 'rin', 'rout');
    this._inside = true;
    this._lift = 0;
    this._lane = 0;
    this._setX(this._g.home, true);
    this._pose('hidden', 0);
  }

  // Hinein. Frisch geladen mitten im Fenster (_jumpIn) steht die Ansicht sofort; sonst geht er in den Bau, der
  // Kreis öffnet sich von der Tür aus, und er kommt durch die Tür des Raums herein.
  async _roomIn(S) {
    // Einstieg ohne Übergang? Einmal entschieden, gilt es auch für den Weg zum Platz (_roomGo)
    this._roomJump = false;
    if (this._roomOn && this._roomPk) return;
    // Gezeichnet wird erst unmittelbar vor dem Öffnen: Auf dem Weg in den Bau kann sich die Größe der Karte noch
    // ändern (_layout schließt nur eine Ansicht, die schon steht)
    const door = () => this._roomPx(this._roomG.spots.door.x);
    if (!this._roomOn && this._jumpIn(S)) {
      this._roomDraw();
      this._roomOn = true;
      this._roomView(true, true);
      this._roomPkIn(door(), 1);
      this._roomJump = true;
      return;
    }
    if (!this._roomOn) {
      if (!this._inside) await this._enterBurrow(this._wx.shelter ? 1.4 : 1);
      else if (this._poseName !== 'hidden') await this._to('hidden', 400);
      this._roomDraw();
      this._roomOn = true;
      this._roomView(true);
      await this._wait(calmMotion() ? ROOM_T.fade : ROOM_T.open);
    } else if (!this._roomAuf) {
      // Die Ansicht schloss sich gerade (roomLeave wurde im letzten Warten abgebrochen): wieder auf, sonst stünde er
      // im Raum hinter geschlossener Ansicht
      this._roomView(true);
      await this._wait(calmMotion() ? ROOM_T.fade : ROOM_T.open);
    }
    this._roomPkIn(door(), 1);
    if (!calmMotion()) {
      this._cls('rin', ROOM_T.pk + 40, true);
      await this._wait(ROOM_T.pk);
    }
  }

  // Zum Platz einer Station (name aus roomGeo().spots). Steht die Ansicht ohne Übergang (Einstieg), steht er gleich
  // dort; sonst läuft er hin, so schnell, dass er zum Beginn des Hauptteils ankommt (wie _goSpot).
  async _roomGo(name, S) {
    const sp = this._roomG.spots[name];
    const x = this._roomPx(sp.x);
    if (S && this._roomJump) this._setX(x, true);
    else await this._walkTo(x, S ? walkSpeed(Math.abs(x - this._x), this._g.pW, S.start + ACT_WALK - this._planNow(), 0.9) : 1);
    this._face(sp.dir);
  }

  // Werkzeug der Station name zeigen (Klassen t-<name> und t-<zusatz> an beiden Schichten); null: alles weg
  _roomTool(name, ...zusatz) {
    if (!this._el?.raum) return;
    const an = name ? [`t-${name}`, ...zusatz.map((z) => `t-${z}`)] : [];
    const weg = (this._roomTools || []).filter((c) => !an.includes(c));
    for (const el of [this._el.raum, this._el.raumv]) {
      if (weg.length) el.classList.remove(...weg);
      if (an.length) el.classList.add(...an);
    }
    this._roomTools = an;
  }

  // Aufräumen nach jeder Aktion (aus _cleanup): Haltungen der Stationen und Werkzeug weg. Die Ansicht bleibt.
  _roomTidy() {
    if (!this._el?.raum) return;
    this._el.pika.classList.remove(...COOK_CLS, ...CRAFT_CLS, ...BED_CLS, ...TV_CLS, 'rout');
    this._roomTool(null);
  }

  // Zustand am Raum (Klasse an .raum), z. B. ein fertiges Werkstück; bleibt, bis die Ansicht schließt
  _roomMark(cls, on) {
    this._el.raum.classList.toggle(cls, on);
    (this._roomMarks ??= new Set())[on ? 'add' : 'delete'](cls);
  }

  // Läuft die Beschäftigung name auf dieser Karte im Raum? Die drei Stationen, und wo es den Raum gibt, das Fernsehen
  _roomAct(name) {
    return ROOM_SET.has(name) || (name === 'tv' && this._roomOk());
  }

  // Wartet draußen ein Päckchen (am Ballon oder am Boden), das er jetzt holen könnte? Dann bleibt er nicht im Raum
  // und geht nicht hinein: Unter der Ansicht sähe es niemand. Bei Unwetter wartet es wie immer, bis er herauskommt.
  _roomGift() {
    return !!this._gb && !this._wx.shelter && this._giftOn();
  }

  // Bleibt er im Raum, weil gleich wieder etwas im Raum drankommt? Nur dann überspringt _step das Hinausgehen.
  _roomStay() {
    if (this._sleepTime() || this._coffeeDue() || this._foods.length || this._roomGift()) return false;
    if (this._next) return this._roomAct(this._next);
    const S = this._slotNow();
    return !!S && this._roomAct(S.act);
  }

  // Hinaus (Aktion aus _step): zur Tür des Raums, dort verschwindet er, der Kreis schließt sich. Danach sitzt er
  // verborgen im Bau. Wird das abgebrochen, fängt _step es wieder an: Jeder Schritt lässt einen gültigen Stand.
  async _roomLeave() {
    if (this._roomPk) {
      await this._walkTo(this._roomPx(this._roomG.spots.door.x), 1.3);
      if (!calmMotion()) {
        this._el.pika.classList.add('rout');
        await this._wait(ROOM_T.pk);
      }
      this._roomPkOut();
    }
    // _roomOn gilt, bis der Kreis zu ist (solange antwortet auch die Welt darunter nicht). Bricht dieses Warten ab
    // und steht gleich wieder etwas im Raum an, öffnet _roomIn die Ansicht neu (_roomAuf).
    this._roomView(false);
    await this._wait(calmMotion() ? ROOM_T.fade : ROOM_T.close);
    this._roomMarksOff();
    this._roomOn = false;
  }

  // Sofort zu, ohne Weg und ohne Übergang (die Schleife hält an, Größe oder Areal ändern sich)
  _roomShut() {
    if (!this._roomOn || !this._el) return;
    if (this._roomPk && this._g) this._roomPkOut();
    this._roomPk = false;
    this._el.pika.classList.remove('inroom', 'rin', 'rout');
    this._roomView(false, true);
    this._roomOn = false;
  }
}
