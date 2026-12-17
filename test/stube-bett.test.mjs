// Bau von innen, Station Lesen im Bett (0.51): Ablauf von Anfang bis Ende, feste Stellen des Fensters (Kichern,
// Flackern, Gähnen, Einnicken), Abbruch an jeder Wartestelle, „Bewegung reduzieren“, Einstieg mitten ins Fenster,
// Maße (Buch und Kopf über der Decke, Beine darunter), Stil und Grafik. node --test
// Wie regen.test.mjs lädt die Datei das gebaute Bündel mit Attrappen in node, mit eigener Uhr (jetzt), Zeitgebern, die
// erst auf Zuruf laufen (klingeln), und einem Schalter für „Bewegung reduzieren“ (ruhe). Echt sind an der Karte
// _bedread mit seinen Teilen, das Gerüst des Raums (_roomIn, _roomGo, _roomTool, _roomTidy, _roomLeave) und _cleanup;
// Laufen, Springen und Sprechen schreiben nur mit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const quell = (f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

// ---------- die Welt der Karte ----------
let T = null;
let jetzt = new Date(2026, 10, 5, 19).getTime();
const ruhe = { matches: false }; // prefers-reduced-motion: Die Karte liest es einmal beim Laden und behält das Objekt
let wecker = []; // Zeitgeber der Karte, laufen erst mit klingeln()
const zufall = { wert: 0.5 }; // Math.random der Karte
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
Mathe.random = () => zufall.wert;
// Klassenliste, die mitschreibt, was je gesetzt wurde (je) und in welcher Folge (log)
class Kl {
  constructor() {
    this.s = new Set();
    this.je = new Set();
    this.log = null;
  }

  add(...k) {
    for (const x of k) {
      this.s.add(x);
      this.je.add(x);
      this.log?.push(`+${x}`);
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
class Att {
  constructor() {
    this.classList = new Kl();
    this.style = { setProperty(k, v) { this[k] = v; } };
    this.offsetWidth = 0;
    this.teile = {};
  }

  set innerHTML(v) {
    this.html = v;
  }

  querySelector(sel) {
    return (this.teile[sel] ??= new Att());
  }

  querySelectorAll() {
    return [];
  }

  setAttribute() {}

  getBoundingClientRect() {
    return { left: 0, top: 0, right: 10, bottom: 10, width: 10, height: 10 };
  }

  animate() {
    return { cancel() {} };
  }
}
vm.runInNewContext(fs.readFileSync(new URL('../pika-pet-card.js', import.meta.url), 'utf8'), {
  window: { matchMedia: () => ruhe, customCards: [] },
  document: { hidden: false, addEventListener() {}, removeEventListener() {}, createElement: () => new Att() },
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
// Alle gestellten Zeitgeber laufen lassen (zeitgesteuerte Klassen nehmen: kram, blush, mlem, Blinzeln, Ohrzucken)
const klingeln = () => {
  while (wecker.length) {
    const w = wecker.shift();
    if (!w.aus) w.fn();
  }
};

// ---------- Quelltext der Station ----------
const SRC = quell('karte/stube-bett.js');
const BED_CLS = [...SRC.match(/export const BED_CLS = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const liste = (name) => [...SRC.match(new RegExp(`const ${name} = \\[([^\\]]*)\\]`))[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const BED_ENDE = liste('BED_ENDE');
const BED_KICHER = liste('BED_KICHER');
// Was _cleanup am Pika stehen lassen darf: Blickrichtung und dass er im Raum steht …
const BLEIBT = new Set(['left', 'inroom']);
// … und bis ihr Zeitgeber läuft, Kleinigkeiten, die von selbst vergehen (rin: Er erscheint in der Tür des Raums, _roomIn; lnd: Nachwippen
// nach dem Laufen, _walkTo)
const VERGEHT = new Set(['blush', 'mlem', 'blink', 'twitch-l', 'twitch-r', 'nosey', 'rin', 'lnd']);

// ---------- Karte ohne Schleife ----------
// Geometrie wie _layout in der Vorschau (600 × 248 bzw. schmal 380 × 184); der Pika ist 0,48 H breit
const GEO = {
  breit: { W: 600, H: 248, home: 95.58, xR: 546.43, hole: { cx: 95.58, top: 170, lip: 215 } },
  schmal: { W: 380, H: 184, home: 70.91, xR: 340.26, hole: { cx: 70.91, top: 126, lip: 160 } },
};
const karte = (geo = 'breit', mehr = {}) => {
  const G = GEO[geo];
  const c = Object.create(T.PikaPetCard.prototype);
  const leer = () => {};
  const pW = G.H * 0.48;
  Object.assign(c, {
    _el: new Proxy({}, { get: (t, k) => (t[k] ??= new Att()) }),
    _g: { pW, pH: pW / 1.2, gy: G.H * 0.9, home: G.home, xR: G.xR, hole: G.hole }, _W: G.W, _H: G.H, _Hs: G.H,
    _cfg: { depth: true }, _arealKey: 'huegel', _wx: {}, _inside: false, _poseName: 'out', _lift: 0, _lane: 0, _dir: 1, _x: G.home + pW,
    log: [], spruenge: [], wege: [],
    _planNow: () => jetzt, _festNow: () => jetzt, _viewN: () => false,
    _say(t) { this.log.push(`„${t}“`); },
    _jump(k) {
      this.log.push(`Sprung ${k}`);
      this.spruenge.push(jetzt);
    },
    _mimik(m) { if (m) this.log.push(`Mimik ${m}`); },
    async _walkTo(x) {
      this.wege.push(Math.round(x));
      this.log.push(`geht ${Math.round(x)}`);
      this._x = x;
    },
    _setX(x) { this._x = x; },
    _pose(n) { this._poseName = n; },
    async _enterBurrow() {
      this._inside = true;
      this._poseName = 'hidden';
    },
    async _to(n) { this._poseName = n; },
    _freeze: leer, _bubbleRefit: leer, _bubble: leer, _tvOn: leer, _kiteAway: leer, _easelAway: leer, _apropsAway: leer, _a2Cleanup: leer,
    _mouth: leer, _giftScene: leer, _jumpIn: () => false,
    ...mehr,
  });
  c._el.pika.classList.log = c.log;
  c._el.raum.classList.log = c.log;
  wecker = [];
  return c;
};
// Fenster aus dem Tagesplan: len ms Hauptteil, feste Zahlen R je n (sonst 0,5). Ohne Angabe: kein Nickerchen, die
// Lampe flackert, er streckt sich am Ende.
const OHNE = { 3: 0.9, 5: 0.1, 6: 0.1 };
const MIT = { 3: 0.1, 4: 0.5, 5: 0.1, 6: 0.1 };
const fenster = (len = 70000, R = OHNE, start = jetzt) => ({ id: 'b7', kind: 'big', k: 7, act: 'bedread', start, end: start + T.ACT_WALK + len, r: (n) => R[n] ?? 0.5 });
class Abbruch extends Error {}
// _bedread für das Fenster S laufen lassen. Jedes Warten stellt nur die Uhr vor; stopp: bei diesem Warten (0, 1, 2 …)
// wird abgebrochen, wie es _interrupt mitten im Warten täte. bei(n, c): vor jedem Warten. Danach räumt das echte
// _cleanup auf, wie in der Schleife. → { fertig, n: Zahl der Wartestellen }
const lauf = async (c, S, { stopp = Infinity, bei = null, aufraeumen = true } = {}) => {
  let n = 0;
  c._slot = S;
  c._action = 'bedread';
  c._wait = (ms) => {
    bei?.(n, c);
    if (n++ === stopp) return Promise.reject(new Abbruch());
    jetzt += Math.max(0, ms);
    return Promise.resolve();
  };
  let fertig = true;
  try {
    await c._bedread();
  } catch (e) {
    if (!(e instanceof Abbruch)) throw e;
    fertig = false;
  }
  if (aufraeumen) c._cleanup();
  return { fertig, n };
};
const kl = (el) => [...el.classList.s];
// Aufgeräumt? Am Pika nur, was bleiben darf (vor dem Klingeln auch, was von selbst vergeht); am Raum kein Werkzeug
const sauber = (c, msg) => {
  const p = kl(c._el.pika);
  assert.deepEqual(p.filter((k) => !BLEIBT.has(k) && !VERGEHT.has(k)), [], `Pika ${msg}: ${p}`);
  for (const el of ['raum', 'raumv']) assert.deepEqual(kl(c._el[el]).filter((k) => k.startsWith('t-')), [], `.${el} ${msg}`);
  assert.equal(c._lift, 0, `keine Höhe ${msg}`);
  assert.equal(c._action, null, msg);
  klingeln();
  assert.deepEqual(kl(c._el.pika).filter((k) => !BLEIBT.has(k)), [], `Pika nach den Zeitgebern ${msg}: ${kl(c._el.pika)}`);
  for (const el of ['raum', 'raumv']) assert.deepEqual(kl(c._el[el]).filter((k) => k.startsWith('t-')), [], `.${el} nach den Zeitgebern ${msg}`);
};
const px = (c, u) => (u * c._H) / T.RU;
const plaetze = (c) => {
  const G = T.roomGeo(c._W, c._H, c._g.pW);
  return { G, bett: px(c, G.spots.bedread.x), vor: px(c, G.bed - 4) - c._g.pW * 0.46 };
};
const nach = (log, a, b) => log.indexOf(a) >= 0 && log.indexOf(b) > log.indexOf(a);

// ---------- Ablauf ----------

test('Lesen im Bett: von Anfang bis Ende – hinein, Mütze, Licht, Buch, lesen, Schluss, hinaus', async () => {
  for (const geo of ['breit', 'schmal']) {
    zufall.wert = 0.1;
    const c = karte(geo);
    const S = fenster();
    const { bett, vor } = plaetze(c);
    const haupt = [];
    const { fertig } = await lauf(c, S, {
      aufraeumen: false,
      bei: (n, k) => {
        // mitten im Hauptteil: Er sitzt mit Mütze und Buch im Bett, das Leselicht brennt, sein Buch fehlt im Brett
        if (jetzt < S.start + T.ACT_WALK + 4000 || jetzt >= S.end) return;
        haupt.push(n);
        for (const x of ['inbed', 'rcap', 'reading']) assert.ok(k._el.pika.classList.contains(x), `${x} bei Warten ${n}`);
        for (const el of ['raum', 'raumv']) for (const x of ['t-bedread', 't-buch']) assert.ok(k._el[el].classList.contains(x), `${el} ${x} bei Warten ${n}`);
        assert.ok(Math.abs(k._x - bett) < 0.01, 'am Platz im Bett');
        assert.equal(k._dir, -1, 'Blick nach links, Rücken am Kopfende');
      },
    });
    assert.equal(fertig, true);
    assert.ok(haupt.length > 10, 'Hauptteil geprüft');
    // hinein: zum Fußende hoppeln, von dort ins Bett springen, dann Mütze, Licht, Buch
    assert.deepEqual(c.wege, [Math.round(vor)], `${geo}: ein Weg, vor das Fußende`);
    assert.ok(vor + c._g.pW * 0.46 <= px(c, plaetze(c).G.bed), 'steht frei vor dem Fußende');
    const L = c.log;
    for (const [a, b] of [[`geht ${Math.round(vor)}`, 'Sprung hop1'], ['Sprung hop1', '+inbed'], ['+inbed', '+rcap'], ['+rcap', '+t-bedread'],
      ['+t-bedread', '„klick“'], ['„klick“', '+reading'], ['+reading', '+t-buch'], ['+t-buch', '+stow'], ['+stow', '+content']]) {
      assert.ok(nach(L, a, b), `${geo}: ${a} vor ${b} (${L.join(' ')})`);
    }
    assert.ok(L.includes('+kram'), 'das Buch kommt aus dem Fell (_propOn)');
    // Schluss: einer der Sätze, gestreckt, Mütze ab, hinaus
    const satz = L.filter((e) => BED_ENDE.some((s) => e === `„${s}“`));
    assert.equal(satz.length, 1, `ein Schlusssatz: ${satz}`);
    assert.ok(nach(L, '+stretch', satz[0]) && nach(L, satz[0], '+bedab'), 'strecken, Satz, Mütze ab');
    assert.equal(c.spruenge.length, 2, 'zwei Sprünge: hinein und heraus');
    assert.ok(Math.abs(c._x - vor) < 0.01, 'steht wieder am Boden vor dem Bett');
    assert.equal(c._dir, -1, 'Blick zur Tür');
    assert.ok(jetzt >= S.end && jetzt < S.end + 7000, `Schluss dauert ${jetzt - S.end} ms`);
    // Die Methode lässt ihn stehen: Die Ansicht bleibt, hinaus führt _step
    assert.equal(c._roomOn, true);
    assert.equal(c._roomPk, true);
    // Schon ohne _cleanup ist alles weg, was zur Station gehört
    for (const k of [...BED_CLS, 'reading', 'doze', 'rcap', 'content', 'stretch', 'crouch']) assert.ok(!c._el.pika.classList.contains(k), `${k} am Ende`);
    assert.deepEqual(kl(c._el.raum).filter((k) => k.startsWith('t-')), []);
    c._cleanup();
    sauber(c, `${geo}, Ende`);
    // … und _roomLeave bringt ihn hinaus
    await c._roomLeave();
    assert.equal(c._roomOn, false);
    assert.equal(c._inside, true);
    assert.ok(!c._el.raum.classList.contains('on'));
  }
});

test('Lesen im Bett: feste Stellen – Kichern, Flackern, Gähnen in dieser Folge; Kleinigkeiten würfelt das Gerät', async () => {
  const stellen = async (R, wert) => {
    zufall.wert = wert;
    const c = karte();
    const S = fenster(70000, R);
    const zeit = {};
    await lauf(c, S, {
      bei: (n, k) => {
        for (const [name, an] of [['kichern', k._el.pika.classList.contains('tickle')], ['flackern', k._el.raumv.classList.contains('t-flacker')],
          ['gaehnen', k._el.pika.classList.contains('yawning')], ['staunen', k.log.includes('Mimik awe')]]) if (an) zeit[name] ??= jetzt - S.start;
      },
    });
    return { c, S, zeit };
  };
  const { c, S, zeit } = await stellen(OHNE, 0.9);
  assert.ok(zeit.kichern < zeit.flackern && zeit.flackern < zeit.gaehnen && zeit.gaehnen < zeit.staunen, JSON.stringify(zeit));
  assert.equal(c.log.filter((e) => BED_KICHER.some((s) => e === `„${s}“`)).length, 1, 'kichert einmal');
  assert.ok(c.log.includes('„nanu?“') && c.log.includes('„*gähn*“') && c.log.includes('„oh!“'));
  assert.ok(c._el.pika.classList.je.has('bedauf'), 'schaut zur Lampe');
  assert.ok(c._el.raum.classList.je.has('t-flacker') && c._el.raumv.classList.je.has('t-flacker'));
  assert.ok(Math.abs(zeit.gaehnen - (S.end - 36000 - S.start)) < 6000, 'gähnt gut eine halbe Minute vor Schluss');
  assert.ok(!c._el.pika.classList.je.has('doze'), 'ohne Nickerchen');
  // Die Stellen hängen am Fenster, nicht am Würfel des Geräts: anderer Zufall, dieselben Zeiten (auf 6 s, die Länge
  // des längsten Wartens dazwischen)
  const z2 = (await stellen(OHNE, 0.1)).zeit;
  for (const k of Object.keys(zeit)) assert.ok(Math.abs(z2[k] - zeit[k]) < 6000, `${k}: ${zeit[k]} / ${z2[k]}`);
  // Flackern nur in manchen Fenstern
  const ruhig = await stellen({ ...OHNE, 5: 0.9 }, 0.9);
  assert.ok(!ruhig.c._el.raumv.classList.je.has('t-flacker') && !ruhig.c.log.includes('„nanu?“'));
  // Würfel: umblättern, murmeln, Ohr, blinzeln oder nichts – nie mehr als das
  for (const [wert, kl2] of [[0.1, null], [0.5, null], [0.6, 'twitch-r'], [0.7, 'blink'], [0.95, null]]) {
    const r = await stellen({ ...OHNE, 5: 0.9 }, wert);
    if (kl2) assert.ok(r.c._el.pika.classList.je.has(kl2), `${wert}: ${kl2}`);
    assert.equal(r.c.spruenge.length, 2, `${wert}: nur hinein und heraus`);
  }
});

test('Lesen im Bett: Nickerchen – er schreckt von selbst hoch, oder Streicheln weckt ihn', async () => {
  // von selbst: eine halbe Minute vor Schluss, 7 bis 12 s, dann Sprung und „!“
  zufall.wert = 0.9;
  let c = karte();
  let S = fenster(70000, MIT);
  let von = null;
  let bis = null;
  await lauf(c, S, {
    bei: (n, k) => {
      const d = k._el.pika.classList.contains('doze');
      if (d) von ??= jetzt;
      if (!d && von != null) bis ??= jetzt;
      if (d) assert.ok(k._el.pika.classList.contains('reading') && k._el.pika.classList.contains('inbed'), 'nickt über dem Buch ein');
    },
  });
  assert.ok(von != null && bis != null, 'eingenickt und wieder wach');
  assert.ok(Math.abs(von - (S.end - 30000)) < 1500, `nickt ein bei ${von - S.end}`);
  assert.ok(bis - von >= 7000 && bis - von <= 12600, `schläft ${bis - von} ms`);
  assert.ok(bis <= S.end - 17000, 'ist vor dem Schluss wieder wach');
  assert.equal(c.spruenge.length, 3, 'hinein, hochgeschreckt, heraus');
  assert.ok(nach(c.log, '+doze', '„!“') && nach(c.log, '„!“', '„wo war ich?“'), c.log.join(' '));
  sauber(c, 'nach dem Nickerchen');
  // gestreichelt (_pet nimmt die Klasse doze): Er liest weiter, ohne eigenen Sprung, bis zum Ende
  c = karte();
  S = fenster(70000, MIT);
  let geweckt = false;
  const { fertig } = await lauf(c, S, {
    bei: (n, k) => {
      if (!geweckt && k._el.pika.classList.contains('doze') && jetzt > S.end - 27000) {
        k._el.pika.classList.remove('doze');
        geweckt = true;
      }
    },
  });
  assert.equal(fertig, true);
  assert.equal(geweckt, true);
  assert.equal(c.spruenge.length, 2, 'kein Hochschrecken: hinein und heraus');
  assert.ok(!c.log.includes('„!“') && c.log.includes('„wo war ich?“'));
  sauber(c, 'geweckt');
});

// ---------- Abbruch ----------

test('Lesen im Bett: an jeder Wartestelle abgebrochen bleibt nach _cleanup nichts an Pika, .raum und .raumv', async () => {
  const faelle = [
    ['ohne Nickerchen', OHNE, {}, false],
    ['mit Nickerchen', MIT, {}, false],
    ['ohne Strecken, ohne Flackern', { 3: 0.9, 5: 0.9, 6: 0.9 }, {}, false],
    ['Bewegung reduzieren', MIT, {}, true],
    ['Einstieg mitten ins Fenster', MIT, { _jumpIn: () => true }, false],
  ];
  let gesamt = 0;
  for (const [name, R, mehr, calm] of faelle) {
    for (const wert of [0.1, 0.5, 0.62, 0.7, 0.95]) {
      ruhe.matches = calm;
      zufall.wert = wert;
      const t0 = jetzt;
      const voll = await lauf(karte('breit', mehr), fenster(70000, R));
      assert.equal(voll.fertig, true, name);
      assert.ok(voll.n > 25, `${name}: ${voll.n} Wartestellen`);
      for (let i = 0; i < voll.n; i++) {
        jetzt = t0;
        const c = karte(i % 2 ? 'schmal' : 'breit', mehr);
        const r = await lauf(c, fenster(70000, R), { stopp: i });
        assert.equal(r.fertig, false, `${name}, Abbruch ${i}`);
        sauber(c, `${name}, Zufall ${wert}, Abbruch bei Warten ${i} von ${voll.n}`);
        // Die Ansicht bleibt (hinaus führt _step); stand er schon im Raum, bringt _roomLeave ihn zur Tür
        if (c._roomOn) {
          c._wait = async () => {};
          await c._roomLeave();
          assert.equal(c._roomOn, false);
          sauber(c, `${name}, nach _roomLeave`);
        }
        gesamt++;
      }
    }
  }
  ruhe.matches = false;
  assert.ok(gesamt > 500, `${gesamt} Abbrüche geprüft`);
});

test('Lesen im Bett: Alles, was die Station je an den Pika hängt, kennt das Aufräumen', async () => {
  // Was _cleanup von sich aus abnimmt (Liste all, ACT_CLS, CUTE_CLS) oder _roomTidy (BED_CLS) oder ein Zeitgeber
  const leben = quell('karte/lebensschleife.js');
  const all = [...leben.match(/const all = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const cute = [...quell('logik/interaktion.js').match(/const CUTE_CLS = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const kennt = new Set([...all, ...T.ACT_CLS, ...cute, ...BED_CLS, ...BLEIBT, ...VERGEHT]);
  for (const [R, calm, mehr] of [[OHNE, false, {}], [MIT, false, {}], [MIT, true, {}], [MIT, false, { _jumpIn: () => true }]]) {
    for (const wert of [0.1, 0.5, 0.62, 0.7]) {
      ruhe.matches = calm;
      zufall.wert = wert;
      const c = karte('breit', mehr);
      await lauf(c, fenster(70000, R));
      const fremd = [...c._el.pika.classList.je].filter((k) => !kennt.has(k));
      assert.deepEqual(fremd, [], `unbekannte Klassen am Pika: ${fremd}`);
      // am Raum nur über _roomTool: t-bedread und die Zusätze
      for (const el of ['raum', 'raumv']) {
        const t = [...c._el[el].classList.je].filter((k) => !['on', 'cut'].includes(k));
        assert.deepEqual(t.filter((k) => !['t-bedread', 't-buch', 't-flacker'].includes(k)), [], `.${el}: ${t}`);
      }
    }
  }
  ruhe.matches = false;
  // Jede eigene Haltung, die der Quelltext setzt, steht in BED_CLS, und jede aus BED_CLS hat ihren Stil
  const gesetzt = new Set([...SRC.matchAll(/classList\.(?:add|toggle|remove)\(([^)]*)\)/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1])));
  for (const k of gesetzt) assert.ok(kennt.has(k), `${k} kennt das Aufräumen nicht`);
  for (const k of BED_CLS) {
    assert.ok(gesetzt.has(k), `${k} wird gesetzt`);
    assert.ok(T.STYLES.includes(`.pika.${k}`), `Stil für ${k}`);
  }
  // keine eigenen Zeitgeber, keine Höhe über _lift (im Code; die Kommentare dürfen davon sprechen)
  assert.doesNotMatch(SRC.replace(/\/\/.*$/gm, ''), /setTimeout|setInterval|requestAnimationFrame|_lift\b|_hopTo/);
});

// ---------- Bewegung reduzieren, Einstieg ----------

test('Lesen im Bett: mit „Bewegung reduzieren“ kein Sprung, kein Flackern – er sitzt einfach drin', async () => {
  ruhe.matches = true;
  try {
    for (const R of [MIT, OHNE]) {
      zufall.wert = 0.9;
      const c = karte();
      const S = fenster(70000, R);
      const { bett } = plaetze(c);
      const { fertig } = await lauf(c, S, { aufraeumen: false });
      assert.equal(fertig, true);
      assert.equal(c.spruenge.length, 0, 'kein Sprung, auch nicht beim Hochschrecken');
      for (const k of ['bedhop', 'bedab', 'bedauf', 'tickle', 'stretch', 'crouch']) assert.ok(!c._el.pika.classList.je.has(k), `${k} nie gesetzt`);
      for (const el of ['raum', 'raumv']) assert.ok(!c._el[el].classList.je.has('t-flacker'), 'kein Flackern');
      assert.ok(!c.log.includes('„nanu?“'));
      // Er geht ans Bett (_roomGo) und sitzt drin; Mütze, Licht und Buch kommen trotzdem nacheinander
      assert.deepEqual(c.wege, [Math.round(bett)]);
      for (const [a, b] of [['+inbed', '+rcap'], ['+rcap', '+t-bedread'], ['+t-bedread', '+reading']]) assert.ok(nach(c.log, a, b), `${a} vor ${b}`);
      assert.equal(c._el.pika.classList.je.has('doze'), R === MIT, 'das Nickerchen bleibt (geschlossene Augen, zzz stehen still)');
      // am Ende steht er am Boden, ohne Mütze und Versatz
      for (const k of ['inbed', 'rcap', 'reading', 'doze']) assert.ok(!c._el.pika.classList.contains(k), k);
      assert.ok(c.log.some((e) => BED_ENDE.some((s) => e === `„${s}“`)), 'der Schlusssatz bleibt');
      c._cleanup();
      sauber(c, 'ruhig');
    }
  } finally {
    ruhe.matches = false;
  }
});

test('Lesen im Bett: Einstieg mitten ins Fenster – er sitzt gleich lesend im Bett, Vergangenes bleibt aus', async () => {
  zufall.wert = 0.9;
  const c = karte('breit', { _jumpIn: () => true, _inside: true, _poseName: 'hidden' });
  const { bett } = plaetze(c);
  // 40 s nach Beginn des Hauptteils von 70 s: Kichern und Flackern sind vorbei, Gähnen und Nickerchen kommen noch
  const S = fenster(70000, MIT, jetzt - T.ACT_WALK - 40000);
  let erstes = null;
  const { fertig } = await lauf(c, S, {
    bei: (n, k) => {
      if (n) return;
      erstes = { pika: kl(k._el.pika), raum: kl(k._el.raum), raumv: kl(k._el.raumv), x: k._x, dir: k._dir, log: [...k.log] };
    },
  });
  assert.equal(fertig, true);
  for (const k of ['inroom', 'inbed', 'rcap', 'reading', 'left']) assert.ok(erstes.pika.includes(k), `${k} sofort: ${erstes.pika}`);
  for (const el of ['raum', 'raumv']) for (const k of ['on', 'cut', 't-bedread', 't-buch']) assert.ok(erstes[el].includes(k), `${el} ${k} sofort`);
  assert.ok(Math.abs(erstes.x - bett) < 0.01);
  assert.equal(erstes.dir, -1);
  assert.ok(!erstes.log.some((e) => e.startsWith('Sprung') || e.startsWith('geht') || e.startsWith('„')), `ohne Weg, Sprung, Satz: ${erstes.log}`);
  // kein Hervorkramen (das Buch ist einfach da), kein „klick“, nichts von vorhin
  assert.ok(!c._el.pika.classList.je.has('kram'));
  assert.ok(!c.log.includes('„klick“') && !c.log.includes('„nanu?“') && !c.log.some((e) => BED_KICHER.some((s) => e === `„${s}“`)), c.log.join(' '));
  assert.ok(c.log.includes('„*gähn*“') || c._el.pika.classList.je.has('doze'), 'was noch kommt, kommt');
  assert.ok(c._el.pika.classList.je.has('doze'));
  // hinaus wie sonst: Sprung vors Fußende
  assert.ok(Math.abs(c._x - plaetze(c).vor) < 0.01);
  sauber(c, 'Einstieg');
  // Einstieg mitten ins Nickerchen: Er schläft gleich
  const d = karte('breit', { _jumpIn: () => true });
  const S2 = fenster(70000, { ...MIT, 4: 0.9 }, jetzt - T.ACT_WALK - 70000 + 27000);
  let schlaeft = null;
  await lauf(d, S2, { bei: (n, k) => { if (n === 0) schlaeft = k._el.pika.classList.contains('doze'); } });
  assert.equal(schlaeft, true);
  sauber(d, 'Einstieg im Nickerchen');
});

test('Lesen im Bett: spät dran (nach einem Abbruch wieder hinein) – kurz lesen, dann der Schluss, nichts Verpasstes', async () => {
  zufall.wert = 0.9;
  const c = karte();
  // noch 12 s Hauptteil
  const S = fenster(70000, MIT, jetzt - T.ACT_WALK - 58000);
  const { fertig } = await lauf(c, S);
  assert.equal(fertig, true);
  assert.equal(c.spruenge.length, 2);
  assert.ok(!c._el.pika.classList.je.has('doze') && !c.log.includes('„*gähn*“') && !c.log.includes('„nanu?“'), c.log.join(' '));
  assert.ok(c.log.some((e) => BED_ENDE.some((s) => e === `„${s}“`)));
  assert.ok(jetzt < S.end + 7000);
  sauber(c, 'spät');
});

// ---------- Maße, Stil, Grafik ----------

test('Lesen im Bett: Buch und Kopf liegen über der Decke, die Decke verdeckt die Beine, das Brett hängt über der Mütze', () => {
  const lift = Number(T.STYLES.match(/\.pika\.inbed \.depth \{ transform: translateY\(calc\(var\(--ph\) \* -(0?\.\d+)\)\)/)[1]);
  assert.ok(lift > 0.05 && lift < 0.3);
  // alle Kartengrößen: breit, schmal, sehr schmal (Raum mindestens 1,5 H breit), hoch, sehr breit
  for (const [W, H] of [[600, 248], [380, 184], [250, 184], [320, 248], [1000, 200]]) {
    const hE = Math.min(H, W / 1.5);
    const G = T.roomGeo(Math.max(W, hE * 1.5), hE, hE * 0.48);
    const DY = Math.round(T.ROOM_GY - 218);
    const hinten = T.roomBack(G);
    const vorn = T.roomFront(G);
    const m = (re, s) => s.match(re).slice(1).map(Number);
    // Decke (Pfad in bettVorn: links unten 213, Oberkante 190), Brett, Matratze: Möbel-Koordinaten + DY
    const [deckeU, deckeO] = m(/<path d="M4 (\d+) V\d+ Q4 (\d+) 13 \d+ H/, vorn).map((v) => v + DY);
    const [brett] = m(/<rect x="8" y="(\d+)" width="50" height="4"/, hinten).map((v) => v + DY);
    const [matr] = m(/<rect x="3" y="(\d+)" width="\d+" height="14"/, hinten).map((v) => v + DY);
    // Pika-Grafik (120 × 100, Füße bei 90,5) im Raum: y in Einheiten, im Bett um lift · ph gehoben
    const y = (v) => G.top + (v / 100) * G.ph - lift * G.ph;
    const msg = `${W} × ${H}`;
    assert.ok(Math.abs(G.pw - 119.04) < 0.01, `${msg}: Der Pika ist im Raum immer gleich groß`);
    assert.ok(y(75.2) < deckeO, `${msg}: Buch (unten ${y(75.2).toFixed(1)}) über der Decke (${deckeO})`);
    assert.ok(y(78.2) < deckeO + 1.5, `${msg}: auch das gesunkene Buch (doze)`);
    assert.ok(y(60) < deckeO - 12, `${msg}: Kopf über der Decke`);
    assert.ok(y(87) > deckeO && y(94.6) < deckeU + 1, `${msg}: Füße (${y(87).toFixed(1)}–${y(94.6).toFixed(1)}) unter der Decke (${deckeO}–${deckeU})`);
    assert.ok(Math.abs(y(90.5) - (matr + 7)) < 6, `${msg}: Er sitzt auf der Matratze (${matr}), Füße bei ${y(90.5).toFixed(1)}`);
    // Mütze (Zipfel bis y 0, Bommel bis 4,8) unter dem Brett samt Haltern (4 + 4), Brett und Bücher in der Höhle
    assert.ok(y(1) > brett + 8, `${msg}: Mütze (${y(1).toFixed(1)}) unter dem Brett (${brett + 8})`);
    assert.ok(brett - 17 > 54 + DY + 20, `${msg}: Bücher unter der Decke der Höhle`);
    // Er sitzt ganz im Bett, mit dem Rücken am Kopfende; vor dem Fußende steht er frei
    const x = G.spots.bedread.x;
    assert.ok(x - G.pw / 2 >= G.bed && x + G.pw / 2 <= G.bed + G.bedW, `${msg}: im Bett`);
    assert.ok(G.bed - 4 - G.pw * 0.46 - G.pw / 2 > 12, `${msg}: Platz vor dem Fußende`);
    for (const s of [hinten, vorn]) assert.doesNotMatch(s, /NaN|undefined/);
  }
});

test('Lesen im Bett: Grafik und Stil – Leselicht, Zugschnur, Buch im Brett; nichts flackert mit „Bewegung reduzieren“', () => {
  const G = T.roomGeo(600, 248, 119.04);
  const hinten = T.roomBack(G);
  const vorn = T.roomFront(G);
  assert.equal(hinten.match(/class="st-buch"/g).length, 1, 'ein Buch im Brett ist seins');
  assert.match(hinten, /class="st-buch"[^>]*fill="#d9534f"/, 'das rote, wie das in seinen Pfoten');
  for (const k of ['st-birne2', 'st-zug', 'st-birne']) assert.equal(hinten.match(new RegExp(`class="${k}"`, 'g')).length, 1, k);
  assert.equal(vorn.match(/class="st-lese"/g).length, 1);
  assert.ok(!hinten.includes('st-lese'), 'der Schein des Leselichts liegt nur vorn');
  // Decke und Fußende stehen hinten bei den Möbeln und ein zweites Mal vorn (.st-bettv, mit der Dunkelheit des Raums)
  const decke = /<path d="M4 213 V198 Q4 190 13 190 H108 Q117 190 117 198 V213Z" fill="#7fb3d5"/g;
  const fuss = /<rect x="-3" y="174" width="11" height="42" rx="5"/g;
  for (const s of [hinten, vorn]) {
    assert.equal(s.match(decke).length, 1);
    assert.equal(s.match(fuss).length, 1);
  }
  assert.match(vorn, /<g class="st-bettv" transform="translate\([\d.]+ 0\)">/);
  assert.ok(!hinten.includes('st-bettv'));
  assert.equal(vorn.match(/class="st-dunkel"/g).length, 1);
  assert.ok(vorn.indexOf('st-bettv') < vorn.indexOf('class="st-dunkel"') && vorn.indexOf('class="st-dunkel"') < vorn.indexOf('st-lese'));
  assert.equal(vorn.match(/class="st-lampe"/g).length, 1);
  assert.match(vorn, /class="st-lese"[^>]*fill="url\(#st-lampe\)"/);
  assert.match(vorn, /<radialGradient id="st-lampe">/);
  const S = T.STYLES;
  // Werkzeug-Klassen, die das Skript setzt, haben ihren Stil
  for (const k of ['.raumv.t-bedread .st-lese', '.raum.t-bedread .st-birne2', '.raum.t-buch .st-buch', '.raumv.t-flacker .st-lampe']) assert.ok(S.includes(k), k);
  for (const z of [...SRC.matchAll(/_roomTool\('bedread'((?:, '[a-z]+')*)\)/g)].flatMap((x) => [...x[1].matchAll(/'([a-z]+)'/g)].map((y) => y[1]))) {
    assert.ok(S.includes(`.t-${z} `), `Stil für t-${z}`);
  }
  // Die Decke liegt nur vor ihm, solange er im Bett sitzt: nicht am Boden (nach einem Abbruch steht er vor dem Bett),
  // nicht im Sprung. Ohne Ebenen-Trick am Pika (seine Ebene setzt _pikaZ).
  assert.match(S, /\.st-bettv \{ visibility: hidden; \}\s+\.pika\.inbed:not\(\.bedhop\) ~ \.raumkreis \.st-bettv \{ visibility: visible; \}/);
  assert.doesNotMatch(quell('stil/stube-bett.js'), /z-index|!important/);
  const bau = quell('karte/aufbau.js');
  assert.ok(bau.indexOf('<div class="pika"') > 0 && bau.indexOf('<div class="pika"') < bau.indexOf('<div class="raumv">'), '.raumv folgt im DOM auf den Pika');
  // Sprech-Ebene rückt mit hoch; der Schatten bleibt auch im Sprung weg
  assert.match(S, /\.pika\.inbed ~ \.psay \.anchor \{ top: 6%; \}/);
  assert.match(S, /\.pika\.inbed \.shadow \{ visibility: hidden; \}/);
  // Bewegung reduzieren: Flackern, Zugschnur, fliegende Mütze ruhen
  const red = S.slice(S.lastIndexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(red, /\.raumv\.t-flacker \.st-lampe, \.raumv\.t-flacker \.st-lese, \.raum\.t-flacker \.st-birne2, \.raum\.t-bedread \.st-zug \{ animation: none; \}/);
  assert.match(red, /\.pika\.bedab:not\(\.fest-xmas\) \.cap \{ display: none; animation: none; \}/);
  // Die Dauer kommt aus ACT_LEN: 60 bis 110 s
  assert.equal(T.ACT_LEN.bedread(() => 0), 60000);
  assert.equal(T.ACT_LEN.bedread(() => 1), 110000);
});
