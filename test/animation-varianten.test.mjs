// Steh-Varianten (_idle) und neue Nahaufnahme-Varianten am Kartenrand (D, E, F).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { BODY } from '../src/grafik/pika.js';
import { NAH, NAH_MS, nahPose, nahStill, nahContour, shyDrawing } from '../src/grafik/schuechtern.js';

let T, jetzt;
const ruhe = { matches: false };
let zufall = 0.5;
const wecker = new Set();
class Uhr extends Date {
  constructor(...a) { super(...(a.length ? a : [jetzt])); }
  static now() { return jetzt; }
}
const vor = (ms) => {
  jetzt += ms;
  for (const w of [...wecker].sort((a, b) => a.t - b.t)) if (w.t <= jetzt && wecker.delete(w)) w.fn();
};
const kontext = {
  window: { matchMedia: () => ruhe, customCards: [] },
  document: { hidden: false },
  HTMLElement: class { attachShadow() {} },
  customElements: { get: () => null, define() {} },
  Date: Uhr,
  Math: Object.assign(Object.create(Math), { random: () => zufall }),
  AbortController,
  setTimeout(fn, ms) { const w = { fn, t: jetzt + ms }; wecker.add(w); return w; },
  clearTimeout: (w) => wecker.delete(w),
  __pikaTest: (x) => (T = x),
};
vm.runInNewContext(fs.readFileSync(process.env.PIKA_BUNDLE || new URL('../pika-pet-card.js', import.meta.url), 'utf8'),
  kontext, { filename: 'pika-pet-card.js' });

class Klassen extends Set {
  add(...liste) { for (const k of liste) super.add(k); }
  remove(...liste) { for (const k of liste) this.delete(k); }
  contains(k) { return this.has(k); }
  toggle(k, an = !this.has(k)) { if (an) this.add(k); else this.delete(k); return an; }
}
const element = () => ({
  classList: new Klassen(),
  style: { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } },
  children: new Map(),
  setAttribute(k, v) { this[k] = String(v); },
  querySelector(k) {
    if (!this.children.has(k)) this.children.set(k, element());
    return this.children.get(k);
  },
  querySelectorAll(k) {
    return Array.from({ length: k === '.feet ellipse' ? 3 : 2 }, (_, i) => this.querySelector(k + i));
  },
});

const karte = ({ depth = false, still = false, wx = {}, g = 85 } = {}) => {
  wecker.clear();
  jetzt = new Date(2026, 5, 10, 14).getTime();
  ruhe.matches = still;
  zufall = 0.5;
  const c = Object.assign(new T.PikaPetCard(), {
    _el: new Proxy({}, { get: (t, k) => (t[k] ??= element()) }),
    _cfg: { depth },
    _W: 600, _H: 250, _Hs: 250,
    _g: { gy: 225, pW: 120, pH: 100, xR: 546 },
    _ac: new AbortController(),
    _lane: 0,
    _running: true,
    _wx: wx,
    _stats: { s: 80, g, lu: jetzt },
    _get(k) { return k === 'g' ? g : 80; },
    _liveX() { return this._x; },
    _liveLift() { return this._laneDy(); },
    _a2Cleanup() {}, _roomTidy() {}, _say() {}, _hearts() {}, _emote() {},
  });
  c._setX(300, true);
  return c;
};

async function lauf(c, starte, stopp = -1) {
  const p = c._el.pika;
  const bilder = [];
  const warten = c._wait.bind(c);
  let abbruch;
  c._wait = (ms) => {
    const n = bilder.length;
    bilder.push({ ms, kl: [...p.classList], nah: c._shyState?.k || null, x: c._x });
    const ende = warten(ms);
    if (n === stopp) {
      c._interrupt();
      return ende.catch((e) => { abbruch = e; throw e; });
    }
    vor(ms);
    return ende;
  };
  try {
    await starte();
    assert.equal(stopp, -1, 'Abbruch übergangen');
  } catch (e) {
    if (e !== abbruch) throw e;
  }
  c._cleanup();
  vor(10000);
  assert.deepEqual([...p.classList].filter((k) => !['left', 'lane1', 'sad'].includes(k)), []);
  return bilder;
}

// ---------- 1. Steh-Varianten (_idle) ----------

test('Steh-Varianten: alle vier laufen sauber durch und räumen an jeder Wartestelle auf', async () => {
  const erwartet = {
    sway: ['idle-sway', 'content'],
    sigh: ['idle-sigh', 'content'],
    pawshake: ['idle-paw'],
    tasty: ['idle-tasty', 'content'],
  };
  for (const [art, klassen] of Object.entries(erwartet)) {
    const c = karte();
    c._idleNext = art;
    const B = await lauf(c, () => c._run('idle'));
    for (const k of klassen) {
      assert.ok(B.some((b) => b.kl.includes(k)), `${art}: Klasse ${k} fehlt`);
    }
    for (let i = 0; i < B.length; i++) {
      const c2 = karte();
      c2._idleNext = art;
      await lauf(c2, () => c2._run('idle'), i);
    }
  }
});

test('Steh-Varianten: Zufall trifft still und alle vier Varianten, bei reduzierter Bewegung und Trauer ruhig', async () => {
  const gesehen = new Set();
  for (const r of [0.1, 0.55, 0.7, 0.82, 0.94]) {
    const c = karte();
    zufall = r;
    const B = await lauf(c, () => c._run('idle'));
    const kl = new Set(B.flatMap((b) => b.kl));
    if (kl.has('idle-sway')) gesehen.add('sway');
    else if (kl.has('idle-sigh')) gesehen.add('sigh');
    else if (kl.has('idle-paw')) gesehen.add('pawshake');
    else if (kl.has('idle-tasty')) gesehen.add('tasty');
    else gesehen.add('still');
  }
  assert.deepEqual([...gesehen].sort(), ['pawshake', 'sigh', 'still', 'sway', 'tasty']);

  // Bewegung reduzieren: keine Steh-Animation
  for (const r of [0.1, 0.55, 0.9]) {
    const c = karte({ still: true });
    zufall = r;
    const B = await lauf(c, () => c._run('idle'));
    const kl = new Set(B.flatMap((b) => b.kl));
    for (const k of ['idle-sway', 'idle-sigh', 'idle-paw', 'idle-tasty']) {
      assert.equal(kl.has(k), false, `calmMotion darf nicht ${k} setzen`);
    }
  }

  // Traurig: bleibt ruhig sitzen
  const sad = karte({ g: 15 });
  sad._el.pika.classList.add('sad');
  zufall = 0.7;
  const B = await lauf(sad, () => sad._run('idle'));
  const kl = new Set(B.flatMap((b) => b.kl));
  for (const k of ['idle-sway', 'idle-sigh', 'idle-paw', 'idle-tasty']) {
    assert.equal(kl.has(k), false, `traurig darf nicht ${k} setzen`);
  }
});

// ---------- 2. Nahaufnahme-Varianten am Kartenrand (D, E, F) ----------

test('Nahaufnahme D, E, F: eigene Bewegungen und saubere Kontur', () => {
  const n = BODY.match(/[\d.]+/g).length;
  for (const k of ['D', 'E', 'F']) {
    assert.equal(NAH[k].front.length, n, k);
    assert.equal(nahContour(NAH[k].front, 0).replace(/[\d.]+/g, '#'), BODY.replace(/[\d.]+/g, '#'));
  }

  // D: schaut erst zur einen, dann zur anderen Seite
  const d1 = nahPose('D', 2950);
  const d2 = nahPose('D', 4300);
  assert.ok(d1.lean > 0.9 && d1.lookDir === -1, 'D blickt zuerst links');
  assert.ok(d2.lean < -0.8 && d2.lookDir === 1, 'D blickt danach rechts');

  // E: zweistufiges Heranrücken an die Scheibe, gequetschte Nase, Schielen, danach Lächeln
  const eVor = nahPose('E', 1950);
  const eNah = nahPose('E', 3200);
  const eDanach = nahPose('E', 4450);
  assert.ok(eVor.near > 0.7 && eVor.near < 0.85, 'E hält erst kurz vor der Scheibe');
  assert.ok(eNah.near > 0.99 && eNah.squish > 0.9 && eNah.cross > 0.9, 'E drückt Nase ans Fenster');
  assert.ok(eDanach.happy > 0.9 && eDanach.red, 'E lächelt danach mit roten Bäckchen');

  // F: rechte Pfote oben und winkt hin und her, mit lächelnden Augen
  let minW = 0, maxW = 0;
  for (let t = 2400; t <= 4100; t += 40) {
    const f = nahPose('F', t);
    minW = Math.min(minW, f.wave);
    maxW = Math.max(maxW, f.wave);
  }
  assert.ok(minW < -15 && maxW > 15, `F winkt beidseitig (${minW.toFixed(1)} … ${maxW.toFixed(1)})`);
  assert.ok(nahPose('F', 3000).happy > 0.9 && nahPose('F', 3000).red);
});

test('Nahaufnahme D, E, F: Zeichnen, Klassen und Aufräumen bei Abbruch mitten in der Bewegung', async (t) => {
  let bild;
  Object.assign(kontext, {
    performance: { now: () => 0 },
    requestAnimationFrame(fn) { bild = fn; return 1; },
    cancelAnimationFrame() { bild = null; },
  });
  t.after(() => {
    for (const k of ['performance', 'requestAnimationFrame', 'cancelAnimationFrame']) delete kontext[k];
  });

  // D, E, F durch _shy mit _nahNext starten, prüfen, mitten drin abbrechen
  const proben = [
    ['D', 2950, 'shy-look-l', 'nah-d'],
    ['D', 4300, 'shy-look-r', 'nah-d'],
    ['E', 3200, 'shy-cross', 'nah-e'],
    ['E', 4450, 'shy-happy', 'nah-e'],
    ['F', 3000, 'shy-happy', 'nah-f'],
  ];
  for (const [k, ms, klasse, nahKl] of proben) {
    const c = karte();
    const p = c._el.pika;
    c._nahNext = k;
    const aktion = c._run('shy');
    await Promise.resolve();
    bild(ms);
    assert.ok(p.classList.contains('shy') && p.classList.contains(nahKl), `${k} bei ${ms}`);
    assert.ok(p.classList.contains(klasse), `${k} bei ${ms}: ${klasse}`);
    if (k === 'E' && ms === 3200) assert.match(p.querySelector('.nose').style.transform, /scale\([\d.]+, [\d.]+\)/);
    c._interrupt();
    c._cleanup();
    await assert.rejects(aktion);
    assert.equal(c._shyState, null);
    assert.deepEqual([...p.classList].filter((x) => !['left', 'lane1'].includes(x)), []);
    assert.equal(p.querySelector('.body > path').d, BODY);
  }
});

test('Zufälliges _shy wählt aus B, D, E, F und beachtet Bewegung reduzieren', async () => {
  const arten = new Set();
  for (const r of [0.1, 0.35, 0.6, 0.9]) {
    const c = karte();
    zufall = r;
    const B = await lauf(c, () => c._run('shy'));
    const nah = B.find((b) => b.nah);
    assert.ok(nah, `r=${r}`);
    arten.add(nah.nah);
  }
  assert.deepEqual([...arten].sort(), ['B', 'D', 'E', 'F']);

  for (const k of ['D', 'E', 'F']) {
    const c = karte({ still: true });
    c._setX(180, true);
    c._nahNext = k;
    const B = await lauf(c, () => c._run('shy'));
    assert.ok(B.every((b) => b.x === 180), `${k} still: bleibt am Platz`);
    assert.ok(B.some((b) => b.nah === k));
  }
});

test('Stil enthält die neuen Steh- und Nahaufnahme-Klassen sowie Regeln für reduzierte Bewegung', () => {
  for (const s of ['.idle-sway .hop', '.idle-sigh .hop', '.idle-paw .hop', '.idle-tasty .nose',
    '.pika.shy.nah-d .hd', '.shy-happy .heye', '.shy-cross:not(.shy-blink) .eye-l', '.shy-look-l:not(.shy-blink) .eye']) {
    assert.ok(T.STYLES.includes(s), `Stil fehlt: ${s}`);
  }
});
