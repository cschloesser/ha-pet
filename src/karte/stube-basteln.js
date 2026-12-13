// Der Bau von innen, Station Basteln (seit 0.51): Er steht an der Werkbank und baut ein Werkstück fertig: ein
// Vogelhäuschen, ein Holzboot oder (im Dezember) einen Strohstern. Er hämmert („tock, tock“) bzw. wickelt den Faden,
// misst nach, leimt, legt kritisch den Kopf schief, und manchmal trifft er die eigene Pfote. Der Hauptteil hat drei
// Abschnitte, an deren Ende je ein Teil sitzt (Zustände w-s1, w-s2 am Raum); der letzte Handgriff macht es fertig
// (w-dach: das Dach ist drauf, beim Boot Wimpel und Zierstreifen, beim Stern die Schlaufe zum Aufhängen).
//
// Was wann drankommt, steht mit den festen Zahlen des Fensters fest (_craftPlan): Alle Geräte zeigen denselben Takt
// zur selben Zeit, und wer mitten ins Fenster einsteigt oder nach einer Unterbrechung zurückkommt, macht dort weiter,
// wo die Zeit steht. Auch der Stand des Werkstücks folgt allein aus der Zeit (_craftStufe).

import { rnd, pick, hasKey } from '../logik/hilfen.js';
import { calmMotion } from '../logik/bewegung-reduzieren.js';
import { ACT_WALK } from '../logik/beschaeftigungen.js';
import { ROOM_GY } from '../logik/stube.js';
import { werkBild, WERK_BOX } from '../grafik/stube.js';

// Haltungen des Pikas, die zu dieser Station gehören: _cleanup nimmt sie ihm (über _roomTidy) wieder ab.
// cr-au: Er schüttelt die getroffene Pfote; cr-bind: Die Pfoten wickeln den Faden.
// werkweg: Er hält das fertige Werkstück in der Nahaufnahme hoch, auf der Bank fehlt es solange.
export const CRAFT_CLS = ['crafting', 'cr-au', 'cr-bind', 'werkweg'];
// Zustände am Raum (_roomMark): welches Werkstück (ohne: das Vogelhäuschen) und wie weit es ist
const CRAFT_MARKS = ['w-boot', 'w-stern', 'w-s1', 'w-s2', 'w-dach'];

// Die Werkstücke. haupt: der Takt, mit dem er die meiste Zeit zubringt ('hit' hämmern, 'bind' Faden wickeln);
// vor: sein Satz zu Beginn, teile: nach dem ersten und zweiten Abschnitt, fertig: am Ende (einer davon)
const CRAFT_WERK = {
  haus: {
    mark: null, haupt: 'hit', vor: 'ein Vogelhäuschen!',
    teile: ['Tür ist drin!', 'halbes Dach!'], fertig: ['Dach drauf!', 'Einzugsfertig!', 'Für die Meisen!'],
  },
  boot: {
    mark: 'w-boot', haupt: 'hit', vor: 'ein Boot!',
    teile: ['Mast steht!', 'Segel gesetzt!'], fertig: ['Ahoi!', 'Schiff ahoi!', 'Leinen los!'],
  },
  stern: {
    mark: 'w-stern', haupt: 'bind', vor: 'ein Strohstern!',
    teile: ['acht Zacken!', 'schön fest!'], fertig: ['Fürs Fenster!', 'Ein Stern!', 'Frohes Fest!'],
  },
};

// Zeiten (ms). vor: Platz für den ersten Satz; griff: der Handgriff am Ende jedes Abschnitts, stufe: so lange vor
// dem Ende des Abschnitts sitzt das Teil; min: kürzer lohnt kein Takt mehr; lueck: Pause zwischen zwei Takten;
// darunter die Dauer der Takte von … bis
const CRAFT_T = {
  vor: 1400, griff: 1500, stufe: 900, min: 2400, lueck: [400, 1100],
  hit: [2500, 3900], bind: [2800, 4200], mass: [2600, 3200], leim: [2600, 3200], guck: [2000, 2600], au: [3600, 3600],
};

export class StubeBasteln {
  // Welches Werkstück in diesem Fenster? Aus der festen Zahl r(2), auf allen Geräten dasselbe. Im Dezember meist der
  // Strohstern; es zählt der Monat, in dem das Fenster beginnt (über Mitternacht am Monatsende bleibt es dabei), in
  // der Vorschau der eingestellte Tag (_dbgDate). _dbgWerk (Vorschau): genau dieses.
  _craftWerk(S) {
    if (hasKey(CRAFT_WERK, this._dbgWerk)) return this._dbgWerk;
    const u = S.r(2);
    if (new Date(this._dbgDate ?? S.start).getMonth() === 11) return u < 0.5 ? 'stern' : u < 0.78 ? 'haus' : 'boot';
    return u < 0.55 ? 'haus' : 'boot';
  }

  // Die Takte des Hauptteils aus den festen Zahlen des Fensters (ab r(10)): drei gleich lange Abschnitte. In jedem
  // wechselt der Haupttakt (haupt: 'hit' oder 'bind') mit Nachmessen, Leimen und kritischem Blick; in etwa jedem
  // dritten Abschnitt folgt auf das erste oder zweite Mal ein Missgeschick ('au'). Am Ende jedes Abschnitts steht der
  // Handgriff ('griff'), mit dem ein Teil dazukommt. → [{ art, i: Abschnitt, t: Beginn (Planzeit), d: Dauer }]
  _craftPlan(S, haupt = 'hit') {
    const T = CRAFT_T;
    const t0 = S.start + ACT_WALK;
    const L = (S.end - t0) / 3;
    const takte = [];
    let n = 10;
    const z = () => S.r(n++);
    for (let i = 0; i < 3; i++) {
      const b = t0 + (i + 1) * L - T.griff;
      let t = t0 + i * L + (i ? T.lueck[0] : T.vor);
      const u = z();
      const v = z();
      const au = u < 0.34 ? Math.floor(v * 2) : -1;
      let mal = 0;
      let vor = null;
      while (b - t >= T.min) {
        const w = z();
        let art = w < 0.36 ? 'mass' : w < 0.7 ? 'leim' : 'guck';
        if (vor !== haupt) art = haupt;
        else if (mal - 1 === au && b - t >= T.au[0]) art = 'au';
        if (art === haupt) mal++;
        const [lo, hi] = T[art];
        const d = Math.min(lo + z() * (hi - lo), b - t);
        takte.push({ art, i, t, d });
        t += d + T.lueck[0] + z() * (T.lueck[1] - T.lueck[0]);
        vor = art;
      }
      takte.push({ art: 'griff', i, t: b, d: T.griff });
    }
    return takte;
  }

  // Wie weit ist das Werkstück zur Planzeit now? 0, 1 oder 2 Teile sitzen (fertig wird es erst mit dem letzten Handgriff)
  _craftStufe(S, now = this._planNow()) {
    const t0 = S.start + ACT_WALK;
    const L = (S.end - t0) / 3;
    return now >= t0 + 2 * L - CRAFT_T.stufe ? 2 : now >= t0 + L - CRAFT_T.stufe ? 1 : 0;
  }

  // Zustände am Raum auf den Stand der Zeit bringen: Werkstück k, so viele Teile wie _craftStufe (mindestens mind),
  // fertig: der letzte Handgriff ist getan. Räumt auch weg, was von einem früheren Werkstück dieses Besuchs noch steht.
  _craftStand(k, S, mind = 0, fertig = false) {
    const st = Math.max(this._craftStufe(S), mind);
    const soll = new Set([CRAFT_WERK[k].mark, st >= 1 && 'w-s1', st >= 2 && 'w-s2', fertig && 'w-dach']);
    for (const c of CRAFT_MARKS) if (this._el.raum.classList.contains(c) !== soll.has(c)) this._roomMark(c, soll.has(c));
  }

  // Wo „tock“ erscheint: knapp über der Ecke des Werkstücks, auf die er klopft (px der Szene). Maße wie bank und
  // hammer in src/grafik/stube.js: Die Platte der Werkbank liegt 32 Einheiten über der Bodenlinie, die Ecke 18 darüber.
  _craftOrt() {
    const G = this._roomG;
    return [this._roomPx(G.bench + G.benchW * 0.56 - 2), this._Hs - this._H + this._roomPx(ROOM_GY - 32 - 22)];
  }

  // Ein Takt b aus _craftPlan am Werkstück k. Alle Wartezeiten enden spätestens mit dem Takt (bis); das Werkzeug
  // legt danach _craft zurück. Mit „Bewegung reduzieren“ (calm) klopft und hüpft nichts, die Sätze bleiben.
  async _craftTakt(b, k, S, calm) {
    const p = this._el.pika;
    const W = CRAFT_WERK[k];
    const bis = b.t + b.d;
    const w = (ms) => this._waitMax(ms, bis);
    const [x, y] = this._craftOrt();
    if (b.art === 'hit') {
      if (calm) this._say(pick(['tock, tock', 'klopf, klopf']), 1300);
      else {
        // ausholen, zuschlagen (der Stil schwingt den Hammer in 0,11 s herunter), „tock“
        while (this._planNow() < bis - 600) {
          this._roomTool('craft', 'hit');
          await this._wait(120);
          this._peep(x + rnd(-2, 2), y, pick(['tock', 'tock', 'tack']), true);
          await this._wait(120);
          this._roomTool('craft');
          await w(rnd(380, 560));
        }
      }
    } else if (b.art === 'bind') {
      this._roomTool('craft', 'bind');
      p.classList.add('cr-bind');
      if (calm || Math.random() < 0.6) this._say(pick(['wickel, wickel', 'drüber, drunter', 'rundherum']), 1300);
      await this._at(bis);
      p.classList.remove('cr-bind');
    } else if (b.art === 'mass') {
      this._roomTool('craft', 'mass');
      p.classList.add('tilt');
      await w(900);
      this._say(pick(['hmm …', 'passt!', 'zwei Pfoten breit', 'ein Hauch zu lang']), 1300);
      await this._at(bis);
      p.classList.remove('tilt');
    } else if (b.art === 'leim') {
      this._roomTool('craft', 'leim');
      await w(700);
      this._say(pick(['kleb, kleb', 'ein Tropfen Leim', 'hält!']), 1200);
    } else if (b.art === 'guck') {
      // kritischer Blick mit schiefem Kopf
      p.classList.add('tilt-b', 'look-f');
      if (Math.random() < 0.5) this._emote('q', 1200);
      else this._say(pick(['hmm …', 'schief?', 'fast …']), 1200);
      await this._at(bis);
      p.classList.remove('tilt-b', 'look-f');
    } else if (b.art === 'au') {
      if (W.haupt === 'hit') {
        // der Schlag geht auf die Pfote: Der Hammer fällt auf die Bank, er schüttelt sie
        if (!calm) {
          this._roomTool('craft', 'hit');
          await this._wait(120);
          this._jump('hop1');
        }
        this._roomTool('craft', 'ohne');
        p.classList.add('cr-au');
        this._say('au!', 900);
      } else if (calm) this._say('knack!', 900);
      else this._peep(x, y, 'knack!', true); // ein Halm ist geknickt
      this._mimik('sad', 2500);
      await w(1300);
      p.classList.remove('cr-au');
      this._say(W.haupt === 'hit' ? pick(['pff …', 'aua, aua', 'die Pfote!']) : pick(['oh nein …', 'geknickt!']), 1100);
      await w(1300);
      this._say(pick(['weiter!', 'nichts passiert', 'noch mal']), 900);
    } else if (b.art === 'griff') {
      // beide Pfoten frei: Er setzt das Teil an. Das letzte (i = 2) sitzt erst zum Ende des Hauptteils (_craft).
      this._roomTool('craft', 'ohne');
      p.classList.add('look-f');
      if (b.i === 2) this._say(pick(['und jetzt …', 'gleich fertig!', 'das Letzte …']), 1000);
      await w(CRAFT_T.griff - CRAFT_T.stufe);
      if (b.i < 2) {
        this._craftStand(k, S, b.i + 1);
        this._say(W.teile[b.i], 1300);
      }
      await this._at(bis);
      p.classList.remove('look-f');
    }
    await this._at(bis);
  }

  // Das fertige Werkstück herzeigen: Ein Bild davon hebt sich von der Werkbank, wächst vor seiner Nase mit der
  // Nahaufnahme (_nahZeig) und sitzt am Ende wieder auf der Bank. Mit reduzierter Bewegung: nichts davon.
  async _werkZeig(k) {
    if (calmMotion() || !this._roomPk || !this._roomG) return;
    const p = this._el.pika;
    const G = this._roomG;
    const [bx, by, bw, bh] = WERK_BOX;
    const el = document.createElement('div');
    el.className = 'werkz';
    el.innerHTML = werkBild(k);
    // (die Werkbank steht bei 186 Einheiten, mit dem Raum um ROOM_GY − 218 nach unten gerückt: wie DY in der Grafik)
    const px = (u) => `${this._roomPx(u).toFixed(1)}px`;
    el.style.cssText = `left:${px(G.bench + G.benchW * 0.56 + bx)};top:${(this._Hs - this._H + this._roomPx(186 + Math.round(ROOM_GY - 218) + by)).toFixed(1)}px;`
      + `width:${px(bw)};height:${px(bh)}`;
    this._fxEl().appendChild(el);
    p.classList.add('werkweg');
    try {
      await this._nahZeig(el, 2.1);
    } finally {
      el.remove();
      p.classList.remove('werkweg');
    }
  }

  async _craft() {
    const S = this._slotFor('craft');
    const p = this._el.pika;
    const calm = calmMotion();
    const k = this._craftWerk(S);
    const W = CRAFT_WERK[k];
    const late = this._jumpIn(S);
    // Das Werkstück liegt schon auf der Bank, wenn sich die Ansicht öffnet: so weit gebaut, wie es der Zeit nach ist
    this._craftStand(k, S);
    try {
      await this._roomIn(S);
    } catch (e) {
      // Abgebrochen, bevor die Ansicht aufging: Dann schließt sie auch niemand, die Zustände müssen gleich wieder weg
      if (!this._roomOn) for (const c of CRAFT_MARKS) this._roomMark(c, false);
      throw e;
    }
    await this._roomGo('craft', S);
    p.classList.add('crafting');
    // In der Pfote hat er den Hammer; für den Strohstern braucht er keinen, der bleibt auf der Bank liegen
    const ruhe = () => this._roomTool('craft', ...(W.haupt === 'hit' ? [] : ['ohne']));
    ruhe();
    // Zu Beginn sagt er, was es wird (nicht, wenn er mitten ins Fenster einsteigt oder nach einer Unterbrechung an
    // ein halbfertiges Stück zurückkommt)
    if (!late && this._craftStufe(S) === 0) this._say(W.vor, 1300);
    for (const b of this._craftPlan(S, W.haupt)) {
      this._craftStand(k, S);
      // schon vorbei (Einstieg mitten ins Fenster, zurück nach einer Unterbrechung)
      if (this._planNow() > b.t + b.d - 1200) continue;
      // in der Pause davor zuckt manchmal ein Ohr oder die Nase
      if (this._planNow() < b.t - 300 && Math.random() < 0.35) this[Math.random() < 0.5 ? '_twitch' : '_noseWiggle']();
      await this._at(b.t);
      await this._craftTakt(b, k, S, calm);
      ruhe();
    }
    await this._at(S.end);
    // der letzte Handgriff: fertig
    this._roomTool(null);
    p.classList.remove('crafting');
    this._craftStand(k, S, 2, true);
    this._mimik('proud', 2200);
    this._happy(1400);
    this._say(W.fertig[Math.floor(S.r(3) * W.fertig.length)], 1700);
    if (!calm) {
      const [x, y] = this._craftOrt();
      this._jump('hop1');
      this._sparkle(x + this._roomPx(13), y, 4);
    }
    await this._wait(1900);
    // … er zeigt es her (seit 0.54): ein Hüpfer näher, das Werkstück vor der Nase
    await this._werkZeig(k);
    // … und noch ein Blick auf das fertige Stück
    p.classList.add('look-f');
    await this._wait(1100);
    p.classList.remove('look-f');
  }
}
