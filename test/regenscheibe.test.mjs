import { test } from 'node:test';
import assert from 'node:assert/strict';
import { welt } from './welt.mjs';
import { GLAS, regenFenster, tropfenBild } from '../src/logik/regenscheibe.js';

test('Ein gemeinsames halbstündiges Regenfenster je 90 Minuten, bei derselben Uhrzeit stabil', () => {
  for (let k = 100000; k < 100800; k++) {
    const t = k * 5400000;
    const drin = [0, 1, 2].filter((n) => regenFenster(t + n * 1800000) != null);
    assert.equal(drin.length, 1);
    const start = t + drin[0] * 1800000;
    assert.equal(regenFenster(start), regenFenster(start + 1799999));
  }
});

test('Klopfen an jeder Stelle bis zum Zusammenlaufen: stetige Bahnen, kein Zurückspringen oder Hochlaufen', () => {
  for (const tipp of [null, 0, 70, 1200, 5700, 9000, GLAS.frei - 1]) {
    const start = tropfenBild(tipp ?? 0);
    const wechsel = tropfenBild(tipp ?? 0, tipp);
    assert.deepEqual(wechsel.a, start.a);
    assert.deepEqual(wechsel.b, start.b);
    let vorher = tropfenBild(0, tipp);
    for (let ms = 10; ms <= GLAS.zusammen; ms += 10) {
      const bild = tropfenBild(ms, tipp);
      for (const k of ['a', 'b']) {
        assert.ok(bild[k][1] >= vorher[k][1] - 1e-8, `${k} bei ${ms}, Tipp ${tipp}`);
        assert.ok(Math.hypot(bild[k][0] - 18, bild[k][1] - 18) < 14.5, 'im Glas');
        assert.ok(Math.hypot(bild[k][0] - vorher[k][0], bild[k][1] - vorher[k][1]) < 0.2, 'weicher Übergang');
      }
      vorher = bild;
    }
    assert.ok(vorher.da && vorher.herz === (tipp != null));
    assert.deepEqual(vorher.a, vorher.b);
    assert.deepEqual(vorher.a, vorher.gross);
    assert.ok(tropfenBild(GLAS.ende, tipp).gross[1] > 40);
    assert.equal(tropfenBild(2000, tipp, true).da, false);
    assert.equal(tropfenBild(GLAS.zusammen, tipp, true).da, true);
  }
  assert.notDeepEqual(tropfenBild(7400, 5500).b, tropfenBild(7400).b);
});

const blende = () => {
  const kl = new Set();
  return {
    style: {}, events: {},
    classList: {
      add: (...ks) => ks.forEach((k) => kl.add(k)),
      remove: (...ks) => ks.forEach((k) => kl.delete(k)),
      contains: (k) => kl.has(k),
      toggle: (k, an) => an ? kl.add(k) : kl.delete(k),
    },
    setAttribute(k, v) { this[k] = v; },
    blur() {}, querySelector: () => blende(), remove() { this.weg = true; },
    addEventListener(k, fn) { this.events[k] = fn; },
    click() { this.events.click({ stopPropagation() {} }); },
  };
};

const szene = (opt = {}) => {
  let start = +new Date(2026, 8, 24, 16, 10);
  while (regenFenster(start) == null) start += 1800000;
  const W = welt({ start, bilder: true, stil: () => ({ pointerEvents: 'auto' }), ...opt });
  const c = W.karte('Regen', { entity: null, plan_entity: null, friend: false }).c;
  W.dok.createElement = blende;
  Object.assign(c, {
    _g: { gy: 223.2, pW: 119.04, pH: 99.2 }, _W: 372, _H: 248, _Hs: 248, _arealKey: 'huegel',
    _ac: new AbortController(), _running: true, _roomOn: true, _roomPk: true, _roomAuf: true,
    _roomG: W.T.roomGeo(372, 248, 119.04), _wx: { wet: true, rain: 40 },
    _slotNow: () => null, _slotArm() {}, _cls() {}, _twitch() {}, _bubbleRefit() {},
    ansage: [], _say(s) { this.ansage.push(s); }, _walkTo() { return this._wait(320); },
  });
  c._el.pika = blende();
  c._el.raum.appendChild = (e) => { c.fenster = e; };
  delete c._interrupt;
  return { c, W };
};

test('Nur eine Gelegenheit im ohnehin offenen Zimmer, erst nach der Begrüßung und vor dem Abschied', () => {
  const { c, W } = szene();
  assert.ok(c._roomStay());
  assert.equal(c._roomNext({}), 'rainWindow');
  for (const [k, v] of [['_greetDue', true], ['_denkT', 1], ['_winL', { open: true }], ['_foods', [{}]], ['_roomPk', false], ['_roomAuf', false],
    ['_wx', { rain: 0 }], ['_wx', { rain: 90, flash: true }]]) {
    const alt = c[k];
    c[k] = v;
    assert.ok(!c._glasDran(), k);
    c[k] = alt;
  }
  const fr = c._fr = { drin: true, arrived: true, greeted: false, until: W.jetzt() + 70000 };
  assert.ok(!c._glasDran());
  fr.greeted = true;
  assert.ok(c._glasDran());
  fr.until = W.jetzt() + 24000;
  assert.ok(!c._glasDran());
});

for (const eingabe of ['ohne', 'Tipp', 'Enter']) {
  test(`Tropfen aus _step, ${eingabe}: zwei werden eins, kein zweiter Durchgang und keine Änderung im Plan`, async () => {
    const { c, W } = szene();
    const vorher = W.T.planSer(c._plan);
    const lauf = c._step();
    await W.vor(3000);
    const s = c._glas;
    assert.equal(c._action, 'rainWindow');
    assert.equal(s.el.tabIndex, 0);
    if (eingabe !== 'ohne') {
      if (eingabe === 'Enter') s.el.events.keydown({ key: 'Enter', preventDefault() {} });
      else s.el.click();
      const t = s.tipp;
      assert.ok(t > 0);
      await W.vor(500);
      s.el.click();
      assert.equal(s.tipp, t);
    }
    await W.vor(11000);
    assert.equal(s.el.tabIndex, -1);
    assert.equal(s.herz.style.display, eingabe === 'ohne' ? 'none' : '');
    assert.equal(c.ansage.at(-1), eingabe === 'ohne' ? '… und eins!' : 'Ein Herz!');
    await W.vor(5000);
    await lauf;
    assert.ok(s.el.weg && !c._glas && !c._el.pika.classList.contains('glasblick'));
    assert.equal(c._roomStay(), false);
    assert.equal(W.T.planSer(c._plan), vorher);
  });
}

test('Unterbrechung beim Hinlaufen, bei den Tropfen, beim Zusammenfließen und beim Ablauf räumt auf', async () => {
  for (const t of [50, 450, 900, 4800, 12000, 13500, 17000]) {
    const { c, W } = szene();
    const lauf = c._step();
    await W.vor(t);
    const s = c._glas;
    c._interrupt();
    await assert.rejects(lauf);
    assert.ok(!c._glas && !c._el.pika.classList.contains('glasblick'));
    if (s) {
      assert.ok(s.el.weg);
      s.el.click();
      assert.equal(s.tipp, null, 'kein unsichtbares Ziel');
    }
    await W.vor(25000);
    assert.ok(!c._glas);
  }
});

test('Begrüßung am Ofen hat Vorrang, ein Besucher auf der Wiese unterbricht das Spiel nicht', async () => {
  const { c, W } = szene();
  const lauf = c._step();
  await W.vor(3300);
  const s = c._glas;
  const fr = c._fr = { arrived: true, greeted: false, leaving: false };
  c._frNotice();
  assert.ok(!c._ac.signal.aborted);
  fr.drin = true;
  c._frNotice();
  await assert.rejects(lauf);
  assert.ok(s.el.weg && !c._glas);
  c._ac = new AbortController();
  c._greetFriend = async () => {};
  await c._step();
  assert.equal(c._action, 'greetFriend');
});

test('Bild für Bild, bei reduzierter Bewegung und ohne Frame-API: sichtbar, nach Abbruch kein weiteres Bild', async () => {
  for (const opt of [{}, { ruhig: true }, { bilder: false }]) {
    const { c, W } = szene(opt);
    const lauf = c._step();
    await W.vor(1950);
    const s = c._glas;
    const vorher = s.a.transform;
    assert.match(vorher, /scale\(1\.000\)/);
    await W.vor(1300);
    assert.equal(s.a.transform !== vorher, !s.ruhig);
    assert.equal(!!s.raf, !s.ruhig);
    const zuletzt = s.a.transform;
    c._interrupt();
    await assert.rejects(lauf);
    await W.vor(10000);
    assert.equal(s.raf, null);
    assert.equal(s.a.transform, zuletzt);
  }
});

test('Das offene Fenster im Haus beendet den Blick auf die regennasse Scheibe sofort', async () => {
  const { c, W } = szene();
  const lauf = c._step();
  await W.vor(2400);
  const s = c._glas;
  assert.ok(s);
  c._winEl = () => null;
  c._winShow(true, false);
  await assert.rejects(lauf);
  assert.ok(s.el.weg && !c._glas);
});
