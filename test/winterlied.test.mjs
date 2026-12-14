import { test } from 'node:test';
import assert from 'node:assert/strict';
import { welt, PLAN, ZUSTAND } from './welt.mjs';
import { frostTag } from '../src/logik/besucher.js';

test('Bei Frost oder liegendem Schnee, nur im Hellen und bei ruhigem Wetter', () => {
  for (const k of ['cold', 'snowcover']) {
    assert.ok(frostTag({ [k]: true }, 4));
    for (const v of ['wet', 'windy', 'hail', 'fog', 'storm', 'shelter']) {
      assert.ok(!frostTag({ [k]: true, [v]: true }, 9));
    }
  }
  assert.ok(!frostTag({}, 23));
  assert.ok(!frostTag({ cold: true }, 2));
});

// Den echten Vogelwecker verwenden. Die Attrappe bildet seine Tastaturbedienung,
// Klassen und die Namen der Dinge ab, die der Pika auf die Effekt-Ebene legt.
const vogelTermin = () => {
  const { T } = welt();
  const c = new T.PikaPetCard();
  let t = +new Date(2026, 11, 1, 10);
  for (let i = 0; i < 500; i++) {
    const { at, pick } = c._critNext('bird', t, t);
    const h = new Date(at).getHours();
    if (h >= 9 && h < 16 && pick.stay > 23000 && pick.bird === 0 && pick.spot > .86) return at;
    t = at + 100;
  }
  assert.fail('kein passender Besuch');
};

const at = vogelTermin();
const abend = (ruhig = false) => {
  const W = welt({ start: at - 900, bilder: true, ruhig, stil: () => ({ pointerEvents: 'auto' }) });
  W.ha.setze(ZUSTAND, W.T.serialize(W.T.freshStats(W.jetzt())));
  W.ha.setze(PLAN, W.T.planSer(W.T.planBlank(W.jetzt())), 'anfang', { max: 255 });
  const el = W.dok.createElement;
  const teil = W.dok.createElement = () => {
    const teile = {};
    return Object.assign(el(), {
      events: {}, kinder: [],
      addEventListener(k, f) { this.events[k] = f; },
      setAttribute(k, v) { this[k] = v; }, removeAttribute(k) { delete this[k]; },
      querySelector: (k) => (teile[k] ??= teil()),
      appendChild(e) { this.kinder.push(e); }, replaceChildren() { this.kinder = []; },
      animate() { return { cancel() {}, pause() {} }; },
      remove() { this.weg = true; }, click() { this.events.click({ stopPropagation() {} }); },
    });
  };
  const karte = (name, w, h) => {
    const c = W.karte(name, { friend: false }).c;
    const ankunft = c._visit;
    Object.assign(c, {
      _arealKey: 'huegel', _dbgElev: 4, _wx: { cold: true, snowcover: true },
      _W: w, _H: h, _Hs: h, _dir: 1, _lift: 0, _x: w * .4,
      _g: { gy: h * .9, pW: h * .48, pH: h * .4, bur: { l: 0, base: 123, u: 1 },
        rock: { l: w - 136, top0: h * .61, ku: 1.24 } },
      _action: 'idle', _ac: new AbortController(), _running: true,
      _walkTo(x) { this._x = x; return this._wait(680); },
      _bubbleRefit() {}, _slotNow: () => null, _slotArm() {},
      _visit(k, ...args) { if (k === 'bird') return ankunft.call(this, k, ...args); },
    });
    for (const k of ['pika', 'birds', 'fx', 'mim']) c._el[k] = teil();
    for (const k of ['_startCritters', '_stopCritters', '_interrupt']) delete c[k];
    c._startCritters();
    return c;
  };
  return { W, A: karte('A', 600, 248), B: karte('B', 380, 184) };
};

for (const ruhig of [false, true]) {
  test('Dasselbe Rotkehlchen am Stein, eine Zugabe auf genau einer Karte' + (ruhig ? ' ohne Animation' : ''), async () => {
    const { W, A, B } = abend(ruhig);
    await W.vor(3380);
    for (const c of [A, B]) {
      assert.equal(c._bird?.perch, 'rock');
      assert.equal(c._bird.termin, at);
      assert.ok(c._liedFrei(c._bird));
    }
    const beides = Promise.all([A._step(), B._step()]);
    await W.vor(2500);
    const l = A._lied;
    const r = B._lied;
    assert.equal(A._action, 'winterLied');
    assert.equal(B._action, 'winterLied');
    const klick = l.taste;
    assert.equal(klick.tabIndex, 0);
    klick.events.keydown({ key: 'Enter', preventDefault() {} });
    klick.click();
    assert.equal(klick.tabIndex, -1);
    assert.ok(l.zugabe && !r.zugabe && !l.b.scared);
    await W.vor(8900);
    for (const s of [l, r]) assert.ok(s.schluss && s.el.kinder.length === 1);
    assert.match(l.el.kinder[0].innerHTML, /eisblume/);
    assert.doesNotMatch(r.el.kinder[0].innerHTML, /eisblume/);
    r.taste.click();
    assert.ok(!r.zugabe);
    await W.vor(7200);
    await beides;
    assert.equal(klick.tabIndex, 0);
    assert.ok(!A._lied && !B._lied && l.el.weg && r.el.weg);
    assert.ok(!A._liedFrei(A._bird) && !B._liedFrei(B._bird));
    assert.deepEqual(W.karten.flatMap((k) => k.geschrieben(PLAN)), []);
    assert.deepEqual(W.warnungen, []);
    A._stopCritters();
    B._stopCritters();
  });
}

test('Wenn Pika schon beschäftigt ist, läuft der Vogelbesuch ganz normal', async () => {
  const { W, A, B } = abend();
  A._action = 'craft';
  A._roomOn = true;
  B._gb = {};
  await W.vor(4000);
  assert.ok(A._bird?.sitting && B._bird?.sitting);
  assert.ok(!A._liedFrei(A._bird) && !B._liedFrei(B._bird));
  assert.ok(!A._ac.signal.aborted && A._action === 'craft');
  A._stopCritters();
  B._stopCritters();
});

test('Eine Größenänderung beendet den Gesang, kein zweiter Auftritt im selben Vogelbesuch', async () => {
  const { W, A, B } = abend();
  await W.vor(3300);
  const lauf = A._step();
  await W.vor(2600);
  const s = A._lied;
  A._W = 392;
  A._restartCritters();
  await assert.rejects(lauf);
  assert.ok(s.el.weg && !A._lied && s.taste.tabIndex === 0);
  await W.vor(3000);
  assert.equal(A._bird.termin, at);
  assert.ok(!A._liedFrei(A._bird));
  assert.ok(B._liedFrei(B._bird) || B._bird.liedBis - W.jetzt() < 18000);
  A._stopCritters();
  B._stopCritters();
  await W.vor(1000);
  assert.equal(A._critWait.size + B._critWait.size, 0);
  assert.deepEqual(W.warnungen, []);
});

test('Wartet das Rotkehlchen am besetzten Stein, landet es nach dem Drehen im neuen Bild', async () => {
  const { W, A, B } = abend();
  A._lift = 40;
  await W.vor(1200);
  assert.ok(!A._bird, 'am Stein noch kein Platz');
  A._W = 380;
  A._H = A._Hs = 184;
  A._g = { ...B._g };
  A._lift = 0;
  await W.vor(3100);
  assert.equal(A._bird?.perch, 'rock');
  assert.equal(A._bird.x, B._bird.x);
  assert.equal(A._bird.y, B._bird.y);
  assert.ok(A._bird.sitting && A._bird.x < A._W);
  A._stopCritters();
  B._stopCritters();
});
