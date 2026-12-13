// Tests für die Station Basteln im Bau von innen (0.51): Werkstück, Takte, Fortschritt, Abbruch, „Bewegung
// reduzieren“, Einstieg mitten ins Fenster. node --test
// Wie regen.test.mjs lädt die Datei das gebaute Bündel mit Attrappen in node: eigene Uhr (jetzt), Zeitgeber, die erst
// auf Zuruf laufen (klingeln), ein Schalter für „Bewegung reduzieren“ (ruhe) und ein Math.random mit Saat (zufall).
// Die echten Methoden _craft, _roomIn, _roomGo, _roomLeave und _cleanup laufen an einer Karte mit Attrappen-Elementen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const src = fs.readFileSync(new URL('../pika-pet-card.js', import.meta.url), 'utf8');
const quell = (f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
// So lange dauert die Nahaufnahme, in der er das fertige Werkstück herzeigt (seit 0.54, Bewegung A)
const NAH_A = 5400;

// ---------- die Welt der Karte ----------
let T = null;
let jetzt = new Date(2026, 5, 9, 15).getTime();
const ruhe = { matches: false }; // prefers-reduced-motion: Die Karte liest es einmal beim Laden und behält das Objekt
const wecker = []; // { fn, aus }: Zeitgeber der Karte, laufen erst mit klingeln()
const zufall = { saat: 1 }; // Math.random der Karte: eine feste Folge je Saat
const gebaut = []; // alle Elemente, die die Karte mit document.createElement anlegt
class Uhr extends Date {
  constructor(...a) {
    if (a.length) super(...a);
    else super(jetzt);
  }

  static now() {
    return jetzt;
  }
}
const Mathe = Object.create(Math);
Mathe.random = () => {
  zufall.saat = (zufall.saat * 48271) % 2147483647;
  return zufall.saat / 2147483647;
};
// Klassenliste, die mitschreibt, was je gesetzt wurde (je)
class Kl {
  constructor(je = new Set()) {
    this.s = new Set();
    this.je = je;
  }

  add(...k) {
    for (const x of k) {
      this.s.add(x);
      this.je.add(x);
    }
  }

  remove(...k) {
    for (const x of k) this.s.delete(x);
  }

  toggle(k, an) {
    const v = an === undefined ? !this.s.has(k) : !!an;
    if (v) this.add(k);
    else this.s.delete(k);
    return v;
  }

  contains(k) {
    return this.s.has(k);
  }
}
// Ein Element, soweit Raum und Station es anfassen: Klassen, Stil, Kinder
class Att {
  constructor() {
    this.classList = new Kl();
    this.style = { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } };
    this.children = [];
    this.parentElement = null;
    this.offsetLeft = 0;
    this.offsetWidth = 0;
    this.teile = {};
  }

  set className(v) {
    this.classList = new Kl(this.classList.je);
    v.split(/\s+/).filter(Boolean).forEach((k) => this.classList.add(k));
  }

  get className() {
    return [...this.classList.s].join(' ');
  }

  set innerHTML(v) {
    this.html = v;
  }

  appendChild(k) {
    k.parentElement = this;
    this.children.push(k);
    return k;
  }

  remove() {
    const p = this.parentElement;
    if (p) p.children.splice(p.children.indexOf(this), 1);
    this.parentElement = null;
  }

  querySelector(sel) {
    return (this.teile[sel] ??= new Att());
  }

  querySelectorAll() {
    return [];
  }

  setAttribute() {}

  animate() {
    return { cancel() {} };
  }
}
vm.runInNewContext(src, {
  window: { matchMedia: () => ruhe, customCards: [] },
  document: {
    hidden: false, addEventListener() {}, removeEventListener() {},
    createElement: () => {
      const el = new Att();
      gebaut.push(el);
      return el;
    },
  },
  HTMLElement: class {},
  customElements: { get: () => null, define() {} },
  console: { info() {}, log() {}, warn() {}, debug() {} },
  setTimeout: (fn) => {
    const w = { fn, aus: false };
    wecker.push(w);
    return w;
  },
  clearTimeout: (w) => {
    if (w && typeof w === 'object') w.aus = true;
  },
  setInterval: () => 0, clearInterval() {}, queueMicrotask, Date: Uhr, Math: Mathe, JSON, Promise, Intl, AbortController, performance,
  __pikaTest: (x) => (T = x),
}, { filename: 'pika-pet-card.js' });
// Alle gestellten Zeitgeber laufen lassen (zeitgesteuerte Klassen nehmen, Schriftzüge und Funken wegräumen)
const klingeln = () => {
  while (wecker.length) {
    const w = wecker.shift();
    if (!w.aus) w.fn();
  }
};
const plain = (v) => JSON.parse(JSON.stringify(v));

// ---------- Karte mit der Geometrie von _layout, ohne Schleife ----------
const GROESSEN = [[600, 248], [380, 184]];
const JUNI = new Date(2026, 5, 9, 15).getTime();
const DEZEMBER = new Date(2026, 11, 12, 15).getTime();
// monat: die Uhr der Feste (_dbgDate), an ihr hängt der Strohstern
const buehne = (W = 600, Hs = 248, { monat = JUNI, ...mehr } = {}) => {
  const c = Object.create(T.PikaPetCard.prototype);
  const scene = new Att();
  Object.assign(scene, { clientWidth: W, clientHeight: Hs });
  const leer = () => {};
  Object.assign(c, {
    _el: new Proxy({ scene }, { get: (t, k) => (t[k] ??= new Att()) }), _g: { pW: 1 }, _W: 0, _Hs: 0, _inside: true, _cfg: {}, _arealKey: 'huegel',
    _planes: new Map(), _lift: 0, _poseName: 'out', _dir: 1, log: [], spruenge: 0, eingefroren: 0, _dbgDate: monat,
    // die Karte ist seit einer Minute zu sehen: Er läuft in den Raum, statt gleich dort zu stehen (_jumpIn)
    _blindAt: jetzt - 60000, _blindFirst: false,
    _btnFit: leer, _pose: leer, _layoutSky: leer, _layoutFest: leer, _layoutFriend: leer, _layoutBote: leer, _layoutGift: leer, _layoutSig: leer,
    _planeSnap: leer, _placePiles: leer, _restartCritters: leer, _flowerGiftPlace: leer, _interrupt: leer,
    _poops: () => ({ piles: [] }), _bote: null, _festPos: {}, _gtEls: null,
    _setX(x) { this._x = x; },
    _freeze() { this.eingefroren++; },
    _liveX() { return this._x; },
    _planNow: () => jetzt,
    _say(t) { this.log.push(`„${t}“`); },
    _jump(k) {
      this.spruenge++;
      this.log.push(`Sprung ${k}`);
    },
    _hearts: leer, _mimik(m) { if (m) this.log.push(`Mimik ${m}`); }, _tvOn: leer, _kiteAway: leer, _easelAway: leer, _mouth: leer, _bubble: leer,
    _bubbleRefit: leer,
    _wx: { wet: true, rain: 40 }, _hay: 0, _wind: 5, _seasonK: 'summer', _fest: {}, ...mehr,
  });
  c._layout();
  c._inside = false;
  c._x = c._g.home + c._g.pW * 2;
  return c;
};
// Fenster aus dem Tagesplan (wie _bigAt): feste Zahlen r aus der Nummer k, Beginn start
const zahlen = (k) => (n) => T.seedRnd('big', k, n);
const fenster = (k, start = jetzt) => {
  const r = zahlen(k);
  return { id: `b${k}`, kind: 'big', k, act: 'craft', start, end: start + T.ACT_WALK + T.ACT_LEN.craft(r), r };
};
const karteOhne = Object.create(null);
const plan = (S, haupt = 'hit') => T.PikaPetCard.prototype._craftPlan.call(karteOhne, S, haupt);
const arten = (S, haupt) => new Set(plan(S, haupt).map((b) => b.art));
// Nummer eines Fensters, das ok(S) erfüllt
const suche = (ok, ab = 1) => {
  for (let k = ab; k < ab + 20000; k++) if (ok(fenster(k, 0))) return k;
  throw new Error('kein passendes Fenster');
};
// Fenster, in denen alle Takte vorkommen (auch das Missgeschick): eins mit Vogelhäuschen, eins mit Boot (r(2)
// entscheidet), eins für den Strohstern (im Dezember, dort wickelt er statt zu hämmern)
const ALLE = ['mass', 'leim', 'guck', 'au', 'griff'];
const voll = (haupt) => (S) => [haupt, ...ALLE].every((a) => arten(S, haupt).has(a));
const K_HAUS = suche((S) => S.r(2) < 0.55 && voll('hit')(S));
const K_BOOT = suche((S) => S.r(2) >= 0.55 && voll('hit')(S));
const K_STERN = suche((S) => S.r(2) < 0.5 && voll('bind')(S));
const FAELLE = [['haus', K_HAUS, JUNI], ['boot', K_BOOT, JUNI], ['stern', K_STERN, DEZEMBER]];

class Abbruch extends Error {}
// _craft im Fenster S an der Karte c laufen lassen. Jedes Warten stellt nur die Uhr vor; stopp: bei diesem Warten
// (0, 1, 2 …) wird abgebrochen, wie es _interrupt mitten im Warten täte. bei(n, c): vor jedem Warten. Danach räumt
// das echte _cleanup auf, wie in der Schleife. → { fertig, n: Zahl der Wartestellen }
const lauf = async (c, S, { stopp = Infinity, bei = null, aufraeumen = true } = {}) => {
  let n = 0;
  c._slot = S;
  c._action = 'craft';
  c._wait = (ms) => {
    bei?.(n, c);
    if (n++ === stopp) return Promise.reject(new Abbruch());
    jetzt += Math.max(0, ms);
    return Promise.resolve();
  };
  let fertig = true;
  try {
    await c._craft();
  } catch (e) {
    if (!(e instanceof Abbruch)) throw e;
    fertig = false;
  }
  if (aufraeumen) c._cleanup();
  return { fertig, n };
};

// Die Klassen der Station, aus dem Quelltext gelesen
const liste = (name) => quell('karte/stube-basteln.js').match(new RegExp(`${name} = \\[([^\\]]*)\\]`))[1].match(/'[^']+'/g).map((s) => s.slice(1, -1));
const CRAFT_CLS = liste('CRAFT_CLS');
const CRAFT_MARKS = liste('CRAFT_MARKS');
// Was nach _cleanup am Pika stehen darf: Blickrichtung, im Raum, und Klassen mit eigenem Zeitgeber (bis klingeln)
const BLEIBT = new Set(['left', 'inroom']);
const klassen = (el) => [...el.classList.s].sort();
const werkzeug = (el) => klassen(el).filter((k) => k.startsWith('t-'));
const zustaende = (el) => klassen(el).filter((k) => k.startsWith('w-'));
const mit = (ab, kl) => gebaut.slice(ab).filter((el) => el.classList.je.has(kl));
// Aufgeräumt wie nach jeder Aktion? Keine Haltung der Station am Pika, kein Werkzeug an beiden Schichten; am Raum
// stehen nur die Zustände, die _roomMark kennt (sie gelten, bis die Ansicht schließt), und ohne Ansicht gar keine.
const sauber = (c, msg) => {
  const { pika, raum, raumv } = c._el;
  for (const k of CRAFT_CLS) assert.ok(!pika.classList.contains(k), `${k} am Pika ${msg}`);
  assert.deepEqual(werkzeug(raum), [], `Werkzeug an .raum ${msg}`);
  assert.deepEqual(werkzeug(raumv), [], `Werkzeug an .raumv ${msg}`);
  assert.deepEqual(zustaende(raumv), [], `Zustände an .raumv ${msg}`);
  assert.deepEqual(zustaende(raum), c._roomOn ? [...(c._roomMarks || [])].sort() : [], `Zustände an .raum ${msg}`);
  assert.equal(c._roomTools.length, 0, `Werkzeug gemerkt ${msg}`);
};

// ---------- Werkstück ----------

test('Basteln: Das Werkstück steht mit dem Fenster fest (r(2)), Strohstern nur im Dezember, _dbgWerk für die Vorschau', () => {
  const n = { JUNI: {}, DEZEMBER: {} };
  for (let k = 1; k <= 400; k++) {
    const S = fenster(k, 0);
    for (const [name, monat] of [['JUNI', JUNI], ['DEZEMBER', DEZEMBER]]) {
      // dieselbe Wahl auf jeder Karte, gleich wie groß und was Math.random gerade liefert
      const wahl = GROESSEN.map(([W, H], i) => {
        zufall.saat = 7 + k * (i + 1);
        return buehne(W, H, { monat })._craftWerk(S);
      });
      assert.equal(wahl[0], wahl[1], `Fenster ${k} im ${name}`);
      n[name][wahl[0]] = (n[name][wahl[0]] || 0) + 1;
    }
  }
  assert.deepEqual(Object.keys(n.JUNI).sort(), ['boot', 'haus']);
  assert.ok(n.JUNI.haus > 150 && n.JUNI.boot > 100, JSON.stringify(n.JUNI));
  assert.deepEqual(Object.keys(n.DEZEMBER).sort(), ['boot', 'haus', 'stern']);
  assert.ok(n.DEZEMBER.stern > 150 && n.DEZEMBER.haus > 50 && n.DEZEMBER.boot > 30, JSON.stringify(n.DEZEMBER));
  // die Fenster der übrigen Tests
  assert.equal(buehne()._craftWerk(fenster(K_HAUS, 0)), 'haus');
  assert.equal(buehne()._craftWerk(fenster(K_BOOT, 0)), 'boot');
  assert.equal(buehne(600, 248, { monat: DEZEMBER })._craftWerk(fenster(K_STERN, 0)), 'stern');
  // Vorschau: genau dieses; Unsinn zählt nicht
  assert.equal(buehne(600, 248, { _dbgWerk: 'stern' })._craftWerk(fenster(K_HAUS, 0)), 'stern');
  assert.equal(buehne(600, 248, { _dbgWerk: 'toString' })._craftWerk(fenster(K_HAUS, 0)), 'haus');
  // Ohne eingestellten Tag zählt der Monat, in dem das Fenster beginnt: Läuft es über Mitternacht in den Dezember
  // hinein oder aus ihm heraus, bleibt das Werkstück dasselbe (auch für den, der danach erst einsteigt)
  const merk = jetzt;
  for (const [beginn, soll] of [[new Date(2026, 10, 30, 23, 59, 30).getTime(), 'haus'], [new Date(2026, 11, 31, 23, 59, 30).getTime(), 'stern']]) {
    for (const spaeter of [0, 20000, 45000, 80000]) {
      jetzt = beginn + spaeter;
      assert.equal(buehne(600, 248, { monat: null })._craftWerk(fenster(K_STERN, beginn)), soll, `${new Date(jetzt)}`);
    }
  }
  jetzt = merk;
  // Aus der Vorschau erzwungen (_slotFor ohne Plan): auch dann eins der Werkstücke
  const c = buehne();
  assert.ok(['haus', 'boot'].includes(c._craftWerk(c._slotFor('craft'))));
});

// ---------- Plan der Takte ----------

test('Basteln: Die Takte stehen mit dem Fenster fest – drei Abschnitte, lückenlos in der Zeit, Missgeschick gelegentlich', () => {
  let mitAu = 0;
  const gesehen = new Set();
  for (let k = 1; k <= 300; k++) {
    const S = fenster(k, 1e6 + k * 977);
    const t0 = S.start + T.ACT_WALK;
    const L = (S.end - t0) / 3;
    for (const haupt of ['hit', 'bind']) {
      zufall.saat = k;
      const P = plain(plan(S, haupt));
      zufall.saat = 99 + k;
      assert.deepEqual(plain(plan(S, haupt)), P, `Fenster ${k}: unabhängig von Math.random`);
      let t = t0;
      let vor = null;
      for (const b of P) {
        gesehen.add(b.art);
        assert.ok(b.t >= t - 1e-6 && b.d > 0 && b.t + b.d <= S.end + 1e-6, `Fenster ${k}: ${JSON.stringify(b)} nach ${t}`);
        assert.ok(b.t >= t0 + b.i * L - 1e-6 && b.t + b.d <= t0 + (b.i + 1) * L + 1e-6, `Fenster ${k}: im Abschnitt ${b.i}`);
        // das Missgeschick folgt immer auf den Haupttakt, und danach geht es mit ihm weiter
        if (b.art === 'au') assert.equal(vor, haupt);
        if (vor === 'au') assert.ok(b.art === haupt || b.art === 'griff');
        // kein Takt ist kürzer als 2 s (auch der letzte vor dem Handgriff nicht), das Missgeschick hat immer seine volle Zeit
        if (b.art !== 'griff') assert.ok(b.d >= (b.art === 'au' ? 3600 : 2000) - 1e-6, `Fenster ${k}: ${b.art} ${b.d}`);
        t = b.t + b.d;
        vor = b.art === 'griff' ? null : b.art;
      }
      // je Abschnitt: zuerst der Haupttakt, zuletzt der Handgriff, 1,5 s vor dem Ende des Abschnitts
      for (let i = 0; i < 3; i++) {
        const A = P.filter((b) => b.i === i);
        assert.equal(A[0].art, haupt, `Fenster ${k}, Abschnitt ${i}`);
        assert.equal(A.at(-1).art, 'griff');
        assert.equal(A.filter((b) => b.art === 'griff').length, 1);
        assert.ok(Math.abs(A.at(-1).t + A.at(-1).d - (t0 + (i + 1) * L)) < 1e-6);
        assert.ok(A.filter((b) => b.art === 'au').length <= 1);
        assert.ok(A.length >= 4, `Fenster ${k}, Abschnitt ${i}: ${A.length} Takte`);
      }
      if (haupt === 'hit' && P.some((b) => b.art === 'au')) mitAu++;
    }
  }
  assert.deepEqual([...gesehen].sort(), ['au', 'bind', 'griff', 'guck', 'hit', 'leim', 'mass']);
  assert.ok(mitAu > 300 * 0.4 && mitAu < 300 * 0.9, `Missgeschick in ${mitAu} von 300 Fenstern`);
  // Die Dauer des Hauptteils bleibt, wie sie war: 50 bis 90 s
  for (let k = 1; k <= 50; k++) {
    const len = T.ACT_LEN.craft(zahlen(k));
    assert.ok(len >= 50000 && len <= 90000, `${len}`);
  }
});

// ---------- der ganze Ablauf ----------

test('Basteln: läuft von Anfang bis Ende durch – jedes Werkstück, breit und schmal, mit allen Takten', async () => {
  for (const [werk, k, monat] of FAELLE) {
    for (const [W, H] of GROESSEN) {
      const msg = `(${werk}, ${W} × ${H})`;
      ruhe.matches = false;
      zufall.saat = 11;
      const c = buehne(W, H, { monat });
      const S = fenster(k);
      const ab = gebaut.length;
      const stufen = [];
      const R = await lauf(c, S, {
        bei: () => {
          const z = zustaende(c._el.raum).join(' ');
          if (stufen.at(-1)?.[1] !== z) stufen.push([jetzt, z]);
        },
        aufraeumen: false,
      });
      assert.equal(R.fertig, true, msg);
      const { pika, raum, raumv } = c._el;
      // er hat alles gezeigt: Werkzeug an beiden Schichten, Haltungen am Pika
      const haupt = werk === 'stern' ? ['t-bind'] : ['t-hit'];
      for (const el of [raum, raumv]) for (const t of ['t-craft', 't-ohne', 't-mass', 't-leim', ...haupt]) assert.ok(el.classList.je.has(t), `${t} ${msg}`);
      assert.equal(raumv.classList.je.has('t-hit'), werk !== 'stern', `Hammer ${msg}`);
      for (const kl of ['crafting', 'tilt', 'tilt-b', 'look-f', werk === 'stern' ? 'cr-bind' : 'cr-au']) assert.ok(pika.classList.je.has(kl), `${kl} ${msg}`);
      assert.ok(c.log.includes('Mimik sad') && c.log.includes('Mimik proud'), `Mimik ${msg}: ${c.log.join(' ')}`);
      // Schriftzüge am Werkstück: „tock“ beim Hämmern, „knack!“ beim Strohstern
      const laut = mit(ab, 'squeak').map((el) => el.textContent);
      if (werk === 'stern') assert.deepEqual([...new Set(laut)], ['knack!'], msg);
      else assert.ok(laut.length >= 15 && laut.every((t) => t === 'tock' || t === 'tack'), `${laut.length} Schläge ${msg}`);
      // … und zwar im Bild, links oben am Werkstück
      for (const el of mit(ab, 'squeak')) {
        const [x, y] = [parseFloat(el.style.left), parseFloat(el.style.top)];
        assert.ok(x > c._W * 0.3 && x < c._W * 0.75 && y > c._Hs - c._H * 0.5 && y < c._Hs - c._H * 0.2, `Schriftzug bei ${x}/${y} ${msg}`);
      }
      // Fortschritt: erst nur das Werkstück, dann Teil für Teil, zuletzt fertig; nichts geht je wieder weg
      const marke = werk === 'haus' ? [] : [`w-${werk}`];
      assert.deepEqual(stufen.map((s) => s[1]), [[...marke], [...marke, 'w-s1'], [...marke, 'w-s1', 'w-s2'], ['w-dach', ...marke, 'w-s1', 'w-s2']].map((l) => l.sort().join(' ')), msg);
      // … zu den Zeiten, die allein aus dem Fenster folgen: 0,9 s vor Ende des ersten und zweiten Drittels, fertig zum Ende
      const t0 = S.start + T.ACT_WALK;
      const L = (S.end - t0) / 3;
      assert.ok(Math.abs(stufen[1][0] - (t0 + L - 900)) <= 1 && Math.abs(stufen[2][0] - (t0 + 2 * L - 900)) <= 1, `${stufen.map((s) => s[0] - t0)} ${msg}`);
      assert.ok(stufen[3][0] >= S.end && stufen[3][0] <= S.end + 300, `fertig ${stufen[3][0] - S.end} ms nach dem Ende ${msg}`);
      // Sätze: zu Beginn das Werkstück, nach jedem Abschnitt das Teil, am Ende einer der Schlusssätze
      const saetze = c.log.filter((e) => e.startsWith('„'));
      assert.match(saetze[0], { haus: /Vogelhäuschen/, boot: /Boot/, stern: /Strohstern/ }[werk], msg);
      const schluss = { haus: ['Dach drauf!', 'Einzugsfertig!', 'Für die Meisen!'], boot: ['Ahoi!', 'Schiff ahoi!', 'Leinen los!'], stern: ['Fürs Fenster!', 'Ein Stern!', 'Frohes Fest!'] }[werk];
      // (seit 0.54 zeigt er das fertige Stück danach her: Der letzte Satz gehört zur Nahaufnahme, der Schlusssatz steht davor)
      assert.ok(['schau mal!', 'guck mal!', 'siehst du?'].some((s) => saetze.at(-1) === `„${s}“`), `${saetze.at(-1)} ${msg}`);
      assert.ok(schluss.some((s) => saetze.at(-2) === `„${s}“`), `${saetze.at(-2)} ${msg}`);
      assert.equal(saetze.at(-2), `„${schluss[Math.floor(S.r(3) * schluss.length)]}“`, `Schlusssatz aus r(3) ${msg}`);
      for (const s of { haus: ['Tür ist drin!', 'halbes Dach!'], boot: ['Mast steht!', 'Segel gesetzt!'], stern: ['acht Zacken!', 'schön fest!'] }[werk]) assert.ok(saetze.includes(`„${s}“`), `${s} ${msg}`);
      assert.ok(saetze.includes('„au!“') === (werk !== 'stern'), msg);
      // Dauer: der Hauptteil bis zum Ende des Fensters, danach ein kurzer Ausklang und die Nahaufnahme mit dem Werkstück
      assert.ok(jetzt >= S.end + 2000 + NAH_A && jetzt <= S.end + 4000 + NAH_A, `Ende ${jetzt - S.end} ms nach dem Hauptteil ${msg}`);
      // Er bleibt im Raum stehen (hinaus führt _step), das fertige Stück bleibt auf der Bank
      assert.deepEqual([c._roomOn, c._roomPk, pika.classList.contains('inroom')], [true, true, true], msg);
      c._cleanup();
      sauber(c, msg);
      assert.ok(raum.classList.contains('w-dach'), msg);
      // Jede Klasse, die er je am Pika hatte, ist nach dem Aufräumen und den Zeitgebern wieder weg
      klingeln();
      assert.deepEqual(klassen(pika).filter((kl) => !BLEIBT.has(kl)), [], msg);
      // Jede Klasse, die je an den Schichten stand, ist Werkzeug (t-…), Zustand der Station (w-…) oder gehört dem Raum
      for (const el of [raum, raumv]) {
        for (const kl of el.classList.je) assert.ok(/^t-(craft|hit|ohne|leim|mass|bind)$/.test(kl) || ['on', 'cut'].includes(kl) || (el === raum && CRAFT_MARKS.includes(kl)), `${kl} ${msg}`);
      }
      // hinaus: Mit der Ansicht gehen auch die Zustände
      c._wait = () => Promise.resolve();
      await c._roomLeave();
      assert.deepEqual([c._roomOn, zustaende(raum), werkzeug(raum), [...(c._roomMarks || [])]], [false, [], [], []], msg);
      klingeln();
    }
  }
});

test('Basteln: an jeder Wartestelle abgebrochen bleibt nach _cleanup nichts von der Station hängen', async () => {
  for (const [werk, k, monat] of FAELLE) {
    for (const [W, H] of werk === 'boot' ? GROESSEN.slice(0, 1) : GROESSEN) {
      ruhe.matches = false;
      zufall.saat = 5;
      const ganz = await lauf(buehne(W, H, { monat }), fenster(k));
      klingeln();
      assert.ok(ganz.n > 60, `${ganz.n} Wartestellen (${werk})`);
      for (let stopp = 0; stopp < ganz.n; stopp++) {
        const msg = `(${werk}, ${W} × ${H}, Abbruch beim ${stopp}. Warten)`;
        zufall.saat = 5;
        const c = buehne(W, H, { monat });
        const R = await lauf(c, fenster(k), { stopp });
        assert.equal(R.fertig, false, msg);
        sauber(c, msg);
        // … auch nicht, wenn danach die Zeitgeber der Bausteine (Zucken, Schnuppern, Schriftzug) noch laufen
        klingeln();
        sauber(c, msg);
        assert.deepEqual(klassen(c._el.pika).filter((kl) => !BLEIBT.has(kl)), [], msg);
        // noch einmal aufräumen schadet nicht; und schließt die Ansicht (sofort, wie beim Anhalten), ist alles weg
        c._cleanup();
        c._roomShut();
        assert.deepEqual([zustaende(c._el.raum), werkzeug(c._el.raum), werkzeug(c._el.raumv), !!c._roomOn], [[], [], [], false], msg);
        assert.ok(!c._el.pika.classList.contains('inroom'), msg);
      }
    }
  }
});

test('Basteln: abgebrochen, bevor die Ansicht aufgeht – am Raum bleibt kein Zustand zurück', async () => {
  // Boot: Der Zustand w-boot steht schon vor dem Hineingehen, damit das Werkstück beim Öffnen auf der Bank liegt
  const c = buehne();
  let offen = -1;
  const R = await lauf(c, fenster(K_BOOT), { bei: (n) => { if (offen < 0 && c._roomOn) offen = n; }, aufraeumen: false });
  assert.ok(R.fertig && offen >= 2, `Ansicht offen ab dem ${offen}. Warten`);
  klingeln();
  for (let stopp = 0; stopp < offen; stopp++) {
    const d = buehne();
    let vorher = null;
    await lauf(d, fenster(K_BOOT), { stopp, bei: (n) => { if (n === stopp) vorher = zustaende(d._el.raum); } });
    assert.deepEqual(vorher, ['w-boot'], `Werkstück liegt bereit (${stopp})`);
    assert.deepEqual([!!d._roomOn, zustaende(d._el.raum), [...(d._roomMarks || [])]], [false, [], []], `Abbruch beim ${stopp}. Warten`);
  }
});

// ---------- Bewegung reduzieren ----------

test('Basteln mit „Bewegung reduzieren“: kein Sprung, kein Klopfen, kein Schriftzug – die Sätze bleiben, das Werkstück wird fertig', async () => {
  try {
    for (const [werk, k, monat] of FAELLE) {
      // zum Vergleich ohne: Dasselbe Fenster hat Sprünge (Missgeschick, Freude am Ende) und Schriftzüge
      ruhe.matches = false;
      zufall.saat = 3;
      let ab = gebaut.length;
      const a = buehne(600, 248, { monat });
      await lauf(a, fenster(k));
      assert.ok(a.spruenge >= (werk === 'stern' ? 1 : 2) && mit(ab, 'squeak').length > 0 && mit(ab, 'spark').length > 0, `ohne (${werk})`);
      klingeln();
      ruhe.matches = true;
      zufall.saat = 3;
      ab = gebaut.length;
      const c = buehne(600, 248, { monat });
      const S = fenster(k);
      const R = await lauf(c, S, { aufraeumen: false });
      assert.equal(R.fertig, true);
      assert.equal(c.spruenge, 0, `kein Sprung (${werk})`);
      assert.ok(!c._el.raumv.classList.je.has('t-hit') && !c._el.raum.classList.je.has('t-hit'), `kein Zuschlagen (${werk})`);
      assert.deepEqual([mit(ab, 'squeak').length, mit(ab, 'spark').length], [0, 0], `nichts fliegt (${werk})`);
      // die Sätze bleiben: das Klopfen bzw. Wickeln, das Missgeschick, die Teile, der Schluss
      const saetze = c.log.filter((e) => e.startsWith('„'));
      if (werk === 'stern') assert.ok(saetze.includes('„knack!“') && saetze.some((s) => /wickel|drüber|rundherum/.test(s)), saetze.join(' '));
      else assert.ok(saetze.includes('„au!“') && saetze.some((s) => /tock, tock|klopf, klopf/.test(s)), saetze.join(' '));
      assert.ok(c.log.includes('Mimik sad') && c.log.includes('Mimik proud'));
      assert.ok(saetze.length >= 12, `${saetze.length} Sätze (${werk})`);
      assert.deepEqual(zustaende(c._el.raum), ['w-dach', ...(werk === 'haus' ? [] : [`w-${werk}`]), 'w-s1', 'w-s2'].sort());
      assert.ok(jetzt >= S.end + 2000 && jetzt <= S.end + 4000);
      c._cleanup();
      sauber(c, `ruhig (${werk})`);
      klingeln();
    }
  } finally {
    ruhe.matches = false;
  }
  // Im Stil: Der Hammer liegt ruhig am Werkstück an (keine Drehung, kein Übergang), nichts schüttelt, wickelt, tropft
  const stil = T.STYLES;
  const ruhig = stil.slice(stil.indexOf('@media (prefers-reduced-motion: reduce)', stil.indexOf('.st-hm {')));
  assert.match(ruhig.slice(0, 700), /\.st-hm, \.raumv\.t-hit \.st-hm \{ transform: none; transition: none; \}/);
  for (const sel of ['.crafting.cr-au .paws', '.crafting.cr-bind .paws', '.raumv.t-leim .st-fl', '.raumv.t-leim .st-tropf', '.raumv.t-bind .st-fd']) {
    assert.ok(ruhig.slice(0, 700).includes(sel), sel);
  }
});

// ---------- Einstieg mitten ins Fenster, Unterbrechung, zweites Werkstück ----------

test('Basteln: frisch geladen mitten im Fenster steht er gleich an der Werkbank, das Werkstück so weit wie die Zeit', async () => {
  for (const [werk, k, monat] of FAELLE) {
    for (const [f, soll] of [[0.15, []], [0.45, ['w-s1']], [0.8, ['w-s1', 'w-s2']], [0.97, ['w-s1', 'w-s2']]]) {
      const msg = `(${werk}, Einstieg bei ${f})`;
      zufall.saat = 2;
      const S0 = fenster(k, 0);
      const len = S0.end - T.ACT_WALK;
      const S = fenster(k, jetzt - T.ACT_WALK - f * len);
      // eben erst sichtbar geworden: _jumpIn
      const c = buehne(600, 248, { monat, _blindAt: jetzt, _blindFirst: true });
      let erst = null;
      const R = await lauf(c, S, { bei: (n) => { if (n === 0) erst = { z: zustaende(c._el.raum), x: c._x, on: c._roomOn, pk: c._roomPk, cut: c._el.raum.classList.contains('cut'), kl: klassen(c._el.pika) }; }, aufraeumen: false });
      assert.equal(R.fertig, true, msg);
      // beim ersten Warten: Ansicht steht ohne Übergang, er steht am Platz, die Pfoten auf der Bank, Stand der Zeit
      const marke = werk === 'haus' ? [] : [`w-${werk}`];
      assert.deepEqual(erst.z, [...marke, ...soll].sort(), msg);
      assert.deepEqual([erst.on, erst.pk, erst.cut], [true, true, true], msg);
      assert.ok(Math.abs(erst.x - c._roomPx(c._roomG.spots.craft.x)) < 0.01 && erst.kl.includes('crafting'), msg);
      assert.ok(!c._el.pika.classList.je.has('walking'), `kein Weg ${msg}`);
      // kein Satz zum Anfang, aber der Schluss wie überall; und das Ende hängt am Fenster, nicht am Einstieg
      const saetze = c.log.filter((e) => e.startsWith('„'));
      assert.doesNotMatch(saetze.join(' '), /Vogelhäuschen!|ein Boot!|Strohstern!/, msg);
      assert.ok(c.log.includes('Mimik proud') && zustaende(c._el.raum).includes('w-dach'), msg);
      assert.ok(jetzt >= S.end + 2000 + NAH_A && jetzt <= S.end + 4000 + NAH_A, `Ende ${jetzt - S.end} ms nach dem Hauptteil ${msg}`);
      c._cleanup();
      klingeln();
    }
  }
});

test('Basteln: nach einer Unterbrechung macht er dort weiter, wo die Zeit steht; ein zweites Werkstück beginnt von vorn', async () => {
  const start = jetzt;
  const S = fenster(K_HAUS, start);
  const t0 = S.start + T.ACT_WALK;
  const L = (S.end - t0) / 3;
  // Probelauf: Bei welchem Warten ist er mitten im zweiten Abschnitt?
  zufall.saat = 4;
  let stopp = -1;
  await lauf(buehne(), S, { bei: (n) => { if (stopp < 0 && jetzt > t0 + 1.4 * L) stopp = n; } });
  klingeln();
  assert.ok(stopp > 0);
  // derselbe Lauf, dort unterbrochen (gefüttert): Ein Teil sitzt, das bleibt auf der Bank
  jetzt = start;
  zufall.saat = 4;
  const d = buehne();
  const A = await lauf(d, S, { stopp });
  assert.equal(A.fertig, false);
  assert.ok(jetzt > t0 + 1.4 * L && jetzt < t0 + 1.6 * L);
  assert.deepEqual(zustaende(d._el.raum), ['w-s1']);
  sauber(d, 'unterbrochen');
  // 20 s später zurück: Er steht noch im Raum, geht wieder an die Bank, und das zweite Teil sitzt inzwischen
  jetzt += 20000;
  const log0 = d.log.length;
  let erst = null;
  const B = await lauf(d, S, { bei: (n) => { if (n === 0) erst = zustaende(d._el.raum); }, aufraeumen: false });
  assert.equal(B.fertig, true);
  assert.deepEqual(erst, ['w-s1', 'w-s2']);
  assert.doesNotMatch(d.log.slice(log0).join(' '), /Vogelhäuschen!/);
  assert.deepEqual(zustaende(d._el.raum), ['w-dach', 'w-s1', 'w-s2']);
  assert.ok(jetzt >= S.end + 2000 + NAH_A && jetzt <= S.end + 4000 + NAH_A);
  d._cleanup();
  // Gleich danach noch einmal, ein Boot (er bleibt im Raum, die Ansicht war nicht zu): Das fertige Häuschen ist weg
  const S2 = fenster(K_BOOT);
  erst = null;
  const C = await lauf(d, S2, { bei: (n) => { if (n === 0) erst = zustaende(d._el.raum); } });
  assert.equal(C.fertig, true);
  assert.deepEqual(erst, ['w-boot']);
  assert.deepEqual(zustaende(d._el.raum), ['w-boot', 'w-dach', 'w-s1', 'w-s2']);
  sauber(d, 'zweites Werkstück');
  klingeln();
});

// ---------- Grafik und Stil ----------

test('Basteln: Werkbank und Werkzeug sind für beide Breiten gezeichnet, der Stil kennt jede Klasse der Station', async () => {
  for (const [W, H] of GROESSEN) {
    const c = buehne(W, H);
    c._wait = () => Promise.resolve();
    await c._roomIn(fenster(K_HAUS));
    const { raum, raumv } = c._el;
    for (const html of [raum.html, raumv.html]) assert.doesNotMatch(html, /NaN|undefined|Infinity/, `${W} × ${H}`);
    // hinten: drei Werkstücke mit ihren Stufen, Leimflasche, liegender Hammer; vorn: vier Werkzeuge in der Pfote
    for (const kl of ['st-werk', 'st-w-haus', 'st-w-boot', 'st-w-stern', 'st-ab1', 'st-ab2', 'st-bis2', 'st-dach0', 'st-dach1', 'st-leimst', 'st-liegt']) {
      assert.ok(raum.html.includes(`class="${kl}"`), `${kl} (${W} × ${H})`);
    }
    for (const w of ['haus', 'boot', 'stern']) {
      const teil = raum.html.slice(raum.html.indexOf(`class="st-w-${w}"`)).split('class="st-w-')[1];
      for (const kl of ['st-ab1', 'st-ab2', 'st-dach1']) assert.ok(teil.includes(`class="${kl}"`), `${w}: ${kl}`);
    }
    assert.ok(!raumv.html.includes('st-werk') && !raum.html.includes('st-hammer'));
    for (const kl of ['st-hammer', 'st-hm', 'st-fl', 'st-tropf', 'st-zs', 'st-fd']) assert.ok(raumv.html.includes(`class="${kl}"`), `${kl} (${W} × ${H})`);
    // Das Werkzeug setzt an der vorgestreckten Pfote an und reicht bis ans Werkstück (dessen Ecke links oben), nicht darüber hinaus
    const G = c._roomG;
    const [hx, hy] = raumv.html.match(/class="st-hm" style="transform-origin:([\d.]+)px ([\d.]+)px"/).slice(1).map(Number);
    assert.ok(Math.abs(hx - (G.spots.craft.hand[0] + 13)) < 0.06 && Math.abs(hy - (G.spots.craft.hand[1] - 1)) < 0.06);
    const stiel = Number(raumv.html.match(/class="st-hm"[^>]*><g [^>]*>\s*<path d="M-4 0 H([\d.]+)"/)[1]);
    const ecke = G.bench + G.benchW * 0.56 - 2;
    assert.ok(stiel > 12 && stiel < Math.hypot(ecke - hx, 191 - 18 - hy), `Stiel ${stiel} (${W} × ${H})`);
    // … und wo er klopft (_craftOrt, px der Szene), liegt über dieser Ecke
    const [x, y] = c._craftOrt();
    assert.ok(Math.abs(x - c._roomPx(ecke)) < 0.01 && y > c._Hs - c._H + c._roomPx(150) && y < c._Hs - c._H + c._roomPx(175), `${x}/${y}`);
  }
  // Stil: jede Haltung, jedes Werkzeug, jeder Zustand kommt vor; Schlüsselbilder mit eigenem Vorsatz (stb-)
  const stil = quell('stil/stube-basteln.js');
  for (const k of CRAFT_CLS) assert.ok(stil.includes(`.${k}`), k);
  for (const k of CRAFT_MARKS) assert.ok(stil.includes(`.raum.${k} `), k);
  for (const k of ['t-craft', 't-hit', 't-ohne', 't-leim', 't-mass', 't-bind']) assert.ok(stil.includes(`.${k}`), k);
  for (const m of stil.matchAll(/@keyframes ([\w-]+)/g)) assert.match(m[1], /^stb-/);
  assert.ok(T.STYLES.includes('.raum.w-dach .st-dach1'));
  // Jede Klasse, die die Station dem Pika gibt, kennt das Aufräumen: CRAFT_CLS (über _roomTidy) oder _cleanup selbst
  const karte = quell('karte/stube-basteln.js');
  const gesetzt = new Set([...karte.matchAll(/p\.classList\.add\(([^)]*)\)/g)].flatMap((m) => m[1].match(/'[^']+'/g).map((s) => s.slice(1, -1))));
  const cleanup = quell('karte/lebensschleife.js');
  const cute = quell('logik/interaktion.js').match(/CUTE_CLS = \[([^\]]*)\]/)[1];
  for (const k of gesetzt) assert.ok(CRAFT_CLS.includes(k) || cleanup.includes(`'${k}'`) || cute.includes(`'${k}'`), k);
  assert.ok(gesetzt.has('crafting') && gesetzt.has('cr-au') && gesetzt.has('cr-bind'));
  // … und nichts an den Schichten vorbei an _roomTool und _roomMark, keine eigenen Zeitgeber
  assert.doesNotMatch(karte, /raumv?\.classList\.(add|remove|toggle)|setTimeout|setInterval|requestAnimationFrame/);
});
