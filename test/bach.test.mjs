// Ausflug mit der echten Aktionsschleife. Die Attrappen zeichnen nichts, halten aber
// Klassen, Ebenen, Klickziele und gestartete Animationen bis zum Aufräumen fest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { welt, PLAN, ZUSTAND } from './welt.mjs';
import { bachZeit, bachWetter, bachGeo, bachKurs } from '../src/logik/bach.js';
import { sceneUnit } from '../src/logik/hilfen.js';

const tag = Math.floor(+new Date(2026, 8, 7, 10) / 1800000) * 1800000 + 27 * 60000;
let ausflug = tag;
while (ausflug < tag + 7 * 86400000 && !bachZeit(ausflug)) ausflug += 30 * 60000;

test('Nur bei mildem Tageslicht, im freien Teil des Besuchsfensters', () => {
  assert.ok(bachZeit(ausflug) && bachZeit(ausflug + 115000));
  assert.ok(!bachZeit(ausflug - 31000) && !bachZeit(ausflug + 120000));
  let n = 0;
  for (let t = tag; t < tag + 70 * 86400000; t += 1800000) {
    if (!bachZeit(t)) continue;
    n++;
    const h = new Date(t).getHours();
    assert.ok(h >= 10 && h < 16);
  }
  assert.ok(n > 160 && n < 320, String(n));
  assert.ok(bachWetter(15, {}, 12) && bachWetter(45, {}, 26));
  for (const k of ['wet', 'snow', 'snowcover', 'hail', 'windy', 'storm', 'shelter', 'flash', 'fog']) {
    assert.ok(!bachWetter(38, { [k]: true }, 17), k);
  }
  for (const temp of [11, 27, null, undefined]) assert.ok(!bachWetter(28, {}, temp));
  assert.ok(!bachWetter(3, {}, 18));
});

test('Über die ganze Strömung vorwärts, am Ende wieder beim Pika am Ufer', () => {
  for (const [w, h] of [[320, 248], [372, 248], [380, 184], [600, 248], [720, 120], [1200, 800]]) {
    const H = sceneUnit(w, h);
    const pw = Math.min(170, Math.max(48, H * .4)) * 1.2;
    const g = bachGeo(w, H, pw, h);
    assert.ok(g.links < g.ab && g.an < g.rechts && g.ab < g.an);
    assert.ok(Math.abs((248 + g.oben) * g.u - h) < 1e-5);
    let ort = bachKurs(g, 0);
    for (let i = 1; i <= 500; i++) {
      const ziel = bachKurs(g, i / 500);
      assert.ok(ziel.x > ort.x && ziel.x - ort.x < w / 300);
      assert.ok(ziel.y / g.u > 182 && ziel.y / g.u < 210);
      ort = ziel;
    }
    assert.ok(Math.abs(ort.x - g.an * g.u - pw * .27) < 1e-5);
    assert.ok(Math.abs(ort.y - 183 * g.u) < 1e-5);
  }
});

class Teil {
  constructor() {
    const k = new Set();
    this.classList = {
      contains: (x) => k.has(x), add: (...xs) => xs.forEach((x) => k.add(x)),
      remove: (...xs) => xs.forEach((x) => k.delete(x)), toggle: (x, an) => an ? k.add(x) : k.delete(x),
    };
    this.style = { setProperty() {}, removeProperty() {} };
    this.teile = [];
    this.events = {};
  }
  addEventListener(k, f) { this.events[k] = f; }
  setAttribute(k, v) { this[k] = v; }
  appendChild(el) { this.teile.push(el); }
  remove() { this.weg = true; }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  get firstElementChild() { return this.erstes ??= new Teil(); }
  animate(bilder, zeit) { return { bilder, zeit, cancel() { this.aus = true; } }; }
  getBoundingClientRect() { return { left: 0, bottom: 248, width: 600, height: 248 }; }
}

const weltAmBach = async (ruhig = false) => {
  const W = welt({ start: ausflug, bilder: true, ruhig, stil: () => ({ pointerEvents: 'auto', transform: 'none' }) });
  W.ha.setze(ZUSTAND, W.T.serialize(W.T.freshStats(W.jetzt())));
  W.ha.setze(PLAN, W.T.planSer(W.T.planBlank(W.jetzt())), 'anfang', { max: 255 });
  W.dok.createElement = () => new Teil();
  const geraet = (name, w, h, areal) => {
    const K = W.karte(name, { friend: false });
    const c = K.c;
    for (const f of ['_start', '_stop', '_interrupt', '_foodFromPlan']) delete c[f];
    const lauf = c._run;
    Object.assign(c, {
      isConnected: true, _arealKey: areal, _W: w, _H: h, _Hs: h,
      _x: w * .4, _dir: 1, _lift: 0, _lane: 0,
      _g: { home: h * .38, pW: h * .48, pH: h * .4, gy: h * .9, xR: w - h * .216, fMin: .39, fMax: .71 },
      _wx: {}, _wxRaw: { temp: 18 }, _dbgElev: 28,
      _slotArm() { this._slotNext = W.jetzt() + 180000; }, _slotNow: () => null,
      _pressFx() {}, _cls() {}, _bubbleRefit() {}, _bubble() {}, _twitch() {}, _puff() {}, _giftBell() {},
      _pose(p) { this._poseName = p; }, _hopTo(x) { this._setX(x, true); return this._wait(500); },
      _bachKiel() { return { x: this._x + this._g.pW * .27, y: 160, mass: .9 }; },
      _say(s) { this.worte.push(s); }, worte: [], aktionen: [],
      _run(a, ...args) {
        this.aktionen.push(a);
        if (['bachAusflug', 'eatFood', 'comeOut'].includes(a)) return lauf.call(this, a, ...args);
        this._action = a;
        return this._wait(90000);
      },
      _approach: () => c._wait(name === 'A' ? 100 : 2000), _eat: () => c._wait(700),
    });
    for (const k of ['pika', 'scene', 'mfood', 'foods', 'fx', 'gifts', 'props', 'mice', 'poops']) c._el[k] = new Teil();
    const item = new Teil();
    c._el.mfood.querySelector = () => item;
    K.verstecken();
    K.zeigen();
    return K;
  };
  const A = geraet('A', 600, 248, 'huegel');
  const B = geraet('B', 380, 184, 'alpin');
  await W.vor(40);
  for (const c of [A.c, B.c]) assert.equal(c._action, 'bachAusflug');
  return { W, A, B };
};

const zuhause = (c, s) => {
  assert.ok(!c._ufer && !c._el.scene.classList.contains('am-bach'));
  assert.ok(c._el.scene.teile.every((t) => t.weg), 'Busch, Ufer und Boot abgebaut');
  assert.equal(c._lift, 0);
  assert.ok(!c.aktionen.includes('hopDown'));
  assert.ok(!c._el.mfood.querySelector('.mf-item')._svg);
  for (const k of ['pika', 'props', 'gifts', 'poops', 'mice']) assert.ok(!c._el[k].inert, k);
  for (const k of ['carry', 'bach-blick', 'bach-neigt', 'bach-auf']) assert.ok(!c._el.pika.classList.contains(k), k);
  assert.ok(s.animationen.every((a) => a.aus));
};

for (const ruhig of [false, true]) {
  test('Zwei Karten, ein Tipp, ohne Schreibvorgang in beide Zuhause zurück' + (ruhig ? ' (ruhig)' : ''), async () => {
    const { A, B, W } = await weltAmBach(ruhig);
    const [a, b] = [A.c, B.c];
    const [s, r] = [a._ufer, b._ufer];
    await W.vor(13200);
    assert.ok(s.wasser && r.wasser);
    assert.ok(a._el.gifts.inert && !a._el.pika.inert);
    assert.equal(a._el.pika.style.zIndex, 'var(--z-stp)');
    const z = s.wasser;
    z.events.keydown({ key: ' ', preventDefault() {} });
    const n = s.animationen.length;
    z.events.click({});
    assert.ok(z.weg && !s.wasser && s.tipp && !r.tipp);
    assert.equal(n, s.animationen.length);
    assert.equal(n === 0, ruhig);
    await W.vor(36000);
    zuhause(a, s);
    zuhause(b, r);
    assert.equal(a._arealKey, 'huegel');
    assert.equal(b._arealKey, 'alpin');
    assert.deepEqual(a.worte, ['hui!']);
    assert.deepEqual(b.worte, ['da bist du!']);
    for (const K of [A, B]) {
      assert.equal(K.c.aktionen.filter((k) => k === 'bachAusflug').length, 1);
      assert.ok(!K.c._bachDran(), 'nur einmal am Tag');
      assert.deepEqual(K.geschrieben(PLAN), []);
      assert.deepEqual(K.geschrieben(ZUSTAND), []);
    }
  });
}

test('Auf dem Hinweg, mitten auf dem Wasser und auf dem Rückweg sofort aus- und einblenden', async () => {
  for (const ms of [80, 1750, 2670, 6730, 7450, 9230, 15400, 25650, 28300, 31900, 35300, 37000]) {
    const { A, B, W } = await weltAmBach();
    const s = A.c._ufer;
    await W.vor(ms);
    A.verstecken();
    zuhause(A.c, s);
    A.zeigen();
    await W.vor(2000);
    assert.ok(!A.c._ufer && A.c._running && !A.c._el.pika.inert, String(ms));
    assert.equal(A.c.aktionen.filter((a) => a === 'bachAusflug').length, 1);
    B.verstecken();
  }
});

test('Eine neue Portion beendet beide Fahrten. Die zweite Karte verschläft die Mahlzeit und erhält verspätet den Plan', async () => {
  const { A, B, W } = await weltAmBach();
  const [a, b] = [A.c._ufer, B.c._ufer];
  await W.vor(14000);
  a.wasser.events.click({});
  A.c._onFeed();
  await W.vor(490);
  zuhause(A.c, a);
  zuhause(B.c, b);
  assert.equal(A.c._foods.length, 1);
  assert.equal(B.c._foods.length, 1);
  B.verstecken();
  B.trennen();
  await W.vor(35000);
  assert.ok(A.plan().fd[0].e);
  B.zeigen();
  await W.vor(700);
  B.verbinden();
  await W.vor(3500);
  assert.equal(A.c._foods.length + B.c._foods.length, 0);
  assert.equal(A.c.aktionen.filter((a) => a === 'eatFood').length, 1);
  assert.ok(!B.c.aktionen.includes('eatFood'));
  assert.ok(B.plan().fd[0].e);
});

test('Haus geht vor, auch beim Wechsel von laufendem Programm zu „Hilfe!“ oder Störung', async () => {
  for (const st of ['error', 'actionrequired', 'finished']) {
    const { A, W } = await weltAmBach();
    const c = A.c;
    c._cfg.appliances = [{ type: 'washer', state: 'sensor.betrieb' }];
    c._boteHist = c._boteRender = () => {};
    const melden = (state) => W.T.PikaPetCard.prototype._hassBote.call(c, {
      states: { 'sensor.betrieb': { state, last_changed: new Date(W.jetzt()).toISOString() } },
    });
    melden('run');
    await W.vor(12500);
    const s = c._ufer;
    assert.ok(s.wasser);
    melden(st);
    await W.vor(200);
    zuhause(c, s);
    c._bachTag = null;
    assert.ok(!c._bachDran());
  }
});

test('Festgefahrener Sauger und die Haustür holen Pika zur Wiese zurück', async () => {
  const { W, A, B } = await weltAmBach();
  const a = A.c._ufer;
  const b = B.c._ufer;
  await W.vor(15500);
  A.c._sigV = { state: 'error' };
  A.c._sigVacPos = A.c._sigVacMove = () => {};
  A.c._sigVacSync();
  B.c._sigDoorOpen({ last_changed: new Date(W.jetzt()).toISOString() });
  await W.vor(300);
  zuhause(A.c, a);
  zuhause(B.c, b);
  assert.equal(A.c._sigVac.mode, 'stuck');
  A.c._bachTag = null;
  assert.ok(!A.c._bachDran());
  assert.equal(B.c._action, 'sigDoor');
});

test('Gerade fälliges Fenster, näher rückender Schlaf oder wichtige Meldung lassen das Boot zu Hause', async () => {
  const { W, A } = await weltAmBach();
  const c = A.c;
  c._interrupt();
  await W.vor(20);
  c._bachTag = null;
  assert.ok(c._bachDran());
  for (const [k, v] of [
    ['_slotNext', W.jetzt() + 43000], ['_wakeLeft', () => 48000], ['_winL', { open: true }],
    ['_foods', [{ wartet: true }]], ['_fr', {}], ['_igel', {}], ['_gb', {}], ['_roomOn', true],
    ['_bote', { list: [{ phase: 'done' }] }], ['_bote', { list: [{ st: 'error', phase: 'run' }] }], ['_bildAlt', () => true],
  ]) {
    const vor = c[k];
    c[k] = v;
    assert.ok(!c._bachDran(), k);
    c[k] = vor;
  }
  c._bote = { list: [{ st: 'error', phase: null }] };
  assert.ok(c._bachDran(), 'nach längerem Ausfall ausgeblendete Meldung');
});

test('In der Vorschau wartet ein planmäßiger Freund und meldet sich nach dem Wasserweg erneut', async () => {
  const { W, A } = await weltAmBach();
  const c = A.c;
  c._forced = true;
  c._friendOn = () => true;
  c._friendSchedule = () => ({ nextInMs: 0, stayMs: 60000, kind: 'pino', side: 1 });
  c._friendBad = () => false;
  c._friendCome = () => { c.ankunft = W.jetzt(); };
  await W.vor(4400);
  c._friendDue();
  await W.vor(10500);
  assert.ok(c._ufer?.wasser && !c.ankunft);
  c._interrupt();
  await W.vor(100);
  assert.ok(c.ankunft && !c._ufer);
});
