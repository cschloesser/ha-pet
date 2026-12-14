// Der ResizeObserver liefert die neue Größe während der Pause am Stein oder
// während des Duckens. Die echte _layout-Methode berechnet alle Maße neu.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { welt } from './welt.mjs';

const ort = () => {
  const W = welt({ bilder: true, stil: () => ({ transform: 'none' }) });
  const c = W.karte('A', { friend: false, areal: 'huegel' }).c;
  delete c._layout;
  delete c._interrupt;
  Object.assign(c, {
    _arealKey: 'huegel', _ac: new AbortController(), _W: 590, _H: 248, _Hs: 248, _x: 300, _lane: 0, _lift: 0,
    _g: { gy: 223, pW: 119, pH: 99 }, _bubbleRefit() {}, _cls() {}, _say() {},
    _layoutSky() {}, _layoutFest() {}, _layoutFriend() {}, _layoutBote() {}, _layoutSig() {}, _layoutGift() {},
    _placePiles() {}, _jump() {}, _puff() {}, _call() { return this._wait(650); },
  });
  const groesse = (w, h) => {
    c._el.scene.clientWidth = w;
    c._el.scene.clientHeight = h;
    c._layout();
  };
  groesse(600, 248);
  return { W, c, groesse };
};

for (const [hoch, ms] of [[true, 90], [true, 495], [true, 705], [false, 90], [false, 300], [false, 480]]) {
  test(`Während des Sprungs ${hoch ? 'auf den' : 'vom'} Stein die Größe ändern (nach ${ms} ms)`, async (t) => {
    t.mock.method(Math, 'random', () => 0.5);
    const { c, W, groesse } = ort();
    c._x = hoch ? c._footX(-1) : c._g.rock.cx;
    c._lift = hoch ? 0 : c._g.rock.lift;
    const lauf = c._run(hoch ? 'lookout' : 'hopDown');
    await W.vor(ms);
    groesse(380, 184);
    await W.vor(1550);
    assert.ok(c._x <= c._g.xR, 'am neuen Ort sichtbar, x = ' + c._x);
    assert.equal(c._x, hoch ? c._g.rock.cx : c._footX(-1));
    assert.equal(c._lift, hoch ? c._g.rock.lift : 0);
    await W.vor(25000);
    await lauf;
    assert.equal(c._x, c._footX(-1));
    assert.equal(c._lift, 0);
  });
}
