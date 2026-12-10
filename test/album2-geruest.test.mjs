// Album 2: das gemeinsame Gerüst der Aktionen (seit 0.49, src/karte/album2.js) – das Tor (_a2Gate), das Abräumen
// (_a2Clear, _a2Out), der Takt (_a2Frames), Teilchen (_a2Fx), Ducken (_a2Duck) und An- und Abflug der Vögel
// (_a2BirdIn, _a2BirdOut), jedes Teil einmal direkt. node --test
//
// Die Tests der einzelnen Schätze laufen durch diese Teile hindurch, merken aber nicht, wenn eins davon weniger tut: Das
// Audit vom Dezember 2026 (P22) hat sie probeweise zurückgebaut, und die ganze Reihe blieb grün (Gold ohne Abstand und
// Würfel, ein Takt, der nach dem Ende des Zustands weiterläuft, Teilchen, die nie von selbst verschwinden …). Hier
// steht darum zu jedem Teil, was es zusagt.
//
// Wie gold.test.mjs lädt die Datei das gebaute Bündel mit ein paar Attrappen in node: eigene Uhr (jetzt), Zeitgeber, die
// mit der Uhr laufen (vor), ein fester Zufall (zufall), Bilder, die erst auf Zuruf kommen (bild: requestAnimationFrame)
// und Elemente ohne Browser (El). Die Teile laufen an einer Karte ohne Szene (Object.create(Prototyp)); echt ist, was
// der Test prüft, dazu _a2GoldOk, _a2Lv, _a2El und _a2Drop.
//
// Zum Nachprüfen gegen ein anderes Bündel (etwa eins mit einem Rückbau):
//   PIKA_BUNDLE=/Pfad/zu/anderem.js node --test test/album2-geruest.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const src = fs.readFileSync(process.env.PIKA_BUNDLE || new URL('../pika-pet-card.js', import.meta.url), 'utf8');

// ---------- die Welt der Karte ----------
let T = null;
const MITTAG = new Date(2026, 6, 14, 14).getTime(); // ein Julinachmittag
let jetzt = MITTAG;
let wecker = []; // { fn, at, aus }: Zeitgeber der Karte, laufen mit vor()
let bilder = []; // { id, fn }: bestellte Bilder (requestAnimationFrame), kommen mit bild()
let abgesagt = []; // Kennungen, die cancelAnimationFrame bekam
let lfd = 0;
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
const stellen = (fn, ms) => {
  const w = { fn, at: jetzt + Math.max(0, Number(ms) || 0), aus: false };
  wecker.push(w);
  return w;
};
// Die Uhr um ms vorstellen; was bis dahin fällig wird, läuft der Reihe nach
const vor = (ms) => {
  const ziel = jetzt + ms;
  for (let i = 0; i < 1000; i++) {
    const w = wecker.filter((x) => !x.aus && x.at <= ziel).sort((a, b) => a.at - b.at)[0];
    if (!w) break;
    w.aus = true;
    jetzt = Math.max(jetzt, w.at);
    w.fn();
  }
  jetzt = ziel;
};
const offen = () => wecker.filter((w) => !w.aus).length;
// Das nächste Bild: Alles, was bestellt (und nicht abgesagt) ist, läuft mit dem Zeitstempel t. → wie viele es waren
const bild = (t = 0) => {
  const dran = bilder;
  bilder = [];
  for (const b of dran) b.fn(t);
  return dran.length;
};

// Ein Element, soweit das Gerüst es anfasst. weg: mit remove() aus dem Bild genommen (es bleibt in kinder des
// Elternteils stehen, damit der Test es noch findet). flug: seine Animationen (animate)
class El {
  constructor(tag = 'div') {
    this.tag = tag;
    this.cls = new Set();
    this.classList = {
      add: (...k) => k.forEach((x) => this.cls.add(x)), remove: (...k) => k.forEach((x) => this.cls.delete(x)),
      contains: (k) => this.cls.has(k), toggle: (k, an) => ((an ?? !this.cls.has(k)) ? this.cls.add(k) : this.cls.delete(k)),
    };
    this.style = {};
    this.kinder = [];
    this.flug = [];
    this.weg = false;
    this.parentElement = null;
    this.innerHTML = '';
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

  appendChild(k) {
    this.kinder.push(k);
    k.parentElement = this;
    return k;
  }

  remove() {
    this.weg = true;
  }

  animate(kf, opt) {
    const a = { kf, opt };
    this.flug.push(a);
    return a;
  }
}

const WELT = {
  window: { matchMedia: () => ({ matches: false }), customCards: [] },
  document: { hidden: false, addEventListener() {}, removeEventListener() {}, createElement: (t) => new El(t) },
  HTMLElement: class {},
  customElements: { get: () => null, define() {} },
  console: { info() {}, log() {}, warn() {}, debug() {} },
  setTimeout: stellen,
  clearTimeout: (w) => {
    if (w && typeof w === 'object') w.aus = true;
  },
  setInterval: () => 0, clearInterval() {},
  requestAnimationFrame: (fn) => {
    bilder.push({ id: ++lfd, fn });
    return lfd;
  },
  cancelAnimationFrame: (id) => {
    abgesagt.push(id);
    bilder = bilder.filter((b) => b.id !== id);
  },
  queueMicrotask, Date: Uhr, Math: Mathe, JSON, Promise, Intl, AbortController, performance,
  __pikaTest: (x) => (T = x),
};
vm.runInNewContext(src, WELT, { filename: 'pika-pet-card.js' });

const gross = (key) => key[0].toUpperCase() + key.slice(1);

// Eine Karte ohne Szene. stufen: welche Schätze aus Album 2 da sind, { camera: 3, tramp: 1 } (1 Schatz, 2 Trick,
// 3 golden; alle ausgepackt). Ihr Wetter passt, solange c.wetter.gut gilt. c.warten: worauf mit _wait gewartet wurde.
const karte = (stufen = {}, extra = {}) => {
  wecker = [];
  bilder = [];
  abgesagt = [];
  jetzt = MITTAG;
  zufall.wert = 0.5;
  const c = Object.create(T.PikaPetCard.prototype);
  let w = 0;
  const wetter = { gut: true };
  const hooks = {};
  for (const [key, lv] of Object.entries(stufen)) {
    const t = T.A2_KEYS.indexOf(key);
    assert.ok(t >= 0, `Schatz ${key}`);
    w |= (lv >= 1 ? 1 << t : 0) | (lv >= 2 ? 1 << (8 + t) : 0) | (lv >= 3 ? 1 << (16 + t) : 0);
    hooks[`_a2${gross(key)}Weather`] = () => wetter.gut;
  }
  const warten = [];
  Object.assign(c, {
    _cfg: { gifts: true }, _W: 600, _H: 248, _wx: {}, _wind: 0, _g: { gy: 210, pW: 119, pH: 99 },
    _el: { pika: new El(), fx: new El(), gifts: new El(), scene: new El() },
    _plan: { gift: { u: 255, v: 255, w, z: 4, o: 4, i: 0 } },
    _away: () => false, _urlaubFern: () => false,
    _wait: async (ms) => void warten.push(ms),
    ...hooks, ...extra,
  });
  Object.assign(c, { wetter, warten });
  for (const [key, lv] of Object.entries(stufen)) assert.equal(c._a2Lv(key), lv, `Stufe ${key}`);
  return c;
};
// Ein frischer Zustand des Schatzes key, wie ihn seine Aktion anlegt (Zeitgeber, Teilchen, Takt)
const zustand = (c, key) => (c[`_a2${gross(key)}S`] = { t: [], fx: new Set(), raf: 0, drive: null });

// ---------- das Tor ----------

test('Tor (_a2Gate): Stufe ab min und das Wetter des Schatzes – Vorschau und Auspacken auch ohne Wetter', () => {
  const c = karte({ camera: 1, tramp: 2, pool: 0 });
  // noch nicht da: nicht. Da, aber nicht golden: ja, ohne Zugabe
  assert.equal(c._a2Gate('pool', {}), null);
  assert.equal(c._a2Gate('camera', {}), false);
  // der Trick erst ab Stufe 2
  assert.equal(c._a2Gate('camera', {}, null, 2), null);
  assert.equal(c._a2Gate('tramp', {}, null, 2), false);
  // nicht sein Wetter: nicht – außer aus der Vorschau (_forced) und beim Vorführen nach dem Auspacken (o.short)
  c.wetter.gut = false;
  assert.equal(c._a2Gate('camera', {}), null, 'bei schlechtem Wetter');
  assert.equal(c._a2Gate('camera', { short: true }), false, 'nach dem Auspacken');
  c._forced = true;
  assert.equal(c._a2Gate('camera', {}), false, 'aus der Vorschau');
  // die Stufe gilt auch dann
  assert.equal(c._a2Gate('camera', { short: true }, null, 2), null);
  assert.equal(c._a2Gate('pool', { short: true }), null);
  c._forced = false;
  c.wetter.gut = true;
  // o.gold: die Zugabe sicher (Vorschau-Knopf, Vorführen der goldenen Stufe), ohne Würfel und ohne Stempel
  zufall.wert = 0.99;
  assert.equal(c._a2Gate('tramp', { gold: true }, { cd: 6e4, p: 0.5 }), true);
  assert.equal(c._goldAt, undefined, 'kein Abstand gestempelt');
  // sonst gibt es unter Stufe 3 keine, auch mit dem besten Wurf nicht
  zufall.wert = 0;
  assert.equal(c._a2Gate('tramp', {}, { cd: 6e4, p: 0.5 }), false);
  assert.equal(c._a2Gate('tramp', {}), false);
});

test('Tor (_a2Gate) mit R: die goldene Zugabe nur mit Abstand und Würfel – ohne R reicht die goldene Stufe', () => {
  const c = karte({ camera: 3, sled: 3 });
  const R = { cd: 3 * 6e4, p: 0.5 };
  // der Würfel: unter p ja, sonst nein (ein Nein stempelt nichts, der nächste Wurf zählt wieder)
  zufall.wert = 0.5;
  assert.equal(c._a2Gate('camera', {}, R), false, 'Würfel dagegen');
  zufall.wert = 0.99;
  assert.equal(c._a2Gate('camera', {}, R), false, 'Würfel dagegen');
  zufall.wert = 0.49;
  assert.equal(c._a2Gate('camera', {}, R), true, 'Würfel dafür');
  // der Abstand: danach 3 Minuten nicht, auch mit dem besten Wurf
  zufall.wert = 0;
  assert.equal(c._a2Gate('camera', {}, R), false, 'gleich noch einmal');
  vor(R.cd - 1);
  assert.equal(c._a2Gate('camera', {}, R), false, 'kurz vor Ablauf');
  vor(1);
  assert.equal(c._a2Gate('camera', {}, R), true, 'nach 3 Minuten');
  assert.equal(c._a2Gate('camera', {}, R), false, 'und wieder ab jetzt');
  // die Aktion läuft trotzdem: false heißt „ohne Zugabe“, nicht „nicht“
  assert.notEqual(c._a2Gate('camera', {}, R), null);
  // die Vorschau (_dbgGold) überspringt Abstand und Würfel
  zufall.wert = 0.99;
  c._dbgGold = true;
  assert.equal(c._a2Gate('camera', {}, R), true, 'Vorschau');
  c._dbgGold = false;
  // schaut niemand zu oder ist er verreist: keine Zugabe
  zufall.wert = 0;
  vor(R.cd);
  c._away = () => true;
  assert.equal(c._a2Gate('camera', {}, R), false, 'niemand schaut zu');
  c._away = () => false;
  assert.equal(c._a2Gate('camera', {}, R), true);
  // ohne R (Schlitten, Radio: Sie würfeln ihre Zugabe selbst aus) entscheidet die Stufe allein
  zufall.wert = 0.99;
  assert.equal(c._a2Gate('sled', {}), true);
  assert.equal(c._a2Gate('sled', {}), true);
});

test('Kamera, Trampolin, Picknick und Planschbecken: Ihre Zugabe geht mit Abstand und Würfel durch das Tor, nicht jedes Mal', async () => {
  for (const [key, aktion] of [['camera', 'a2CameraPlay'], ['tramp', 'a2TrampPlay'], ['picnic', 'a2PicnicPlay'], ['pool', 'a2PoolPlay']]) {
    const c = karte({ [key]: 3 });
    // Hier zählt nur, womit die Aktion beginnt: was das Tor ihr sagt. Sie selbst läuft nicht (_a2Busy).
    const tor = [];
    const echt = c._a2Gate;
    c._a2Gate = function (...a) {
      const r = echt.apply(this, a);
      tor.push(r);
      return r;
    };
    let laeufe = 0;
    c._a2Busy = async () => void laeufe++;
    const lauf = async (wurf) => {
      zufall.wert = wurf;
      tor.length = 0;
      await c[`_${aktion}`]();
      assert.equal(tor.length, 1, `${aktion} fragt das Tor einmal`);
      return tor[0];
    };
    assert.equal(await lauf(0.99), false, `${key}: Würfel dagegen`);
    assert.equal(await lauf(0), true, `${key}: Würfel dafür`);
    assert.equal(await lauf(0), false, `${key}: gleich noch einmal`);
    vor(30 * 6e4);
    assert.equal(await lauf(0), true, `${key}: eine halbe Stunde später`);
    assert.equal(laeufe, 4, `${key}: gelaufen ist sie jedes Mal`);
    // bei schlechtem Wetter gar nicht
    c.wetter.gut = false;
    assert.equal(await lauf(0), null, `${key}: nicht sein Wetter`);
    assert.equal(laeufe, 4);
  }
});

// ---------- Abräumen ----------

test('Abräumen (_a2Clear): Zustand vergessen, Takt angehalten, Zeitgeber aus, Teilchen weg', () => {
  const c = karte();
  const S = zustand(c, 'sled');
  let gezeichnet = 0;
  let spaet = 0;
  c._a2Frames('sled', S, () => gezeichnet++, () => true);
  const id = S.raf;
  assert.ok(id, 'der Takt läuft');
  S.t.push(stellen(() => spaet++, 500));
  const teilchen = [new El(), new El()].map((e) => c._a2Fx(S, e, 600));
  c._a2Clear('sled', S);
  assert.equal(c._a2SledS, null, 'Zustand vergessen');
  // das bestellte Bild ist abgesagt, nicht nur wirkungslos
  assert.equal(abgesagt.join(), String(id), 'cancelAnimationFrame mit S.raf');
  assert.equal(bild(), 0, 'kein Bild mehr bestellt');
  assert.equal(gezeichnet, 0);
  assert.ok(teilchen.every((e) => e.weg), 'Teilchen weg');
  vor(1000);
  assert.equal(spaet, 0, 'Zeitgeber aus');
  // ein Zustand ohne Teilchen und ohne Takt (S.fx fehlt): auch gut
  const P = (c._a2PoolS = { t: [], raf: 0 });
  assert.doesNotThrow(() => c._a2Clear('pool', P));
  assert.equal(c._a2PoolS, null);
});

test('Abräumen (_a2Clear) mit fx = false (Picknick): Die Teilchen bleiben, die räumt der Schatz selbst', () => {
  const c = karte();
  const S = zustand(c, 'picnic');
  let spaet = 0;
  S.t.push(stellen(() => spaet++, 500));
  const falter = [new El(), new El()];
  for (const e of falter) S.fx.add(c._el.fx.appendChild(e));
  c._a2Clear('picnic', S, false);
  assert.equal(c._a2PicnicS, null, 'Zustand vergessen');
  assert.ok(falter.every((e) => !e.weg), 'die Schmetterlinge sind noch da (sie fliegen davon)');
  assert.equal(S.fx.size, 2, 'und stehen noch im alten Zustand: Das Ende des Picknicks geht sie durch');
  vor(1000);
  assert.equal(spaet, 0, 'Zeitgeber aus');
});

test('Ausblenden (_a2Out): .a2out, und nach 450 ms ist das Element weg', () => {
  const c = karte();
  const el = c._a2El('tramp', '');
  assert.equal(el.parentElement, c._el.gifts);
  c._a2Out('tramp', el);
  assert.ok(el.cls.has('a2out'), 'blendet aus');
  assert.equal(el.weg, false);
  assert.equal(c._a2Els.get('tramp'), el, 'solange gehört es noch dem Schatz');
  vor(449);
  assert.equal(el.weg, false, 'nach 449 ms noch da');
  vor(1);
  assert.equal(el.weg, true, 'nach 450 ms weg');
  assert.equal(c._a2Els.has('tramp'), false);
});

test('Ausblenden (_a2Out): steht bis dahin ein neuer Zustand, bleibt das Element stehen', () => {
  const c = karte();
  const el = c._a2El('camera', '');
  c._a2Out('camera', el);
  vor(200);
  // die nächste Aktion beginnt, bevor es weg ist, und nimmt dasselbe Element wieder
  zustand(c, 'camera');
  assert.equal(c._a2El('camera', ''), el);
  vor(1000);
  assert.equal(el.weg, false, 'die neue Aktion behält ihre Kamera');
  assert.equal(c._a2Els.get('camera'), el);
  // der Zustand eines anderen Schatzes hält es nicht fest
  const B = karte();
  const pool = B._a2El('pool', '');
  B._a2Out('pool', pool);
  zustand(B, 'camera');
  vor(450);
  assert.equal(pool.weg, true);
  assert.equal(B._a2Els.has('pool'), false);
});

test('Ausblenden (_a2Out): ohne fade oder nicht mehr in der Szene gleich weg, nicht mehr seins: nichts – ohne Zeitgeber', () => {
  const c = karte();
  // ohne fade (reduzierte Bewegung, Karte aus dem DOM)
  let el = c._a2El('pool', '');
  c._a2Out('pool', el, false);
  assert.equal(el.weg, true, 'ohne fade');
  assert.equal(c._a2Els.has('pool'), false);
  assert.equal(el.cls.has('a2out'), false);
  assert.equal(offen(), 0, 'kein Zeitgeber');
  // schon nicht mehr in der Szene: nur noch vergessen
  el = c._a2El('pool', '');
  el.weg = true;
  c._a2Out('pool', el);
  assert.equal(c._a2Els.has('pool'), false, 'nicht mehr in der Szene');
  assert.equal(el.cls.has('a2out'), false);
  assert.equal(offen(), 0, 'kein Zeitgeber');
  // gehört es dem Schatz nicht mehr (die Szene hat es schon abgegeben): kein Ausblenden, kein Zeitgeber
  el = c._a2El('pool', '');
  c._a2Els.delete('pool');
  c._a2Out('pool', el);
  assert.equal(el.cls.has('a2out'), false, 'nicht mehr seins');
  assert.equal(offen(), 0, 'kein Zeitgeber');
});

// ---------- Takt ----------

test('Takt (_a2Frames): Bild für Bild, solange more() gilt – ein laufender Takt wird nicht doppelt bestellt', () => {
  const c = karte();
  const S = zustand(c, 'tramp');
  let n = 0;
  const draw = () => n++;
  c._a2Frames('tramp', S, draw, () => n < 3);
  assert.equal(bilder.length, 1, 'ein Bild bestellt');
  assert.ok(S.raf, 'und gemerkt (S.raf)');
  assert.equal(n, 0, 'gezeichnet wird erst im Bild');
  // läuft schon: kein zweiter Takt daneben
  c._a2Frames('tramp', S, draw, () => true);
  assert.equal(bilder.length, 1, 'nicht doppelt');
  assert.equal(bild(), 1);
  assert.deepEqual([n, bilder.length], [1, 1]);
  assert.equal(bild(), 1);
  assert.deepEqual([n, bilder.length], [2, 1]);
  // das dritte Bild ist das letzte: more() gilt nicht mehr
  assert.equal(bild(), 1);
  assert.deepEqual([n, bilder.length], [3, 0], 'Schluss, wenn more() nicht mehr gilt');
  assert.equal(S.raf, 0, 'S.raf ist wieder frei');
  // danach kann er neu anlaufen (das Trampolin federt nach, der nächste Abschnitt beginnt)
  n = 0;
  c._a2Frames('tramp', S, draw, () => n < 1);
  assert.equal(bild(), 1);
  assert.deepEqual([n, bilder.length], [1, 0]);
  // ohne Zustand: nichts
  assert.doesNotThrow(() => c._a2Frames('tramp', null, draw, () => true));
  assert.equal(bilder.length, 0);
});

test('Takt (_a2Frames): Er endet mit seinem Zustand – ein noch bestelltes Bild zeichnet nicht mehr und bestellt keins nach', () => {
  const c = karte();
  const S = zustand(c, 'sled');
  let n = 0;
  c._a2Frames('sled', S, () => n++, () => true);
  assert.equal(bild(), 1);
  assert.deepEqual([n, bilder.length], [1, 1]);
  // Der Zustand ist weg, ohne dass jemand das bestellte Bild abgesagt hat: Es kommt noch, tut aber nichts
  c._a2SledS = null;
  assert.equal(bild(), 1, 'das bestellte Bild kommt noch');
  assert.equal(n, 1, 'zeichnet aber nicht mehr');
  assert.equal(bilder.length, 0, 'und bestellt keins nach');
  // Ebenso, wenn schon der Zustand der nächsten Aktion da ist: Nur deren Takt läuft
  const A = zustand(c, 'sled');
  let a = 0;
  c._a2Frames('sled', A, () => a++, () => true);
  const B = zustand(c, 'sled');
  let b = 0;
  c._a2Frames('sled', B, () => b++, () => true);
  assert.equal(bild(), 2);
  assert.deepEqual([a, b], [0, 1], 'der alte zeichnet nicht in den neuen hinein');
  assert.equal(bilder.length, 1);
  assert.equal(bild(), 1);
  assert.deepEqual([a, b], [0, 2]);
});

test('Takt (_a2Frames): Der laufende Abschnitt (S.drive) wird vor dem Zeichnen gestellt, mit f von 0 bis 1', () => {
  const c = karte();
  const S = zustand(c, 'tramp');
  const log = [];
  S.drive = { t0: 1000, ms: 400, step: (f) => log.push(`step ${f}`) };
  c._a2Frames('tramp', S, () => log.push('draw'), () => !!S.drive);
  // ein Bild vor dem Beginn, eins mittendrin, eins genau am Ende, eins danach
  for (const t of [900, 1100, 1400, 2000]) assert.equal(bild(t), 1);
  assert.deepEqual(log, ['step 0', 'draw', 'step 0.25', 'draw', 'step 1', 'draw', 'step 1', 'draw']);
  // der Abschnitt ist vorbei (_a2Drive nimmt ihn weg): noch ein Bild ohne ihn, dann Schluss
  S.drive = null;
  log.length = 0;
  assert.equal(bild(2100), 1);
  assert.deepEqual(log, ['draw']);
  assert.equal(bilder.length, 0);
});

test('Takt (_a2Frames): Ein Fehler beim Zeichnen beendet ihn und wird gemeldet (_err)', () => {
  const fehler = [];
  const c = karte({}, { _err: (wo, e) => fehler.push(`${wo}: ${e.message}`) });
  const S = zustand(c, 'sled');
  c._a2Frames('sled', S, () => {
    throw new Error('kaputt');
  }, () => true);
  assert.doesNotThrow(() => bild());
  assert.deepEqual(fehler, ['Album 2 sled: kaputt']);
  assert.equal(bilder.length, 0, 'kein Bild mehr bestellt');
  // auch ein Fehler im Abschnitt, und auch ohne _err
  c._err = undefined;
  const P = zustand(c, 'tramp');
  P.drive = { t0: 0, ms: 100, step: () => {
    throw new Error('kaputt');
  } };
  let gezeichnet = 0;
  c._a2Frames('tramp', P, () => gezeichnet++, () => true);
  assert.doesNotThrow(() => bild());
  assert.equal(gezeichnet, 0);
  assert.equal(bilder.length, 0);
});

test('Takt (_a2Frames, _a2Clear): ohne requestAnimationFrame (verborgene Karte, alte Tests) passiert nichts', () => {
  const c = karte();
  const { requestAnimationFrame: raf, cancelAnimationFrame: caf } = WELT;
  delete WELT.requestAnimationFrame;
  delete WELT.cancelAnimationFrame;
  try {
    const S = zustand(c, 'tramp');
    assert.doesNotThrow(() => c._a2Frames('tramp', S, () => {}, () => true));
    assert.equal(S.raf, 0);
    S.raf = 7;
    assert.doesNotThrow(() => c._a2Clear('tramp', S));
    assert.equal(c._a2TrampS, null);
  } finally {
    Object.assign(WELT, { requestAnimationFrame: raf, cancelAnimationFrame: caf });
  }
  assert.equal(bilder.length + abgesagt.length, 0);
});

// ---------- Teilchen ----------

test('Teilchen (_a2Fx): hängt in .fx, gehört zum Zustand und ist nach seiner Zeit von selbst weg', () => {
  const c = karte();
  const S = zustand(c, 'pool');
  const tropfen = new El();
  const welle = new El();
  assert.equal(c._a2Fx(S, tropfen, 600), tropfen, 'gibt das Element zurück');
  c._a2Fx(S, welle, 900);
  assert.equal(tropfen.parentElement, c._el.fx);
  assert.equal(c._el.fx.kinder.length, 2);
  assert.ok(S.fx.has(tropfen) && S.fx.has(welle), 'gehört zum Zustand');
  vor(599);
  assert.equal(tropfen.weg, false, 'nach 599 ms noch da');
  vor(1);
  assert.equal(tropfen.weg, true, 'nach 600 ms weg');
  assert.equal(S.fx.has(tropfen), false, 'und der Zustand kennt es nicht mehr');
  // jedes nach seiner eigenen Zeit
  assert.equal(welle.weg, false);
  assert.ok(S.fx.has(welle));
  vor(300);
  assert.equal(welle.weg, true);
  assert.equal(S.fx.size, 0);
});

test('Teilchen (_a2Fx): Endet der Zustand vor seiner Zeit, geht es mit ihm', () => {
  const c = karte();
  const S = zustand(c, 'sled');
  const flocke = c._a2Fx(S, new El(), 1300);
  vor(100);
  assert.equal(flocke.weg, false);
  c._a2Clear('sled', S);
  assert.equal(flocke.weg, true);
});

// ---------- Ducken ----------

test('Ducken (_a2Duck): crouch für ms, gewartet wird mit _wait', async () => {
  const c = karte();
  const p = c._el.pika;
  const dabei = [];
  c._wait = async (ms) => void dabei.push([ms, p.cls.has('crouch')]);
  await c._a2Duck(260);
  assert.deepEqual(dabei, [[260, true]], 'einmal gewartet, 260 ms, geduckt');
  assert.equal(p.cls.has('crouch'), false, 'danach steht er wieder');
});

test('Ducken (_a2Duck) mit dem Freund: gewartet wird mit dessen w, nicht mit _wait', async () => {
  const c = karte();
  const p = c._el.pika;
  const dabei = [];
  // (w aus _withFriend bricht ab, wenn der Freund geht; _wait wüsste davon nichts)
  const w = async (ms) => void dabei.push([ms, p.cls.has('crouch')]);
  await c._a2Duck(320, w);
  assert.deepEqual(dabei, [[320, true]], 'mit w gewartet, 320 ms, geduckt');
  assert.deepEqual(c.warten, [], 'nicht mit _wait');
  assert.equal(p.cls.has('crouch'), false, 'danach steht er wieder');
});

test('Ducken (_a2Duck): Bricht das Warten ab, bleibt crouch stehen (das nimmt _cleanup)', async () => {
  const c = karte({}, { _wait: async () => Promise.reject(new Error('abgebrochen')) });
  await assert.rejects(c._a2Duck(260), /abgebrochen/);
  assert.equal(c._el.pika.cls.has('crouch'), true);
  // ebenso mit dem Freund
  const B = karte();
  await assert.rejects(B._a2Duck(260, async () => Promise.reject(new Error('Freund geht'))), /Freund geht/);
  assert.equal(B._el.pika.cls.has('crouch'), true);
});

// ---------- Vögel ----------

// Die Verschiebungen einer Animation in px: [[x, y], …]
const stationen = (kf) => Array.from(kf, (k) => (String(k.transform).match(/-?\d+(\.\d+)?/g) || []).map(Number));

test('Vogel (_a2BirdIn): Er fliegt von schräg oben an und landet auf seinem Platz', () => {
  const c = karte();
  for (const [dx, dy] of [[-90, -60], [140, -75]]) {
    const el = new El();
    const a = c._a2BirdIn(el, dx, dy, 900);
    assert.equal(el.flug.length, 1, 'eine Animation');
    assert.equal(a, el.flug[0], 'die er zurückgibt (der Abbruch hält sie an)');
    const P = stationen(a.kf);
    assert.ok(P.length >= 3, `${P.length} Stationen`);
    assert.deepEqual(P[0], [dx, dy], 'beginnt bei dx, dy');
    assert.deepEqual(P.at(-1), [0, 0], 'endet auf seinem Platz');
    // Er kommt von der Seite immer näher und bleibt bis zuletzt über dem Platz
    for (let i = 1; i < P.length; i++) assert.ok(Math.abs(P[i][0]) < Math.abs(P[i - 1][0]), `Station ${i}: ${P}`);
    for (const [x, y] of P.slice(0, -1)) assert.ok(y < 0 && Math.sign(x) === Math.sign(dx), `über dem Platz, von derselben Seite: ${P}`);
    assert.equal(a.opt.duration, 900);
    assert.equal(a.opt.easing, 'ease-out');
    assert.equal(a.opt.fill, undefined, 'danach sitzt er einfach da');
  }
  // ein Browser ohne Web Animations: Er sitzt gleich da, kein Fehler
  const alt = new El();
  alt.animate = undefined;
  let a = 'offen';
  assert.doesNotThrow(() => (a = c._a2BirdIn(alt, -90, -60, 900)));
  assert.equal(a, undefined);
});

test('Vogel (_a2BirdOut): Er fliegt zur Seite out nach oben über den Rand und bleibt draußen', () => {
  const c = karte();
  for (const out of [-1, 1]) {
    const el = new El();
    const y = 120;
    c._a2BirdOut(el, out, y, 700);
    assert.equal(el.flug.length, 1, 'eine Animation');
    const { kf, opt } = el.flug[0];
    const P = stationen(kf);
    assert.ok(P.length >= 2, `${P.length} Stationen`);
    assert.deepEqual(P[0], [0, 0], 'beginnt auf seinem Platz');
    for (let i = 1; i < P.length; i++) {
      assert.ok(Math.sign(P[i][0]) === out && Math.abs(P[i][0]) > Math.abs(P[i - 1][0]), `zur Seite ${out}: ${P}`);
      assert.ok(P[i][1] < P[i - 1][1], `aufwärts: ${P}`);
    }
    // am Ende ist er oben aus dem Bild (höher, als er vom oberen Rand entfernt saß) und ein gutes Stück zur Seite
    assert.ok(P.at(-1)[1] < -y, `über den oberen Rand: ${P.at(-1)}`);
    assert.ok(Math.abs(P.at(-1)[0]) >= c._W * 0.4, `zur Seite: ${P.at(-1)}`);
    assert.equal(opt.duration, 700);
    assert.equal(opt.easing, 'ease-in');
    assert.equal(opt.fill, 'forwards', 'er bleibt draußen, bis sein Element weg ist');
  }
});
