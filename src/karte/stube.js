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
//
// Seit 0.55 gibt es „im Raum ohne Station“: Ein Freund ist drinnen zu Besuch (_roomGast, src/karte/pino.js), oder im
// Napf liegt Futter. Dann bleibt er im Raum (_roomStay), und _step wählt dort aus einer eigenen kleinen Liste
// (_roomNext: begrüßen, verabschieden, beieinandersitzen, Duett, roomIdle), nie aus der von draußen. Hinein führt
// dafür die Aktion roomVisit. Was ihn hinausruft (_roomRaus), gilt für Hinein und Bleiben gleich. Schließt die Ansicht
// (roomLeave, _roomShut), räumt _roomAus: Der Freund ist weg, Futter aus dem Napf liegt wieder auf der Wiese.
// Haltungen des Pikas (Klassen an .pika), die nur zu einer Station gehören, stehen in deren Liste (COOK_CLS,
// CRAFT_CLS, BED_CLS): _cleanup nimmt sie ihm über _roomTidy wieder ab, zusammen mit dem Werkzeug.

import { rnd, weighted } from '../logik/hilfen.js';
import { calmMotion } from '../logik/bewegung-reduzieren.js';
import { ACT_WALK, walkSpeed, jumpInOk } from '../logik/beschaeftigungen.js';
import { ROOM_SET, ROOM_AREALE, RU, roomGeo, ROOM_T, roomSoup, roomMem, ROOM_DENK, roomDenk } from '../logik/stube.js';
import { hayNow, MEM_BITS } from '../logik/tagesplan.js';
import { GIFT_TRE, giftLvs } from '../logik/paeckchen.js';
import { A2_KEYS } from '../logik/album2.js';
import { roomBack, roomBackFx, roomFront, roomMemSvg, DENK, DY, FEN_R } from '../grafik/stube.js';
import { SIG_BIN, SIG_WEAR } from '../grafik/signale.js';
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
    const { raumkreis, raum, raumv, scene, wetter } = this._el;
    const G = roomGeo(this._W, this._H, this._g.pW);
    if (this._roomG?.key !== G.key) {
      this._roomG = G;
      raum.innerHTML = roomBack(G) + roomBackFx(G);
      raumv.innerHTML = roomFront(G);
      this._roomMemKey = null; // neu gezeichnet: Die Plätze der Erinnerungen sind wieder leer
    }
    this._roomMemSync();
    const { hole } = this._g;
    const mo = (new Date(this._festNow()).getMonth() + (this._viewN() ? 6 : 0)) % 12;
    raumkreis.style.setProperty('--rx', `${hole.cx.toFixed(1)}px`);
    raumkreis.style.setProperty('--ry', `${((hole.top + hole.lip) / 2 - (this._Hs - this._H)).toFixed(1)}px`);
    // Der Wetterausschnitt und das Loch in der Rückwand folgen demselben Fenster, ab Oberkante der Bühne.
    wetter.style.setProperty('--fen-x', `${this._roomPx(G.fenster[0])}px`);
    wetter.style.setProperty('--fen-y', `${this._roomPx(G.fenster[1] + DY)}px`);
    wetter.style.setProperty('--fen-r', `${this._roomPx(FEN_R)}px`);
    raum.style.setProperty('--suppe', roomSoup(mo).c);
    scene.style.setProperty('--st-bett-extra', `${this._roomPx(G.bettExtra)}px`);
    const L = G.loeffel;
    raumv.style.setProperty('--st-griff', `${L.dx}px, ${L.dy}px`);
    raumv.style.setProperty('--st-dreh', `${L.grad}deg`);
    raumv.style.setProperty('--st-weg', L.s);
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

  // Der Kreis gibt die Wiese Stück für Stück frei. Solange er sich bewegt, sind auch später eingefügte
  // Tippziele hinter der Wand für Finger und Tastatur gesperrt. Die Leiste und die Knöpfe bleiben bedienbar.
  _roomLock(on) {
    const E = this._el;
    for (const el of [E.poops, E.gifts, E.mice, E.birds, E.phits, E.ptags, E.props, E.festF, E.festB, E.fx]) {
      if (el) el.inert = on;
    }
    if (this._fr && !this._fr.drin) this._fr.el.inert = on;
    E.pika.inert = on && !this._roomPk;
    if (E.pika.inert) this._pressEnd(null);
  }

  _roomBlendeReset() {
    this._roomAnim?.cancel();
    this._roomInAnim?.cancel();
    this._roomAnim = this._roomInAnim = null;
    const { raumkreis, rauminhalt } = this._el;
    raumkreis.classList.remove('blende');
    const rs = raumkreis.style;
    rs.left = rs.top = rs.bottom = rs.width = rs.height = rs.willChange = '';
    if (rauminhalt) {
      const is = rauminhalt.style;
      is.left = is.top = is.width = is.height = is.transformOrigin = is.willChange = '';
    }
  }

  // Ansicht auf oder zu. jetzt: ohne Übergang (Einstieg mitten in eine laufende Beschäftigung, Anhalten)
  _roomView(on, jetzt = false) {
    const { raumkreis, rauminhalt, raum, raumv, scene } = this._el;
    this._roomBlendeReset();
    const ruhig = calmMotion();
    const waapi = !jetzt && !ruhig && !!this._g && typeof raumkreis.animate === 'function'
      && !!rauminhalt && typeof rauminhalt.animate === 'function';
    if (!on && scene.classList.contains('raum-offen')) {
      // Noch unter der ganzen Wand die Wiese wecken und den großen Kreis als Ausgangsbild setzen.
      scene.classList.remove('raum-offen');
      if (!jetzt && !ruhig && !waapi) void raumkreis.offsetWidth;
    }
    if (on || jetzt) this._roomLock(on);
    for (const el of [raumkreis, raum, raumv]) {
      el.classList.toggle('cut', jetzt);
      el.classList.toggle('on', on);
    }
    if (waapi) {
      // Counter-Scale-Kreis (border-radius: 50% + overflow: hidden + scale(s)/scale(1/s)):
      // reine GPU-Transform-Animationen statt CPU-gerastertem clip-path: circle().
      const { hole } = this._g;
      const rx = hole.cx;
      const ry = (hole.top + hole.lip) / 2 - (this._Hs - this._H);
      const R = Math.ceil(Math.hypot(Math.max(rx, this._W - rx), Math.max(ry, this._H - ry))) + 2;
      const rs = raumkreis.style;
      rs.left = `${(rx - R).toFixed(1)}px`;
      rs.top = `${(this._Hs - this._H + ry - R).toFixed(1)}px`;
      rs.bottom = 'auto';
      rs.width = rs.height = `${2 * R}px`;
      const is = rauminhalt.style;
      is.left = `${(R - rx).toFixed(1)}px`;
      is.top = `${(R - ry).toFixed(1)}px`;
      is.width = `${this._W}px`;
      is.height = `${this._H}px`;
      is.transformOrigin = `${rx.toFixed(1)}px ${ry.toFixed(1)}px`;
      raumkreis.classList.add('blende');
      // Geometrische Stützpunkte in s (Faktor 1,12), damit s * (1/s) auch zwischen den Keyframes < 0,3 % abweicht.
      const sMin = 0.02;
      const werte = [];
      for (let s = sMin; s < 1; s *= 1.12) werte.push(s);
      werte.push(1);
      const folge = on ? werte : werte.slice().reverse();
      const aussen = [];
      const innen = [];
      for (let i = 0; i < folge.length; i++) {
        const s = folge[i];
        const u = (s - sMin) / (1 - sMin);
        const offset = i === 0 ? 0 : i === folge.length - 1 ? 1 : on ? 1 - (1 - u) ** (1 / 3) : (1 - u) ** (1 / 3);
        const op = u < 0.04 ? u / 0.04 : 1;
        aussen.push({ offset, transform: `scale(${s.toFixed(5)})`, opacity: Number(op.toFixed(3)) });
        innen.push({ offset, transform: `scale(${(1 / s).toFixed(5)})` });
      }
      const opt = { duration: on ? ROOM_T.open : ROOM_T.close, easing: 'linear', fill: 'forwards' };
      this._roomAnim = raumkreis.animate(aussen, opt);
      this._roomInAnim = rauminhalt.animate(innen, opt);
    }
    if (!on) {
      // Werkzeug weg. Die Zustände des Raums (ein fertiges Werkstück) gelten für diesen Besuch: Sie bleiben, bis der
      // Kreis zu ist (_roomLeave), sonst spränge das Werkstück beim Schließen sichtbar zurück
      this._roomTool(null);
      if (jetzt) this._roomMarksOff();
    }
    scene.classList.toggle('stube', on);
    this._roomAuf = on;
    if (jetzt && on) scene.classList.add('raum-offen');
    if (jetzt) void raum.offsetWidth;
  }

  // Während der Blende steht niemand zwischen den beiden Wänden. Erst nach ihrem letzten Bild
  // darf der gemeinsame Ausschnitt weg und der Pika hinein. Ein unterbrochenes Öffnen, das die
  // nächste Station fortsetzt, wartet nur auf den Rest des laufenden Übergangs.
  async _roomBlende(on) {
    const { raumkreis, raum, scene } = this._el;
    const ruhig = calmMotion();
    const ms = ruhig ? ROOM_T.fade : on ? ROOM_T.open : ROOM_T.close;
    if (!on || !this._roomAuf) {
      this._roomView(on);
      await this._wait(ms);
    }
    // Unter Last beginnt der Übergang mitunter einige Bilder nach dem Zeitgeber.
    // Nur dann nachwarten, abbrechbar und begrenzt, auch wenn der Browser ihn anhält.
    const a = (!ruhig && typeof this._roomAnim?.playState === 'string' ? this._roomAnim : null)
      || (ruhig ? raum : raumkreis).getAnimations?.().find((x) =>
        x.transitionProperty === (ruhig ? 'opacity' : 'clip-path'));
    let rest = ms;
    while (rest > 0 && a?.playState === 'running') {
      const dt = Math.min(rest, Math.max(17, ms - (a.currentTime ?? 0)));
      await this._wait(dt);
      rest -= dt;
    }
    if (on) scene.classList.add('raum-offen');
    this._roomBlendeReset();
  }

  _roomMarksOff() {
    for (const c of this._roomMarks || []) this._el.raum.classList.remove(c);
    this._roomMarks = null;
  }

  // Der Pika steht im Raum, bei x (px), in voller Größe und ohne den Ausschnitt der Tür
  _roomPkIn(x, dir = 1) {
    const p = this._el.pika;
    p.inert = false;
    this._roomPk = true;
    this._inside = false;
    this._lift = 0;
    this._lane = 0;
    p.classList.add('inroom');
    this._pose('out', 0);
    this._setX(x, true);
    // Nach dem Öffnen braucht der Eingang seinen Sofortwechsel nicht mehr. Die
    // Inline-Angabe „transform 0s“ überstimmte auch den Höhenwechsel beim Bettsprung.
    if (this._el.depth) this._el.depth.style.transition = '';
    this._face(dir, true);
  }

  // … und wieder verborgen im Bau hinter der Tür des Hügels: Von dort geht es weiter wie nach dem Fernsehen
  _roomPkOut() {
    const p = this._el.pika;
    p.inert = true;
    this._pressEnd(null);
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
    const door = () => this._roomPx(this._roomG.spots.door.x);
    if (!this._roomOn && this._jumpIn(S)) {
      this._roomDraw();
      this._roomOn = true;
      this._roomView(true, true);
      this._roomPkIn(door(), 1);
      // Eine laufende Station geht in _step vor roomVisit. Auch dann sitzt ein früherer Gast schon am Ofen.
      const fr = this._roomGast();
      if (fr && this._roomGastSofort(fr)) fr.sofort = true;
      this._roomJump = true;
      this._roomDenkBald();
      return;
    }
    if (!this._roomOn) {
      // Bei der ersten Ankunft die beiden großen SVGs schon in einer freien
      // Pause auf dem Weg zur Tür aufbauen. Kein Wecker überlebt den Weg.
      const vorab = !this._roomG && window.requestIdleCallback?.((zeit) => {
        if (zeit.timeRemaining() >= 4 && this._g && !this._away()) this._guard('Raum vorbereiten', () => this._roomDraw());
      });
      try {
        if (!this._inside) await this._enterBurrow(this._wx.shelter ? 1.4 : 1);
        else if (this._poseName !== 'hidden') await this._to('hidden', 400);
      } finally {
        if (typeof vorab === 'number') window.cancelIdleCallback(vorab);
      }
      // Auf dem Weg können sich Maße und Einrichtung ändern. Ohne freie
      // Pause oder ohne requestIdleCallback wird der Raum erst hier gebaut.
      this._roomDraw();
      this._roomOn = true;
    }
    // Öffnet auch nach einem abgebrochenen Schließen wieder.
    await this._roomBlende(true);
    this._roomPkIn(door(), 1);
    this._roomDenkBald();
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
    this._face(sp.dir, !!(S && this._roomJump));
    // Ein Werkzeug liegt in der vorderen Raumschicht. Erst greifen, wenn auch
    // die Pfote nach dem Wenden auf der Seite von Löffel oder Hammer angekommen ist.
    if (name === 'cook' || name === 'craft') await this._ausdrehen();
  }

  // Mitte des Napfs (px)
  _roomNapfX() {
    return this._roomPx(this._roomG.napf);
  }

  // Werkzeug der Station name zeigen (Klassen t-<name> und t-<zusatz> an beiden Schichten); null: alles weg
  _roomTool(name, ...zusatz) {
    if (!this._el?.raum) return;
    this._el.pika.classList.toggle('probiert', name === 'cook' && zusatz.includes('taste'));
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
    if (this._glas) this._glasAus();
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
    return ROOM_SET.has(name) || ((name === 'tv' || name === 'rainWindow') && this._roomOk());
  }

  // Wartet draußen ein Päckchen (am Ballon oder am Boden), das er jetzt holen könnte? Dann bleibt er nicht im Raum
  // und geht nicht hinein: Unter der Ansicht sähe es niemand. Bei Unwetter wartet es wie immer, bis er herauskommt.
  _roomGift() {
    return !!this._gb && !this._gb.wartet && !this._wx.shelter && this._giftOn();
  }

  // Was ihn aus dem Raum ruft bzw. gar nicht erst hineinlässt, gleich was drinnen anstünde: Schlafenszeit, frischer
  // Kaffee, ein wartendes Päckchen. (Eine Frage für „hinein“ und „bleiben“: Sonst pendelte er durch die Tür.)
  _roomRaus() {
    return this._sleepTime() || this._coffeeDue() || this._roomGift();
  }

  // Der Freund, der drinnen zu Besuch ist (oder auf dem Weg herein), sonst null
  _roomGast() {
    const fr = this._fr;
    return fr && fr.drin ? fr : null;
  }

  // Steht noch der Abschied von einem Freund an, der eben durch die Tür des Raums gegangen ist?
  _roomBye() {
    const bye = this._frBye;
    return !!bye && !!bye.drin && !bye.done && Date.now() < bye.until && !!this._roomPk;
  }

  // Liegt (oder fällt) Futter auf der Wiese? Im Napf (seit 0.55) zählt nicht: Das frisst er im Raum.
  _foodDraussen() {
    return this._foods.some((f) => !f.napf && !f.wartet);
  }

  // Bleibt er im Raum, weil dort etwas ansteht? Nur dann überspringt _step das Hinausgehen. Eine Station, die gleich
  // drankommt; seit 0.55 auch Besuch drinnen (bis der Freund gegangen und verabschiedet ist) und Futter im Napf.
  // Futter, das draußen liegt (es fiel, bevor er im Raum stand), holt ihn weiter heraus, auch vom Besuch weg.
  _roomStay() {
    if (this._roomRaus() || this._foodDraussen()) return false;
    if (this._next) return this._roomAct(this._next);
    if (this._roomGast() || this._roomBye() || this._foods.some((f) => !f.wartet)) return true;
    const S = this._slotNow();
    return S ? this._roomAct(S.act) : this._glasDran();
  }

  // ---------- Besuch im Raum (seit 0.55) ----------

  // Soll er für den Besuch hinein? Der Freund wartet schon (er kommt erst, wenn der Pika drinnen ist).
  _roomVisitDue() {
    const fr = this._roomGast();
    return !!fr && !fr.leaving && !this._roomPk && this._roomOk() && !this._roomRaus() && !this._foodDraussen();
  }

  // Wo der Freund im Raum sitzt (px): links am Ofen; auf schmalen Karten ist das vor der Tür
  _roomGastX(fr) {
    const w = this._g.pW * this._frSc(fr);
    const ofen = this._roomPx(this._roomG.stove) - w * 0.18;
    const platz = this._roomPx(this._roomG.spots.craft.x) - this._g.pW * 0.4 - w * 0.42;
    return Math.max(w * 0.5 + 2, Math.min(ofen, platz));
  }

  // Sein eigener Platz beim Besuch: rechts vom Ofen (der Platz vom Kochen), Blick zum Ofen
  _roomSitzX() {
    return this._roomPx(this._roomG.spots.cook.x);
  }

  _roomGastSofort(fr) {
    return jumpInOk((fr.seit || 0) + Date.now() - fr.t0, this._sinceBlind(), this._blindFirst);
  }

  // Hinein für den Besuch (Aktion aus _step). Wird die Karte mitten im Besuch sichtbar (Bildschirm geht an, frisch
  // geladen), steht die Ansicht sofort, und beide sitzen schon (fr.sofort, wie _jumpIn bei den Stationen).
  async _roomVisit() {
    const fr = this._roomGast();
    if (!fr || fr.leaving) return;
    if (!this._roomOn && this._roomGastSofort(fr)) {
      this._roomDraw();
      this._roomOn = true;
      this._roomView(true, true);
      this._roomPkIn(this._roomSitzX(), -1);
      fr.sofort = true;
      this._roomDenkBald();
      return;
    }
    await this._roomIn({ k: -1 });
    await this._roomGo('cook');
  }

  // Im Raum ohne Station (Aktion aus _step): an seinen Platz, ein wenig umsehen. Kurz, damit eine Station, deren
  // Fenster beginnt, oder der Gruß an den Freund gleich drankommt.
  async _roomIdle() {
    const p = this._el.pika;
    const x = this._roomSitzX();
    if (Math.abs(this._x - x) > 4) await this._walkTo(x, 0.9);
    const fr = this._roomGast();
    this._face(fr && fr.arrived && !fr.leaving && fr.x > this._x ? 1 : -1);
    const r = Math.random();
    if (r < 0.35) {
      p.classList.add('look-f');
      await this._wait(rnd(900, 1700));
      p.classList.remove('look-f');
    } else if (r < 0.55) {
      this._twitch();
      await this._wait(rnd(900, 1500));
    } else if (r < 0.7) {
      this._noseWiggle();
      await this._wait(rnd(900, 1500));
    } else await this._wait(rnd(1200, 2400));
  }

  // Was er im Raum tut, wenn keine Station läuft: Der Freund geht vor (begrüßen, verabschieden, beieinandersitzen,
  // Duett: _friendActs), sonst sieht er sich um.
  _roomNext(ctx) {
    // (ein Freund, der draußen auf der Wiese zu Besuch ist, zählt hier nicht)
    const acts = this._roomGast() || this._roomBye() ? this._friendActs(ctx) : [];
    if (acts.length && acts[0][0] >= 80) return acts[0][1];
    if (this._glasDran()) return 'rainWindow';
    return acts.length ? weighted([...acts, [4, 'roomIdle']]) : 'roomIdle';
  }

  // Die Ansicht schließt (roomLeave, _roomShut): Was nur im Raum gilt, endet. Der Freund ist ohne Abschied weg (nur
  // hier: _friendLeave schriebe es in den Tagesplan, er ginge dann auf allen Geräten) und kommt, solange sein Fenster
  // läuft, wieder; Futter aus dem Napf liegt wieder auf der Wiese; die Denkblase ist zu.
  _roomAus() {
    if (this._glas) this._glasAus();
    const fr = this._roomGast();
    if (fr) {
      this._friendGone(fr);
      this._friendPlan();
    }
    if (this._frBye?.drin) this._frBye = null;
    this._foodNapfAus();
    clearTimeout(this._denkBaldT);
    this._denkAus();
  }

  // ---------- Signale im Raum (seit 0.55) ----------

  // Was im Haus ansteht und draußen als Requisit zu sehen wäre, als Bilder für die Denkblase (feste Reihenfolge):
  // die Tonne in ihrer Farbe, ein offenes Fenster, jedes fertige Gerät, was heute an die Garderobe gehört
  _roomDenkListe() {
    const out = [];
    const P = this._sigBin();
    if (P) out.push(SIG_BIN(P.color));
    if (this._winL?.open) out.push(DENK.fenster);
    for (const a of this._bote?.list || []) if (a.phase === 'done') out.push(DENK.geraet);
    for (const k of this._sigWearNow()) if (SIG_WEAR[k]) out.push(SIG_WEAR[k]);
    return out;
  }

  // Denkblase zeigen, wenn die Ansicht offen ist und etwas ansteht: beim Hereinkommen (jetzt) und sonst höchstens
  // einmal je Uhr-Fenster (ROOM_DENK.alle; aus dem Takt, alle 20 s). Sagt er gerade etwas oder denkt er schon (Kaffee),
  // wartet sie auf den nächsten Takt.
  _roomDenk(jetzt = false) {
    if (!this._roomOn || !this._roomPk || !this._roomAuf || this._asleep || !this._el || this._glas) return;
    const w = Math.floor(this._haNow() / ROOM_DENK.alle);
    if (!jetzt && w === this._denkW) return;
    // nichts steht an: für dieses Fenster erledigt (kein Nachfragen alle paar Sekunden)
    if (!this._roomDenkListe().length) {
      this._denkW = w;
      return;
    }
    const { think, say } = this._el;
    // (besetzt: gleich noch einmal, nicht erst mit dem nächsten Takt)
    if (think.classList.contains('on') || say.classList.contains('on')) {
      clearTimeout(this._denkBaldT);
      this._denkBaldT = setTimeout(() => this._roomDenk(jetzt), 2500);
      return;
    }
    this._denkW = w;
    const bild = roomDenk(this._roomDenkListe(), w);
    if (!bild) return;
    think.classList.remove('dream');
    think.innerHTML = bild;
    this._bubble(think, true);
    this._denkSeit = Date.now();
    clearTimeout(this._denkT);
    this._denkT = setTimeout(() => this._denkAus(), ROOM_DENK.ms);
  }

  // … kurz nachdem er hereingekommen ist
  _roomDenkBald() {
    clearTimeout(this._denkBaldT);
    this._denkBaldT = setTimeout(() => this._roomDenk(true), 900);
  }

  // Die Denkblase der Signale schließen (von selbst nach ROOM_DENK.ms, wenn er etwas sagt, wenn die Ansicht schließt).
  // sagt: Er sagt gerade etwas. War sie da erst einen Augenblick offen (er begrüßt beim Hereinkommen den Freund), hat
  // sie niemand gelesen: Sie kommt gleich noch einmal.
  _denkAus(sagt = false) {
    if (!this._denkT) return;
    clearTimeout(this._denkBaldT);
    clearTimeout(this._denkT);
    this._denkT = null;
    if (this._el) this._bubble(this._el.think, false);
    if (sagt && Date.now() - (this._denkSeit || 0) < 1500) {
      this._denkW = null;
      this._denkBaldT = setTimeout(() => this._roomDenk(true), 2500);
    }
  }

  // Hinaus (Aktion aus _step): zur Tür des Raums, dort verschwindet er, der Kreis schließt sich. Danach sitzt er
  // verborgen im Bau. Wird das abgebrochen, fängt _step es wieder an: Jeder Schritt lässt einen gültigen Stand.
  async _roomLeave() {
    this._roomAus();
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
    await this._roomBlende(false);
    this._roomMarksOff();
    this._roomLock(false);
    this._roomOn = false;
  }

  // Sofort zu, ohne Weg und ohne Übergang (die Schleife hält an, Größe oder Areal ändern sich)
  _roomShut() {
    if (!this._roomOn || !this._el) return;
    this._roomAus();
    if (this._roomPk && this._g) this._roomPkOut();
    this._roomPk = false;
    this._el.pika.classList.remove('inroom', 'rin', 'rout');
    this._roomView(false, true);
    this._roomOn = false;
  }
}
