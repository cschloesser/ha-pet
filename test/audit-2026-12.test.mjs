// Tests für 0.49.2 (Audit vom Dezember 2026): Anhalten im Lauf (_freeze), Vogelhäuschen und Laterne neben Ostereiern
// und Raketenstäben, „Frohes Neues!“ nur einmal, geplatzte Seifenblasen, nachgewachsene Blumen, Saugroboter und
// Zeitgeber an der abgehängten Karte, „plopp!“ am oberen Rand, Sprechblase am Start und am Ziel. node --test
//
// Wie gold.test.mjs lädt die Datei das gebaute Bündel mit ein paar Attrappen in node: eigene Uhr (jetzt), Zeitgeber, die
// mit der Uhr laufen (vor), ein fester Zufall (zufall) und Elemente ohne Browser (El). Dazu getComputedStyle und
// DOMMatrixReadOnly, soweit _liveX und _liveLift sie brauchen: Gelesen wird die Lage, die im Stil des Elements steht;
// mitten in einer Überblendung stellt der Test sie mit el.lebend. Die Methoden der Karte laufen an einer Attrappe
// (Object.create(Prototyp)); echt ist jeweils, was der Test prüft, stillgelegt, was drumherum zeichnet oder spricht.
//
// Jeder Test hält einen Fehler fest, den es bis 0.49.1 gab. Zum Nachprüfen gegen ein älteres Bündel:
//   git show 4f77b34:pika-pet-card.js > alt.js   (in der Bash, nicht in der PowerShell)
//   PIKA_BUNDLE=/Pfad/zu/alt.js node --test test/audit-2026-12.test.mjs
// Was dabei grün bleibt, ist im Namen des Tests mit „(Absicherung)“ gekennzeichnet: Es galt schon vorher und soll so bleiben.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { LANE_DY } from '../src/logik/einstellungen.js';

const src = fs.readFileSync(process.env.PIKA_BUNDLE || new URL('../pika-pet-card.js', import.meta.url), 'utf8');
const quell = (f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

// ---------- die Welt der Karte ----------
let T = null;
const MITTAG = new Date(2026, 6, 14, 14).getTime(); // ein Julinachmittag
let jetzt = MITTAG;
let wecker = []; // { fn, at, aus }: Zeitgeber der Karte, laufen mit vor()
const zufall = { wert: 0.5 }; // Math.random der Karte: fester Wert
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

// Ein Element, soweit die geprüften Wege es anfassen. weg: mit remove() aus dem Bild genommen (es bleibt in kinder des
// Elternteils stehen, damit der Test es noch findet). lebend: die Lage mitten in einer Überblendung (wie transform im
// Stil), solange gesetzt, liest getComputedStyle sie statt des Ziels. kasten: was getBoundingClientRect liefert.
class El {
  constructor(tag = 'div') {
    this.tag = tag;
    this.cls = new Set();
    this.classList = {
      add: (...k) => k.forEach((x) => this.cls.add(x)), remove: (...k) => k.forEach((x) => this.cls.delete(x)),
      contains: (k) => this.cls.has(k), toggle: (k, an) => ((an ?? !this.cls.has(k)) ? this.cls.add(k) : this.cls.delete(k)),
    };
    this.style = {
      setProperty(n, v) {
        this[n] = v;
      },
      removeProperty(n) {
        delete this[n];
      },
    };
    this.dataset = {};
    this.kinder = [];
    this.hoerer = {};
    this.flug = []; // Animationen (animate)
    this.weg = false;
    this.parentElement = null;
    this.offsetLeft = 0;
    this.offsetWidth = 0;
    this.lebend = null;
    this.kasten = null;
    this.innerHTML = '';
    this.textContent = '';
  }

  set className(v) {
    this.cls = new Set(String(v).split(/\s+/).filter(Boolean));
  }

  get className() {
    return [...this.cls].join(' ');
  }

  get isConnected() {
    return !this.weg;
  }

  // (die Seifenblase hängt ihren Tipp an das <i> darin)
  get firstChild() {
    return (this.erstes ??= Object.assign(new El('i'), { parentElement: this }));
  }

  querySelector() {
    return (this.unter ??= new El());
  }

  querySelectorAll() {
    return [];
  }

  appendChild(k) {
    this.kinder.push(k);
    k.parentElement = this;
    return k;
  }

  remove() {
    this.weg = true;
  }

  setAttribute() {}

  addEventListener(k, f) {
    this.hoerer[k] = f;
  }

  getBoundingClientRect() {
    return this.kasten ?? { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
  }

  // Web Animations, soweit die Seifenblase sie braucht: Zustand wie playState, rufe: was die Karte der Reihe nach rief.
  // ende() lässt sie auslaufen (finished erfüllt sich), wie finish().
  animate(kf, opt) {
    const a = { kf, opt, zustand: 'running', currentTime: 0, rufe: [] };
    a.finished = new Promise((ja) => {
      a.ende = () => {
        a.zustand = 'finished';
        ja();
      };
    });
    a.pause = () => {
      a.rufe.push('pause');
      a.zustand = 'paused';
    };
    a.finish = () => {
      a.rufe.push('finish');
      a.ende();
    };
    a.cancel = () => {
      a.rufe.push('cancel');
      a.zustand = 'idle';
    };
    this.flug.push(a);
    return a;
  }
}

// „translate(Xpx, Ypx) …“ → [X, Y]; ohne Angabe [0, 0]
const lage = (t) => {
  const m = /translate\(\s*(-?[\d.]+)px,\s*(-?[\d.]+)px\)/.exec(t || '');
  return m ? [Number(m[1]), Number(m[2])] : [0, 0];
};
const DOK = { hidden: false, addEventListener() {}, removeEventListener() {}, createElement: (tag) => new El(tag) };
vm.runInNewContext(src, {
  window: { matchMedia: () => ({ matches: false }), customCards: [] },
  document: DOK,
  HTMLElement: class {},
  customElements: { get: () => null, define() {} },
  console: { info() {}, log() {}, warn() {}, debug() {} },
  setTimeout: (fn, ms) => {
    const w = { fn, at: jetzt + Math.max(0, Number(ms) || 0), aus: false };
    wecker.push(w);
    return w;
  },
  clearTimeout: (w) => {
    if (w && typeof w === 'object') w.aus = true;
  },
  setInterval: () => 0, clearInterval() {}, queueMicrotask, Date: Uhr, Math: Mathe, JSON, Promise, Intl, AbortController, performance,
  getComputedStyle: (el) => ({ transform: el.lebend ?? el.style.transform ?? 'none' }),
  DOMMatrixReadOnly: class {
    constructor(t) {
      [this.m41, this.m42] = lage(t);
    }
  },
  __pikaTest: (x) => (T = x),
}, { filename: 'pika-pet-card.js' });
const P = T.PikaPetCard.prototype;

// Zeitgeber, die gerade gestellt sind (nicht gelöscht, nicht abgelaufen). Ein gelöschter behält in der Karte seine
// Kennung (this._sigVacT, el._goldT …): Gezählt wird darum hier, nicht am Feld.
const offen = () => wecker.filter((w) => !w.aus);
// Promise-Ketten zu Ende laufen lassen (das finally von _sigRide, finished der Seifenblase)
const atmen = () => new Promise((r) => { setImmediate(r); });
// Uhr um ms vorstellen und alle Zeitgeber laufen lassen, die bis dahin fällig sind (der Reihe nach)
const vor = async (ms = 0) => {
  const ziel = jetzt + ms;
  for (;;) {
    await atmen();
    wecker = wecker.filter((w) => !w.aus);
    let h = null;
    for (const w of wecker) if (w.at <= ziel && (!h || w.at < h.at)) h = w;
    if (!h) break;
    h.aus = true;
    jetzt = Math.max(jetzt, h.at);
    h.fn();
  }
  jetzt = ziel;
  await atmen();
};

// ---------- Karte ohne Szene ----------
const leer = () => {};
// Geometrie wie _layout bei 600 × 248 (Hügel). Jede Karte beginnt mit leerer Uhr: keine Zeitgeber, Zufall 0,5.
const karte = (felder = {}, start = MITTAG) => {
  jetzt = start;
  wecker = [];
  zufall.wert = 0.5;
  const c = Object.create(P);
  Object.assign(c, {
    _el: new Proxy({}, { get: (t, k) => (t[k] ??= new El()) }),
    _cfg: { depth: true, gifts: true, signals: {} }, _W: 600, _H: 248, _Hs: 248, _x: 300, _dir: 1, _lift: 0, _lane: 0,
    _g: { gy: 210, pW: 119, pH: 99, hayL: 182, hayR: 222, hay: 202, stash: true, home: 96, xR: 546, fMin: 0.43, fMax: 0.72,
      rock: { l: 441, w: 150, ku: 1.5, cx: 516 }, hole: { l: 70, r: 121, cx: 96, top: 161 } },
    _ac: new AbortController(), _attached: true, _asleep: false, _inside: false, _action: null, _next: null,
    _wx: {}, _wind: 0, _flowers: [], _foods: [],
    _away: () => false, _haNow: () => jetzt, _urlaubFern: () => false, _urlaubOn: () => false,
    ...felder,
  });
  return c;
};

// ---------- 1. Anhalten im Lauf (_freeze) ----------

// Was _cleanup und _step außer dem Anhalten anfassen: stillgelegt. Nach dem Herunter-vom-Stein fragt _step als Nächstes
// nach frischem Kaffee: Hier gibt es immer welchen, der Schritt endet also mit 'coffee', wenn er nicht vorher abbiegt.
const SCHRITT = () => {
  const ruf = [];
  return {
    ruf,
    _tvOn: leer, _kiteAway: leer, _easelAway: leer, _apropsAway: leer, _a2Cleanup: leer, _giftScene: leer,
    _urlaubNext: () => null, _sigDoorExpire: leer, _coffeeDue: () => true,
    _run(a) {
      ruf.push(a);
    },
  };
};
// Höhe über der Bodenlinie, die im Stil des Pikas steht (px)
const hoehe = (c) => 0 - lage(c._el.pika.style.transform)[1];
// Der Pika steckt mitten in der Überblendung: Mitte bei x, e px über der Bodenlinie
const unterwegs = (c, x, e) => {
  c._el.pika.lebend = `translate(${(x - c._g.pW / 2).toFixed(1)}px, ${(-e).toFixed(1)}px)`;
};

test('Anhalten im Lauf: Auf der hinteren Spur bleibt kein Rundungsrest als Höhe stehen, der nächste Schritt schickt ihn nicht zum Stein', async () => {
  for (const H of [248, 184]) {
    // Die Spurhöhe steht mit einer Nachkommastelle im Stil und ist dort größer als gerechnet (18.6 gegen 18.599999999999998)
    assert.ok(Number((H * LANE_DY).toFixed(1)) > H * LANE_DY, `Vorbedingung: ${H} × ${LANE_DY} rundet nach oben`);
    const c = karte({ _H: H, _Hs: H, ...SCHRITT() });
    c._lane = 1;
    c._setX(300);
    assert.equal(hoehe(c), Number((H * LANE_DY).toFixed(1)), 'er steht auf der hinteren Spur');
    assert.equal(c._liveLift(), hoehe(c));
    c._freeze();
    assert.equal(c._lift, 0, `H ${H}: keine eigene Höhe`);
    assert.equal(c._lane, 1, 'bleibt auf der hinteren Spur');
    assert.equal(hoehe(c), Number((H * LANE_DY).toFixed(1)), 'und steht dort wie vorher');
    assert.ok(c._el.pika.cls.has('lane1'));
    // Der echte Weg: im Lauf unterbrochen, _cleanup hält ihn an, der nächste Schritt biegt nicht zu hopDown ab
    c._el.pika.classList.add('walking');
    c._cleanup();
    assert.equal(c._lift, 0);
    assert.ok(!c._el.pika.cls.has('walking'));
    await c._step();
    assert.deepEqual(c.ruf, ['coffee'], `H ${H}: kein hopDown`);
  }
});

test('Anhalten im Lauf: Mitten im Spurwechsel bei 35 % der Spurhöhe steht er vorn am Boden, ohne Resthöhe', async () => {
  // spur: wohin der Wechsel gerade führt (_walkTo setzt die Spur gleich beim Losgehen)
  for (const H of [248, 184]) {
    for (const spur of [1, 0]) {
      const c = karte({ _H: H, _Hs: H, ...SCHRITT() });
      c._lane = spur;
      c._setX(380);
      unterwegs(c, 340, 0.35 * H * LANE_DY);
      c._el.pika.classList.add('walking');
      c._cleanup();
      assert.equal(c._lift, 0, `H ${H}, Spur ${spur}: keine Resthöhe`);
      assert.equal(c._lane, 0, 'die vordere Spur ist näher');
      assert.equal(c._x, 340, 'bleibt, wo er gerade ist');
      assert.equal(c._el.pika.style.transition, 'none');
      c._el.pika.lebend = null;
      assert.equal(hoehe(c), 0);
      assert.ok(!c._el.pika.cls.has('lane1'));
      await c._step();
      assert.deepEqual(c.ruf, ['coffee'], `H ${H}, Spur ${spur}: kein hopDown`);
    }
  }
});

test('Anhalten im Lauf (Absicherung): bei 80 % hinten ohne Höhe, auf dem Stein bleibt die Höhe, ohne depth bleibt alles bei 0', () => {
  for (const spur of [1, 0]) {
    const c = karte();
    c._lane = spur;
    c._setX(380);
    unterwegs(c, 340, 0.8 * c._H * LANE_DY);
    c._freeze();
    assert.deepEqual([c._lane, c._lift, c._x], [1, 0, 340], `Spur ${spur}`);
  }
  // auf dem Stein (und im Sprung dorthin): Die Höhe ist seine eigene
  const s = karte({ _lift: 40 });
  s._setX(516);
  assert.equal(hoehe(s), 40);
  s._freeze();
  assert.deepEqual([s._lift, s._lane], [40, 0]);
  unterwegs(s, 480, 25);
  s._freeze();
  assert.deepEqual([s._lift, s._lane, s._x], [25, 0, 480]);
  // ohne depth gibt es keine Spur
  const o = karte({ _cfg: { depth: false } });
  o._setX(300);
  o._freeze();
  assert.deepEqual([o._lift, o._lane, hoehe(o)], [0, 0, 0]);
});

// ---------- 2. Vogelhäuschen und Laterne neben Ostereiern und Raketenstäben ----------

test('Vogelhäuschen: Ostereier und Raketenstäbe an seinem Platz sperren ihn nicht, Kürbis, Stiefel, Baum und Kuchen weiterhin', () => {
  const c = karte();
  const F = c._a2FeederPos();
  assert.equal(c._a2FeederRoom(), true, 'Vorbedingung: ohne Deko ist Platz');
  const dort = { x: F.x, l: F.x - 10, top: 190, w: 20, h: 20 };
  for (const name of ['egg0', 'egg3', 'stick0', 'stick2']) {
    c._festPos = { [name]: dort };
    assert.equal(c._a2FeederRoom(), true, name);
  }
  c._festPos = { egg0: dort, egg1: dort, stick0: dort };
  assert.equal(c._a2FeederRoom(), true, 'auch mehrere');
  for (const name of ['pumpkin', 'boot', 'tree', 'cake']) {
    c._festPos = { [name]: dort };
    assert.equal(c._a2FeederRoom(), false, name);
    // … und ein Ei daneben ändert daran nichts
    c._festPos = { egg0: dort, [name]: dort };
    assert.equal(c._a2FeederRoom(), false, `${name} mit Ei`);
  }
  // Deko woanders stört nicht
  c._festPos = { tree: { ...dort, l: 60 } };
  assert.equal(c._a2FeederRoom(), true);
});

test('Laterne: Ostereier und Raketenstäbe am Platz neben der Tür verdrängen sie nicht, ein Kürbis schon', () => {
  const c = karte();
  const S = c._a2LanternSpot();
  assert.ok(S.x > c._g.hole.r, 'Vorbedingung: rechts neben der Tür');
  const dort = { x: S.x, l: S.x - 10, top: 190, w: 20, h: 20 };
  for (const name of ['egg0', 'egg4', 'stick0', 'stick1']) {
    c._festPos = { [name]: dort };
    assert.equal(c._a2LanternSpot().x, S.x, name);
  }
  for (const name of ['pumpkin', 'boot', 'tree', 'cake']) {
    c._festPos = { egg0: dort, [name]: dort };
    assert.ok(c._a2LanternSpot().x < c._g.hole.l, `${name}: links der Tür`);
  }
});

// ---------- 3. Feuerwerk: „Frohes Neues!“ nur beim ersten Zuschauen im neuen Jahr ----------

// Die Karte schaut dem Feuerwerk zu. Das Warten stellt die Uhr vor (Date.now und die Uhr von HA sind dieselbe).
// → einmal(): ein Durchlauf von _festFireworks, liefert, wann er „Frohes Neues!“ gesagt hat
const feuerwerk = (start, wert) => {
  const gesagt = [];
  const c = karte({
    _fest: { fireworks: true }, _x: 200,
    _walkTo: async () => {}, _face(d) {
      this._dir = d;
    }, _happy: leer,
    _say: (t) => gesagt.push([jetzt, t]),
    _wait: async (ms) => {
      jetzt += Math.max(0, ms);
    },
  }, start);
  zufall.wert = wert;
  return {
    c, gesagt,
    async einmal() {
      const n = gesagt.length;
      await c._festFireworks();
      return gesagt.slice(n).filter(([, t]) => t === 'Frohes Neues!').map(([t]) => t);
    },
  };
};

test('Feuerwerk nach Mitternacht: Er gratuliert beim ersten Durchlauf (zu Beginn, höchstens noch einmal mittendrin), in weiteren derselben Nacht nie wieder', async () => {
  const start = new Date(2027, 0, 1, 0, 10).getTime();
  // Zufall 0,3: In jeder Runde der Schleife wäre „noch einmal gratulieren“ dran
  const A = feuerwerk(start, 0.3);
  assert.equal((await A.einmal()).length, 2, 'erster Durchlauf: zu Beginn und einmal mittendrin');
  for (let i = 2; i <= 6; i++) assert.deepEqual(await A.einmal(), [], `${i}. Durchlauf`);
  assert.equal(A.gesagt.filter(([, t]) => t !== 'Frohes Neues!').length, 5, 'er staunt weiter, nur ohne Glückwunsch');
  // Zufall 0,9: mittendrin sagt er nichts
  const B = feuerwerk(start, 0.9);
  assert.equal((await B.einmal()).length, 1, 'erster Durchlauf: zu Beginn');
  for (let i = 2; i <= 4; i++) assert.deepEqual(await B.einmal(), [], `${i}. Durchlauf`);
  // nach einem Jahr an derselben Karte (Wandtablet ohne Neuladen) wieder
  jetzt = new Date(2028, 0, 1, 0, 5).getTime();
  assert.equal((await B.einmal()).length, 1, 'im nächsten Jahr wieder');
  assert.deepEqual(await B.einmal(), []);
});

test('Feuerwerk um Mitternacht: vorher kein Glückwunsch, der Durchlauf über Mitternacht gratuliert einmal, der nächste nicht mehr', async () => {
  const mitternacht = new Date(2027, 0, 1).getTime();
  const A = feuerwerk(new Date(2026, 11, 31, 23, 56).getTime(), 0.3);
  assert.deepEqual(await A.einmal(), [], '23:56: noch nicht');
  assert.ok(jetzt < mitternacht);
  assert.ok(A.gesagt.some(([, t]) => t === 'gleich!'));
  // 23:59:40: beginnt im alten Jahr, läuft über Mitternacht
  jetzt = mitternacht - 20000;
  const ueber = await A.einmal();
  assert.equal(ueber.length, 1, 'über Mitternacht: genau einmal');
  assert.ok(ueber[0] >= mitternacht, 'und erst im neuen Jahr');
  assert.ok(jetzt > mitternacht);
  for (let i = 1; i <= 4; i++) assert.deepEqual(await A.einmal(), [], `${i}. Durchlauf danach`);
});

test('Feuerwerk an einer Karte, die seit dem letzten Neujahr ohne Neuladen läuft: Auch sie gratuliert im Durchlauf über Mitternacht, einmal', async () => {
  const A = feuerwerk(new Date(2027, 0, 1, 0, 10).getTime(), 0.3);
  assert.equal((await A.einmal()).length, 2, 'Neujahr 2027');
  assert.equal(A.c._festNyJahr, 2027);
  // ein Jahr später, dieselbe Karte: 23:59:40, über Mitternacht
  const mitternacht = new Date(2028, 0, 1).getTime();
  jetzt = mitternacht - 20000;
  const ueber = await A.einmal();
  assert.equal(ueber.length, 1, 'über Mitternacht: genau einmal, in diesem Durchlauf');
  assert.ok(ueber[0] >= mitternacht);
  for (let i = 1; i <= 3; i++) assert.deepEqual(await A.einmal(), [], `${i}. Durchlauf danach`);
});

// ---------- 4. Seifenblasen: geplatzt heißt entfernt und Animation beendet ----------

const blasen = () => {
  const gefunden = [];
  // (die Blase steigt rechts oben auf, weit weg von seiner Nase: kein Nieser)
  const c = karte({ _svgPt: () => ({ x: 520, y: 40 }), _found: (k) => gefunden.push(k) });
  c._setX(200, true);
  c._soapBubble();
  const [b] = [...c._bubs];
  return { c, b, gefunden };
};

test('Seifenblase, von selbst geplatzt: Das Element ist weg und die Animation beendet, nicht nur angehalten', async () => {
  const { c, b } = blasen();
  assert.equal(c._el.fx.kinder[0], b.el);
  assert.equal(b.anim.zustand, 'running');
  // sie ist am Ende ihres Wegs
  b.anim.ende();
  await vor(0);
  assert.ok(b.el.cls.has('pop'));
  assert.equal(b.el.weg, false, 'platzt noch 220 ms lang');
  await vor(220);
  assert.equal(b.el.weg, true);
  assert.deepEqual(b.anim.rufe, ['pause', 'finish']);
  assert.equal(b.anim.zustand, 'finished', 'eine angehaltene Animation hielte das Element im Speicher');
  assert.equal(c._bubs.size, 0);
  // (finish erfüllt finished noch einmal: Das platzt sie kein zweites Mal)
  await vor(1000);
  assert.deepEqual(b.anim.rufe, ['pause', 'finish']);
  assert.equal(offen().length, 0);
});

test('Seifenblase, angetippt: Das Element ist weg und die Animation beendet, nicht nur angehalten', async () => {
  const { c, b, gefunden } = blasen();
  b.anim.currentTime = b.dur * 0.4;
  b.el.firstChild.hoerer.click({ stopPropagation() {} });
  assert.deepEqual(gefunden, ['bubble']);
  assert.ok(b.el.cls.has('pop'));
  assert.equal(b.anim.zustand, 'paused', 'bleibt zum Platzen stehen, wo sie ist');
  await vor(219);
  assert.equal(b.el.weg, false);
  await vor(1);
  assert.equal(b.el.weg, true);
  assert.deepEqual(b.anim.rufe, ['pause', 'finish']);
  assert.equal(b.anim.zustand, 'finished');
  assert.equal(c._bubs.size, 0);
  await vor(1000);
  assert.equal(offen().length, 0);
});

// ---------- 5. Nachgewachsene Blume ----------

const wiese = () => karte({ _flowerPal: () => ['#e05a6d', '#f2c230', '#8c6fd1', '#f08a3c', '#ffffff'] });
// Eine Blume wächst nach → ihr Eintrag in _flowers
const wachsen = (c) => {
  c._addFlower(true);
  return c._flowers.at(-1);
};
// animationend, wie es am Element ankommt (auch von Kindern, die Ereignisse steigen auf)
const zuEnde = (f, animationName, target = f.el) => f.el.onanimationend?.({ animationName, target });

test('Nachgewachsene Blume: Ist sie gewachsen, kommt .grow ab und das Schaukeln läuft mit negativem Versatz weiter', () => {
  const c = wiese();
  const f = wachsen(c);
  assert.ok(f.el.cls.has('flower') && f.el.cls.has('grow'));
  assert.equal(f.el.style.animationDelay, '', 'beim Wachsen gilt die Verzögerung aus dem Stil');
  assert.equal(typeof f.el.onanimationend, 'function', 'sie wartet auf das Ende des Wachsens');
  // das Ende einer anderen Animation oder das eines Kindelements ändert nichts
  zuEnde(f, 'sway');
  zuEnde(f, 'picked');
  zuEnde(f, 'grow', f.el.firstChild);
  assert.ok(f.el.cls.has('grow'));
  assert.equal(f.el.style.animationDelay, '');
  // gewachsen
  zuEnde(f, 'grow');
  assert.ok(!f.el.cls.has('grow'), '.grow ist ab');
  assert.ok(f.el.cls.has('flower'));
  assert.equal(f.el.style.animationDelay, '-77.8s');
  // … und danach hört sie nicht weiter hin (ein zweites Ende änderte nichts mehr)
  f.el.style.animationDelay = 'x';
  zuEnde(f, 'grow');
  assert.equal(f.el.style.animationDelay, 'x');
  // Blumen von Anfang an wachsen nicht: zufälliger negativer Versatz, kein Warten
  c._addFlower(false);
  const alt = c._flowers.at(-1);
  assert.ok(!alt.el.cls.has('grow'));
  assert.match(alt.el.style.animationDelay, /^-\d\.\d\ds$/);
  assert.equal(alt.el.onanimationend ?? null, null);
});

test('Blume pflücken: Der Versatz des Schaukelns ist dann weg, und eine schon gepflückte Blume fasst das Ende des Wachsens nicht mehr an', async () => {
  const c = wiese();
  // Eine Blume von Anfang an trägt einen zufälligen negativen Versatz: Er gälte sonst auch fürs Pflücken (.35 s)
  c._addFlower(false);
  const alt = c._flowers.at(-1);
  assert.match(alt.el.style.animationDelay, /^-\d\.\d\ds$/);
  c._pickFlower(alt);
  assert.equal(alt.el.style.animationDelay, '', 'von Anfang an da: Versatz weg');
  assert.ok(alt.el.cls.has('picked'));
  // im Wachsen gepflückt: .grow und der leere Versatz bleiben, wie sie sind
  const jung = wachsen(c);
  c._pickFlower(jung);
  assert.ok(jung.el.cls.has('picked'));
  zuEnde(jung, 'grow');
  assert.ok(jung.el.cls.has('grow') && jung.el.cls.has('picked'), 'gepflückt: .grow bleibt');
  assert.equal(jung.el.style.animationDelay, '', 'gepflückt: kein Versatz');
  // gewachsen und dann gepflückt: Mit 77,8 s Versatz wäre sie sofort weg
  const gross = wachsen(c);
  zuEnde(gross, 'grow');
  assert.equal(gross.el.style.animationDelay, '-77.8s');
  c._pickFlower(gross);
  assert.equal(gross.el.style.animationDelay, '', 'nachgewachsen: Versatz weg');
  assert.ok(gross.el.cls.has('picked'));
  assert.equal(c._flowers.length, 0);
  await vor(400);
  assert.deepEqual([jung.el.weg, gross.el.weg, alt.el.weg], [true, true, true]);
});

test('Nachgewachsene Blume: Der Versatz setzt das Schaukeln genau im Takt fort (ganze Hin-und-Her von sway und sway-wind, Dauern aus dem Stil)', () => {
  const stil = quell('stil/szene.js');
  const ms = (s) => Math.round(parseFloat(s) * 1000);
  const ruhig = /\n\s*\.flower \{[^}]*?animation: sway ([\d.]+)s /.exec(stil);
  const wind = /\n\s*\.windy \.flower \{ animation: sway-wind ([\d.]+)s /.exec(stil);
  const wachsR = /\n\s*\.flower\.grow \{ animation: grow ([\d.]+)s ease-out, sway ([\d.]+)s ([\d.]+)s /.exec(stil);
  const wachsW = /\n\s*\.windy \.flower\.grow \{ animation: grow ([\d.]+)s ease-out, sway-wind ([\d.]+)s ([\d.]+)s /.exec(stil);
  assert.ok(ruhig && wind && wachsR && wachsW, 'die vier Regeln der Blume stehen im Stil');
  // mit .grow schaukelt sie im selben Takt, und zwar ab dem Ende des Wachsens (bei Wind wie ohne)
  assert.equal(wachsR[2], ruhig[1]);
  assert.equal(wachsW[2], wind[1]);
  assert.deepEqual([wachsR[3], wachsW[3], wachsW[1]], [wachsR[1], wachsR[1], wachsR[1]]);
  // der Versatz, den die Karte setzt
  const c = wiese();
  const f = wachsen(c);
  zuEnde(f, 'grow');
  const m = /^(-[\d.]+)s$/.exec(f.el.style.animationDelay);
  assert.ok(m, `negativer Versatz in Sekunden (${JSON.stringify(f.el.style.animationDelay)})`);
  // Von der Verzögerung mit .grow bis zum Versatz ohne: ganze Hin-und-Her (alternate: zweimal die Dauer), in Millisekunden
  const sprung = ms(wachsR[3]) - ms(m[1]);
  assert.equal(sprung, 79200);
  assert.equal(sprung % (2 * ms(ruhig[1])), 0, `${sprung} ms sind keine ganzen Hin-und-Her von sway (${ruhig[1]} s)`);
  assert.equal(sprung % (2 * ms(wind[1])), 0, `${sprung} ms sind keine ganzen Hin-und-Her von sway-wind (${wind[1]} s)`);
});

// ---------- 6. Saugroboter an der abgehängten Karte ----------

const sauger = (felder = {}) => {
  const c = karte({
    _sigBinSync: leer, _sigWearSync: leer, _winAttach: leer, _winDetach: leer, _jump: leer, _cls: leer, _say: leer,
    _face(d) {
      this._dir = d;
    },
    async _walkTo(x) {
      this._setX(x, true);
    },
    _x: 100, ...felder,
  });
  c._setX(c._x, true);
  return c;
};
// Der Roboter steht bei 200 und putzt
const roboter = (c) => (c._sigVac = { el: new El(), mode: 'drive', x: 200, dir: 1, w: 34, top: 152, hold: false });

test('Saugroboter: An der abgehängten Karte stellt die Fahrt keinen Zeitgeber, auch wenn er gerade putzt', async () => {
  const c = sauger();
  const V = roboter(c);
  // eingehängt fährt er: Ziel am Rand, Zeitgeber fürs Umdrehen
  c._sigVacMove();
  assert.equal(offen().length, 1, 'eingehängt: Zeitgeber fürs Umdrehen');
  assert.ok(V.ms > 0 && V.to > 500);
  await vor(4000);
  // abgehängt: bleibt stehen, wo er gerade ist, nichts ist gestellt
  c._attached = false;
  const dort = c._sigVacNow(V);
  c._sigVacMove();
  assert.equal(offen().length, 0, 'abgehängt: kein Zeitgeber');
  assert.deepEqual([V.to, V.ms, V.el.style.transition], [dort, 0, 'none']);
  await vor(10 * 60000);
  assert.equal(offen().length, 0);
});

test('Mitfahren: Hängt die Karte mitten in der Fahrt ab, stellt das Ende von _sigRide den Roboter nicht wieder an', async () => {
  // Ablauf (ms): hinlaufen (sofort), warten 500, ducken 180, Sprung 620 (oben ab 1300), dann die Fahrt
  const los = async () => {
    const c = sauger();
    roboter(c);
    const lauf = c._sigRide();
    lauf.catch(() => {});
    await vor(2300);
    assert.equal(c._sigVac.hold, true, 'Vorbedingung: Er sitzt auf dem fahrenden Roboter');
    assert.equal(offen().length, 1, 'nur das Warten der Fahrt');
    return { c, lauf };
  };
  // Gegenprobe, eingehängt abgebrochen (angetippt): Der Roboter fährt allein weiter
  const E = await los();
  E.c._ac.abort();
  await assert.rejects(E.lauf);
  assert.equal(E.c._sigVac.hold, false);
  assert.equal(offen().length, 1, 'eingehängt: Der Roboter fährt weiter');
  // Abgehängt, in der Reihenfolge von _detach: _attached aus, _stop bricht ab, _detachSig. Das finally von _sigRide
  // läuft erst danach.
  const { c, lauf } = await los();
  c._attached = false;
  c._ac.abort();
  c._detachSig();
  await assert.rejects(lauf);
  await vor(0);
  assert.equal(c._sigVac.hold, false);
  assert.equal(c._lift, 0, 'er steht am Boden');
  assert.equal(offen().length, 0, 'abgehängt: kein Zeitgeber');
  // … und es kommt auch keiner nach
  for (let i = 0; i < 6; i++) {
    await vor(20000);
    assert.equal(offen().length, 0);
  }
});

test('Saugroboter: Nach Abhängen und Einhängen fährt er wieder, auch wenn sich sein Zustand nicht geändert hat', async () => {
  const c = sauger();
  c._sigV = { state: 'cleaning', last_changed: new Date(jetzt).toISOString() };
  c._sigVacSync();
  const V = c._sigVac;
  assert.equal(V.mode, 'drive');
  assert.equal(offen().length, 1);
  const erstes = V.to;
  await vor(3000);
  // anderes Dashboard: Sein Zeitgeber ist gelöscht
  c._attached = false;
  c._detachSig();
  assert.equal(offen().length, 0);
  await vor(10 * 60000);
  assert.equal(offen().length, 0);
  // zurück: derselbe Zustand, derselbe Modus
  c._attached = true;
  c._attachSig();
  assert.equal(c._sigVac, V, 'derselbe Roboter');
  assert.equal(V.mode, 'drive');
  assert.equal(offen().length, 1, 'der Zeitgeber fürs Umdrehen ist wieder gestellt');
  // (seine Fahrt von vorhin ist längst zu Ende: Er dreht um und fährt zurück)
  assert.ok(V.ms > 0 && Math.abs(V.to - erstes) > 100, `neues Ziel (${V.to} statt ${erstes})`);
  assert.equal(V.el.style.transform ?? V.el.style.left, V.el.style.transform ? `translateX(${V.to.toFixed(1)}px)` : `${V.to.toFixed(1)}px`); // (seit 0.50.1 über transform)
  // … und danach immer weiter hin und her
  const zweites = V.to;
  await vor(V.ms + 2600);
  assert.equal(offen().length, 1);
  assert.ok(Math.abs(V.to - zweites) > 100);
});

// ---------- 7. Zeitgeber nach dem Abhängen: Gold-Teilchen, Blumengeschenk ----------

test('Gold-Teilchen: Wegnehmen löscht auch den Zeitgeber des Teilchens, nach _goldClear steht keiner mehr aus', async () => {
  const c = karte();
  // (die Glühwürmchen der Laterne leben sechs Minuten)
  const el = c._goldFx('gfly', 120, 80, { ms: 6 * 60000 });
  assert.equal(offen().length, 1);
  assert.equal(c._goldEls.size, 1);
  c._goldDrop([el]);
  assert.equal(el.weg, true);
  assert.equal(c._goldEls.size, 0);
  assert.equal(offen().length, 0, 'der Zeitgeber des Teilchens ist gelöscht');
  // mehrere, eins mit Verzögerung: _goldClear (Karte aus dem DOM) räumt alle samt Zeitgebern ab
  const F = [c._goldFx('gspark', 10, 10), c._goldFx('gspark', 20, 10, { ms: 900, delay: 300 }), c._goldFx('gfly', 30, 10, { ms: 6 * 60000 })];
  assert.equal(offen().length, 3);
  c._goldClear();
  assert.deepEqual(F.map((x) => x.weg), [true, true, true]);
  assert.equal(c._goldEls.size, 0);
  assert.equal(offen().length, 0, 'nach _goldClear steht kein Zeitgeber mehr aus');
  // am Ende seiner Lebensdauer räumt sich ein Teilchen weiterhin selbst weg
  const kurz = c._goldFx('gspark', 10, 10, { ms: 1200 });
  await vor(1199);
  assert.equal(kurz.weg, false);
  await vor(1);
  assert.equal(kurz.weg, true);
  assert.deepEqual([c._goldEls.size, offen().length], [0, 0]);
});

// Ein Blumengeschenk liegt seit zwei Minuten (es welkt nach zwölf)
const geschenk = () => {
  const c = karte({
    _flowerPal: () => ['#e05a6d', '#f2c230', '#8c6fd1', '#f08a3c', '#ffffff'], _keyTap: leer, _giftFromPlan: leer, _a2Detach: leer,
  });
  c._plan = { fl: { t: jetzt - 2 * 60000, c: 2, x: 40, k: false } };
  c._flowerFromPlan();
  return c;
};
const liegt = (c) => c._el.fx.kinder.filter((k) => k.cls.has('pgift') && !k.weg);

test('Blumengeschenk: Abhängen löscht den Zeitgeber fürs Welken, Einhängen stellt ihn wieder, ohne ein zweites Geschenk hinzulegen', async () => {
  const c = geschenk();
  const el = c._giftEl;
  assert.ok(el && liegt(c).length === 1, 'Vorbedingung: Das Geschenk liegt');
  assert.equal(offen().length, 1, 'Zeitgeber fürs Welken');
  // noch einmal nach dem Plan sehen: dasselbe Geschenk, weiterhin ein Zeitgeber
  c._flowerFromPlan();
  assert.equal(c._giftEl, el);
  assert.deepEqual([liegt(c).length, offen().length], [1, 1]);
  // abgehängt: nichts steht mehr aus
  c._detachGift();
  assert.equal(offen().length, 0, 'abgehängt: kein Zeitgeber');
  await vor(5 * 60000);
  assert.equal(offen().length, 0);
  assert.ok(!el.cls.has('wilt') && c._giftEl === el, 'es liegt noch');
  // eingehängt: dasselbe Geschenk, der Zeitgeber steht wieder, und zwar auf das Ende der zwölf Minuten
  c._attachGift();
  assert.equal(c._giftEl, el);
  assert.equal(liegt(c).length, 1, 'kein zweites');
  assert.equal(offen().length, 1, 'eingehängt: Zeitgeber fürs Welken');
  assert.equal(offen()[0].at, c._plan.fl.t + 12 * 60000 + 100);
  await vor(5 * 60000 - 1);
  assert.ok(!el.cls.has('wilt'));
  await vor(200);
  assert.ok(el.cls.has('wilt'), 'welkt zur rechten Zeit');
  assert.equal(c._giftEl, null);
  await vor(4200);
  assert.equal(el.weg, true);
  assert.equal(offen().length, 0);
});

test('Blumengeschenk: War die Karte übers Welken hinaus abgehängt, welkt es beim Einhängen', async () => {
  const c = geschenk();
  const el = c._giftEl;
  c._detachGift();
  await vor(11 * 60000);
  assert.ok(!el.cls.has('wilt'), 'abgehängt geschieht nichts');
  assert.equal(offen().length, 0);
  c._attachGift();
  assert.ok(el.cls.has('wilt'));
  assert.equal(c._giftEl, null);
  await vor(4200);
  assert.equal(el.weg, true);
  assert.equal(offen().length, 0);
});

// ---------- 8. Kleiner Schriftzug am oberen Rand ----------

test('Schriftzug („plopp!“ am Ballon): Er setzt nicht höher an als seine eigene Höhe unter dem oberen Rand, weiter unten bleibt er, wo er ist', async () => {
  for (const [H, grenze] of [[248, 26.6], [150, 23], [400, 38]]) {
    const c = karte({ _H: H });
    assert.ok(Math.abs(Math.max(10, H * 0.05) * 1.5 + 8 - grenze) < 1e-9);
    const oben = (y) => {
      c._peep(300, y, 'plopp!');
      const s = c._el.fx.kinder.at(-1);
      assert.deepEqual([s.textContent, s.cls.has('squeak'), s.style.left], ['plopp!', true, '300px']);
      assert.match(s.style.top, /^[\d.]+px$/);
      return parseFloat(s.style.top);
    };
    // am abgeschossenen Ballon ganz oben: so tief, dass die Schrift (1,5 Zeilen und 6 px Aufstieg, 2 px Luft) im Bild bleibt
    for (const y of [0, 3, 11.5, -4]) assert.ok(Math.abs(oben(y) - grenze) < 1e-9, `H ${H}, y ${y}: ${oben(y)} statt ${grenze}`);
    // darunter unverändert
    for (const y of [grenze + 0.5, 60, 187.25]) assert.equal(oben(y), y, `H ${H}, y ${y}`);
    // (und er räumt sich weg)
    const s = c._el.fx.kinder.at(-1);
    await vor(1100);
    assert.equal(s.weg, true);
  }
});

// ---------- 9. Sprechblase am Rand (_bubbleFit) ----------

// Sprech- und Denkblase am Anker des Pikas. w: Breite der Blase, links: wo der Anker in der Hülle sitzt (Mitte: pW / 2).
// → die Sprechblase (noch nicht sichtbar)
const blase = (c, { w = 150, links = c._g.pW / 2 } = {}) => {
  const a = c._el.anchor;
  a.offsetLeft = links;
  for (const el of [c._el.say, c._el.think]) {
    el.parentElement = a;
    el.offsetWidth = w;
    el.kasten = { left: 0, top: 40, right: w, bottom: 70, width: w, height: 30 };
  }
  return c._el.say;
};
const bx = (el) => {
  assert.match(String(el.style['--bx']), /^-?\d+\.\dpx$/);
  return parseFloat(el.style['--bx']);
};
// Linke und rechte Kante der Blase, wenn die Hülle (Mitte) bei p steht
const kanten = (c, el, p, s = 1) => {
  const l = p + (el.parentElement.offsetLeft - c._g.pW / 2) * s - el.offsetWidth * 0.35 + bx(el);
  return [l, l + el.offsetWidth];
};
// Steht die Blase bei p ganz im Bild (4 px vom Rand; --bx ist auf 0,1 px gerundet)?
const imBild = (c, el, p, wo) => {
  const [l, r] = kanten(c, el, p);
  assert.ok(l >= 4 - 0.051 && r <= c._W - 4 + 0.051, `${wo}: Blase von ${l.toFixed(1)} bis ${r.toFixed(1)}, Karte 4 bis ${c._W - 4}`);
};

// Die Formel bis 0.49.1, wörtlich: die Verschiebung für eine Hülle, die bei cx steht (und dort bleibt)
const frueher = ({ cx, w, w0, s = 1, links = w0 / 2, inside = false, R }) => {
  const ax = cx + (links - w0 / 2) * s;
  const L = ax - w * (inside ? 0.06 : 0.35);
  return L < 4 ? 4 - L : L + w > R ? Math.max(4 - L, R - (L + w)) : 0;
};

test('Sprechblase (Absicherung): Ohne cx2 und mit cx2 = cx kommt dieselbe Verschiebung heraus wie mit der Formel bis 0.49.1', () => {
  let n = 0;
  for (const W of [600, 390]) {
    for (const knopf of [false, true]) {
      for (const inside of [false, true]) {
        for (const [s, links] of [[1, 59.5], [0.9, 59.5], [1, 84], [0.9, 31]]) {
          for (const w of [36, 90, 151, 263, W - 8, W + 40]) {
            const c = karte({ _W: W });
            const el = blase(c, { w, links });
            el.classList.add('on');
            c._el.pika.classList.toggle('inside', inside);
            // Futterknopf rechts auf Höhe der Blase: Sie bleibt links davon
            if (knopf) c._el.feed.kasten = { left: W - 70, top: 30, right: W - 10, bottom: 90, width: 60, height: 60 };
            const R = knopf ? W - 70 - 4 : W - 4;
            for (let cx = -30; cx <= W + 30; cx += 7.3) {
              const soll = frueher({ cx, w, w0: c._g.pW, s, links, inside, R });
              for (const mit of [false, true]) {
                delete el.style['--bx'];
                if (mit) c._bubbleFit(el, cx, c._g.pW, s, cx);
                else c._bubbleFit(el, cx, c._g.pW, s);
                assert.ok(Math.abs(bx(el) - soll) <= 0.0501, `W ${W}, w ${w}, cx ${cx.toFixed(1)}, s ${s}, links ${links}, im Bau ${inside}, Knopf ${knopf}, cx2 ${mit}: ${bx(el)} statt ${soll}`);
                n++;
              }
            }
          }
        }
      }
    }
  }
  assert.ok(n > 10000, `${n} Lagen geprüft`);
  // unsichtbar wird nicht gemessen
  const c = karte();
  const el = blase(c);
  c._bubbleFit(el, 590, c._g.pW, 1, 590);
  assert.equal(el.style['--bx'], undefined);
});


test('Sprechblase am rechten Rand: der Sprung hält den Weg vor dem Päckchen frei', () => {
  const c = karte({ _W: 320 });
  const el = blase(c, { w: 51, links: 66 });
  el.classList.add('on');
  el.kasten = { left: 294, top: 98, right: 310, bottom: 105, width: 16, height: 7 };
  el.offsetHeight = 19;
  c._el.gbtn.kasten = { left: 276, right: 312, top: 50, bottom: 86, width: 36, height: 36 };
  c._bubbleFit(el, 280, 88);
  assert.ok(280 + 22 + .65 * 51 + bx(el) <= 272.1);
});

test('Sprechblase: Sagt er am rechten Rand etwas und läuft zur Mitte, steht sie am Start und am Ziel im Bild', () => {
  for (const [start, ziel] of [[546, 300], [560, 330], [54, 300]]) {
    const c = karte();
    const el = blase(c);
    el.classList.add('on');
    // Gegenprobe: Fürs Ziel allein bräuchte es keine Verschiebung, am Start ragte sie damit über den Rand
    c._bubbleFit(el, ziel, c._g.pW, 1);
    assert.equal(bx(el), 0);
    const [l, r] = kanten(c, el, start);
    assert.ok(l < 4 || r > c._W - 4, 'Vorbedingung: Am Start passt sie ohne Verschiebung nicht');
    c._bubbleFit(el, ziel, c._g.pW, 1, start);
    imBild(c, el, start, `Start ${start}`);
    imBild(c, el, ziel, `Ziel ${ziel}`);
    imBild(c, el, (start + ziel) / 2, 'unterwegs');
  }
  // Umgekehrt (das konnte schon 0.49.1): Sagt er in der Mitte etwas und läuft an den Rand, passt sie auch dort schon
  for (const [start, ziel] of [[300, 546], [300, 54], [330, 560]]) {
    const c = karte();
    const el = blase(c);
    el.classList.add('on');
    c._bubbleFit(el, ziel, c._g.pW, 1, start);
    imBild(c, el, start, `Start ${start}`);
    imBild(c, el, ziel, `Ziel ${ziel}`);
  }
  // Der echte Weg: _walkTo hat das Ziel schon gesetzt, der Pika ist noch am rechten Rand, er sagt etwas (_say → _bubble)
  const c = karte();
  const el = blase(c);
  c._setX(300, true);
  unterwegs(c, 546, 0);
  c._say('hallo!', 1400);
  assert.ok(el.cls.has('on'));
  assert.equal(el.textContent, 'hallo!');
  imBild(c, el, 546, 'am Start (rechter Rand)');
  imBild(c, el, 300, 'am Ziel');
  // … und beim Umdrehen unterwegs (_face → _bubbleRefit) ebenso
  el.style['--bx'] = '0.0px';
  c._face(-1);
  imBild(c, el, 546, 'nach dem Umdrehen am Start');
  imBild(c, el, 300, 'nach dem Umdrehen am Ziel');
});

test('Sprechblase: Ist der Weg länger als der freie Platz, zählt die Stelle, an der er gerade ist', () => {
  // schmale Karte, breite Blase: Sie passt nicht an beiden Enden zugleich
  const c = karte({ _W: 300 });
  const el = blase(c, { w: 200 });
  el.classList.add('on');
  for (const [jetztX, ziel] of [[270, 40], [40, 270], [150, 30]]) {
    c._bubbleFit(el, ziel, c._g.pW, 1, jetztX);
    imBild(c, el, jetztX, `bei ${jetztX} auf dem Weg nach ${ziel}`);
    // … und zwar genau so, als stünde er dort: nur so weit verschoben wie nötig
    const soll = frueher({ cx: jetztX, w: 200, w0: c._g.pW, R: c._W - 4 });
    assert.ok(Math.abs(bx(el) - soll) <= 0.0501, `bei ${jetztX} auf dem Weg nach ${ziel}: ${bx(el)} statt ${soll}`);
  }
  // breiter als die Karte: Der linke Rand gewinnt (der Anfang des Texts bleibt lesbar), und zwar dort, wo er gerade ist
  const b = blase(c, { w: 330 });
  c._bubbleFit(b, 40, c._g.pW, 1, 270);
  assert.ok(Math.abs(kanten(c, b, 270)[0] - 4) <= 0.0501, `linke Kante bei ${kanten(c, b, 270)[0]}`);
});

test('Sprechblase im Lauf: Unterwegs passt sie für die Stelle, an der er ist, und am Ziel passt _walkTo sie noch einmal ein', async () => {
  // schmale Karte, breite Blase (passt nicht an beiden Enden zugleich): Er steht rechts, spricht und läuft nach links
  const c = karte({ _W: 300, _jump: leer });
  c._g = { ...c._g, pW: 60, xR: 273 };
  const el = blase(c, { w: 200 });
  c._setX(270, true);
  c._say('ich komme!', 20000);
  imBild(c, el, 270, 'im Stehen');
  // losgelaufen: Das Ziel steht schon im Stil, er selbst ist noch am Start
  unterwegs(c, 270, 0);
  const lauf = c._walkTo(40);
  assert.equal(c._x, 40);
  assert.ok(c._el.pika.cls.has('walking'));
  imBild(c, el, 270, 'gleich nach dem Loslaufen');
  // angekommen (die Überblendung ist zu Ende)
  c._el.pika.lebend = null;
  await vor(15000);
  await lauf;
  assert.ok(!c._el.pika.cls.has('walking'));
  imBild(c, el, 40, 'am Ziel');
});

test('Sprechblase neu einpassen: Ohne sichtbare Blase wird die Lage des Pikas nicht gelesen, mit Blasen genau einmal', () => {
  const c = karte();
  const say = blase(c);
  let n = 0;
  c._liveX = () => {
    n++;
    return 546;
  };
  // (Absicherung: _setX und _face rufen _bubbleRefit bei jedem Schritt, getComputedStyle kostet eine Stil-Berechnung)
  c._bubbleRefit();
  c._face(-1);
  c._setX(300);
  assert.equal(n, 0, 'ohne Blase kein Blick auf die Lage');
  assert.equal(say.style['--bx'], undefined);
  // eine Blase: Die Lage zählt (er ist am Rand, das Ziel in der Mitte)
  say.classList.add('on');
  c._bubbleRefit();
  assert.equal(n, 1);
  imBild(c, say, 546, 'am Rand');
  imBild(c, say, 300, 'am Ziel');
  // beide Blasen: einmal gelesen, beide eingepasst
  c._el.think.classList.add('on');
  n = 0;
  c._bubbleRefit();
  assert.equal(n, 1);
  imBild(c, c._el.think, 546, 'Denkblase am Rand');
});

// ---------- 10. Nachbesserungen aus dem Review von 0.49.2 ----------

test('Blumengeschenk an der abgehängten Karte: Legt er die Blüte erst im Augenblick des Abhängens hin, stellt die Karte keinen Zeitgeber fürs Welken', async () => {
  // (das Ende von _gift läuft erst nach _detachGift: _flowerGiftDrop → _planOp → _flowerFromPlan)
  const c = karte({
    _flowerPal: () => ['#e05a6d', '#f2c230', '#8c6fd1', '#f08a3c', '#ffffff'], _keyTap: leer, _giftFromPlan: leer, _a2Detach: leer,
  });
  c._attached = false;
  c._detachGift();
  c._plan = { fl: { t: jetzt - 60000, c: 1, x: 55, k: false } };
  c._flowerFromPlan();
  assert.equal(liegt(c).length, 1, 'das Geschenk liegt (man sieht es beim Wiederkommen)');
  assert.equal(offen().length, 0, 'aber kein Zeitgeber an der abgehängten Karte');
  // noch einmal nach dem Plan sehen (ein weiterer Stand): weiterhin keiner
  c._flowerFromPlan();
  assert.deepEqual([liegt(c).length, offen().length], [1, 0]);
  // wieder eingehängt: jetzt steht er, auf das Ende der zwölf Minuten
  c._attached = true;
  c._attachGift();
  assert.deepEqual([liegt(c).length, offen().length], [1, 1]);
  assert.equal(offen()[0].at, c._plan.fl.t + 12 * 60000 + 100);
});

test('Sprechblase nach einem Sprung: Passte sie unterwegs nur für den Start, passt _hopTo sie am Ziel noch einmal ein', async () => {
  // schmale Karte, breite Blase: Er steht rechts, spricht und springt nach links (weiter Satz, wie nach der Schneeballjagd)
  const c = karte({ _W: 300, _jump: leer });
  c._g = { ...c._g, pW: 60, xR: 273 };
  const el = blase(c, { w: 200 });
  c._setX(270, true);
  c._say('hui!', 20000);
  unterwegs(c, 270, 0);
  const sprung = c._hopTo(40, 0, false);
  assert.equal(c._x, 40);
  imBild(c, el, 270, 'gleich nach dem Absprung');
  c._el.pika.lebend = null;
  await vor(700);
  await sprung;
  imBild(c, el, 40, 'gelandet');
});

// Ein Freund mit Sprechblase (Hülle wie beim Pika). → [Freund, Blase]
const freund = (c, x) => {
  const say = new El();
  const sw = new El();
  sw.offsetLeft = (c._g.pW * c._frSc()) / 2;
  say.parentElement = sw;
  say.offsetWidth = 150;
  say.kasten = { left: 0, top: 40, right: 150, bottom: 70, width: 150, height: 30 };
  const fr = { kind: 'kirby', x, lift: 0, lane: 0, dir: 1, el: new El(), sw, say, mv: null };
  c._fr = fr;
  return [fr, say];
};
// Linke und rechte Kante der Blase des Freunds, wenn er (Mitte) bei p steht
const frKanten = (c, say, p) => {
  const l = p + (say.parentElement.offsetLeft - (c._g.pW * c._frSc()) / 2) - say.offsetWidth * 0.35 + bx(say);
  return [l, l + say.offsetWidth];
};
const frImBild = (c, say, p, wo) => {
  const [l, r] = frKanten(c, say, p);
  assert.ok(l >= 4 - 0.051 && r <= c._W - 4 + 0.051, `${wo}: Blase des Freunds von ${l.toFixed(1)} bis ${r.toFixed(1)}, Karte 4 bis ${c._W - 4}`);
};

test('Sprechblase des Freunds: Spricht er am rechten Rand und hoppelt zur Mitte, steht sie am Start und am Ziel im Bild', async () => {
  const c = karte();
  const [fr, say] = freund(c, 560);
  say.classList.add('on');
  const warte = (ms) => vor(ms);
  const lauf = c._friendWalkTo(fr, 300, 1, warte, true);
  assert.equal(fr.x, 300, 'das Ziel steht schon fest, er selbst ist noch am Rand');
  frImBild(c, say, 560, 'gleich nach dem Loshoppeln (bis 0.49.1 stand sie hier über den Rand hinaus)');
  frImBild(c, say, 300, 'am Ziel');
  await lauf;
  frImBild(c, say, 300, 'angekommen');
});

test('Sprechblase des Freunds auf langem Weg: Unterwegs zählt, wo er ist, am Ziel passt _friendWalkTo sie noch einmal ein', async () => {
  const c = karte({ _W: 300 });
  const [fr, say] = freund(c, 270);
  say.offsetWidth = 200;
  say.classList.add('on');
  const lauf = c._friendWalkTo(fr, 40, 1, (ms) => vor(ms), true);
  frImBild(c, say, 270, 'gleich nach dem Loshoppeln');
  await lauf;
  frImBild(c, say, 40, 'angekommen');
  // ohne sichtbare Blase fasst das Ende des Wegs sie nicht an
  const [fr2, say2] = freund(c, 270);
  await c._friendWalkTo(fr2, 40, 1, (ms) => vor(ms), true);
  assert.equal(say2.style['--bx'], undefined);
});
