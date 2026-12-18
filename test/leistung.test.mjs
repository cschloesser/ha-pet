// Tests für 0.50.1 (Audit vom Dezember 2026, P24): Was die Karte im Leerlauf rechnet. Sonne und Mond gleiten bei einem
// Sprung über translate statt über left/top, der Saugroboter fährt über transform statt über left (beides rechnete der
// Browser Bild für Bild neu aus: Layout und Malen, 90 s lang bzw. solange der Sauger läuft), und die Zeitgeber der
// Kleinigkeiten (Blinzeln, Ohrenzucken …) ruhen, solange niemand hinsieht. node --test
//
// Die Datei lädt das gebaute Bündel mit ein paar Attrappen: eigene Uhr, Zeitgeber, die mit vor() laufen, ein fester
// Zufall. Die Methoden der Karte laufen an einer Attrappe (Object.create(Prototyp)). Gegen ein älteres Bündel:
// PIKA_BUNDLE=/Pfad/zu/alt.js node --test test/leistung.test.mjs (gegen 0.50.0 sind alle 6 Tests rot). Was das im
// Browser bringt, misst kein Test: siehe CHANGELOG 0.50.1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const src = fs.readFileSync(process.env.PIKA_BUNDLE || new URL('../pika-pet-card.js', import.meta.url), 'utf8');

// ---------- die Welt der Karte ----------
let T = null;
let jetzt = new Date(2026, 6, 14, 14).getTime();
let wecker = []; // { id, at, fn }
let lfd = 0;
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
Mathe.random = () => 0.5;
const leer = () => {};
vm.runInNewContext(src, {
  window: { matchMedia: () => ({ matches: false }), customCards: [], addEventListener: leer, removeEventListener: leer },
  document: { hidden: false, addEventListener: leer, removeEventListener: leer, createElement: () => element() },
  HTMLElement: class {},
  customElements: { get: () => null, define: leer },
  console: { info: leer, log: leer, debug: leer, warn: leer },
  setTimeout: (fn, ms) => {
    const h = { id: ++lfd, at: jetzt + Math.max(0, Number(ms) || 0), fn };
    wecker.push(h);
    return h;
  },
  clearTimeout: (h) => {
    wecker = wecker.filter((x) => x !== h);
  },
  setInterval: leer, clearInterval: leer, queueMicrotask, Date: Uhr, Math: Mathe, JSON, Promise, Intl, performance,
  ResizeObserver: class {}, IntersectionObserver: class {},
  __pikaTest: (x) => (T = x),
}, { filename: 'pika-pet-card.js' });

// Uhr um ms vorstellen und alles Fällige der Reihe nach laufen lassen
const vor = (ms) => {
  const ziel = jetzt + ms;
  for (;;) {
    const h = wecker.filter((x) => x.at <= ziel).sort((a, b) => a.at - b.at || a.id - b.id)[0];
    if (!h) break;
    wecker = wecker.filter((x) => x !== h);
    jetzt = Math.max(jetzt, h.at);
    h.fn();
  }
  jetzt = ziel;
};
const karte = (felder = {}) => Object.assign(Object.create(T.PikaPetCard.prototype), { _attached: true, _away: () => false }, felder);
// Ein Element mit style und animate (merkt sich, was es animieren sollte)
const element = () => {
  const el = {
    style: { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } },
    classList: { toggle: leer, add: leer, remove: leer }, anims: [],
    animate(frames, opt) {
      const a = { frames, opt, aus: false, cancel() { this.aus = true; } };
      el.anims.push(a);
      return a;
    },
  };
  return el;
};

// ---------- Kulisse und Wetter (0.57.0) ----------

test('Parallaxe: Nur die Kulisse bekommt neue Ziele, auch bei Spurwechseln mit gleichem x nur einmal', () => {
  const scene = element();
  const kulisse = [element(), element(), element()];
  const c = karte({ _cfg: { depth: true }, _W: 1024, _kulisse: kulisse, _el: { scene } });
  let n = 0;
  for (const el of kulisse) el.style.setProperty = function (k, v) { this[k] = v; n++; };
  for (const x of [256, 256, 256.01]) c._parallaxe(x);
  assert.equal(n, 3);
  for (const el of kulisse) assert.equal(el.style['--plx'], '-0.500');
  c._parallaxe(1520);
  for (const el of kulisse) assert.equal(el.style['--plx'], '1.000');
  assert.equal(scene.style['--plx'], undefined);
  c._cfg.depth = false;
  c._parallaxe(512);
  for (const el of kulisse) assert.equal(el.style['--plx'], undefined);
});

test('Regen und Schnee behalten bei Windwechseln Muster, Tempo und Phase, der Rand reicht für die ganze Höhe', () => {
  const schichten = [];
  const precip = { ...element(), appendChild(el) { schichten.push(el); } };
  const c = karte({
    _el: { scene: element(), clouds: [], pika: element(), precip }, _cfg: { rain_min: .3 },
    _wx: {}, _dbgSnow: 0, _viewN: () => false, _bowSync: leer, _light: leer, _cloudWind: leer,
  });
  const wetter = (wind, bearing) => {
    c._dbgWeather = { cond: 'snowy-rainy', wind, bearing, temp: 0 };
    c._applyWeather();
  };
  wetter(0, 90);
  const muster = schichten.map((el) => el.innerHTML);
  assert.equal(muster.length, 2);
  for (const [i, html] of muster.entries()) {
    assert.equal(html.match(/class="pl"/g).length, 3);
    assert.equal(html.match(/class="pm"/g).length, 3);
    assert.equal((html.match(/class="pw"/g) || []).length, i ? 3 : 0);
    assert.equal(html.match(/<i /g).length, 2 * 25);
  }
  for (const wind of [0, 6, 18, 30, 50]) for (const bearing of [90, 270]) {
    wetter(wind, bearing);
    const grad = parseFloat(precip.style['--slant']);
    assert.ok(Math.abs(grad - Math.min(28, wind * .7) * (bearing === 90 ? 1 : -1)) < .01);
    const [, faktor, plus] = precip.style['--windrand'].match(/var\(--Hs\) \* ([.\d]+) \+ (\d+)px/);
    for (const [w, h] of [[1024, 600], [1126, 600], [350, 640], [600, 248]]) {
      const rand = h * Number(faktor) + Number(plus);
      assert.ok(rand >= Math.abs(Math.tan(grad * Math.PI / 180)) * h / 2 + 8, 'auch die äußerste Flocke passt');
      if (!wind && w === 1024) assert.ok(w + 2 * rand <= 1044);
    }
    assert.deepEqual(schichten.map((el) => el.innerHTML), muster);
  }
  assert.match(T.STYLES, /\.precip \.pm \{[^}]*inset: 0 calc\(-1 \* var\(--schnitt\)\)/);
  assert.match(T.STYLES, /\.wetter \{[^}]*overflow: hidden/);
  assert.match(T.STYLES, /\.raum-offen \.wetter \{[^}]*inset: var\(--wt\)/);
  assert.match(T.STYLES, /\.raum-offen\.hoch \.wetter \{ --wt: 0px; --wl: 0px; --wr: 0px; \}/);
});

// ---------- Sonne und Mond ----------

test('P24: Sonne und Mond stehen sofort an ihrem Platz, kleine Schritte gleiten nicht', () => {
  const c = karte({ _W: 500, _Hs: 250 });
  const el = element();
  c._place(el, { x: 80, y: 20 });
  assert.deepEqual([el.style.left, el.style.top], ['80.00%', '20.00%']);
  assert.equal(el.anims.length, 0, 'der erste Platz ohne Gleiten');
  vor(30000);
  c._place(el, { x: 80.3, y: 20.2 });
  assert.deepEqual([el.style.left, el.style.top, el.anims.length], ['80.30%', '20.20%', 0]);
  // left und top werden nie mehr über einen Übergang bewegt (das war Layout und Malen in jedem Bild)
  assert.ok(!/left|top/.test(el.style.transition || ''), `transition: ${el.style.transition}`);
  assert.doesNotMatch(T.STYLES, /\.sun, \.moon \{[^}]*transition:[^;}]*\b(left|top)\b/);
});

test('Wegscrollen hält auch die Helligkeitsübergänge von Sonne und Mond an, unabhängig von der Tiefe', () => {
  const regel = T.STYLES.match(/\.scene\.paused :is\(([^)]+)\) \{ transition: none; \}/);
  assert.ok(regel, 'der Pausenstil gilt mit und ohne Tiefe');
  for (const ziel of ['.sun', '.moon', '.mtn', '.clouds', '.h0', '.h1']) assert.ok(regel[1].split(', ').includes(ziel), ziel);
});

test('P24: ein Sprung gleitet 90 s lang über translate vom alten Platz zum neuen', () => {
  const c = karte({ _W: 500, _Hs: 250 });
  const el = element();
  c._place(el, { x: 80, y: 20 });
  vor(60000);
  c._place(el, { x: 30, y: 40 });
  // der neue Platz gilt sofort, die Verschiebung holt ihn optisch an den alten zurück und läuft auf null
  assert.deepEqual([el.style.left, el.style.top], ['30.00%', '40.00%']);
  assert.equal(el.anims.length, 1);
  const a = el.anims[0];
  assert.deepEqual(Array.from(a.frames.translate), ['250.0px -50.0px', '0px 0px'], '50 % von 500 px nach rechts, 20 % von 250 px nach oben');
  assert.deepEqual([a.opt.duration, a.opt.easing], [90000, 'linear']);
});

test('Bereits beim Wegscrollen enden beide Himmelsbewegungen, auch ohne Abhängen', () => {
  const sun = element();
  const moon = element();
  const c = karte({ _W: 600, _Hs: 248, _el: { sun, moon }, _meteorStop: leer });
  for (const el of [sun, moon]) {
    c._place(el, { x: 25, y: 19 });
    c._place(el, { x: 32, y: 24 });
  }
  vor(1000);
  c._hiddenSky(true);
  for (const el of [sun, moon]) {
    assert.ok(el.anims[0].aus && !el._glide);
    assert.deepEqual([el.style.left, el.style.top], ['32.00%', '24.00%']);
  }
});

test('P24: ein Schritt mitten im Gleiten setzt von dort neu an, wo sie gerade zu sehen ist', () => {
  const c = karte({ _W: 500, _Hs: 250 });
  const el = element();
  c._place(el, { x: 80, y: 20 });
  vor(1000);
  c._place(el, { x: 30, y: 20 }); // gleitet von +250 px
  vor(45000); // auf halbem Weg: +125 px
  c._place(el, { x: 30.4, y: 20 }); // ein kleiner Schritt (2 px nach rechts): weiter gleiten, 2 px weiter links ansetzen
  assert.equal(el.anims.length, 2);
  assert.equal(el.anims[0].aus, true, 'das alte Gleiten ist beendet');
  assert.deepEqual(Array.from(el.anims[1].frames.translate), ['123.0px 0.0px', '0px 0px']);
  assert.equal(el.anims[1].opt.duration, 45000, 'es kommt zur selben Zeit an: Ein Schritt verlängert das Gleiten nicht');
  // … auch nicht eine Kette von Schritten (der Mond macht alle 30 s einen): Nach 90 s ist Schluss
  vor(30000);
  c._place(el, { x: 30.8, y: 20 });
  assert.equal(el.anims[2].opt.duration, 15000);
  vor(16000);
  c._place(el, { x: 31.2, y: 20 });
  assert.equal(el.anims.length, 3, 'ist das Gleiten vorbei, gleitet ein kleiner Schritt nicht mehr');
  // Ein neuer Sprung mitten im Gleiten beginnt dagegen neue 90 s
  c._place(el, { x: 60, y: 20 });
  vor(10000);
  c._place(el, { x: 20, y: 20 });
  assert.equal(el.anims.at(-1).opt.duration, 90000);
  // Sieht niemand hin oder ist die Karte abgehängt, springt sie (an einem Element außerhalb des Dokuments liefe die
  // Animation Bild für Bild im Hauptthread), und beim Abhängen endet ein laufendes Gleiten
  for (const felder of [{ _away: () => true }, { _attached: false }]) {
    const d = karte({ _W: 500, _Hs: 250, ...felder });
    const e2 = element();
    d._place(e2, { x: 80, y: 20 });
    d._place(e2, { x: 30, y: 20 });
    assert.deepEqual([e2.style.left, e2.anims.length], ['30.00%', 0]);
  }
  const lose = element();
  lose.isConnected = false;
  c._place(lose, { x: 80, y: 20 });
  c._place(lose, { x: 30, y: 20 });
  assert.equal(lose.anims.length, 0);
  const sun = element();
  const e = karte({ _W: 500, _Hs: 250, _el: { sun, moon: element(), meteors: {} }, _meteorStop: leer });
  e._place(sun, { x: 80, y: 20 });
  e._place(sun, { x: 30, y: 20 });
  e._detachSky();
  assert.deepEqual([sun.anims[0].aus, sun._glide], [true, null]);
  // Ein Element ohne animate (alter Browser): Es springt, ohne Fehler
  const alt = { style: {} };
  c._place(alt, { x: 10, y: 10 });
  vor(1000);
  assert.doesNotThrow(() => c._place(alt, { x: 60, y: 10 }));
  assert.equal(alt.style.left, '60.00%');
});

// ---------- Saugroboter ----------

test('P24: der Saugroboter fährt über transform, left bleibt stehen', () => {
  const c = karte();
  const V = { el: element(), x: 0, dir: 1 };
  c._sigVacPos(V, 120, 0);
  assert.deepEqual([V.el.style.transform, V.el.style.transition, V.el.style.left], ['translateX(120.0px)', 'none', undefined]);
  vor(1000);
  c._sigVacPos(V, 420, 6000);
  assert.deepEqual([V.el.style.transform, V.el.style.transition, V.el.style.left], ['translateX(420.0px)', 'transform 6.00s linear', undefined]);
  // (wo er gerade ist, rechnet die Karte weiter aus der Zeit)
  vor(3000);
  assert.ok(Math.abs(c._sigVacNow(V) - 270) < 0.01);
});

// ---------- Kleinigkeiten ----------

test('P24: sieht niemand hin, ruhen die Zeitgeber der Kleinigkeiten, beim Wiedersehen laufen sie weiter', () => {
  let weg = false;
  let n = 0;
  const c = karte({ _loops: [], _away: () => weg, _err: leer });
  c._loop(() => n++, 1000, 1000);
  c._loop(() => n++, 3000, 3000);
  vor(6500);
  assert.equal(n, 8, 'sichtbar: 6-mal und 2-mal');
  assert.equal(wecker.length, 2);
  weg = true;
  vor(10 * 60000);
  assert.equal(n, 8, 'unsichtbar tut sich nichts');
  assert.equal(wecker.length, 0, 'und es steht auch kein Zeitgeber mehr');
  // zurück: _visSync ruft _loopsWake, beide laufen wieder (und nicht doppelt)
  weg = false;
  assert.equal(typeof c._loopsWake, 'function');
  c._loopsWake();
  c._loopsWake();
  assert.equal(wecker.length, 2);
  vor(3100);
  assert.equal(n, 12);
  // Wirft eine Kleinigkeit einmal, läuft ihre Schleife trotzdem weiter
  const d = karte({ _loops: [], _away: () => false, _err: leer });
  let m = 0;
  d._loop(() => {
    m++;
    throw new Error('einmal');
  }, 1000, 1000);
  vor(3500);
  assert.equal(m, 3);
});

test('P24: _visSync weckt die Kleinigkeiten, wenn die Karte wieder zu sehen ist', () => {
  // (am Quelltext der gebauten Methode: Die ganze _visSync braucht die halbe Karte)
  // (im Teil „wieder zu sehen“, gleich nach dem Start der Lebensschleife)
  assert.match(T.PikaPetCard.prototype._visSync.toString(), /this\._start\(\);\s*this\._loopsWake\(\);/);
  assert.match(T.PikaPetCard.prototype._tick.toString(), /_loopsWake\(\)/);
});
