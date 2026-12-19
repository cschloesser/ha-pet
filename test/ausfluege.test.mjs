import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLAN, ZUSTAND } from './welt.mjs';
import { ausflugswelt, termin, zuhause } from './ausflugswelt.mjs';
import { ausflugsFenster, ausflugsZiel } from '../src/logik/ausfluege.js';
import { bachZeit } from '../src/logik/bach.js';
import { waldZeit, waldWetter, waldGeo } from '../src/logik/wald.js';
import { waldseeZeit } from '../src/logik/waldsee.js';
import { waldHinten, waldVorn } from '../src/grafik/wald.js';
import { localDay } from '../src/logik/beschaeftigungen.js';
import { sceneUnit } from '../src/logik/hilfen.js';

const halb = 30 * 60000;
const anfang = Math.floor(+new Date(2026, 8, 7, 8) / halb) * halb + 27 * 60000;
const ende = anfang + 180 * 86400000;
const zeit = { bach: bachZeit, wald: waldZeit, waldsee: waldseeZeit };
const orte = Object.keys(zeit);

test('Zwischen den Besuchen bleibt die letzte Minute für die Heimkehr frei', () => {
  const ab = anfang - 30000;
  assert.ok(!ausflugsFenster(ab - 1));
  assert.ok(ausflugsFenster(ab));
  assert.ok(ausflugsFenster(ab + 150000 - 1));
  assert.ok(!ausflugsFenster(ab + 150000));
  for (const ort of orte) {
    const t = termin(ort);
    assert.equal(ausflugsZiel(t, 28, {}, 18, {}, 60000), null);
    assert.equal(ausflugsZiel(t, 28, {}, 18, {}, 60001), ort);
  }
  for (let t = anfang; t < ende; t += halb) {
    for (const [ab, angebot] of [[8, waldZeit], [9, waldseeZeit]]) {
      if (!angebot(t)) continue;
      const h = new Date(t).getHours();
      assert.ok(h >= ab && h < 16);
      assert.ok(!angebot(t - 30001) && !angebot(t + 120000));
    }
  }
});

test('Im Wald genügen etwas Tageslicht und trockenes, ruhiges Wetter, auch ohne Temperatur', () => {
  assert.ok(waldWetter(5, {}, undefined));
  assert.ok(waldWetter(null, {}, null));
  assert.ok(!waldWetter(4.99, {}, 18));
  for (const k of ['wet', 'snow', 'snowcover', 'hail', 'windy', 'storm', 'shelter', 'flash', 'fog']) {
    assert.ok(!waldWetter(28, { [k]: true }, 18), k);
  }
});

test('Bei konkurrierenden Angeboten kommen alle drei Orte zum Zug, jeder nur einmal am Tag', () => {
  const gesehen = new Set();
  const ohneSee = new Set();
  for (let t = anfang; t < ende; t += halb) {
    const d = localDay(t);
    const heute = { bach: d, wald: d, waldsee: d };
    const offen = orte.filter((k) => zeit[k](t));
    const ort = ausflugsZiel(t, 28, {}, 18);
    assert.ok(offen.length ? offen.includes(ort) : ort === null);
    assert.equal(ausflugsZiel(t + 5000, 28, {}, 18), ort, 'beide Geräte im selben Fenster');
    assert.equal(ausflugsZiel(t, 28, { wet: true }, 18), null);
    assert.equal(ausflugsZiel(t, 28, {}, 18, heute), null);
    for (const k of orte) {
      assert.equal(ausflugsZiel(t, 28, {}, 18, { ...heute, [k]: d - 1 }), zeit[k](t) ? k : null);
    }
    // Bei einer Brise ist nur der See gesperrt. Bach und Specht konkurrieren wie vorher.
    const brise = ausflugsZiel(t, 28, {}, 18, {}, Infinity, 6);
    assert.equal(brise, ausflugsZiel(t, 28, {}, 18, { waldsee: d }));
    assert.equal(ausflugsZiel(t, 28, {}, null, {}, Infinity, 6), waldZeit(t) ? 'wald' : null);
    if (bachZeit(t) && waldZeit(t)) ohneSee.add(brise);
    if (offen.length === 3) gesehen.add(ort);
  }
  assert.deepEqual(ohneSee, new Set(['bach', 'wald']));
  assert.deepEqual(gesehen, new Set(orte));
});

test('Auch ein abgebrochener Aufbruch sperrt das aktuelle Fenster für alle drei Ziele', async () => {
  let t = anfang;
  while (t < ende && !orte.every((k) => zeit[k](t))) t += halb;
  assert.ok(t < ende);
  const ort = ausflugsZiel(t, 28, {}, 18);
  const { W, A } = await ausflugswelt(ort, false, t);
  const c = A.c;
  c._interrupt();
  await W.vor(20);
  assert.equal(c._ausflugTage[ort], localDay(t));
  assert.equal(c._ausflugDran(), null);
  c._ausflugFenster = null;
  const rest = orte.filter((k) => k !== ort);
  assert.ok(rest.some((k) => c._ausflugDran() === k + 'Ausflug'));
  c._ausflugTage[rest[0]] = localDay(t);
  assert.equal(c._ausflugDran(), rest[1] + 'Ausflug');
});

test('Auch auf hohen und schmalen Karten bleibt links vom Stamm Platz für Pika', () => {
  for (const [w, h] of [[320, 420], [320, 248], [380, 184], [600, 248], [720, 120], [1200, 800]]) {
    const H = sceneUnit(w, h);
    const pw = Math.min(170, Math.max(48, H * .4)) * 1.2;
    const g = waldGeo(w, H, pw, h);
    assert.ok(Math.abs((248 + g.oben) * g.u - h) < 1e-5);
    assert.equal(g.weg, 196);
    assert.ok(g.links <= g.halt && g.halt < g.platz && g.platz < g.rechts);
    assert.ok(g.platz < g.stamm && g.stamm + 100 <= g.w);
    assert.ok(Math.abs(g.platz + g.pw * .9 * 56 / 120 - g.stamm) < 1e-5, 'Pfote erreicht die Rinde');
  }
});

const bisZumKlopfen = async (ruhig = false) => {
  const { W, A, B } = await ausflugswelt('wald', ruhig);
  const a = A.c._ausflug;
  const b = B.c._ausflug;
  const bereit = (s) => s.taste && !s.taste.disabled;
  let mit, ohne;
  for (let i = 0; i < 180 && !(bereit(a) && bereit(b)); i++) {
    await W.vor(100);
    if (a.laut) mit ??= klopfen(W, a);
    if (b.laut) ohne ??= klopfen(W, b);
  }
  assert.ok(bereit(a) && bereit(b), 'auf beiden Karten kann man anklopfen');
  return { W, A, B, a, b, mit, ohne };
};

test('Jahreszeiten wechseln das Laub und lassen den Stamm am selben Platz, auch im Hochformat', () => {
  for (const [w, h] of [[320, 580], [380, 184], [600, 248]]) {
    const H = sceneUnit(w, h);
    const bilder = new Set();
    for (const zeit of ['spring', 'summer', 'autumn', 'winter']) {
      const g = waldGeo(w, H, H * .48, h, zeit);
      const hinten = waldHinten(g);
      bilder.add(hinten);
      assert.ok(hinten.includes(`translate(${g.stamm} 0)`));
      assert.match(hinten, /class="ws-kopf"/);
      assert.match(hinten, /class="ws-ringe"/);
      assert.doesNotMatch(hinten + waldVorn(g), /NaN|undefined|Infinity/);
    }
    assert.equal(bilder.size, 4);
  }
});

// Je Ruf: Wer klopft und wie viele Millisekunden liegen zwischen den
// sichtbaren Schlägen? Das „tok!“ am Ende schließt einen Ruf ab.
const klopfen = (W, s) => {
  const folge = [];
  let letzter = null;
  const liste = s.laut.classList;
  const add = liste.add;
  liste.add = (...ks) => {
    add(...ks);
    if (ks.includes('klang')) {
      const p = s.h.classList.contains('stamm-klopft');
      const v = s.h.classList.contains('specht-klopft');
      const wer = p && v ? 'beide' : p ? 'pika' : v ? 'specht' : '?';
      if (letzter == null) folge.push([wer]);
      else {
        assert.equal(wer, folge.at(-1)[0]);
        folge.at(-1).push(W.jetzt() - letzter);
      }
      letzter = s.laut.textContent === 'tok!' ? null : W.jetzt();
    }
  };
  return folge;
};

for (const ruhig of [false, true]) {
  test('Zwei Karten im Wald, nur eine klopft mit' + (ruhig ? ' (ruhig)' : ''), async () => {
    const { W, A, B, a, b, mit, ohne } = await bisZumKlopfen(ruhig);
    for (const c of [A.c, B.c]) {
      const sc = c._el.scene.classList;
      assert.ok(sc.contains('auf-ausflug') && sc.contains('im-wald') && !sc.contains('am-bach'));
      assert.ok(c._el.gifts.inert && !c._el.pika.inert);
      assert.equal(c._el.pika.style.zIndex, 'var(--z-stp)');
      assert.ok(!c._inside && !c._el.pika.classList.contains('carry'));
    }
    const z = a.taste;
    assert.equal(z.tagName, 'BUTTON');
    assert.ok(z.classList.contains('wald-stamm') && z['aria-label']);
    A.c.shadowRoot = { activeElement: z };
    A.c._el.pika.focus = () => { A.c.shadowRoot.activeElement = A.c._el.pika; };
    let gestoppt = false;
    z.events.click({ stopPropagation() { gestoppt = true; } });
    assert.ok(gestoppt && a.tipp && !b.tipp);
    assert.ok(z.weg && !z.events.click && !a.taste);
    assert.equal(A.c.shadowRoot.activeElement, A.c._el.pika);
    await W.vor(38000);
    const ruf = ['specht', 340, 640];
    assert.deepEqual(mit, [ruf, ruf, ['pika', 320, 320, 620], ['specht', 320, 320, 620], ['beide', 350]]);
    assert.deepEqual(ohne, [ruf, ['pika', 340, 640], ruf, ['beide', 350]]);
    for (const [K, s, ort, spruch] of [[A, a, 'huegel', 'Nochmal!'], [B, b, 'alpin', 'Kann ich auch!']]) {
      const c = K.c;
      zuhause(c, s);
      assert.equal(c._arealKey, ort);
      assert.equal(c.aktionen.filter((k) => k === 'waldAusflug').length, 1);
      assert.equal(s.animationen.length === 0, ruhig);
      assert.ok(c.worte.includes('Wer klopft da?') && c.worte.includes(spruch) && c.worte.includes('Tschüss, Specht!'));
      assert.deepEqual(K.geschrieben(PLAN), []);
      assert.deepEqual(K.geschrieben(ZUSTAND), []);
    }
    assert.ok(!A.c.worte.includes('Kann ich auch!') && !B.c.worte.includes('Nochmal!'));
  });
}

test('Am Stamm gehen mit dem Bildschirm auch der Knopf und die Sperre der Wiese aus', async () => {
  const { W, A, B, a, b } = await bisZumKlopfen();
  const taste = a.taste;
  A.verstecken();
  zuhause(A.c, a);
  A.zeigen();
  taste.events.click?.({ stopPropagation() {} });
  assert.ok(!a.tipp, 'ein verspäteter Tipp hat keine Wirkung');
  await W.vor(300);
  assert.ok(A.c._running && !A.c._ausflug);
  assert.ok(B.c._ausflug === b);
  B.c._onFeed();
  await W.vor(490);
  zuhause(B.c, b);
  assert.equal(B.c._foods.length, 1);
});

test('Eine offene Tür unterbricht das Klopfen, ein geöffnetes Fenster die Antwort', async () => {
  const { W, A, B, a, b } = await bisZumKlopfen();
  const taste = b.taste;
  B.c.shadowRoot = { activeElement: taste };
  B.c._el.pika.focus = () => { B.c.shadowRoot.activeElement = B.c._el.pika; };
  B.c._sigDoorOpen({ last_changed: new Date(W.jetzt()).toISOString() });
  a.taste.events.click({ stopPropagation() {} });
  await W.vor(300);
  zuhause(B.c, b);
  assert.equal(B.c._action, 'sigDoor');
  assert.equal(B.c.shadowRoot.activeElement, B.c._el.pika);
  assert.ok(a.tipp && A.c._ausflug);
  await W.vor(4900);
  const id = 'binary_sensor.fenster';
  A.c._cfg.signals = { window: id };
  A.c._winShow = A.c._winTagSync = () => {};
  A.c._winHass({ states: { [id]: { state: 'on', last_changed: new Date(W.jetzt() - 31000).toISOString() } } });
  assert.ok(A.c._ausflugMeldung());
  await W.vor(100);
  zuhause(A.c, a);
});

test('Ein sofortiger Wechsel vom Wald zum Bach behält den neuen Ausflug und verbraucht keinen Bootstermin', async () => {
  const { W, A, a } = await bisZumKlopfen();
  const c = A.c;
  A.verstecken();
  c._ausflugEnde();
  zuhause(c, a);
  // Wie ein Vorschauknopf: noch vor dem finally des Waldwegs neu starten.
  c._next = 'bachAusflug';
  A.zeigen();
  const b = c._ausflug;
  assert.equal(b.ort, 'bach');
  await W.vor(13200);
  assert.ok(c._ausflug === b && b.wasser && !a.tipp);
  assert.equal(c._ausflugTage.bach, undefined);
  A.verstecken();
  zuhause(c, b);
});

test('Schlafenszeit auf einer Karte, ein ankommender Freund auf der anderen', async () => {
  const { W, A, B, a, b } = await bisZumKlopfen();
  A.c._sleepTime = () => true;
  A.c._tickCore();
  B.c._cfg.friend = true;
  B.c._friendVisit = (fr) => { fr.arrived = true; };
  B.c._friendCome(1, 60000, false, 'pino');
  await W.vor(300);
  zuhause(A.c, a);
  zuhause(B.c, b);
  assert.equal(A.c._action, 'goSleep');
  assert.equal(B.c._action, 'greetFriend');
});

for (const ort of orte) {
  test('Ausflug ' + ort + ' endet bei Regen oder Größenänderung, ohne Abstieg vom Aussichtsstein', async () => {
    const { W, A, B } = await ausflugswelt(ort);
    const a = A.c._ausflug;
    const b = B.c._ausflug;
    await W.vor(12000);
    assert.ok(a.h && b.h && A.c._lift > 0 && B.c._lift > 0);
    // Wetter und Layout selbst ausführen, nur das Zeichnen unabhängiger Ebenen überspringen.
    A.c._el.clouds = [];
    Object.assign(A.c, { _wxRaw: { cond: 'rainy', temp: 18 }, _setPrecip() {}, _light() {}, _bowSync() {}, _cloudWind() {} });
    A.c._applyWeather();
    Object.assign(B.c._el.scene, { clientWidth: 315, clientHeight: 250 });
    Object.assign(B.c, { _layoutSky() {}, _layoutFest() {}, _layoutFriend() {}, _layoutBote() {}, _layoutSig() {}, _layoutGift() {}, _placePiles() {} });
    W.T.PikaPetCard.prototype._layout.call(B.c);
    zuhause(B.c, b);
    await W.vor(200);
    zuhause(A.c, a);
    zuhause(B.c, b);
  });
}
