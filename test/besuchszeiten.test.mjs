// Aus dem Blick oder schon weitergeflitzt: Für zurückliegende Besuchsphasen
// darf kein Wecker bis zum ursprünglich geplanten Ende weiterlaufen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { welt } from './welt.mjs';

test('Verscheuchen löscht die lange Wartezeit sofort, die übrigen Tiere bleiben', async () => {
  const W = welt();
  const c = new W.T.PikaPetCard();
  const m = c._critter({});
  const p = c._cw(c._critId, 12000, m);
  const anderer = c._cw(c._critId, 2600);
  await W.vor(120);
  assert.equal(W.wecker(), 2);
  m.scare();
  await p;
  assert.equal(W.wecker(), 1);
  await W.vor(2480);
  await anderer;
  assert.equal(W.wecker(), 0);
});

test('Beim Verbergen enden alle aktiven Besucherphasen, auch eine Flucht ohne weiteren Tipp', async () => {
  const W = welt();
  const c = new W.T.PikaPetCard();
  for (let k = 0; k < 15; k++) {
    const id = c._critId;
    const p = c._cw(id, 14000, c._critter({}));
    const q = c._cw(id, 900);
    await W.vor(100);
    c._stopCritters();
    const abgebrochen = Promise.all([assert.rejects(p), assert.rejects(q)]);
    assert.equal(W.wecker(), 0);
    await abgebrochen;
  }
  await W.vor(30000);
  assert.equal(W.wecker(), 0);
});

test('Ein gemeinsames Spiel löst Pinos eigenen Schritt ab, ohne einen zweiten Wecker zu hinterlassen', async () => {
  const W = welt();
  const c = new W.T.PikaPetCard();
  const teil = W.dok.createElement;
  W.dok.createElement = () => Object.assign(teil(), {
    querySelectorAll: () => [], querySelector: () => teil(), setAttribute() {}, addEventListener() {},
  });
  c._el = { friends: Object.assign(teil(), { append() {} }) };
  c._g = { pH: 99, pW: 119 };
  c._cfg = { depth: true };
  const fr = c._friendBuild();
  c._fr = fr;
  for (let k = 0; k < 30; k++) {
    const p = c._fw(fr, 3700, fr.tok);
    await W.vor(50);
    c._frTake(fr);
    await assert.rejects(p);
    assert.equal(W.wecker(), 0);
  }
});

test('Noch ohne Größe läuft kein Besuchsfenster ins Leere', () => {
  const W = welt();
  const c = new W.T.PikaPetCard();
  Object.assign(c, { _attached: true, _away: () => false });
  c._startCritters();
  assert.equal(W.wecker(), 0);
  c._g = {};
  c._startCritters();
  assert.ok(W.wecker() >= 4);
  c._stopCritters();
  assert.equal(W.wecker(), 0);
});
