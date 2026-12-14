// Zwei Karten an denselben Helfern. Aus- und Einblenden, Verbindung, Plan, Besuchsentscheidung und _step
// laufen in der Reihenfolge des Betriebs. Nur der Termin, die Wege und die Zeichnung sind vorgegeben.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { welt, PLAN, ZUSTAND } from './welt.mjs';

const paar = async ({ gast = false } = {}) => {
  const W = welt();
  const { T, ha } = W;
  const t = W.jetzt();
  ha.setze(PLAN, T.planSer(T.planBlank(t)), 'anfang', { max: 255 });
  ha.setze(ZUSTAND, T.serialize(T.freshStats(t)));
  ha.setze('weather.hier', 'sunny');
  const el = W.dok.createElement;
  W.dok.createElement = () => Object.assign(el(), { remove() {} });
  const karte = (name) => {
    const K = W.karte(name, { weather_entity: 'weather.hier', friend: gast });
    const c = K.c;
    for (const f of ['_start', '_stop', '_interrupt', '_foodFromPlan', '_hassFriend', '_friendFromPlan', '_attachFriend', '_detachFriend']) delete c[f];
    Object.assign(c, {
      _arealKey: 'huegel', isConnected: true, _W: 600, _H: 248, _Hs: 248,
      _g: { pW: 119, pH: 99, fMin: 0.4, fMax: 0.75 }, _dbgElev: 15,
      _slotArm() {}, _cls() {}, _slotNow: () => null, _pressFx() {}, _say() {}, _cleanup() { this._action = null; },
      _showReq() { this._showAt = W.jetzt(); this._greetDue = true; },
      _readWeather(w) { this._wx = { wet: w?.state === 'rainy' }; },
      _hiddenFeatures: c._hiddenFriend,
      _roomDenkBald() {}, _roomTool() {}, _frZ() {}, _frTake() {},
      _friendBuild: (kind) => ({ kind, el: W.dok.createElement(), sw: W.dok.createElement(), arrived: false }),
      _friendVisit() {}, _frToysAway() {}, _roomMemSync() {},
      _friendSchedule: () => ({ at: t - 70000, kind: 'pino', k: 7, side: 1, nextInMs: 0, stayMs: t + 180000 - W.jetzt() }),
      _roomDraw() { this._roomG = { spots: { cook: { x: 180 }, door: { x: 49 } } }; },
      _setX(x) { this._x = x; }, _pose() {}, _face() {}, _roomGo() {}, _enterBurrow: () => c._wait(2000),
      rufe: [],
      async _run(a, ...args) {
        this._action = a;
        this.rufe.push(a);
        if (a === 'roomVisit') await this._roomVisit();
        if (a === 'cook') await this._roomIn(this._slot);
        if (a === 'eatFood') return this._eatFood(...args);
        if (a === 'greet') return this._wait(900);
        return this._wait(a === 'roomVisit' || a === 'cook' ? 60000 : 300);
      },
      _approach: () => c._wait(name === 'A' ? 100 : 2000), _eat: () => c._wait(60000),
    });
    c._el.foods.appendChild = c._el.gifts.appendChild = () => {};
    c._showReq();
    c._start();
    return K;
  };
  const A = karte('A');
  const B = karte('B');
  await W.vor(100);
  return { W, A, B, t };
};

test('Wiederverbinden: Ein altes trockenes Bild schickt den bei Regen wartenden Freund auf keiner Karte fort', async () => {
  const { W, A, B } = await paar({ gast: true });
  A.verstecken();
  B.verstecken();
  B.trennen();
  W.ha.setze('weather.hier', 'rainy');
  await W.vor(34000);
  A.zeigen();
  W.regung();
  await W.vor(200);
  assert.ok(A.c._roomGast());
  B.zeigen();
  await W.vor(120);
  assert.ok(B.c._planWaiting);
  B.verbinden();
  await W.vor(2000);
  assert.ok(!B.plan().fu && !A.plan().fu, 'kein frgone aus einem überholten Wetterstand');
  for (const K of [A, B]) assert.ok(K.c._roomGast() && !K.c._fr.leaving, K.name);
});

test('Beim direkten Einstieg in die Küche sitzt ein laufender Zimmergast schon dort', async () => {
  const { W, B, t } = await paar({ gast: true });
  B.verstecken();
  W.ha.setze('weather.hier', 'rainy');
  await W.vor(500);
  B.c._slotNow = () => ({ k: 12, act: 'cook', start: t - 59000, end: t + 31000 });
  B.zeigen();
  await W.vor(50);
  assert.equal(B.c._action, 'cook');
  assert.ok(B.c._roomJump && B.c._roomPk);
  assert.equal(B.c._roomGast()?.sofort, true);
});

test('Wieder eingehängt ohne neues hass: Das alte Bild sagt „verbunden“, die Leitung ist noch getrennt', async () => {
  const { W, A, B } = await paar({ gast: true });
  A.verstecken();
  B.abhaengen();
  B.trennen();
  W.ha.setze('weather.hier', 'rainy');
  await W.vor(34000);
  A.zeigen();
  W.regung();
  await W.vor(200);
  B.einhaengen({ hass: false });
  await W.vor(850);
  assert.ok(B.c._hass.connected && !B.c._hass.connection.connected);
  assert.ok(!B.c._fr, 'kein Besuch mit dem alten Sonnenwetter');
  B.verbinden();
  await W.vor(3000);
  for (const K of [A, B]) assert.ok(K.c._roomGast() && !K.c._fr.leaving && !K.plan().fu, K.name);
});

for (const pause of [80, 8500, 0]) {
  const getrennt = pause > 0;
  test('Keine zweite Mahlzeit beim Einblenden, woanders gefressen ' + (getrennt ? `während der Trennung (${pause} ms bis zum Verbinden)` : 'noch vor dem Verbergen'), async () => {
    const { A, B, W, t } = await paar();
    A.c._planOp({ t: 'feed', f: { t, x: 42, k: 0, e: false } });
    await W.vor(getrennt ? 1500 : 2100);
    assert.equal(B.c._action, 'eatFood');
    assert.equal(B.c._foods.length, 1, 'noch auf dem Weg');
    assert.equal(B.plan().fd[0].e, !getrennt);
    B.verstecken();
    if (getrennt) B.trennen();
    await W.vor(35000);
    assert.ok(A.plan().fd[0].e);
    B.zeigen();
    await W.vor(pause);
    if (getrennt) assert.ok(!B.c._foodDraussen(), 'unbestätigte Portion blockiert den Raum nicht');
    if (getrennt) B.verbinden();
    else W.regung();
    await W.vor(4100);
    assert.equal(B.c._foods.length, 0);
    assert.equal(B.c.rufe.filter((a) => a === 'eatFood').length, 1, 'zur alten Portion nicht erneut loslaufen');
  });
}

test('Noch nicht gefressene Portion auch nach langsamer Verbindung genau einmal aufheben', async () => {
  const { W, A, B, t } = await paar();
  A.verstecken();
  B.c._planOp({ t: 'feed', f: { t, x: 60, k: 1, e: false } });
  await W.vor(555);
  B.verstecken();
  B.trennen();
  await W.vor(48000);
  B.zeigen();
  await W.vor(8500);
  assert.ok(!B.c.rufe.includes('eatFood'));
  B.verbinden();
  await W.vor(4100);
  assert.equal(B.c.rufe.filter((a) => a === 'eatFood').length, 1);
  assert.equal(B.c._foods.length, 0);
  assert.ok(A.plan().fd[0].e);
});

test('Verbindung schon da, Lieferung der neuen Zustände erst nach 6,5 s: noch kein altes Futter und kein Gast draußen', async () => {
  const { W, A, B, t } = await paar({ gast: true });
  A.c._cfg.friend = false; // auf A geht es nur ums Fressen
  A.c._planOp({ t: 'feed', f: { t, x: 52, k: 1, e: false } });
  await W.vor(1500);
  B.verstecken();
  B.trennen();
  W.ha.setze('weather.hier', 'rainy');
  await W.vor(43000);
  B.zeigen();
  B.laufzeit = 6500;
  B.verbinden();
  await W.vor(6100);
  assert.ok(!B.c._fr && !B.c._foodDraussen());
  await W.vor(8000);
  assert.equal(B.c.rufe.filter((a) => a === 'eatFood').length, 1);
  assert.ok(B.c._roomGast() && !B.plan().fu);
});

test('Nach einem Neustart ist der gemeinsame Plan zuerst unavailable und erst später wieder da', async () => {
  const { W, A, B, t } = await paar();
  A.c._planOp({ t: 'feed', f: { t, x: 52, k: 1, e: false } });
  await W.vor(1500);
  B.verstecken();
  B.trennen();
  await W.vor(45000);
  A.abhaengen();
  const frisch = W.ha.wert(PLAN);
  assert.ok(W.T.planParse(frisch).fd[0].e);
  W.ha.setze(PLAN, 'unavailable');
  B.zeigen();
  B.verbinden();
  await W.vor(2400);
  assert.ok(B.c._foods[0]?.wartet);
  W.ha.setze(PLAN, frisch);
  await W.vor(2100);
  assert.equal(B.c._foods.length, 0);
  assert.equal(B.c.rufe.filter((a) => a === 'eatFood').length, 1);
});

test('Langsamer Aufbau: keine lange Kochstunde zwischen dem Sichtbarwerden und dem bestätigten Futter', async () => {
  const { W, A, B, t } = await paar();
  A.verstecken();
  B.c._planOp({ t: 'feed', f: { t, x: 25, k: 1, e: false } });
  await W.vor(1200);
  B.verstecken();
  B.trennen();
  await W.vor(45000);
  delete B.c._slotNow;
  B.c._watched = () => true;
  B.c._bigAt = () => ({ k: 45, act: 'cook', start: t + 30000, end: t + 110000, id: 'b45' });
  B.c._miniAt = () => null;
  B.zeigen();
  B.laufzeit = 6500;
  B.verbinden();
  await W.vor(10500);
  assert.ok(!B.c.rufe.includes('cook'));
  assert.equal(B.c._foods.length, 0);
  assert.ok(B.c._foodDone.has(t));
});

test('Ein beim Wegsehen fallendes Stück beendet nach dem Aufwachen keine laufende Bewegung', async () => {
  const { W, A, B, t } = await paar();
  A.verstecken();
  B.c._planOp({ t: 'feed', f: { t, x: 52, k: 1, e: false } });
  await W.vor(150);
  B.verstecken();
  B.trennen();
  B.zeigen();
  const unterbrich = B.c._interrupt;
  let abbruch = 0;
  B.c._interrupt = () => { abbruch++; unterbrich.call(B.c); };
  await W.vor(780);
  assert.ok(B.c._foods[0]?.wartet && B.c._foods[0]?.landed);
  assert.equal(abbruch, 0);
});

test('Beim Fall entferntes Futter weckt den Pika nicht nachträglich', async () => {
  const { A, W, t } = await paar();
  const c = A.c;
  c._foodAdd({ t, x: 50, k: 1 }, true);
  await W.vor(300);
  c._removeFood(c._foods[0]);
  const a = c._ac;
  await W.vor(750);
  assert.ok(!a.signal.aborted);
});

test('Ein neuer Tipp darf eine ältere Portion überholen, während noch der frische Stand fehlt', async () => {
  const { W, A, B, t } = await paar();
  A.verstecken();
  B.c._planOp({ t: 'feed', f: { t, x: 21, k: 0, e: false } });
  await W.vor(1200);
  B.verstecken();
  B.trennen();
  await W.vor(47000);
  B.zeigen();
  await W.vor(100);
  B.c._onFeed();
  const neu = B.plan().fd.at(-1).t;
  assert.ok(neu > t);
  // 800 ms bis zur Landung, einmal winken, 400 ms Staunen, 2 s Weg und die kurzen Pausen der Schleife.
  await W.vor(4500);
  assert.ok(B.c._planStale);
  assert.equal(B.c._foods.length, 1);
  assert.equal(B.c._foods[0].t, t);
  assert.ok(B.c._foodDone.has(neu));
});

test('Drei unbestätigte Portionen blockieren einen neuen Tipp nach dem Aufwachen nicht', async () => {
  const { W, A, B, t } = await paar();
  A.verstecken();
  for (let i = 0; i < 3; i++) B.c._onFeed();
  assert.equal(B.c._foods.length, 3);
  B.verstecken();
  B.trennen();
  await W.vor(48000);
  B.zeigen();
  assert.ok(B.c._foods.every((f) => f.wartet && f.el.hidden));
  B.c._onFeed();
  assert.deepEqual(B.c._foods.filter((f) => !f.wartet).map((f) => f.t).join(), String(t + 48000));
});

// Beim Wiedersehen können drei Stücke im gemeinsamen Plan stehen, bis der
// Abgleich zeigt, wie viele noch da sind. Auf dem Bildschirm haben drei Platz.
for (const [wartezeit, neu, woanders] of [[0, 1, 0], [7400, 1, 0], [0, 3, 0], [0, 1, 1], [800, 3, 3]]) {
  test(`Drei alte Portionen, ${woanders} schon gegessen, ${neu} neue, nach ${wartezeit} ms wieder verbunden`, async () => {
    const { W, A, B, t } = await paar();
    const c = B.c;
    const bissen = [];
    let ziel;
    const hin = c._eatFood;
    c._eatFood = function (f) { ziel = f; return hin.call(this, f); };
    c._eat = () => { bissen.push(ziel.t); return c._wait(200); };
    c._memo = c._jump = c._happy = () => {};
    A.verstecken();
    for (let i = 0; i < 3; i++) c._onFeed();
    B.verstecken();
    B.trennen();
    await W.vor(48000);
    for (let i = 0; i < woanders; i++) A.c._planOp({ t: 'fate', ft: t + i * 1000 });
    if (woanders) await W.vor(1000);
    B.zeigen();
    const zeit = Math.floor(W.jetzt() / 1000) * 1000;
    const frisch = Array.from({ length: neu }, (_, i) => zeit + i * 1000);
    for (let i = 0; i < neu; i++) c._onFeed();
    const sichtbar = () => c._foods.filter((f) => !f.el.hidden);
    assert.deepEqual(Array.from(sichtbar(), (f) => f.t), frisch);
    assert.equal(c._foods.length, 3 + neu, 'bis zur Bestätigung auch die verborgenen Stücke bewahren');
    assert.equal(B.plan().fd.length, 3);
    await W.vor(wartezeit);
    if (wartezeit > 4000) assert.deepEqual(bissen, frisch, 'vor dem Abgleich nur das frisch gefütterte Stück essen');
    B.verbinden();
    for (let i = 0; i < 160; i++) {
      await W.vor(250);
      assert.ok(sichtbar().length <= 3);
      assert.ok(B.plan().fd.length <= 3);
    }
    const alt = [t, t + 1000, t + 2000].slice(woanders);
    assert.deepEqual(bissen.sort((a, b) => a - b), [...alt, ...frisch]);
    assert.equal(c._foods.length, 0);
    assert.ok(A.plan().fd.every((f) => f.e));
    assert.deepEqual(A.plan().fd.slice(-neu).map((f) => f.t), frisch, 'auch die schon gegessenen Tipps im gemeinsamen Verlauf');
    A.zeigen();
    await W.vor(5000);
    assert.equal(A.c._foods.length, 0);
    assert.ok(!A.c.rufe.includes('eatFood'));
  });
}

test('Beim Abgleich verdrängt ein altes Stück kein gerade hereinfallendes Futter', async () => {
  const { W, A, B, t } = await paar();
  A.verstecken();
  B.verstecken();
  for (let i = 0; i < 3; i++) A.c._planOp({ t: 'feed', f: { t: t + i * 1000, x: 41, k: 1, e: false } });
  A.c._planOp({ t: 'fate', ft: t });
  await W.vor(1200);
  B.trennen();
  await W.vor(48000);
  B.zeigen();
  assert.equal(B.c._foods.length, 2);
  // Ein Platz ist noch frei, die beiden anderen Tipps kommen hinzu, sobald Platz ist.
  for (let i = 0; i < 3; i++) B.c._onFeed();
  const da = () => Array.from(B.c._foods.filter((f) => !f.el.hidden), (f) => f.t);
  const neu = da();
  assert.equal(neu.length, 3);
  assert.ok(neu.every((x) => x > t + 48000));
  B.verbinden();
  await W.vor(480);
  assert.deepEqual(da(), neu, 'alle drei fallen weiter');
  assert.equal(B.c._foods.length, 5);
});

test('Vorgemerkte Portion übersteht eine zweite Pause und verdrängt keine gleichzeitige Portion der anderen Karte', async () => {
  const { W, A, B, t } = await paar();
  A.verstecken();
  for (let i = 0; i < 3; i++) B.c._onFeed();
  B.verstecken();
  B.trennen();
  await W.vor(48000);
  B.zeigen();
  for (let i = 0; i < 3; i++) A.c._planOp({ t: 'fate', ft: t + i * 1000 });
  A.c._onFeed();
  B.c._onFeed();
  const neu = t + 48000;
  assert.equal(A.plan().fd.at(-1).t, neu);
  assert.equal(B.c._foods.at(-1).t, neu);
  await W.vor(120);
  B.verstecken();
  await W.vor(2400);
  B.zeigen();
  assert.equal(B.c._foods.filter((f) => !f.wartet).length, 1);
  B.verbinden();
  await W.vor(2200);
  assert.deepEqual(A.plan().fd.filter((f) => !f.e).map((f) => f.t), [neu, neu + 1000]);
  assert.equal(B.c._foods.length, 2);
  await W.vor(4200);
  assert.equal(B.c._foods.length, 1);
  assert.ok(B.c._foods[0].t === neu || B.c._foods[0].t === neu + 1000);
  assert.deepEqual(A.plan().fd.filter((f) => !f.e).map((f) => f.t), [B.c._foods[0].t]);
});

test('Zwei Tipps in derselben Sekunde, getrennt gegessen: Das andere Stück bleibt unangetastet', async () => {
  const { W, A, B, t } = await paar();
  B.verstecken();
  B.trennen();
  await W.vor(48000);
  B.zeigen();
  A.c._onFeed();
  B.c._onFeed();
  A.verstecken();
  await W.vor(7400);
  const neu = t + 48000;
  assert.deepEqual(B.plan().fd.map((f) => [f.t, f.e]), [[neu, true]]);
  assert.deepEqual(A.plan().fd.map((f) => [f.t, f.e]), [[neu, false]]);
  B.verbinden();
  await W.vor(1600);
  assert.deepEqual(A.plan().fd.map((f) => [f.t, f.e]), [[neu, false], [neu + 1000, true]]);
  assert.deepEqual(Array.from(B.c._foods, (f) => f.t), [neu]);
});

test('Zwei rasch aufeinanderfolgende Fremdstände: Ein schon gegessener Nachtrag sperrt keine der beiden Blüten', async () => {
  const { W, A, B, t } = await paar();
  A.verstecken();
  for (let i = 0; i < 3; i++) B.c._onFeed();
  B.verstecken();
  B.trennen();
  await W.vor(48000);
  B.zeigen();
  B.c._onFeed();
  for (let i = 0; i < 3; i++) A.c._planOp({ t: 'fate', ft: t + i * 1000 });
  await W.vor(6000);
  A.c._onFeed();
  await W.vor(1000);
  A.c._onFeed();
  await W.vor(100);
  B.verbinden();
  await W.vor(500);
  assert.deepEqual(B.plan().fd.map((f) => [f.t - t, f.e]), [[54000, false], [55000, false], [56000, true]]);
  assert.deepEqual(Array.from(B.c._foods, (f) => f.t - t), [54000, 55000]);
  assert.ok(!B.c._foodDone.has(t + 55000) && B.c._foodDone.has(t + 56000));
});

for (const offen of [0, 2]) {
  test(`Eine zweite Offline-Pause lässt alle neuen ungesendeten Tipps sichtbar (${offen} ältere)`, async () => {
    const { W, A, B, t } = await paar();
    A.verstecken();
    for (let i = 0; i < offen; i++) B.c._onFeed();
    B.verstecken();
    B.trennen();
    await W.vor(48000);
    B.zeigen();
    for (let i = 0; i < 3; i++) B.c._onFeed();
    await W.vor(120);
    B.verstecken();
    await W.vor(2400);
    B.zeigen();
    const neu = [48000, 49000, 50000];
    assert.deepEqual(Array.from(B.c._foods.filter((f) => !f.el.hidden), (f) => f.t - t), neu);
    assert.equal(B.c._foods.filter((f) => f.wartet).length, offen);
    await W.vor(6000);
    assert.equal(B.c.rufe.filter((a) => a === 'eatFood').length, 1);
    assert.deepEqual(Array.from(B.c._foods.filter((f) => !f.el.hidden), (f) => f.t - t), neu.slice(1));
  });
}

test('Nach einem älteren Fremdstand bleibt Platz für neue Portionen, wenn die erste schon gegessen ist', async () => {
  const { W, A, B, t } = await paar();
  A.abhaengen();
  const p = W.T.planBlank(t);
  p.fd = [-6000, -5000, -4000].map((dt) => ({ t: t + dt, x: 41, k: 1, e: true }));
  W.ha.setze(PLAN, W.T.planSer(p), 'gegessen');
  await W.vor(300);
  p.fd[0].e = false;
  W.ha.setze(PLAN, W.T.planSer(p), 'alter Stand');
  await W.vor(300);
  assert.equal(B.c._foods.length, 0, 'nicht wieder zum alten Stück laufen');
  B.c._onFeed();
  await W.vor(1100);
  assert.equal(W.T.planParse(W.ha.wert(PLAN)).fd.at(-1).t, t);
  await W.vor(4500);
  const portion = W.T.planParse(W.ha.wert(PLAN)).fd.at(-1);
  assert.ok(portion.e && portion.t === t);
});

test('Beim Wechsel des Planhelfers sind die Kennungen und offenen Stücke des alten Plans vergessen', async () => {
  const { W, A, B, t } = await paar();
  A.verstecken();
  B.c._foodDone = new Set([t - 5000]);
  for (let i = 0; i < 3; i++) B.c._onFeed();
  B.verstecken();
  B.trennen();
  await W.vor(48000);
  B.zeigen();
  B.c._onFeed();
  B.c._planReset();
  assert.equal(B.c._foods.length, 0);
  assert.ok(!B.c._foodDone?.has(t - 5000));
  assert.ok(!B.c._foodNachtrag?.length);
  B.c._planOp({ t: 'feed', f: { t: t - 5000, x: 25, k: 1, e: false } });
  assert.equal(B.c._foods[0]?.t, t - 5000);
});

// Beide schreiben ihre eigene Portion nach 400 ms. Es ist möglich, dass erst
// danach der Stand der anderen Karte eintrifft, auch schon zusammengefasst.
for (const [msA, msB, xA, xB, zusammen] of [
  [20, 20, 21, 64, false], [20, 20, 64, 21, true],
  [200, 30, 21, 64, true], [30, 200, 64, 21, false],
  [1300, 50, 64, 21, true], [50, 1300, 21, 64, false],
  [20, 20, 32, 32, true],
]) {
  test(`Schon gesendete Futtertipps in derselben Sekunde: ${msA}/${msB} ms, Plätze ${xA}/${xB}, gebündelt ${zusammen}`, async () => {
    const { W, A, B, t } = await paar();
    const stuecke = [[xA, 1], [xB, 0]].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    for (const [K, ms, x, k] of [[A, msA, xA, 1], [B, msB, xB, 0]]) {
      K.laufzeit = ms;
      K.nurLetzter = zusammen;
      const c = K.c;
      c.bissen = [];
      c._eat = (farbe) => { c.bissen.push(farbe); return c._wait(500); };
      c._memo = c._jump = c._happy = () => {};
      c._planOp({ t: 'feed', f: { t, x, k, e: false } });
    }
    await W.vor(35000);
    for (const K of [A, B]) {
      assert.deepEqual(K.plan().fd.map((f) => [f.t, f.x, f.k, f.e]), stuecke.map(([x, k], i) => [t + 1000 * i, x, k, true]), K.name);
      assert.equal(K.c.bissen.length, 2, K.name);
      assert.equal(new Set(K.c.bissen).size, 2, 'einmal Klee, einmal Löwenzahn');
      assert.equal(K.c._foods.length, 0);
      assert.ok(K.geschrieben(PLAN).length < 9, 'kein dauerndes gegenseitiges Überschreiben');
    }
    const n = [A, B].map((K) => K.geschrieben(PLAN).length);
    await W.vor(32000);
    assert.deepEqual([A, B].map((K) => K.geschrieben(PLAN).length), n);
    assert.equal(W.T.planSer(B.c._plan), W.ha.wert(PLAN));
  });
}

for (const [a, b, dritt] of [[1000, 20, 1], [20, 1000, 0], [600, 700, 1]]) {
  test(`Dritter Tipp vor der Bestätigung um ${a}/${b} ms: keine Blüte vertauschen oder zweimal spielen`, async () => {
    const { W, A, B, t } = await paar();
    A.laufzeit = a;
    B.laufzeit = b;
    for (const [K, x, k] of [[A, 64, 1], [B, 21, 0]]) {
      const c = K.c;
      c.bissen = [];
      let stueck;
      const hin = c._eatFood;
      c._eatFood = function (f) { stueck = f; return hin.call(this, f); };
      c._eat = () => {
        c.bissen.push(Math.round((stueck.xf - c._g.fMin) / (c._g.fMax - c._g.fMin) * 99));
        return c._wait(500);
      };
      c._memo = c._jump = c._happy = () => {};
      c._planOp({ t: 'feed', f: { t, x, k, e: false } });
    }
    await W.vor(700);
    [A, B][dritt].c._planOp({ t: 'feed', f: { t: t + 1000, x: 44, k: 0, e: false } });
    await W.vor(34000);
    assert.deepEqual([...new Set([...A.c.bissen, ...B.c.bissen])].sort(), [21, 44, 64]);
    for (const K of [A, B]) {
      assert.equal(K.c.bissen.length, new Set(K.c.bissen).size, K.name);
      assert.equal(K.c._foods.length, 0);
      assert.deepEqual(K.plan().fd.map((f) => [f.t - t, f.x, f.e]), [[0, 21, true], [1000, 44, true], [2000, 64, true]]);
      assert.equal(W.T.planSer(K.c._plan), W.ha.wert(PLAN));
      K.verstecken();
    }
    await W.vor(36000);
    A.zeigen();
    B.zeigen();
    W.regung();
    await W.vor(6000);
    for (const K of [A, B]) assert.equal(K.c.rufe.filter((x) => x === 'eatFood').length, K.c.bissen.length);
  });
}

test('Verspätetes Futterecho: nur dieselben Blüten wieder zusammenführen und fremde Folgeplätze freilassen', async () => {
  const { W, t } = await paar();
  const { planApply, planBlank, planSer, planParse } = W.T;
  const a = { t, x: 16, k: 1, e: false };
  const b = { t: t + 1000, x: 52, k: 0, e: true };
  const fremd = { ...b, x: 11, e: false };
  const merge = (fd) => planApply({ ...planBlank(t), fd }, { t: 'feed', f: a, folge: [a, b] }, t);
  const neu = (fd) => planParse(planSer(merge(fd))).fd;
  const a2 = { ...a, t: b.t, e: true };
  const zweimal = neu([a, a2]);
  assert.ok(!zweimal[0].e && zweimal[1].e && zweimal[1].x === a.x, 'dieselbe Blüte kann zweimal gefüttert werden');
  assert.equal(neu([]).length, 0);
  assert.equal(neu([{ ...a, t: t - 1000 }]).length, 1);
  assert.equal(neu([a]).length, 2);
  assert.ok(neu([{ ...a, e: true }, { ...b, e: false }]).every((f) => f.e));
  const frei = planApply(merge([a, fremd]), { t: 'fate', ft: b.t, art: 2 * b.x + b.k }, t);
  assert.ok(frei.fd[1].x === fremd.x && !frei.fd[1].e);
  assert.ok(!neu([{ ...a, t: t - 2000 }, { ...a, t: t - 1000 }, a]).some((f) => f.x === b.x));
});

test('Ein späteres Einzelecho holt die auf der anderen Karte bereits gegessene Blüte nicht zurück', async () => {
  const { W, A, B, t } = await paar();
  A.abhaengen();
  const a = { t, x: 16, k: 1, e: false };
  const b = { t: t + 1000, x: 52, k: 0, e: false };
  const neu = (fd) => W.ha.setze(PLAN, W.T.planSer({ ...W.T.planBlank(t), fd }), 'fremd');
  B.c._planOp({ t: 'feed', f: { ...b, t } });
  await W.vor(480);
  neu([a]);
  await W.vor(90);
  assert.equal(B.plan().fd.length, 2);
  neu([{ ...a, e: true }, b]);
  await W.vor(90);
  neu([a]);
  await W.vor(90);
  assert.ok(B.plan().fd[0].e);
  assert.equal(B.plan().fd[1].e, false);
});

for (const pause of [90, 3700]) {
  for (const einzeln of [false, true]) {
    test(`Nur zuschauen: Nach ${pause} ms trägt die zweite Blüte ihre neue Nummer, Einzelmeldung ${einzeln}`, async () => {
      const { W, A, B, t } = await paar();
      A.abhaengen();
      const f = { t, x: 64, k: 1, e: false };
      const g = { t, x: 17, k: 0, e: false };
      const stand = (fd) => W.ha.setze(PLAN, W.T.planSer({ ...W.T.planBlank(t), fd }), 'fremd');
      stand([f]);
      await W.vor(pause);
      const erste = B.c._foods[0];
      if (einzeln) {
        stand([g]);
        await W.vor(90);
      }
      stand([g, { ...f, t: t + 1000 }]);
      await W.vor(90);
      const dran = () => Array.from(B.c._foods, (a) => [a.t - t, a.kind]).sort((a, b) => a[0] - b[0]);
      if (pause < 1000) {
        assert.deepEqual(dran(), [[0, 'lz'], [1000, 'klee']]);
        assert.equal(erste.t, t + 1000);
        assert.equal(B.geschrieben(PLAN).length, 0, 'ein Zuschauer schreibt für die neue Nummer nichts');
        await W.vor(4400);
      }
      assert.deepEqual(dran(), [[0, 'lz']]);
      assert.deepEqual(B.plan().fd.map((a) => a.e), [false, true]);
      assert.ok(B.c._foodDone.has(t + 1000) && !B.c._foodDone.has(t));
    });
  }
}

test('Zuschauen während eines Folgetipps: keine zwei Blüten auf dieselbe Kennung schieben', async () => {
  const { W, A, B, t } = await paar();
  A.abhaengen();
  const a = { t, x: 17, k: 0, e: false };
  const b = { t: t + 1000, x: 44, k: 0, e: false };
  const c = { t: t + 2000, x: 64, k: 1, e: false };
  for (const fd of [[{ ...c, t }, b], [a, { ...c, t: t + 1000 }], [a, b, c]]) {
    W.ha.setze(PLAN, W.T.planSer({ ...W.T.planBlank(t), fd }), 'fremd');
    await W.vor(90);
    assert.equal(new Set(B.c._foods.map((f) => f.t)).size, B.c._foods.length, 'jede sichtbare Kennung nur einmal');
  }
  assert.equal(B.c._foods.length, 3);
  assert.deepEqual(Array.from(B.c._foods, (f) => [f.t - t, f.kind]).sort((a, b) => a[0] - b[0]), [[0, 'lz'], [1000, 'lz'], [2000, 'klee']]);
  assert.equal(B.geschrieben(PLAN).length, 0);
});

test('Nur woanders gefressen: Die frühere Nummer blockiert nach einer Korrektur kein anderes Stück', async () => {
  const { W, A, B, t } = await paar();
  A.abhaengen();
  const a = { t, x: 17, k: 0, e: false };
  const b = { t, x: 64, k: 1, e: true };
  for (const fd of [[b], [a], [a, { ...b, t: t + 1000 }]]) {
    W.ha.setze(PLAN, W.T.planSer({ ...W.T.planBlank(t), fd }), 'fremd');
    await W.vor(90);
  }
  assert.deepEqual(Array.from(B.c._foods, (f) => [f.t, f.kind]), [[t, 'lz']]);
  assert.ok(B.c._foodDone.has(t + 1000) && !B.c._foodDone.has(t));
  assert.equal(B.geschrieben(PLAN).length, 0);
});

test('Beim Zuschauen bleibt ein unabhängiger eigener Tipp neben dem neu zugeordneten Paar liegen', async () => {
  const { W, A, B, t } = await paar();
  A.abhaengen();
  const a = { t, x: 17, k: 0, e: false };
  const b = { t, x: 64, k: 1, e: false };
  const melde = (fd) => W.ha.setze(PLAN, W.T.planSer({ ...W.T.planBlank(t), fd }), 'fremd');
  melde([b]);
  await W.vor(2000);
  B.c._planOp({ t: 'feed', f: { t: t + 2000, x: 28, k: 0, e: false } });
  melde([a, { ...b, t: t + 1000 }]);
  await W.vor(90);
  assert.deepEqual(Array.from(B.c._foods, (f) => [f.t - t, f.kind]).sort((a, b) => a[0] - b[0]), [[0, 'lz'], [1000, 'klee'], [2000, 'lz']]);
  assert.equal(B.geschrieben(PLAN).length, 0);
});

test('Beim Nachrücken im Napf bleibt jedes Stück an einer eigenen Stelle', async () => {
  const { B, t } = await paar();
  const c = B.c;
  c._roomPk = c._roomOn = true;
  c._roomG = { napf: 200 };
  c._roomNapfX = () => 200;
  c._el.scene.appendChild = () => {};
  c._action = 'eatFood';
  c._planKnown = null;
  c._foodDone = new Set();
  for (let i = 0; i < 4; i++) c._foodAdd({ t: t + i * 1000, x: 50, k: 1 }, false);
  assert.deepEqual(Array.from(c._foods.filter((f) => !f.wartet), (f) => f.platz), [0, 1, 2]);
  c._removeFood(c._foods[1]);
  c._foodWieder();
  assert.equal(new Set(c._foods.map((f) => f.platz)).size, 3);
  assert.ok(c._foods.every((f) => f.napf && !f.wartet && f.platz != null));
  assert.equal(c._foods[2].platz, 1);
});

test('Nach mehreren Mahlzeiten auf der anderen Karte bleibt kein altes Stück vor dem Bau liegen', async () => {
  const { W, A, B, t } = await paar();
  A.c._planOp({ t: 'feed', f: { t, x: 24, k: 1, e: false } });
  await W.vor(1450);
  B.verstecken();
  B.trennen();
  // Während B weg ist, fallen die ersten Stücke aus der Dreierliste. Die drei neuesten sind bereits gefressen.
  for (let i = 1; i <= 3; i++) {
    await W.vor(12000);
    const ft = t + i * 12000;
    A.c._planOp({ t: 'feed', f: { t: ft, x: 62, k: 0, e: false } });
    await W.vor(2000);
    A.c._planOp({ t: 'fate', ft });
  }
  await W.vor(700);
  assert.ok(A.plan().fd.length === 3 && A.plan().fd.every((f) => f.e && f.t > t));
  B.zeigen();
  B.verbinden();
  await W.vor(500);
  assert.equal(B.c._foods.length, 0);
  assert.equal(B.c._foodDraussen(), false);
});

test('Ein Päckchen holt ihn auch auf dem Weg in den Raum zurück, im Unwetter wartet es', async () => {
  const { A, W, t } = await paar();
  const c = A.c;
  c._cfg.gifts = true;
  for (const a of ['roomVisit', 'cook', 'craft', 'tv', 'bedread']) {
    for (const shelter of [false, true]) {
      c._wx.shelter = shelter;
      c._action = a;
      c._inside = true;
      c._ac = new AbortController();
      c._giftBalloon({ z: 1, i: 0, x: t - 16000 });
      assert.equal(c._ac.signal.aborted, !shelter, a);
    }
  }
  W.pruefe();
});

for (const weg of ['WLAN', 'abgehängt', 'unavailable']) {
  test(`Verspäteter Tagesplan nach 6,5 s ohne Futter (${weg})`, async () => {
    const { W, A, B, t } = await paar();
    const c = B.c;
    B.verstecken();
    if (weg === 'abgehängt') B.abhaengen();
    else B.trennen();
    const k = Math.floor(t / 840000);
    A.c._planOp({ t: 'rec', k, a: 'craft' });
    await W.vor(45000);
    assert.equal(W.T.planParse(W.ha.wert(PLAN)).rec[0][1], 'craft');
    assert.equal(B.plan().rec.length, 0);
    delete c._slotNow;
    c._watched = () => true;
    c._bigAt = () => ({
      kind: 'big', k, act: c._plan.rec.find((e) => e[0] === k)?.[1] || 'cook',
      start: t + 30000, end: t + 130000, id: 'b' + k,
    });
    c._miniAt = () => null;
    const stand = W.ha.wert(PLAN);
    if (weg === 'unavailable') W.ha.setze(PLAN, 'unavailable');
    else B.laufzeit = 6500;
    if (weg === 'abgehängt') B.einhaengen({ hass: false });
    B.zeigen();
    if (weg === 'abgehängt') W.regung();
    else B.verbinden();
    await W.vor(6500);
    if (weg === 'unavailable') {
      assert.equal(c._planSt, 'unavailable');
      W.ha.setze(PLAN, stand);
    }
    assert.ok(!c.rufe.includes('cook'), c.rufe.join(', '));
    assert.ok(!c._slotsDone?.has('b' + k));
    await W.vor(3700);
    assert.equal(c.rufe.filter((a) => a === 'craft').length, 1, c.rufe.join(', '));
    assert.ok(!c.rufe.includes('cook'));
    assert.equal(B.plan().rec[0][1], 'craft');
  });
}

test('Offline wieder verborgen: kein Verbindungswecker alle zwei Sekunden, nach dem Einblenden wieder abgleichen', async () => {
  const { B, W } = await paar();
  const c = B.c;
  B.trennen();
  B.verstecken();
  B.zeigen();
  assert.ok(c._planStale && c._staleT);
  await W.vor(4800);
  B.verstecken();
  await W.vor(7000);
  let gefragt = 0;
  const alt = c._getrennt;
  c._getrennt = function () { gefragt++; return alt.call(this); };
  await W.vor(60000);
  assert.equal(gefragt, 0);
  assert.ok(c._planStale && !c._staleT);
  B.zeigen();
  assert.ok(c._planStale && c._staleT);
  B.verbinden();
  await W.vor(500);
  assert.ok(c._running && !c._bildAlt() && !c._staleT);
});

test('Eine kurz ausgeblendete Karte übernimmt den Neuanfang im gemeinsamen Plan ohne die alte Portion', async () => {
  const { W, A, B, t } = await paar();
  A.c._planOp({ t: 'feed', f: { t, x: 32, k: 1, e: false } });
  await W.vor(480);
  assert.equal(B.c._foods.length, 1);
  B.verstecken();
  A.abhaengen();
  W.ha.setze(PLAN, '', 'hand');
  await W.vor(550);
  W.ha.setze(PLAN, W.T.planSer(W.T.planBlank(W.jetzt())), 'neu');
  await W.vor(1500);
  assert.deepEqual(B.plan().fd, []);
  B.zeigen();
  await W.vor(2000);
  assert.equal(B.c._foods.length, 0);
  assert.ok(!B.c.rufe.includes('eatFood'));
});

test('Kurz abgehängt: Eine in den 900 ms fertig gegessene Portion wird nach dem Einhängen nicht erneut geholt', async () => {
  const { W, A, B, t } = await paar();
  A.c._planOp({ t: 'feed', f: { t, x: 42, k: 0, e: false } });
  await W.vor(1500);
  assert.equal(B.c._action, 'eatFood');
  B.abhaengen();
  await W.vor(900);
  assert.ok(A.plan().fd[0].e);
  B.einhaengen();
  await W.vor(4200);
  assert.equal(B.c.rufe.filter((a) => a === 'eatFood').length, 1, B.c.rufe.join(', '));
  assert.equal(B.c._foods.length, 0);
});

for (const offen of [false, true]) {
  test(`Wieder da: ${offen ? 'kein zweites Auspacken vor dem Zimmerbesuch' : 'noch wartendes Päckchen nach dem Abgleich holen'}`, async () => {
    const { W, A, B, t } = await paar();
    const c = B.c;
    c._cfg.gifts = true;
    c._giftRender = c._giftScene = () => {};
    delete c._giftFromPlan;
    A.c._planOp({ t: 'gstart', k: t - 864e5 });
    A.c._planOp({ t: 'gdbg', f: { n: 1 } });
    A.c._planOp({ t: 'give', z: 1, i: 3, gold: false, x: t - 15000, r: 7 });
    await W.vor(1400);
    assert.equal(c._gb?.stage, 'hover');
    B.verstecken();
    c.rufe.length = 0;
    B.trennen();
    if (offen) A.c._planOp({ t: 'gopen', z: 1 });
    await W.vor(36000);
    B.zeigen();
    B.laufzeit = 6500;
    B.verbinden();
    await W.vor(5200);
    assert.ok(!c._roomGift() && !c._giftDue() && !c.rufe.includes('giftShoot'), c.rufe.join(', '));
    assert.ok(!c._gb || c._gb.el.hidden);
    await W.vor(4500);
    if (offen) {
      assert.equal(B.plan().gift.o, 1);
      assert.ok(!c._gb && !c._roomGift());
      assert.ok(!c.rufe.includes('giftShoot') && !c.rufe.includes('giftOpen'));
    } else {
      assert.ok(c._gb && !c._gb.el.hidden && c._roomGift());
      assert.ok(c.rufe.includes('giftShoot'));
    }
  });
}

for (const ms of [9200, 22000, 91000]) {
  test(`Neustart meldet ${ms} ms unknown: Alte Karte schreibt nicht vor dem wiederhergestellten Tagesplan`, async () => {
    const { W, A, B, t } = await paar();
    A.abhaengen();
    W.ha.setze(PLAN, 'unknown');
    await W.vor(70);
    B.c._petCount();
    await W.vor(ms);
    assert.deepEqual(B.geschrieben(PLAN), []);
    const neu = W.T.planApply(W.T.planBlank(t), { t: 'pet', d: W.T.pikaDay(t), n: 4 }, t);
    W.ha.setze(PLAN, W.T.planSer(neu), 'server');
    await W.vor(2000);
    assert.equal(B.plan().cute.n, 5);
    assert.equal(W.T.planParse(W.ha.wert(PLAN)).cute.n, 5);
  });
}

test('Bleibt ein neu angelegter Tagesplan unknown, gilt er nach 20 Sekunden weiter als leer', async () => {
  const W = welt();
  W.ha.setze(PLAN, 'unknown', 'anfang', { max: 255 });
  W.ha.setze(ZUSTAND, W.T.serialize(W.T.freshStats(W.jetzt())));
  const B = W.karte('B');
  await W.vor(700);
  B.c._petCount();
  await W.vor(18500);
  assert.deepEqual(B.geschrieben(PLAN), []);
  await W.vor(2400);
  assert.equal(W.T.planParse(W.ha.wert(PLAN)).cute.n, 1);
});
