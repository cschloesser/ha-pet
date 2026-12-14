import { test } from 'node:test';
import assert from 'node:assert/strict';
import { welt, PLAN, ZUSTAND } from './welt.mjs';
import { IGEL, CRIT, critJoin, igelAbend } from '../src/logik/besucher.js';

const tag = (h = 18) => +new Date(2026, 8, 18, h);
const erstes = () => {
  const { T } = welt();
  const c = new T.PikaPetCard();
  let t = tag();
  for (let i = 0; i < 10; i++) {
    const n = c._critNext('igel', t);
    const h = new Date(n.at).getHours();
    if (h >= 16 && h < 21) return n;
    t += 864e5;
  }
  assert.fail('kein Abendtermin');
};

test('Nur an milden Abenden. Schnee, Sturm und kalte Nächte bleiben ruhig', () => {
  const passt = (wx = {}, e = 4, h = 18, saison = 'autumn', temp = 15) => igelAbend(tag(h), e, saison, wx, temp);
  assert.ok(passt() && passt({}, 18, 19, 'summer', 24) && passt({}, null, 18, 'spring', 12));
  for (const k of ['wet', 'windy', 'hail', 'snow', 'snowcover', 'storm', 'shelter']) assert.ok(!passt({ [k]: true }), k);
  for (const grad of [null, 11, 28]) assert.ok(!passt({}, 4, 17, 'autumn', grad));
  assert.ok(!passt({}, 3, 10) && !passt({}, 36) && !passt({}, -22) && !passt({}, 4, 18, 'winter'));
});

test('Zwei Karten sehen denselben Besuch, auch spät und ohne Überschneidung mit dem Freund', () => {
  const { T } = welt();
  const a = new T.PikaPetCard();
  const b = new T.PikaPetCard();
  const win = CRIT.igel.win;
  const anfang = tag(0);
  let t = anfang;
  let anzahl = 0;
  while (t < anfang + 56 * 864e5) {
    const n = a._critNext('igel', t);
    const { at, pick } = n;
    assert.ok(at >= t);
    assert.ok(at % win > 26 * 60000 && at % win + IGEL.ende < win);
    a._visitNow = () => at;
    assert.ok(a._friendSchedule().nextInMs > IGEL.ende);
    for (const zeit of [at - 700, at + 22000, at + critJoin('igel', pick)]) {
      assert.deepEqual(b._critNext('igel', zeit), n);
    }
    assert.ok(b._critNext('igel', at + IGEL.einstieg + 1).at > at);
    assert.ok(b._critNext('igel', at + 100, at).at > at);
    anzahl++;
    t = at + win / 2;
  }
  assert.ok(anzahl > 700 && anzahl < 1200, String(anzahl));
});

class Teil {
  constructor() {
    this.teile = new Map();
    this.ereignisse = {};
    this.kl = new Set();
    this.classList = {
      contains: (k) => this.kl.has(k),
      add: (...ks) => ks.forEach((k) => this.kl.add(k)),
      remove: (...ks) => ks.forEach((k) => this.kl.delete(k)),
      toggle: (k, an) => an ? this.kl.add(k) : this.kl.delete(k),
    };
    this.style = { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } };
    this.anims = [];
  }
  querySelector(k) {
    if (!this.teile.has(k)) this.teile.set(k, new Teil());
    return this.teile.get(k);
  }
  addEventListener(k, fn) { this.ereignisse[k] = fn; }
  click() { this.ereignisse.click({ stopPropagation() {} }); }
  setAttribute(k, v) { this[k] = v; }
  blur() {}
  animate(bilder, zeit) {
    const a = { bilder, zeit, cancel() { this.aus = true; } };
    this.anims.push(a);
    return a;
  }
  getAnimations() { return [...this.teile.values()].flatMap((t) => t.anims); }
  remove() { this.weg = true; }
}

const abend = () => {
  const n = erstes();
  const W = welt({ start: n.at - 1000, stil: () => ({ pointerEvents: 'auto' }) });
  W.ha.setze(ZUSTAND, W.T.serialize(W.T.freshStats(W.jetzt())));
  W.ha.setze(PLAN, W.T.planSer(W.T.planBlank(W.jetzt())), 'anfang', { max: 255 });
  W.dok.createElement = () => new Teil();
  const geraet = (name, w, h) => {
    const K = W.karte(name, { friend: false });
    const c = K.c;
    const echt = c._visit;
    Object.assign(c, {
      _W: w, _H: h, _Hs: h, _g: { gy: h * 0.9, pW: h * 0.48, pH: h * 0.4, xR: w - h * 0.216 },
      _x: w * 0.4, _dir: 1, _wx: {}, _wxRaw: { temp: 14 }, _dbgElev: 5, _arealKey: 'huegel',
      _slotArm() {}, _slotNow: () => null, _action: 'read', _running: true, _ac: new AbortController(),
      _visit(k, ...args) { if (k === 'igel') return echt.call(this, k, ...args); },
      _liveX() { return this._x; }, _liveLift: () => 0, _bubbleRefit() {},
      _walkTo: async (x) => { c._x = x; }, _blush() {}, _cls() {}, worte: [],
      _say(s) { this.worte.push(s); },
    });
    c._el.mice.appendChild = () => {};
    c._el.pika = new Teil();
    for (const f of ['_startCritters', '_stopCritters', '_interrupt']) delete c[f];
    c._startCritters();
    return K;
  };
  return { W, A: geraet('A', 600, 248), B: geraet('B', 380, 184), n };
};

test('Echter Besuchswecker und _step: ein Tipp links, rechts fällt das Blatt von selbst. Keine Planänderung', async () => {
  const { W, A, B, n } = abend();
  await W.vor(1010);
  const a = A.c._igel;
  const b = B.c._igel;
  assert.equal(a.at, n.at);
  assert.equal(b.at, a.at);
  assert.equal(a.weg.tabIndex, -1, 'noch nicht zu sehen');
  assert.equal(A.c._action, 'read', 'einen beschäftigten Pika nicht unterbrechen');
  const links = A.c._step();
  const rechts = B.c._step();
  await W.vor(9500);
  for (const k of [A, B]) {
    assert.equal(k.c._action, 'watchIgel');
    assert.equal(k.c._igel.weg.tabIndex, 0);
    assert.deepEqual(k.c.worte, ['Wie im Buch!']);
  }
  a.weg.click();
  a.weg.click();
  await W.vor(3000);
  assert.equal(a.blatt.anims.length, 1);
  assert.ok(a.fang);
  assert.equal(a.weg.tabIndex, -1);
  assert.ok(!b.gefallen);
  assert.equal(A.c.worte.at(-1), 'Hatschi!');
  await W.vor(15000);
  assert.ok(b.gefallen && !b.fang);
  assert.ok(!b.tipp);
  await W.vor(15000);
  await Promise.all([links, rechts]);
  for (const k of [A, B]) {
    assert.equal(k.c._igel, null);
    assert.ok(!k.c._el.pika.kl.has('ig-blick'));
    assert.equal(k.c.worte.at(-1), 'Bis bald!');
    assert.equal(k.aufrufe.length, 0);
  }
  assert.ok(a.el.weg && b.el.weg && a.weg.anims[0].aus && b.weg.anims[0].aus);
  assert.deepEqual(W.warnungen, []);
});

test('Später dazukommen, kurz ausblenden und neu auslegen: keine zweite Ankunft, kein zweiter Blatttipp', async () => {
  const { W, A, B, n } = abend();
  B.verstecken();
  await W.vor(14500);
  B.zeigen();
  await W.vor(30);
  const gast = B.c._igel;
  assert.equal(gast.at, n.at);
  assert.equal(gast.weg.anims[0].currentTime, 13500);
  assert.equal(gast.zeit(), A.c._igel.zeit());
  assert.equal(gast.weg.tabIndex, 0);
  gast.weg.ereignisse.keydown({ key: 'Enter', preventDefault() {} });
  await W.vor(230);
  assert.ok(gast.tipp && !gast.fang, 'eigene Geste beim Lesen');
  B.c._restartCritters();
  await W.vor(20);
  assert.ok(gast.el.weg && B.c._igel !== gast);
  const neu = B.c._igel;
  assert.equal(neu.tipp.t, gast.tipp.t);
  assert.equal(neu.weg.tabIndex, -1);
  neu.weg.click();
  assert.equal(neu.tipp.t, gast.tipp.t);
  assert.equal(neu.blatt.anims.length, 1);
  assert.ok(neu.blatt.anims[0].currentTime >= 230);
  B.verstecken();
  await W.vor(8500);
  B.zeigen();
  await W.vor(10);
  assert.ok(B.c._igel.blatt.hidden && !B.c._igel.bereit);
  assert.ok(!A.c._igel.tipp, 'auf der anderen Karte bleibt das Blatt');
  await W.vor(20000);
  assert.ok(!A.c._igel && !B.c._igel);
  assert.deepEqual(W.warnungen, []);
});

test('Die Zimmerwand blockiert den Igel. Wetterwechsel und Ausblenden räumen ihn auch mitten im Blattflug weg', async () => {
  const { W, A, B } = abend();
  await W.vor(8800);
  const a = A.c._igel;
  const b = B.c._igel;
  A.c._roomOn = true;
  a.weg.click();
  assert.ok(!a.tipp);
  A.c._roomOn = false;
  a.weg.click();
  b.weg.click();
  await W.vor(500);
  A.c._wx.wet = true;
  A.c._igelCheck();
  B.verstecken();
  await W.vor(1);
  for (const i of [a, b]) assert.ok(i.el.weg && i.blatt.anims[0].aus && i.weg.anims[0].aus);
  assert.ok(!A.c._igel && !B.c._igel);
  assert.equal(B.c._critWait.size, 0);
  assert.deepEqual(W.warnungen, []);
});

test('Futter ruft ihn während des Flugs fort. Das Blatt weht weiter, es gibt kein verspätetes Niesen', async () => {
  const { W, A } = abend();
  await W.vor(1010);
  const p = A.c._step();
  await W.vor(8800);
  const i = A.c._igel;
  i.weg.click();
  await W.vor(200);
  assert.ok(i.fang);
  A.c._interrupt();
  await assert.rejects(p);
  assert.ok(i.tipp.fort && !i.fang && i.blatt.anims[0].aus);
  assert.equal(i.blatt.anims[1].bilder.at(-1).opacity, 0);
  await W.vor(4800);
  assert.ok(!A.c.worte.includes('Hatschi!') && i.blatt.hidden);
});

for (const [tipp, ab, versatz] of [[8800, 200, 0], [8800, 1850, -2000], [24500, 1900, 0]]) {
  test(`Drehen mitten im Fang erhält Ziel und Flugzeit des Blatts (Tipp ${tipp}, Flug ${ab}, Zeitkorrektur ${versatz})`, async () => {
    const { W, A } = abend();
    const c = A.c;
    await W.vor(1010);
    const p = c._step();
    await W.vor(tipp);
    const i = c._igel;
    i.weg.click();
    await W.vor(ab);
    c._W = 372;
    c._dbgShiftMs += versatz;
    c._restartCritters();
    await assert.rejects(p);
    await W.vor(10);
    const neu = c._igel;
    assert.ok(neu !== i && neu.fang && neu.tipp);
    assert.equal(neu.blatt.anims[0].currentTime, ab);
    assert.equal(neu.bereit, false);
    assert.equal(neu.flug.bilder[3].transform, i.flug.bilder[3].transform);
    c._ac = new AbortController();
    c._walkTo = () => assert.fail('erneuter Anlauf');
    c._setX = (x) => { c._x = x; };
    const q = c._step();
    await W.vor(41000);
    await q;
    assert.equal(c.worte.filter((s) => s === 'Hatschi!').length, 1);
  });
}

test('Mit reduzierter Bewegung liegt beim Niesen kein Blatt mehr in der Luft', async () => {
  const { W, A } = abend();
  await W.vor(1010);
  const p = A.c._step();
  await W.vor(8800);
  const i = A.c._igel;
  i.ruhig = true;
  i.weg.click();
  await W.vor(IGEL.niesen + 10);
  assert.ok(i.blatt.hidden && i.blatt.anims.length === 0);
  A.c._interrupt();
  await assert.rejects(p);
});

test('Auch auf der niedrigsten Karte bleibt die Nase frei. Eine Uhrkorrektur öffnet den Besuch nicht erneut', async () => {
  const { W, A } = abend();
  const c = A.c;
  Object.assign(c, { _H: 120, _W: 300, _g: { gy: 108, pW: 57.6, pH: 48 } });
  await W.vor(10000);
  const i = c._igel;
  assert.ok(i.px + c._g.pW * 31 / 120 < i.x - i.w / 2);
  c._dbgShiftMs -= 45000;
  c._clockMoved(-45000);
  await W.vor(19000);
  assert.ok(i.gefallen && !i.bereit);
  await W.vor(13000);
  assert.equal(c._igel, null);
});
