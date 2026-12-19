// Was die Wand im Bau verdeckt, darf auch während der Kreisblende nicht anklickbar sein.
// Die echten Übergänge der Karte mit der Uhr und den Abbrüchen aus welt.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { welt } from './welt.mjs';

const szene = () => {
  const W = welt();
  const el = () => W.dok.createElement('div');
  const c = Object.create(W.T.PikaPetCard.prototype);
  const aussen = ['poops', 'gifts', 'mice', 'birds', 'phits', 'ptags', 'props', 'festF', 'festB', 'fx'];
  const E = Object.fromEntries([...aussen, 'raumkreis', 'raum', 'raumv', 'scene', 'pika', 'friends', 'feed', 'stats'].map((k) => [k, el()]));
  Object.assign(c, {
    _el: E, _g: { pW: 120 }, _roomG: { spots: { door: { x: 52 } } }, _H: 248, _ac: new AbortController(),
    _roomOn: true, _roomTool() {}, _roomAus() {}, _pose() {}, _face() {}, _setX() {}, _frSetX() {}, _frFace() {},
    _roomGastX: () => 53,
  });
  const gesperrt = (soll) => {
    for (const k of aussen) assert.equal(!!E[k].inert, soll, k);
    for (const k of ['feed', 'stats', 'raum']) assert.ok(!E[k].inert, k);
  };
  return { W, c, E, gesperrt };
};

test('Häufchen, Gäste, Geräte und Flugzeuge bleiben bis zum letzten Bild des Zimmers gesperrt', async () => {
  const { W, c, E, gesperrt } = szene();
  c._fr = { el: W.dok.createElement('div') };
  c._roomView(true);
  gesperrt(true);
  assert.ok(c._fr.el.inert, 'Besuch auf der Wiese');
  assert.ok(E.pika.inert, 'noch in der Außentür');
  c._roomPkIn(140);
  assert.ok(!E.pika.inert, 'sichtbar im Zimmer');
  c._roomPkOut();
  const raus = c._roomLeave();
  await W.vor(540);
  assert.ok(c._roomOn && !c._roomAuf);
  gesperrt(true);
  assert.ok(E.pika.inert, 'hinter der schließenden Wand');
  await W.vor(200);
  await raus;
  gesperrt(false);
  assert.ok(!c._fr.el.inert);
  assert.ok(!E.pika.inert);
});

test('Abbruch beim Schließen, sofort wieder öffnen und wegscrollen hinterlässt keine gesperrte Wiese', async () => {
  const { W, c, gesperrt } = szene();
  c._roomView(true, true);
  const verlassen = c._roomLeave();
  await W.vor(100);
  c._ac.abort();
  await assert.rejects(verlassen);
  c._roomView(true);
  gesperrt(true);
  c._roomShut();
  gesperrt(false);
});

test('Der wartende Freund ist erst an der Innentür per Tab und Enter erreichbar', async () => {
  const { W, c } = szene();
  const fr = { drin: true, el: W.dok.createElement('div'), until: Infinity, sofort: true };
  c._fr = fr;
  c._fw = (f, ms) => c._wait(ms);
  const ankunft = c._friendArriveDrin(fr);
  await W.vor(1200);
  assert.ok(fr.el.inert);
  c._roomView(true);
  c._roomPkIn(130);
  await W.vor(250);
  await ankunft;
  assert.ok(fr.arrived && !fr.el.inert);
});

test('Finger liegt noch auf dem Pika, wenn die Wand aufgeht: keine verspätete Berührung', async () => {
  const { c, W } = szene();
  let beruehrt = 0;
  Object.assign(c, { _running: true, _pressFx() {}, _petFree: () => false, _pet: () => beruehrt++ });
  c._pressStart({ pointerId: 7, pointerType: 'touch', clientX: 88, clientY: 210 });
  await W.vor(75);
  c._roomView(true);
  await W.vor(1300);
  c._pressEnd({ type: 'pointerup', pointerId: 7, clientX: 88, clientY: 210 });
  assert.equal(beruehrt, 0);
  assert.ok(!c._press);
});

test('Das offene Fenster hat eine runde Tippfläche auf ::after, auch für Enter und Leertaste', () => {
  let offen = true;
  const W = welt({ stil: (el, teil) => ({ pointerEvents: teil === '::after' && offen ? 'auto' : 'none' }) });
  const c = Object.create(W.T.PikaPetCard.prototype);
  const e = W.dok.createElement();
  const events = {};
  Object.assign(e, {
    setAttribute() {}, addEventListener(art, fn) { events[art] = fn; },
    click() { events.click({ stopPropagation() {} }); },
  });
  W.dok.createElement = () => e;
  let gezeigt = 0;
  Object.assign(c, { _g: {}, _el: { props: { appendChild() {} } }, _winLayout() {}, _winTag: () => gezeigt++ });
  c._winEl();
  const taste = (key, repeat = false) => events.keydown({ key, repeat, preventDefault() {} });
  taste('Enter');
  taste(' ');
  taste(' ', true);
  assert.equal(gezeigt, 2);
  offen = false;
  taste('Enter');
  assert.equal(gezeigt, 2);
});

test('Nur die gemalte Form antwortet, auch bei überlappenden Tipp-Rändern', () => {
  const { c, E } = szene();
  const getroffen = [];
  const el = (kl) => ({ closest(s) { return s.split(', ').includes(kl) ? this : null; } });
  const blume = el('.flower');
  const heu = el('.hay');
  let ziel = heu;
  E.scene.getBoundingClientRect = () => ({ left: 0, top: 0 });
  const zone = { l: 10, t: 10, r: 40, b: 40, pad: 0 };
  Object.assign(c, {
    _roomOn: false, _fort: true, _skyAt: () => 0, _worldTap: (z) => getroffen.push(z.k),
    _worldZones: () => [{ ...zone, k: 'flower', el: blume }, { ...zone, k: 'hay', el: heu }],
  });
  const tippe = () => c._onLookAt({ target: ziel, clientX: 20, clientY: 20 });
  tippe();
  ziel = blume;
  tippe();
  for (const kl of ['.food', '.fest-f', '.grass', '.gpar']) {
    ziel = el(kl);
    tippe();
  }
  assert.deepEqual(getroffen, ['hay', 'flower']);
});

test('Beckenrand und Trampolinbogen lösen die Antwort ihres Schatzes aus, auch direkt vor dem Windrad', () => {
  for (const [art, name, klasse] of [['pool', 'Pool', '.a2plf'], ['tramp', 'Tramp', '.gt']]) {
    const { c, E } = szene();
    const r = { left: 10, top: 10, right: 100, bottom: 60, width: 90, height: 50 };
    const teil = () => ({ getBoundingClientRect: () => r, isConnected: true, querySelectorAll: () => [{ getBoundingClientRect: () => r }] });
    const el = teil();
    const vorn = teil();
    E.scene.getBoundingClientRect = () => ({ left: 0, top: 0 });
    let hit;
    Object.assign(c, {
      _roomOn: false, _fort: true, _skyAt: () => 0, _worldTap: (z) => { hit = z; },
      _a2Els: new Map([[art, el]]), ['_a2' + name + 'Tap']() {}, ['_a2' + name + 'Parts']: () => [vorn],
      _worldZones() {
        const z = [{ k: 'wheel', el: teil(), l: 0, t: 0, r: 90, b: 90, pad: 0 }];
        this._a2Zones(z, E.scene.getBoundingClientRect());
        return z;
      },
    });
    const target = { closest: (s) => s.split(', ').includes(klasse) ? vorn : null };
    c._onLookAt({ target, clientX: 32, clientY: 41 });
    assert.equal(hit?.k, art);
    assert.equal(hit.el, el);
  }
});

test('Im Zimmer die Hände am Werkzeug und am Buch lassen, auch wenn gestreichelt wird', () => {
  const { c, E } = szene();
  let glueck = 0;
  let herzen = 0;
  let spruenge = 0;
  const leer = () => {};
  Object.assign(c, {
    _roomPk: true, _petFriend: leer, _petCount: leer, _blush: leer, _mimik: leer, _say: leer,
    _add: () => glueck++, _happy: () => herzen++, _jump: () => spruenge++,
  });
  for (const pose of ['crafting', 'cooking', 'bedhop', 'inbed']) {
    E.pika.classList.contains = (k) => k === pose;
    c._pet(null);
  }
  assert.deepEqual([glueck, herzen, spruenge], [4, 4, 0]);
  E.pika.classList.contains = () => false;
  for (const aktion of ['cook', 'craft', 'bedread']) {
    c._action = aktion;
    c._pet(null);
  }
  assert.deepEqual([glueck, herzen, spruenge], [7, 7, 0], 'auch vor dem Griff und vor dem Sprung ins Bett');
  c._action = 'roomIdle';
  c._pet(null);
  assert.deepEqual([glueck, herzen, spruenge], [8, 8, 1]);
});

test('Die Übergangszeit an der Außentür überstimmt nicht mehr den Sprung ins Bett', () => {
  const { c, E } = szene();
  E.depth = { style: {} };
  c._pose = () => { E.depth.style.transition = 'transform 0s'; };
  c._roomPkIn(130);
  assert.ok(!E.depth.style.transition);
});

test('Zwischen Blitz und Donner: Pfoten bleiben am Werkzeug, auch beim Eintreten', async () => {
  const { c, E, W } = szene();
  const gesehen = [];
  E.flash = W.dok.createElement('div');
  Object.assign(c, {
    _running: true, _wx: { flash: true }, _away: () => c._weg,
    _jump: (k) => gesehen.push(k), _say: (s) => gesehen.push(s),
  });
  c._lightning();
  await W.vor(260);
  for (const k of ['_roomOn', '_asleep', '_weg']) {
    c._roomOn = false;
    c._lightning();
    await W.vor(140);
    c[k] = true;
    await W.vor(120);
    c[k] = false;
  }
  assert.deepEqual(gesehen, []);
  c._lightning();
  await W.vor(260);
  assert.deepEqual(gesehen, ['hop1', '!']);
});

test('Gras und Bach: Gewollte Herzchen zeigen, fremde Rufe und verdecktes Gold bleiben auf der Wiese', (t) => {
  t.mock.method(Math, 'random', () => 0.1);
  const { c, E, W } = szene();
  W.dok.createElement = () => ({ style: { setProperty() {} }, remove() {} });
  const drin = [];
  const wiese = [];
  E.fxr = { appendChild: (s) => drin.push(s.className) };
  E.fx.appendChild = (s) => wiese.push(s.className);
  E.scene.getBoundingClientRect = () => ({ left: 0, top: 0 });
  c._g = { pH: 100, pW: 120, gy: 223 };
  c._liveX = () => 350;
  c._liveLift = () => 0;
  c._liveScale = () => 1;
  c._gtEls = new Map([[2, { isConnected: true, classList: { contains: () => true },
    getBoundingClientRect: () => ({ left: 50, top: 150, width: 40, height: 40 }) }]]);
  c._roomPk = true;
  c._peep(30, 50, 'tock', true);
  c._peep(30, 50, 'piep!');
  c._giftGlint();
  c._roomPk = c._roomOn = false;
  c._ausflug = { h: {} };
  c._hearts(1);
  c._peep(30, 50, 'quak!');
  c._giftGlint();
  assert.deepEqual(drin, ['squeak', 'heart']);
  assert.deepEqual(wiese, []);
  c._ausflug = null;
  c._giftGlint();
  c._peep(30, 50, 'quak!');
  assert.deepEqual(wiese, ['spark', 'squeak']);
});
