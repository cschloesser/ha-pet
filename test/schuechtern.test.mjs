// Schüchterner Blick: echtes Bündel mit eigener Uhr und umschaltbarer Bewegungsreduktion.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { BODY } from '../src/grafik/pika.js';
import { SHY_FRONT, shyContour } from '../src/grafik/schuechtern.js';

// Ändert jemand BODY, muss die Frontkontur mitziehen: Fehlt ein Punkt, stünde NaN im Pfad, ein überzähliger fiele
// stillschweigend weg.
test('Schüchterner Blick: die Frontkontur hat dieselben Stützpunkte wie BODY', () => {
  const zahlen = (d) => d.match(/[\d.]+/g).map(Number);
  const form = (d) => d.replace(/[\d.]+/g, '#');
  assert.equal(SHY_FRONT.length, zahlen(BODY).length);
  assert.deepEqual(zahlen(shyContour(0)), zahlen(BODY));
  assert.deepEqual(zahlen(shyContour(1)), SHY_FRONT);
  for (const turn of [0, 0.5, 1]) assert.equal(form(shyContour(turn)), form(BODY));
});

let T, jetzt;
const ruhe = { matches: false };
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
  window: { matchMedia: () => ruhe, customCards: [] }, document: { hidden: false },
  HTMLElement: class { attachShadow() {} }, customElements: { get: () => null, define() {} },
  Date: Uhr, Math: Object.assign(Object.create(Math), { random: () => 0.5 }), AbortController,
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
  classList: new Klassen(), style: { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } },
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
const karte = (depth, still = false) => {
  wecker.clear();
  jetzt = new Date(2026, 5, 10, 12).getTime();
  ruhe.matches = still;
  const c = Object.assign(new T.PikaPetCard(), {
    _el: new Proxy({}, { get: (t, k) => (t[k] ??= element()) }),
    _cfg: { depth }, _W: 600, _H: 250, _Hs: 250, _g: { gy: 225, pW: 120, pH: 100, xR: 546 },
    _ac: new AbortController(), _lane: depth ? 1 : 0, _running: true,
    _liveX() { return this._x; }, _liveLift() { return this._laneDy(); },
    _a2Cleanup() {}, _say() {}, _hearts() {}, _emote() {},
  });
  c._setX(180, true);
  return c;
};
const boden = (spur) => T.buehneZ(spur ? T.REIHE.hinten : 0, 'pika');

// Jede Wartestelle festhalten, wahlweise genau dort abbrechen. Die echte Schleife räumt nach beidem auf.
async function lauf(c, stopp = -1) {
  const p = c._el.pika;
  const bilder = [];
  const warten = c._wait.bind(c);
  let abbruch;
  c._wait = (ms) => {
    const n = bilder.length;
    bilder.push({ x: c._x, spur: c._lane, z: Number(p.style.zIndex), shy: p.classList.contains('shy'), laeuft: p.classList.contains('walking') });
    const ende = warten(ms);
    if (n === stopp) {
      c._interrupt();
      return ende.catch((e) => { abbruch = e; throw e; });
    }
    vor(ms);
    return ende;
  };
  try {
    await c._run('shy');
    assert.equal(stopp, -1, 'Abbruch übergangen');
  } catch (e) {
    if (e !== abbruch) throw e;
  }
  c._cleanup();
  assert.equal(c._action, null);
  assert.equal(c._lift, 0);
  assert.equal(p.classList.contains('shy'), false);
  assert.equal(Number(p.style.zIndex), boden(c._lane));
  vor(10000);
  assert.equal(Number(p.style.zIndex), boden(c._lane), 'kein nachträglicher Ebenenwechsel');
  assert.deepEqual([...p.classList].filter((k) => !['left', 'lane1'].includes(k)), []);
  return bilder;
}

test('Schüchterner Blick ist unterbrechbar und pausiert bei Regen, Sturm und nach seinem Auftritt', async () => {
  const c = karte(true);
  const gewicht = (wx = {}) => c._cuteActs({ g: 90, s: 80, clean: 100, elev: 45, wx }).find(([, k]) => k === 'shy')?.[0] ?? 0;
  assert.ok(T.ACT_SMALL.includes('shy') && T.WX_STOP.includes('shy'));
  assert.ok(gewicht() > 0);
  assert.equal(gewicht({ wet: true }), 0);
  assert.equal(gewicht({ storm: true }), 0);
  const beginn = jetzt;
  await lauf(c);
  vor(beginn + 89999 - jetzt);
  assert.equal(gewicht(), 0);
  vor(90000);
  assert.ok(gewicht() > 0);
});

test('Schüchterner Blick wechselt die Ebene im Sprung und räumt auch mitten in der Drehung auf', async (t) => {
  let bild;
  Object.assign(kontext, {
    performance: { now: () => 0 },
    requestAnimationFrame(fn) { bild = fn; return 1; },
    cancelAnimationFrame() { bild = null; },
  });
  t.after(() => {
    for (const k of ['performance', 'requestAnimationFrame', 'cancelAnimationFrame']) delete kontext[k];
  });
  const c = karte(false);
  c._setX(300, true);
  const p = c._el.pika;
  const koerper = p.querySelector('.body > path'), maske = p.querySelector('#bodyclip path');
  const pfoten = p.querySelector('.paws');
  const aktion = c._run('shy');
  await Promise.resolve();
  assert.equal(pfoten.style.opacity, '0');
  bild(1200);
  assert.ok(Number(p.style.zIndex) > boden(0) && Number(p.style.zIndex) < T.BZ.sauger);
  bild(2950);
  assert.equal(Number(p.style.zIndex), T.buehneZ(.1, 'pika'));
  assert.equal(pfoten.style.opacity, '1');
  assert.ok(p.classList.contains('shy-red'));
  assert.equal(c._shyState.view.faceX, 75);
  assert.equal(koerper.d, maske.d);
  assert.notEqual(koerper.d, BODY);
  bild(5300);
  const spaet = bild;
  c._interrupt();
  c._cleanup();
  assert.equal(bild, null);
  spaet(5350); // ein schon zugestelltes Bild darf den Pika nicht wieder nach vorn holen
  await assert.rejects(aktion);
  assert.equal(Number(p.style.zIndex), boden(0));
  assert.equal(koerper.d, BODY);
  assert.equal(maske.d, BODY);
  assert.equal(pfoten.style.opacity, undefined);
  for (const el of [...p.children.values(), ...pfoten.children.values(), c._el.anchor]) {
    assert.equal(el.style.transform, undefined);
  }
});

for (const depth of [true, false]) {
  test(`Schüchterner Blick mit depth=${depth}: vorn vor den Geräten, Abbruch an jeder Wartestelle`, async () => {
    const bilder = await lauf(karte(depth));
    const glas = T.buehneZ(0.1, 'pika');
    assert.ok(glas > T.BZ.sauger && glas <= T.BUEHNE_MAX);
    assert.ok(bilder.some((b) => b.laeuft && !b.shy && b.z === boden(depth)));
    assert.ok(bilder.some((b) => b.shy && b.z === glas));
    for (const b of bilder.filter((b) => b.shy)) {
      assert.equal(b.x, 300);
      assert.equal(b.spur, 0);
      assert.equal(b.laeuft, false);
    }
    for (let i = 0; i < bilder.length; i++) await lauf(karte(depth), i);
  });

  test(`Schüchterner Blick mit depth=${depth}: „Bewegung reduzieren“ lässt ihn am Platz`, async () => {
    const bilder = await lauf(karte(depth, true));
    assert.ok(bilder.some((b) => b.shy));
    assert.ok(bilder.every((b) => !b.laeuft && b.x === 180 && b.z === boden(depth)));
    for (let i = 0; i < bilder.length; i++) await lauf(karte(depth, true), i);
  });
}
