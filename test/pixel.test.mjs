import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = {};
const { Aufbau } = await import('../src/karte/aufbau.js');
const { Editor } = await import('../src/karte/editor.js');
const { Interaktion } = await import('../src/karte/interaktion.js');
delete globalThis.window;

const szene = { left: 16, top: 10, width: 900, height: 500, right: 916, bottom: 510 };
const el = { getBoundingClientRect: () => szene };
const faktor = 1.25;

test('Normale Karte behält die gemessenen Rechtecke', () => {
  const karte = new Aufbau();
  assert.equal(karte._szeneRect(el), szene);
  karte._pixelBreite = 1;
  assert.equal(karte._szeneRect(el), szene);
  assert.equal(karte._szeneRect(null), undefined);
});

test('Breite Pixel ändern nur die waagerechten Koordinaten', () => {
  const karte = new Aufbau();
  karte._pixelBreite = faktor;
  const r = karte._szeneRect(el);
  assert.equal(r.width, 1125);
  assert.equal(r.right - r.left, r.width);
  assert.equal(r.height, 500);
  assert.equal(r.top, 10);
});

test('Treffer nahe dem rechten Rand mit versetztem Ursprung', () => {
  const treffer = [];
  const karte = Object.assign(new Aufbau(), {
    _g: {}, _el: { scene: el }, _pixelBreite: faktor, _fort: true,
    _skyAt: () => 0,
    _worldZones: () => [{ k: 'rock', l: 995, r: 1005, t: 435, b: 445 }],
    _worldTap: z => treffer.push(z.k),
  });
  const tippen = x => Interaktion.prototype._onLookAt.call(karte, { clientX: szene.left + x, clientY: szene.top + 440 });
  tippen(1000);
  assert.deepEqual(treffer, []);
  tippen(1000 / faktor);
  assert.deepEqual(treffer, ['rock']);
});

test('Im Editor sind beide Displayoptionen neutral vorbelegt', () => {
  const formular = Editor.getConfigForm();
  const felder = formular.schema.flatMap(g => g.schema || []);
  for (const [name, wert] of [['large_controls', false], ['pixel_aspect', 1]]) {
    const feld = felder.find(f => f.name === name);
    assert.equal(feld.default, wert);
    assert.ok(formular.computeLabel(feld));
    assert.ok(formular.computeHelper(feld));
  }
});

test('Große Knöpfe weichen bei Platzmangel wieder den kleinen', () => {
  const cl = new Set();
  const scene = { clientWidth: 350, clientHeight: 180, classList: {
    toggle: (k, an) => an ? cl.add(k) : cl.delete(k),
    remove: (...namen) => namen.forEach(n => cl.delete(n)),
    contains: k => cl.has(k),
  } };
  const karte = Object.assign(new Aufbau(), {
    _cfg: { large_controls: true },
    _el: { scene, stats: { offsetLeft: 16, offsetWidth: 224 }, name: { scrollWidth: 40, clientWidth: 40 } },
  });
  karte._btnFit();
  assert.ok(cl.has('gross') && cl.has('btncol'));
  scene.clientHeight = 120;
  karte._btnFit();
  assert.ok(!cl.has('gross'));
  scene.clientHeight = 180;
  scene.clientWidth = 280;
  karte._btnFit();
  assert.ok(!cl.has('gross'));
});

test('Die Wischschwelle bleibt bei 35 Prozent der sichtbaren Breite', () => {
  for (const f of [0.8, 1, 1.25]) {
    const karte = Object.assign(new Interaktion(), {
      _pixelBreite: f, _press: { id: 7, x: 10, y: 80 }, _g: { pW: 100 }, _pressFx() {}, _onStroke() {},
    });
    const wisch = weg => karte._pressMove({ pointerId: 7, clientX: 10 + weg / f, clientY: 80 });
    wisch(34);
    assert.ok(!karte._press.swiped);
    wisch(36);
    assert.ok(karte._press.swiped);
  }
});
