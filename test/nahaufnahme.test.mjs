// Nahaufnahme mit Anlass (0.54): die Bewegungen A „Ein Hüpfer näher“ und C „Über den Rand“ neben B „Ein bisschen
// schüchtern“, das Wiedersehen nach einer Pause (Regel, Zeitstempel je Gerät, Ablauf), Schatz und Werkstück zeigen.
// node --test. Die reinen Teile kommen aus src/, die Abläufe aus dem gebauten Bündel mit eigener Uhr (wie
// schuechtern.test.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { BODY } from '../src/grafik/pika.js';
import { NAH, NAH_MS, NAH_RUHIG, nahPose, nahStill, nahMass, nahRand, nahContour, shyPose, shyDrawing } from '../src/grafik/schuechtern.js';
import { NAH_PAUSE, NAH_GROSS, seenGap, wiederFaellig } from '../src/logik/nahaufnahme.js';
import { werkBild, roomBack } from '../src/grafik/stube.js';
import { roomGeo } from '../src/logik/stube.js';

// ---------- Attrappen ----------
// Die Teile des Pikas, an denen die Nahaufnahme dreht (src/grafik/schuechtern.js), und ein Abzug dessen, was sie dort
// gesetzt hat.
class Klassen extends Set {
  add(...liste) { for (const k of liste) super.add(k); }
  remove(...liste) { for (const k of liste) this.delete(k); }
  contains(k) { return this.has(k); }
  toggle(k, an = !this.has(k)) { if (an) this.add(k); else this.delete(k); return an; }
}
const element = (name = '') => ({
  name, classList: new Klassen(), style: { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } },
  children: new Map(), attr: {},
  setAttribute(k, v) { this.attr[k] = String(v); },
  getAttribute(k) { return this.attr[k]; },
  appendChild(k) { k.parent = this; return k; },
  querySelector(k) {
    if (!this.children.has(k)) this.children.set(k, element(k));
    return this.children.get(k);
  },
  querySelectorAll(k) {
    return Array.from({ length: k === '.feet ellipse' ? 3 : 2 }, (_, i) => this.querySelector(k + i));
  },
});
// Alles, was an pika und anchor hängt: je Teil seine Stilwerte und Attribute (ohne Funktionen), dazu die Klassen
const abzug = (pika, anchor) => {
  const out = {};
  const gehe = (el, pfad) => {
    const stil = Object.fromEntries(Object.entries(el.style).filter(([, v]) => typeof v !== 'function'));
    if (Object.keys(stil).length) out[`${pfad} style`] = stil;
    if (Object.keys(el.attr).length) out[`${pfad} attr`] = { ...el.attr };
    for (const [k, kind] of el.children) gehe(kind, `${pfad} > ${k}`);
  };
  gehe(pika, 'pika');
  gehe(anchor, 'anchor');
  out.klassen = [...pika.classList].sort();
  return out;
};

const zahlen = (s) => String(s).match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/g)?.map(Number) || [];
const form = (s) => String(s).replace(/-?\d+(?:\.\d+)?(?:e-?\d+)?/g, '#');

// ---------- 1. Die Bewegungen ----------

// Vor dem Umbau aufgenommen (0.53.0): was shyDrawing an den Teilen des Pikas setzt, zu elf Zeiten, auf drei Karten.
// Der Umbau auf drei Bewegungen darf an B nichts ändern.
test('B „Ein bisschen schüchtern“ zeichnet nach dem Umbau dasselbe wie 0.53.0', () => {
  const gold = JSON.parse(fs.readFileSync(new URL('./nah-b.json', import.meta.url), 'utf8'));
  const lagen = new Map();
  for (const g of gold) {
    const key = [g.H, g.Hs, g.pH, g.dir, g.hut].join('|');
    if (!lagen.has(key)) {
      const pika = element('pika'), anchor = element('anchor');
      if (g.hut) pika.classList.add('fest-xmas');
      lagen.set(key, { pika, anchor, view: shyDrawing(pika, anchor) });
    }
    const L = lagen.get(key);
    if (g.t === 'clear') L.view.clear();
    else {
      L.view.draw(shyPose(g.t), g.H, g.Hs, g.pH, g.dir);
      assert.ok(Math.abs(L.view.faceX - g.faceX) < 1e-9, `faceX bei ${g.t}`);
    }
    const ist = abzug(L.pika, L.anchor);
    assert.deepEqual(Object.keys(ist).sort(), Object.keys(g.bild).sort(), `Teile bei ${g.t} (${key})`);
    for (const [teil, soll] of Object.entries(g.bild)) {
      if (teil === 'klassen') {
        assert.deepEqual(ist.klassen, soll, `Klassen bei ${g.t}`);
        continue;
      }
      for (const [k, v] of Object.entries(soll)) {
        const w = ist[teil][k];
        assert.equal(form(w), form(v), `${teil} ${k} bei ${g.t} (${key}): ${w} statt ${v}`);
        const a = zahlen(w), b = zahlen(v);
        for (let i = 0; i < b.length; i++) assert.ok(Math.abs(a[i] - b[i]) < 1e-6, `${teil} ${k} bei ${g.t} (${key}): ${w} statt ${v}`);
      }
    }
  }
  assert.equal(gold.length, 36);
});

test('Konturen: C dreht mit denselben Stützpunkten wie BODY, A bleibt seitlich', () => {
  const n = BODY.match(/[\d.]+/g).length;
  assert.equal(NAH.C.front.length, n);
  assert.equal(NAH.B.front.length, n);
  assert.equal(NAH.A.front, null);
  for (const turn of [0, 0.3, 1]) assert.equal(form(nahContour(NAH.C.front, turn)), form(BODY));
  assert.deepEqual(zahlen(nahContour(NAH.C.front, 0)), zahlen(BODY));
  assert.deepEqual(zahlen(nahContour(NAH.C.front, 1)), NAH.C.front);
  // A fasst die Kontur nie an: Nach dem Zeichnen steht dort nichts
  const pika = element('pika'), anchor = element('anchor');
  const view = shyDrawing(pika, anchor, 'A');
  for (const t of [0, 1200, 2350, 5400]) view.draw(nahPose('A', t), 248, 248, 99.2, 1);
  assert.equal(pika.querySelector('.body > path').attr.d, undefined);
  assert.equal(pika.querySelector('.paws').style.opacity, '0', 'A zeigt keine Pfötchen');
  assert.equal(view.faceX, 90);
  // … und clear räumt bei jeder Bewegung alles weg, was sie gesetzt hat
  for (const k of ['A', 'B', 'C', 'D', 'E', 'F']) {
    const p = element('pika'), a = element('anchor');
    const v = shyDrawing(p, a, k);
    v.draw(nahPose(k, 2950), 248, 248, 99.2, -1, 12);
    v.clear();
    const rest = abzug(p, a);
    // (die Klassen shy, shy-red, shy-blink, nah-a … nah-f nimmt ihm die Karte ab: _shyEnd)
    for (const [teil, werte] of Object.entries(rest)) {
      if (teil.endsWith(' style')) assert.deepEqual(werte, {}, `${k}: ${teil}`);
    }
    assert.equal(p.querySelector('.body > path').attr.d, BODY, k);
    assert.equal(p.querySelector('#fur').attr.cx, '88', k);
  }
});

test('Posen: jede Bewegung beginnt und endet in normaler Größe, C duckt sich nur dazwischen', () => {
  assert.deepEqual(NAH_MS, { A: 5400, B: 6400, C: 6400, D: 6800, E: 6600, F: 6200 });
  for (const k of ['A', 'B', 'C', 'D', 'E', 'F']) {
    for (const t of [0, NAH_MS[k]]) {
      const P = nahPose(k, t);
      assert.ok(Math.abs(P.near) < 1e-9 && Math.abs(P.turn) < 1e-9 && Math.abs(P.air) < 1e-9, `${k} bei ${t}`);
      assert.ok(Math.abs(P.lift || 0) < 1e-9, `${k} lift bei ${t}`);
    }
    let max = 0;
    for (let t = 0; t <= NAH_MS[k]; t += 50) {
      const P = nahPose(k, t);
      assert.ok(P.near >= -1e-9 && P.near <= 1 + 1e-9 && P.turn >= -1e-9 && P.turn <= 1 + 1e-9, `${k} bei ${t}`);
      max = Math.max(max, P.near);
    }
    assert.ok(max > 0.999, `${k} kommt ganz nach vorn`);
    // Bewegung reduzieren: die Geste an Ort und Stelle
    const S = nahStill(k);
    assert.deepEqual([S.near, S.twitch, S.lift], [0, 0, 0], k);
    assert.ok(S.lean > 0.9, `${k}: geneigt`);
  }
  assert.equal(nahPose('B', 1234).near, shyPose(1234).near);
  assert.equal(nahPose('A', 2000).turn, 0);
  assert.equal(nahPose('A', 2000).hands, 0);
  // C: Er duckt sich weg (lift > 0), die Pfötchen sind da, bevor er wieder hochkommt, und beim Satz (2,9 s) ist er oben
  assert.ok(nahPose('C', 2000).lift > 150);
  assert.ok(nahPose('C', 2160).hands > 0.99 && nahPose('C', 2160).lift > 150, 'Pfötchen zuerst');
  assert.ok(Math.abs(nahPose('C', 2950).lift) < 6);
  assert.ok(NAH_RUHIG < NAH_MS.A);
});

test('Maße: Die Figur passt auf jeder Karte unter die Leiste und rückt am Rand ins Bild', () => {
  for (const [W, Hs] of [[372, 248], [500, 248], [760, 248], [372, 504], [380, 184]]) {
    const H = Math.min(Hs, 248); // (hohe Karten: Die Größeneinheit bleibt die der Bühne)
    const pH = H * 0.4;
    for (const k of ['A', 'B', 'C', 'D', 'E', 'F']) {
      for (const hut of [false, true]) {
        const M = nahMass(k, 1, H, Hs, pH, hut);
        const v = NAH[k];
        // sichtbar zwischen Ohren und Kartenrand: nicht höher als der Platz unter der Leiste (39 px)
        const sichtbar = M.height * (hut ? v.lim + 0.16 : v.lim);
        assert.ok(sichtbar <= Hs - 39 + 1e-6, `${k} ${W}×${Hs}${hut ? ' mit Hut' : ''}: ${sichtbar.toFixed(1)} px`);
        assert.ok(M.height > pH * 1.5, `${k} ${W}×${Hs}: größer als sonst`);
        assert.ok(nahMass(k, 0, H, Hs, pH, hut).height === pH && nahMass(k, 0, H, Hs, pH).dx === 0 && nahMass(k, 0, H, Hs, pH).dy === 0);
        // am Rand: Die Mitte der Figur liegt danach mindestens ihre halbe Breite vom Rand (oder in der Kartenmitte)
        const m = Math.min(W / 2, M.height * 0.48);
        for (const dir of [1, -1]) {
          for (let x = pH * 0.54; x <= W - pH * 0.54; x += 7) {
            const cx = x + dir * M.dx + nahRand(k, x, dir, W, H, Hs, pH, hut);
            assert.ok(cx >= m - 1e-6 && cx <= W - m + 1e-6, `${k} ${W}×${Hs} x=${x.toFixed(0)} dir=${dir}: Mitte ${cx.toFixed(1)}`);
          }
        }
      }
    }
    // In der Mitte der Karte rückt niemand (Wiedersehen und „schüchtern“ beginnen dort)
    assert.equal(nahRand('C', W / 2, 1, W, H, Hs, pH), 0, `C ${W}×${Hs}`);
    assert.equal(nahRand('B', W / 2, -1, W, H, Hs, pH), 0, `B ${W}×${Hs}`);
  }
  // Die Ebene folgt dem Fußpunkt: A rückt weniger weit unter die Bodenlinie als B und C
  assert.ok(NAH.A.bot > 0 && NAH.A.bot < NAH.B.bot && NAH.B.bot === NAH.C.bot);
});

// ---------- 2. Die Regel fürs Wiedersehen ----------

test('Wiedersehen: ab einer halben Stunde Pause, nicht bei Regen, Sturm, Besuch, im Raum oder auf dem Stein', () => {
  assert.equal(NAH_PAUSE, 30 * 60000);
  assert.ok(NAH_GROSS > NAH_PAUSE);
  assert.equal(wiederFaellig(NAH_PAUSE - 1), false);
  assert.equal(wiederFaellig(NAH_PAUSE), true);
  assert.equal(wiederFaellig(5 * 3600000), true);
  assert.equal(wiederFaellig(0), false);
  for (const k of ['nass', 'sturm', 'freund', 'raum', 'oben']) assert.equal(wiederFaellig(NAH_PAUSE * 2, { [k]: true }), false, k);
  assert.equal(wiederFaellig(NAH_PAUSE * 2, { nass: false, sturm: false, freund: false, raum: false, oben: false }), true);
  // Zeitstempel im Speicher des Browsers: nur ein lesbarer aus der Vergangenheit zählt
  const now = 1797150000000;
  assert.equal(seenGap(String(now - 40 * 60000), now), 40 * 60000);
  assert.equal(seenGap(String(now), now), 0);
  for (const roh of [null, undefined, '', 'abc', 'NaN', '-5', '0', String(now + 1000), '{}']) assert.equal(seenGap(roh, now), 0, String(roh));
});

// ---------- 3. Abläufe an der Karte ----------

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
// Speicher des Browsers: eine Map, auf Wunsch gesperrt (jeder Zugriff wirft)
const speicher = new Map();
const sperre = { an: false };
const gebaut = [];
const kontext = {
  window: { matchMedia: () => ruhe, customCards: [] },
  document: { hidden: false, createElement: () => { const e = bild(); gebaut.push(e); return e; } },
  HTMLElement: class { attachShadow() {} }, customElements: { get: () => null, define() {} },
  Date: Uhr, Math: Object.assign(Object.create(Math), { random: () => 0.5 }), AbortController,
  setTimeout(fn, ms) { const w = { fn, t: jetzt + ms }; wecker.add(w); return w; },
  clearTimeout: (w) => wecker.delete(w),
  localStorage: {
    getItem(k) { if (sperre.an) throw new Error('gesperrt'); return speicher.has(k) ? speicher.get(k) : null; },
    setItem(k, v) { if (sperre.an) throw new Error('gesperrt'); speicher.set(k, String(v)); },
  },
  getComputedStyle: () => ({ transform: 'none' }),
  __pikaTest: (x) => (T = x),
};
vm.runInNewContext(fs.readFileSync(process.env.PIKA_BUNDLE || new URL('../pika-pet-card.js', import.meta.url), 'utf8'),
  kontext, { filename: 'pika-pet-card.js' });

// Ein Bild in der Szene (Schatz, Werkstück): merkt sich seine Animationen und ob es noch hängt
function bild(l = 200, t = 120, w = 27, h = 27) {
  const e = element('bild');
  Object.assign(e, {
    anim: [], weg: false, parent: null, innerHTML: '', className: '',
    getBoundingClientRect: () => ({ left: l, top: t, width: w, height: h, right: l + w, bottom: t + h }),
    animate(kf, opt) { const a = { kf, opt, rueck: 0, reverse() { this.rueck++; } }; this.anim.push(a); return a; },
    appendChild(k) { k.parent = e; return k; },
    remove() { this.weg = true; this.parent = null; },
  });
  return e;
}
const karte = ({ depth = false, still = false, W = 372 } = {}) => {
  wecker.clear();
  speicher.clear();
  sperre.an = false;
  gebaut.length = 0;
  jetzt = new Date(2026, 11, 14, 12).getTime();
  ruhe.matches = still;
  const sagt = [];
  const els = {};
  const c = Object.assign(new T.PikaPetCard(), {
    _el: new Proxy(els, { get: (t, k) => (t[k] ??= k === 'scene' ? Object.assign(element('scene'), { getBoundingClientRect: () => ({ left: 0, top: 0, width: W, height: 248 }) }) : element(k)) }),
    _cfg: { depth, name: 'Pika' }, _W: W, _H: 248, _Hs: 248, _g: { gy: 223.2, pW: 119.04, pH: 99.2, xR: W - 53.6, hole: { cx: 60, top: 150, lip: 200 } },
    _ac: new AbortController(), _lane: 0, _running: true, _wx: {}, _attached: true,
    _liveX() { return this._x; }, _liveLift() { return 0; },
    _a2Cleanup() {}, _hearts(n) { sagt.push(`♥${n}`); }, _emote() {}, _announce() {}, _roomTidy() {},
    _say(text) { sagt.push(text); },
    _urlaubFern: () => false, _sleepTime: () => false,
  });
  c._setX(120, true);
  c.sagt = sagt;
  return c;
};
// Eine Aktion laufen lassen; jede Wartestelle festhalten, wahlweise an der Stelle stopp abbrechen. Danach _cleanup.
async function lauf(c, starte, stopp = -1) {
  const p = c._el.pika;
  const bilder = [];
  const warten = c._wait.bind(c);
  let abbruch;
  c._wait = (ms) => {
    const n = bilder.length;
    bilder.push({ ms, nah: c._shyState?.k || null, z: p.style.zIndex, kl: [...p.classList] });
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
  c._wait = warten;
  c._ac = new AbortController();
  return bilder;
}
// (gleich: unmittelbar nach einem Abbruch dürfen noch stehen, was von selbst abfällt: lnd, das Abfedern nach dem letzten
// Hopser eines Wegs, und blush, die roten Bäckchen)
const sauber = (c, wo = '', gleich = false) => {
  const p = c._el.pika;
  assert.equal(c._shyState ?? null, null, `Zustand ${wo}`);
  assert.deepEqual([...p.classList].filter((k) => !['left', 'lane1', ...(gleich ? ['lnd', 'blush'] : [])].includes(k)), [], `Klassen ${wo}`);
  const rest = abzug(p, c._el.anchor);
  for (const [teil, werte] of Object.entries(rest)) {
    if (!teil.endsWith(' style')) continue;
    const w = Object.fromEntries(Object.entries(werte).filter(([k]) => ['transform', 'opacity', 'transformOrigin'].includes(k) && teil !== 'pika style'));
    assert.deepEqual(w, {}, `${teil} ${wo}`);
  }
};

test('Zeitstempel je Gerät: Die Pause einer frisch geladenen Karte kommt aus dem Speicher, das große Wiedersehen nie', () => {
  const key = 'pika-pet-seen:Pika';
  // (1) frisch geladen, zuletzt vor 40 Minuten gesehen: Wiedersehen am Rand, kein großes
  let c = karte();
  c._running = false;
  c._seenMark();
  assert.equal(speicher.has(key), false, 'vor dem ersten Hinsehen schreibt niemand');
  speicher.set(key, String(jetzt - 40 * 60000));
  const alt = speicher.get(key);
  c._showReq();
  assert.equal(c._wiederFort, 40 * 60000);
  assert.equal(c._reunion, false);
  assert.equal(c._greetDue, true);
  // … geschrieben wird erst, wenn die Karte 1,5 s lang zu sehen blieb, danach mit jedem Takt
  c._seenMark();
  vor(1400);
  assert.equal(speicher.get(key), alt);
  vor(100);
  assert.equal(speicher.get(key), String(jetzt));
  vor(20000);
  c._seenMark();
  assert.equal(speicher.get(key), String(jetzt));

  // (2) frisch geladen nach fünf Stunden: auch dann kein großes Wiedersehen (das gäbe es am Handy sonst ständig)
  c = karte();
  c._running = false;
  speicher.set(key, String(jetzt - 5 * 3600000));
  c._showReq();
  assert.equal(c._wiederFort, 5 * 3600000);
  assert.equal(c._reunion, false);

  // (3) die Seite blieb geladen und war vier Stunden nicht zu sehen: großes Wiedersehen wie bisher
  c = karte();
  c._running = false;
  c._showReq(); // erstes Hinsehen
  vor(10 * 60000);
  c._goneAt = jetzt;
  c._seenFort();
  assert.equal(speicher.get(key), String(jetzt), 'beim Verschwinden: der letzte Blick');
  vor(4 * 3600000);
  c._showReq();
  assert.equal(c._reunion, true);
  assert.equal(c._wiederFort, 4 * 3600000);

  // (4) eben auf einer anderen Karte desselben Geräts gesehen: keine Pause, auch wenn diese hier lange weg war
  c = karte();
  c._running = false;
  c._showReq();
  vor(10 * 60000);
  c._goneAt = jetzt;
  c._seenFort();
  vor(50 * 60000);
  speicher.set(key, String(jetzt - 15000));
  c._showReq();
  assert.equal(c._wiederFort, 15000);

  // (5) gesperrter Speicher: Die Karte weiß nur, was sie selbst gesehen hat; nichts wirft
  c = karte();
  c._running = false;
  sperre.an = true;
  c._showReq();
  assert.equal(c._wiederFort, 0);
  vor(10 * 60000);
  c._goneAt = jetzt;
  c._seenFort();
  vor(45 * 60000);
  c._showReq();
  assert.equal(c._wiederFort, 45 * 60000);

  // (6) unlesbarer Stempel: keine Pause, der nächste Blick heilt ihn
  c = karte();
  c._running = false;
  speicher.set(key, 'kaputt');
  c._showReq();
  assert.equal(c._wiederFort, 0);
  vor(1500);
  assert.equal(speicher.get(key), String(jetzt));

  // (7) innerhalb der fünf Minuten nach einem Gruß ändert sich nichts; verreist gibt es keins
  c = karte();
  c._running = false;
  speicher.set(key, String(jetzt - 60 * 60000));
  c._showReq();
  vor(60000);
  speicher.set(key, String(jetzt - 3 * 3600000));
  c._showReq();
  assert.equal(c._wiederFort, 60 * 60000);
  c = karte();
  c._running = false;
  c._urlaubFern = () => true;
  speicher.set(key, String(jetzt - 60 * 60000));
  c._showReq();
  assert.deepEqual([c._wiederFort, c._greetDue, c._reunion], [0, false, false]);
});

// Beim Einhängen gilt die Karte erst einmal als sichtbar. Liegt sie unter dem Bildrand (Handy: sechste Karte der
// Ansicht) oder ist der Bildschirm aus, erfährt sie das einen Augenblick später. Fund aus dem Review vor 0.54.0: Der
// Stempel stand dann auf „jetzt“, obwohl niemand den Pika gesehen hatte, und das Wiedersehen kam nie.
test('Zeitstempel: Nur wer wirklich zu sehen war, schreibt; ein ungesehener Gruß gilt beim nächsten Hinsehen neu', () => {
  const key = 'pika-pet-seen:Pika';
  let c = karte();
  c._running = false;
  speicher.set(key, String(jetzt - 5 * 3600000));
  const alt = speicher.get(key);
  c._showReq(); // geladen, gilt als sichtbar
  assert.equal(c._greetDue, true);
  vor(50);
  c._goneAt = jetzt;
  c._seenFort(); // … liegt aber unter dem Bildrand
  assert.equal(speicher.get(key), alt, 'der Stempel bleibt');
  assert.deepEqual([c._showAt, c._greetDue, !!c._sicht], [0, false, false]);
  vor(5000);
  assert.equal(speicher.get(key), alt, 'auch der Zeitgeber schreibt nicht mehr');
  // gut zwei Minuten später rollt jemand hin: volle Begrüßung mit der ganzen Pause, auch innerhalb der Fünf-Minuten-Sperre
  vor(2 * 60000);
  c._showReq();
  assert.equal(c._greetDue, true);
  assert.equal(c._wiederFort, 5 * 3600000 + 50 + 5000 + 2 * 60000);
  assert.equal(c._reunion, false, 'aus dem Speicher wird kein großes Wiedersehen');
  vor(1500);
  assert.equal(speicher.get(key), String(jetzt), 'jetzt ist er gesehen');
  assert.equal(c._sicht, true);

  // Ein gesehener Gruß bleibt gesehen: Rollt jemand 20 s später zügig über die Karte hinweg (0,8 s im Bild), hebt das
  // die Fünf-Minuten-Sperre nicht auf (Fund aus der Nachprüfung: Sonst winkte er bei jedem Vorbeirollen wieder)
  c = karte();
  c._running = false;
  c._showReq();
  vor(1500);
  const gruss = c._showAt;
  c._greetDue = false; // er hat gegrüßt
  vor(18500);
  c._goneAt = jetzt;
  c._seenFort();
  vor(5000);
  c._showReq(); // in der Sperre
  assert.equal(c._greetDue, false);
  vor(800);
  c._goneAt = jetzt;
  c._seenFort(); // … und gleich wieder weg
  assert.equal(c._showAt, gruss, 'die Sperre bleibt');
  vor(20000);
  c._showReq();
  assert.equal(c._greetDue, false, 'kein zweiter Gruß innerhalb von fünf Minuten');
  vor(5 * 60000);
  c._goneAt = jetzt - 60000;
  c._showReq();
  assert.equal(c._greetDue, true, 'danach wie immer');

  // Das große Wiedersehen gilt nach einem ungesehenen Gruß ebenfalls neu: Die Abwesenheit steht wieder wie davor
  c = karte();
  c._running = false;
  sperre.an = true; // (ohne Stempel: Es zählt, was die Karte selbst weiß)
  c._showReq();
  vor(1500);
  vor(10 * 60000);
  const weg = jetzt;
  c._goneAt = weg;
  c._seenFort();
  vor(4 * 3600000);
  c._showReq(); // kurzes Aufblitzen
  assert.equal(c._reunion, true);
  vor(800);
  c._goneAt ??= jetzt; // wie der Weg-Zweig von _visSync
  c._seenFort();
  assert.equal(c._goneAt, weg, 'die Abwesenheit zählt weiter ab dem letzten echten Blick');
  assert.deepEqual([c._greetDue, c._reunion, c._wiederFort], [false, false, 0]);
  vor(10000);
  c._showReq();
  assert.deepEqual([c._greetDue, c._reunion], [true, true]);
  assert.equal(c._wiederFort, 4 * 3600000 + 10800);
  sperre.an = false;

  // Solange der Browser noch nicht gemeldet hat, ob die Karte im Bild liegt, gilt sie nicht als gesehen
  c = karte();
  c._running = false;
  speicher.set(key, alt);
  c._ioDa = false;
  c._showReq();
  vor(1500);
  vor(500);
  assert.equal(speicher.get(key), alt);
  c._ioDa = true;
  vor(500);
  assert.equal(speicher.get(key), String(jetzt));

  // Ist die Karte nach 1,5 s nicht (mehr) zu sehen, schreibt der Zeitgeber nicht
  c = karte();
  c._running = false;
  speicher.set(key, String(jetzt - 3600000));
  const alt2 = speicher.get(key);
  c._showReq();
  c._offscreen = true;
  vor(1500);
  assert.equal(speicher.get(key), alt2);
  assert.equal(!!c._sicht, false);
  // … und eine abgehängte Karte ebenso wenig
  c = karte();
  c._running = false;
  speicher.set(key, alt2);
  c._showReq();
  c._attached = false;
  vor(1500);
  assert.equal(speicher.get(key), alt2);

  // Verdrahtung: Verschwinden und Abhängen melden sich, das Hinsehen stellt den Zeitgeber
  const quell = (f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.match(quell('karte/lebensschleife.js'), /this\._goneAt \?\?= Date\.now\(\);[^\n]*\n\s+this\._seenFort\(\);/);
  assert.match(quell('karte/lebensschleife.js'), /_tickCore\(\) \{\n\s+this\._renderStats\(\);\n\s+this\._seenMark\(\);/);
  assert.match(quell('karte.js'), /if \(this\._away0 === false\) this\._seenFort\(\);/);
  // … auch, wenn die Karte schon beim Einhängen nicht zu sehen ist (Bildschirm aus beim Neuladen des Tablets)
  assert.match(quell('karte.js'), /this\._showReq\(\);\n(?:\s*\/\/[^\n]*\n)*\s+if \(this\._away0\) this\._seenFort\(\);\n\s+this\._start\(\);/);
  assert.match(quell('karte/beschaeftigungen.js'), /_showReq\(\) \{\n\s+if \(!this\._el\) return;\n\s+this\._sichtArm\(\);/);
});

// Fund aus dem Review vor 0.54.0: Die Höhe des Pikas stand für die ganze Nahaufnahme fest. Ändert die Karte
// währenddessen ihre Größe, muss das nächste Bild mit den neuen Maßen rechnen (wie bis 0.53).
test('Größenänderung mitten in der Nahaufnahme: Das nächste Bild rechnet mit den neuen Maßen', async (t) => {
  let bildFn;
  Object.assign(kontext, {
    performance: { now: () => 0 },
    requestAnimationFrame(fn) { bildFn = fn; return 1; },
    cancelAnimationFrame() { bildFn = null; },
  });
  t.after(() => {
    for (const k of ['performance', 'requestAnimationFrame', 'cancelAnimationFrame']) delete kontext[k];
  });
  for (const k of ['A', 'B', 'C', 'D', 'E', 'F']) {
    const c = karte({ W: 500 });
    c._setX(250, true);
    const clip = c._el.pika.querySelector('.clipw');
    const lauf0 = c._nah(k);
    await Promise.resolve();
    bildFn(2950);
    const [, , gross] = zahlen(clip.style.transform);
    const M = nahMass(k, nahPose(k, 2950).near, 248, 248, 99.2);
    assert.ok(Math.abs(gross - M.height / 99.2) < 1e-6, `${k}: ${gross}`);
    // die Karte wird niedriger: kleinerer Pika, kleinere Größeneinheit
    Object.assign(c, { _H: 184, _Hs: 184, _g: { ...c._g, gy: 165.6, pW: 88.32, pH: 73.6 } });
    bildFn(2960);
    const [, , neu] = zahlen(clip.style.transform);
    const M2 = nahMass(k, nahPose(k, 2960).near, 184, 184, 73.6);
    assert.ok(Math.abs(neu - M2.height / 73.6) < 1e-6, `${k} nach der Größenänderung: ${neu} statt ${M2.height / 73.6}`);
    c._interrupt();
    await lauf0.catch(() => {});
    c._cleanup();
    sauber(c, k, true);
  }
});

test('Begrüßung mitten in einer Beschäftigung: nur „Hallo!“, die Pause ist damit verbraucht', () => {
  const c = karte();
  speicher.set('pika-pet-seen:Pika', String(jetzt - 60 * 60000));
  c._action = 'read';
  c._showReq();
  assert.deepEqual([c._wiederFort, c._greetDue, c._reunion], [0, false, false]);
});

test('Wiedersehen: Er hoppelt in die Mitte, schaut über den Rand (C), sagt seinen Satz und ist danach wie vorher', async () => {
  const c = karte();
  const p = c._el.pika;
  c._wiederFort = 31 * 60000;
  const B = await lauf(c, () => c._run('greet'));
  assert.equal(c._wiederFort, 0, 'verbraucht');
  assert.equal(c._x, 186, 'Mitte der Karte');
  const nah = B.filter((b) => b.nah === 'C');
  assert.ok(nah.length >= 3, `${B.length} Wartestellen`);
  assert.ok(nah.every((b) => b.kl.includes('shy') && b.kl.includes('nah-c')));
  assert.equal(nah.reduce((s, b) => s + b.ms, 0), NAH_MS.C, 'die Szene dauert so lange wie die Bewegung');
  assert.ok(['Da bist du ja!', 'Da bist du wieder!', 'Huhu, du!', 'Schön, dich zu sehen!'].includes(c.sagt[0]), c.sagt.join(' '));
  assert.ok(c.sagt.includes('♥2'));
  assert.ok(c._shyAgain >= jetzt + 80000, 'die zufällige Nahaufnahme pausiert danach');
  sauber(c);
  assert.equal(Number(p.style.zIndex), T.buehneZ(0, 'pika'));
  // gestreichelt in der Nahaufnahme: keine eigene Reaktion (die Begrüßung lässt keine zu), er lächelt im Bild
  c._action = 'greet';
  assert.equal(c._petFree(), false);
});

test('Wiedersehen: an jeder Wartestelle abgebrochen bleibt nichts hängen', async () => {
  // (vier Wartestellen: der Weg in die Mitte, dann bis zum Satz, bis zu den Herzchen, bis zum Ende)
  for (let stopp = 0; stopp < 4; stopp++) {
    const c = karte({ depth: stopp % 2 === 1 });
    c._wiederFort = 45 * 60000;
    const B = await lauf(c, () => c._run('greet'), stopp).catch((e) => { throw new Error(`Stelle ${stopp}: ${e.message}`); });
    assert.equal(B.length, stopp + 1);
    sauber(c, `nach Abbruch an Stelle ${stopp}`, true);
    vor(10000);
    sauber(c, `10 s nach Abbruch an Stelle ${stopp}`);
  }
});

test('Wiedersehen fällt aus, wenn etwas dagegen spricht: Dann winkt er wie bisher', async () => {
  for (const [name, stelle] of [
    ['Regen', (c) => { c._wx = { wet: true }; }], ['Sturm', (c) => { c._wx = { storm: true }; }], ['Unterschlupf', (c) => { c._wx = { shelter: true }; }],
    ['Besuch', (c) => { c._fr = { x: 300 }; }], ['im Raum', (c) => { c._roomOn = true; }], ['auf dem Stein', (c) => { c._lift = 30; }],
    ['zu kurz weg', (c) => { c._wiederFort = 29 * 60000; }],
  ]) {
    const c = karte();
    c._wiederFort = 2 * 3600000;
    stelle(c);
    c._jump = () => {};
    c._happy = () => {};
    const B = await lauf(c, () => c._greet());
    assert.ok(B.every((b) => b.nah == null), name);
    assert.ok(B.some((b) => b.kl.includes('waving')), `${name}: winkt`);
    assert.equal(c._wiederFort, 0, `${name}: verbraucht`);
  }
  // Das große Wiedersehen geht vor
  const c = karte();
  c._wiederFort = 4 * 3600000;
  c._reunion = true;
  let gross = 0;
  c._reunite = async () => { gross++; };
  await c._greet();
  assert.equal(gross, 1);
  assert.equal(c._shyState ?? null, null);
});

test('Regen: beginnt er auf dem Weg in die Mitte, bleibt es beim Satz; mitten im Wiedersehen bricht er es ab', async () => {
  const c = karte();
  c._wiederFort = 40 * 60000;
  const gehen = c._walkTo.bind(c);
  c._walkTo = async (...a) => { await gehen(...a); c._wx = { wet: true }; };
  const B = await lauf(c, () => c._run('greet'));
  assert.ok(B.every((b) => b.nah == null), 'keine Nahaufnahme');
  assert.ok(c.sagt.length >= 2, c.sagt.join(' '));
  sauber(c);
  const quell = fs.readFileSync(new URL('../src/karte/wetter.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.match(quell, /else if \(fx\.wet && !wasWet && this\._action === 'greet' && this\._shyState\) this\._interrupt\(\);/);
});

test('Bewegung reduzieren: Wiedersehen als Geste an Ort und Stelle, Schatz und Werkstück ohne Nahaufnahme', async () => {
  const c = karte({ still: true });
  c._setX(90, true);
  c._wiederFort = 40 * 60000;
  const B = await lauf(c, () => c._run('greet'));
  assert.equal(c._x, 90, 'kein Weg');
  const nah = B.filter((b) => b.nah === 'C');
  assert.deepEqual(nah.map((b) => b.ms), [NAH_RUHIG]);
  assert.ok(c.sagt.length >= 2);
  sauber(c);
  // Zeigen: nichts
  const el = bild();
  const B2 = await lauf(c, () => c._nahZeig(el));
  assert.deepEqual(B2, []);
  assert.equal(el.anim.length, 0);
});

test('Schatz zeigen: ein Hüpfer näher (A), das Bild wächst vor der Nase und kehrt zurück; am Kartenrand bleibt alles im Bild', async () => {
  for (const [x, dir] of [[186, 1], [60, -1], [60, 1], [318, 1], [318, -1]]) {
    const c = karte();
    const p = c._el.pika;
    c._setX(x, true);
    c._face(dir);
    c._action = 'giftOpen';
    const el = bild(x + dir * 70 - 13, 160);
    const B = await lauf(c, () => c._nahZeig(el));
    const nah = B.filter((b) => b.nah === 'A');
    assert.equal(nah.reduce((s, b) => s + b.ms, 0), NAH_MS.A, `x=${x}`);
    assert.ok(nah.every((b) => b.kl.includes('shy') && b.kl.includes('nah-a')));
    assert.ok(c.sagt.some((s) => ['schau mal!', 'guck mal!', 'siehst du?'].includes(s)));
    // eine Animation: hin (bleibt stehen), am Ende einmal umgekehrt
    assert.equal(el.anim.length, 1);
    assert.equal(el.anim[0].opt.fill, 'both');
    assert.equal(el.anim[0].rueck, 1);
    assert.equal(el.weg, false, 'das Bild bleibt für das Verstauen');
    // Ziel: Mitte des großen Bilds liegt ganz auf der Karte
    const [tx, ty, sx] = zahlen(el.anim[0].kf[1].transform);
    const mitte = x + dir * 70 + 0.5 + tx;
    const halb = 27 * sx / 2;
    assert.ok(sx > 2 && sx < 3, `Größe ${sx}`);
    assert.ok(mitte - halb >= 0 && mitte + halb <= c._W, `x=${x} dir=${dir}: Bild von ${(mitte - halb).toFixed(0)} bis ${(mitte + halb).toFixed(0)}`);
    assert.ok(173.5 + ty - halb > 39, `x=${x}: unter der Leiste (${(173.5 + ty - halb).toFixed(0)})`);
    sauber(c, `x=${x}`);
    assert.equal(Number(p.style.zIndex), T.buehneZ(0, 'pika'));
  }
  // abgebrochen: Er steht wieder normal da, das Bild räumt, wer es angelegt hat (_giftOpen im finally)
  for (let stopp = 0; stopp < 4; stopp++) {
    const c = karte();
    const el = bild();
    await lauf(c, () => c._nahZeig(el), stopp);
    sauber(c, `Abbruch an Stelle ${stopp}`);
  }
  // ohne Bild: nichts
  const c = karte();
  assert.deepEqual(await lauf(c, () => c._nahZeig(null)), []);
});

test('Auspacken ruft das Zeigen, bevor der Schatz an seinen Platz kommt (Album 1 und Album 2)', () => {
  const quell = (f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.match(quell('karte/paeckchen.js'), /await this\._nahZeig\(ie\);\n\s+await this\._giftStow\(B\.item, ie, lv\);/);
  assert.match(quell('karte/album2.js'), /await this\._nahZeig\(ie\);\n\s+await this\._a2Stow\(t, ie, lv\);/);
  // Leckerli frisst er wie bisher, ohne Nahaufnahme
  const p = quell('karte/paeckchen.js');
  assert.equal(p.split('_nahZeig').length - 1, 1);
});

test('Werkstück zeigen: im Raum vor der vorderen Schicht, die Werkbank ist solange leer, auch nach einem Abbruch bleibt nichts', async () => {
  const raum = (c) => {
    c._roomOn = true;
    c._roomPk = true;
    c._roomG = roomGeo(c._W, c._H, c._g.pW);
    c._el.pika.classList.add('inroom');
    c._setX(c._roomPx(c._roomG.spots.craft.x), true);
    c._face(1);
    c._action = 'craft';
  };
  for (const werk of ['haus', 'boot', 'stern']) {
    const c = karte({ W: werk === 'boot' ? 760 : 372 });
    const p = c._el.pika;
    raum(c);
    const B = await lauf(c, () => c._werkZeig(werk));
    const nah = B.filter((b) => b.nah === 'A');
    assert.equal(nah.reduce((s, b) => s + b.ms, 0), NAH_MS.A, werk);
    assert.ok(nah.every((b) => b.z === 'var(--z-stn)' && b.kl.includes('werkweg')), `${werk}: ${nah.map((b) => b.z)}`);
    assert.equal(gebaut.length, 1);
    const el = gebaut[0];
    assert.equal(el.className, 'werkz');
    assert.equal(el.innerHTML, werkBild(werk));
    assert.equal(el.weg, true, 'das Bild ist wieder weg');
    assert.match(el.style.cssText, /^left:[\d.]+px;top:[\d.]+px;width:[\d.]+px;height:[\d.]+px$/);
    assert.equal(p.classList.contains('werkweg'), false);
    assert.equal(p.style.zIndex, 'var(--z-stp)', 'wieder zwischen den Schichten');
    assert.deepEqual([...p.classList], ['inroom'], werk);
  }
  for (let stopp = 0; stopp < 4; stopp++) {
    const c = karte();
    raum(c);
    await lauf(c, () => c._werkZeig('haus'), stopp);
    assert.equal(gebaut.at(-1).weg, true, `Abbruch an Stelle ${stopp}`);
    assert.deepEqual([...c._el.pika.classList], ['inroom'], `Abbruch an Stelle ${stopp}`);
    assert.equal(c._shyState ?? null, null);
  }
  // nicht im Raum: nichts
  const c = karte();
  assert.deepEqual(await lauf(c, () => c._werkZeig('haus')), []);
  assert.ok(T.STYLES.includes('.pika.werkweg ~ .raumkreis .st-werk { visibility: hidden; }'));
});

test('Werkstück: Das Bild in der Pfote ist dasselbe wie auf der Werkbank, nur ganz fertig', () => {
  const G = roomGeo(372, 248, 119.04);
  const zurueck = roomBack(G);
  for (const k of ['haus', 'boot', 'stern']) {
    const b = werkBild(k);
    assert.match(b, /^<svg viewBox="-6 -43 34 45"/);
    const innen = b.slice(b.indexOf('<g>') + 3, b.lastIndexOf('</g></svg>'));
    assert.ok(zurueck.includes(`<g class="st-w-${k}">${innen}</g>`), `${k}: dieselbe Grafik auf der Bank`);
    for (const teil of ['st-ab1', 'st-ab2', 'st-dach1']) assert.ok(innen.includes(teil), `${k} ${teil}`);
  }
  assert.equal(werkBild('unbekannt'), werkBild('haus'));
  // Der Stil zeigt am Bild alle Teile und keine gestrichelten Umrisse
  assert.ok(T.STYLES.includes('.werkz .st-ab1, .werkz .st-ab2, .werkz .st-dach1 { display: inline; animation: none; }'));
  assert.ok(T.STYLES.includes('.werkz .st-bis2, .werkz .st-dach0 { display: none; }'));
});

test('Stil und Ebenen: Kopfmitte je Bewegung, eigene Ebene für die Nahaufnahme im Raum', () => {
  assert.ok(T.STYLES.includes('.pika.shy.nah-a .hd { transform-origin: 91px 49px; }'));
  assert.ok(T.STYLES.includes('.pika.shy.nah-c .hd { transform-origin: 60px 49px; }'));
  const z = Object.fromEntries([...T.STYLES.matchAll(/--z-([a-z]+):\s*(\d+);/g)].map((m) => [m[1], Number(m[2])]));
  assert.ok(z.stv < z.stn && z.stn < z.talk, JSON.stringify(z));
  // _pikaZ: im Raum zwischen den Schichten, in der Nahaufnahme davor; draußen wie bisher aus dem Fußpunkt
  const c = karte();
  const p = c._el.pika;
  c._roomPk = true;
  c._pikaZ();
  assert.equal(p.style.zIndex, 'var(--z-stp)');
  c._shyState = { foot: 0.05 };
  c._pikaZ();
  assert.equal(p.style.zIndex, 'var(--z-stn)');
  c._roomPk = false;
  c._pikaZ();
  assert.equal(Number(p.style.zIndex), T.buehneZ(0.05, 'pika'));
  c._shyState = null;
});
