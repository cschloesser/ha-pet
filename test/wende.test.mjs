import { test } from 'node:test';
import assert from 'node:assert/strict';
import { welt } from './welt.mjs';

const wende = (pino = false) => {
  const W = welt({ bilder: true });
  const c = Object.create(W.T.PikaPetCard.prototype);
  const el = () => {
    const e = W.dok.createElement();
    const kl = new Set();
    e.classList = {
      contains: (k) => kl.has(k), add: (...ks) => ks.forEach((k) => kl.add(k)),
      remove: (...ks) => ks.forEach((k) => kl.delete(k)), toggle: (k, an) => an ? kl.add(k) : kl.delete(k),
    };
    e.setAttribute = (k, v) => { e[k] = v; };
    e.style = { translate: '', setProperty() {}, removeProperty(k) { this[k] = ''; } };
    return e;
  };
  const bild = el();
  const teile = new Map();
  bild.querySelector = (k) => {
    if (!teile.has(k)) teile.set(k, el());
    return teile.get(k);
  };
  bild.querySelectorAll = () => [0, 1, 2].map(bild.querySelector);
  bild.parentElement = el();
  if (pino) bild.classList.add('fr-pino');
  Object.assign(c, {
    _el: { pika: pino ? el() : bild, psay: el(), scene: el(), fx: el() },
    _cfg: { depth: true }, _g: { gy: 223, pW: 120, pH: 100, xR: 546 }, _W: 600, _H: 248, _x: 300, _dir: 1, _lift: 0, _lane: 0,
    _running: true, _ac: new AbortController(), _bubbleRefit() {}, _cls() {}, _say() {},
  });
  return { c, W, bild };
};

test('Sofortiger Richtungswechsel beim Abbruch des Briefkastens wartet nicht auf die ausgeliehene Pfote', async () => {
  for (const pino of [false, true]) {
    const { c, W, bild } = wende(pino);
    const alle = bild.querySelectorAll;
    bild.classList.add('post-blick');
    bild.querySelectorAll = () => alle().slice(0, 2);
    // Ein neuer Vorschauknopf kann sofort starten, vor dem finally des Spiels.
    c._wende(bild, -1);
    bild.querySelectorAll = alle;
    bild.classList.remove('post-blick');
    await W.vor(400);
    assert.ok(!bild._dreht && !bild.classList.contains('wendet'));
    assert.ok(!bild.querySelector('.flip').style.transform);
  }
});

test('Pinos Weihnachtsmütze sitzt auch während der Wende über der Stirn', async () => {
  const { c, W, bild } = wende(true);
  bild.parentElement.classList.add('fest-xmas');
  c._wende(bild, -1);
  await W.vor(132);
  const hut = bild.querySelector('.hat-xmas');
  const zipfel = bild.querySelector('.hat-xmas > circle:last-child');
  assert.equal(hut.style.translate, '-30px');
  assert.equal(zipfel.cx + parseFloat(hut.style.translate), 60);
  await W.vor(200);
  assert.ok(!hut.style.translate);
  assert.equal(zipfel.cx, 62);
});

test('Beim raschen Zurückdrehen ist das erste Bild der Rückbewegung die aktuelle Haltung', async () => {
  for (const ms of [33, 72, 131, 167, 193, 231]) {
    const { c, W, bild } = wende();
    c._face(-1);
    await W.vor(ms);
    const pose = () => [bild._dreht?.dir, bild._dreht?.dx, bild.querySelector('.body > path').d];
    const vor = pose();
    c._face(1);
    assert.deepEqual(pose(), vor, String(ms));
    await W.vor(ms + 24);
    assert.ok(!bild._dreht && !bild.classList.contains('wendet'));
  }
});

test('Ein kurzes Stück zurück, wenn das Futter direkt vor der Nase liegt. Erst nach der Wende zugreifen', async () => {
  for (const richtung of [1, -1]) {
    for (const blick of [1, -1]) {
      const { c, W, bild } = wende();
      c._face(blick, true);
      const f = { xf: (300 + 20 * richtung) / c._W, kind: 'lz', t: 1 };
      c._foods = [f];
      const dabei = [];
      c._removeFood = () => { c._foods = []; };
      c._planOp = ({ t }) => dabei.push([t, c._dir, !!bild._dreht]);
      c._eat = async () => { dabei.push(['essen', c._dir, !!bild._dreht]); };
      c._memo = c._happy = c._jump = () => {};
      const laden = c._eatFood(f);
      await W.vor(460);
      assert.equal(c._dir, richtung, 'er wendet dem Futter nicht den Rücken zu');
      await W.vor(5000);
      await laden;
      assert.deepEqual(dabei, [['fate', richtung, false], ['essen', richtung, false]]);
    }
  }
});

test('Bei Abbruch mitten in der Wende ist die Portion weder entfernt noch im Plan gegessen', async () => {
  const { c, W, bild } = wende();
  c._face(-1, true);
  const f = { xf: (300 + c._g.pW * .36) / c._W, kind: 'lz', t: 2 };
  c._foods = [f];
  let genommen = 0;
  c._removeFood = c._planOp = () => ++genommen;
  c._eat = () => c._wait(5000);
  const essen = c._eatFood(f);
  await W.vor(530);
  assert.ok(bild._dreht);
  c._interrupt();
  await assert.rejects(essen);
  assert.equal(genommen, 0);
});

test('Pinos Herzchen folgen während der Wende dem aktuellen Kopf', async (t) => {
  t.mock.method(Math, 'random', () => 0.5);
  const { W, c, bild } = wende(true);
  const fr = { el: bild, dir: -1 };
  c._frLive = () => ({ x: 300, lift: 0, dy: 0 });
  c._frSc = () => 0.85;
  const x = [];
  W.dok.createElement = () => ({ style: { setProperty() {} }, remove() {} });
  c._el.fx.appendChild = (h) => x.push(parseFloat(h.style.left));
  c._wende(bild, -1);
  c._frHearts(fr, 1);
  await W.vor(131);
  c._frHearts(fr, 1);
  await W.vor(170);
  c._frHearts(fr, 1);
  assert.ok(x[0] > 324 && Math.abs(x[1] - 300) < 1 && x[2] < 276, x.join(', '));
});

test('Auf dem letzten Weg nach dem Abendritual dreht sich die Schlafmütze mit', async () => {
  const { c, W, bild } = wende();
  bild.classList.add('rcap');
  c._face(-1);
  await W.vor(130);
  const hut = bild.querySelector('.cap');
  const bommel = bild.querySelector('.cap > circle:last-child');
  assert.equal(bommel.cx + parseFloat(hut.style.translate), 60);
  c._face(1, true);
  assert.equal(bommel.cx, 62);
  assert.ok(!hut.style.translate);
});

test('Im Regen läuft der Stiel hinter dem Gesicht. Auch ein Abbruch beseitigt seine zweite Fassung', async () => {
  const { c, W, bild } = wende();
  bild.classList.add('wet');
  const stiel = bild.querySelector('.brolly > path');
  const pfote = bild.querySelector('.brolly > ellipse');
  const schirm = bild.querySelector('.brolly');
  const zweite = [];
  stiel.cloneNode = () => ({ setAttribute(k, v) { this[k] = v; }, style: {}, remove() { this.weg = true; } });
  bild.querySelector('.all').prepend = (p) => zweite.push(p);
  c._face(-1);
  await W.vor(132);
  assert.equal(zweite.length, 1);
  assert.equal(zweite[0].d, stiel.d);
  assert.equal(zweite[0].style.translate, schirm.style.translate);
  assert.equal(pfote.cx + parseFloat(schirm.style.translate), 60);
  assert.ok(!zweite[0].weg);
  c._face(1);
  await W.vor(50);
  c._wende(bild, 0);
  assert.ok(zweite.every((p) => p.weg));
  assert.equal(pfote.cx, 105);
  assert.ok(!schirm.style.translate);
  assert.ok(!bild._dreht);
});

test('Blüte und Boot bleiben auf der Wende am Maul verankert', async () => {
  for (const boot of [true, false]) {
    const { c, W, bild } = wende();
    bild.classList.add('carry');
    const m = bild.querySelector('.mfood');
    m.classList.toggle('item', boot);
    c._face(-1);
    await W.vor(132);
    assert.equal(parseFloat(m.style.translate) + (boot ? 96.16 : 92), 60);
    if (boot) assert.equal(m.style.scale, '0.61 1');
    else assert.equal(m.style.rotate, '80deg');
    await W.vor(200);
    assert.ok(!m.style.translate && !m.style.scale && !m.style.rotate);
  }
});
