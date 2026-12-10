// Tests für 0.50.1 (Audit vom Dezember 2026, P23): Die Karte prüft ihre Konfiguration. Eine falsche Form bei den
// Listen- und Objekt-Optionen gibt eine Fehlerkarte statt stillen Nichtstuns, eine Entität, die es in HA nicht gibt,
// eine Warnung in der Konsole, und eine unmögliche Höhe ergibt keine leere Karte mehr. node --test
//
// Die Tests laufen in der Testwelt (welt.mjs). Gegen ein älteres Bündel: PIKA_BUNDLE=/Pfad/zu/alt.js node --test
// test/einstellungen.test.mjs (gegen 0.50.0 sind 6 der 8 Tests rot; was grün bleibt, heißt „(Absicherung)“).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { welt, ZUSTAND, PLAN } from './welt.mjs';

// Eine Welt mit beiden Helfern; karte(cfg) hängt eine Karte mit dieser Konfiguration ein
const haus = () => {
  const W = welt({ laufzeit: 20 });
  const { T } = W;
  const t0 = W.jetzt();
  W.ha.setze(PLAN, T.planSer(T.planBlank(t0)), 'anfang', { max: 255 });
  W.ha.setze(ZUSTAND, T.serialize(T.freshStats(t0)), 'anfang', { max: 100 });
  return { W, T, karte: (cfg, name = 'A') => W.karte(name, cfg) };
};

// Was im README steht und was der Editor schreibt
const GERAETE = [
  { type: 'washer', state: 'sensor.waschmaschine_betriebszustand', progress: 'sensor.waschmaschine_fortschritt', end: 'sensor.waschmaschine_endzeit' },
  { type: 'dishwasher', state: 'sensor.geschirrspueler_zustand', door: 'sensor.geschirrspueler_tuer', name: 'Spüli' },
];
const KAFFEE = { active: 'select.kaffee_aktives_programm', counter: 'sensor.kaffee_tassen', selected: 'select.kaffee_ausgewaehltes_programm' };
const SIGNALE = {
  waste: 'calendar.abfall', wardrobe: true, vacuum: 'vacuum.saugroboter', door: 'binary_sensor.haustuer',
  window: ['binary_sensor.fenster_kueche', 'binary_sensor.fenster_bad', { entity: 'binary_sensor.fenster_kammer', name: 'Kammer' }],
};

// ---------- falsche Form ----------

const FALSCH = [
  ['appliances als Text', { appliances: 'sensor.waschmaschine' }, /appliances/],
  ['appliances als Objekt statt Liste', { appliances: { type: 'washer', state: 'sensor.waschmaschine' } }, /appliances.*Liste/],
  ['appliances als Liste von Entitäten', { appliances: ['sensor.waschmaschine', 'sensor.trockner'] }, /appliances.*Gerät 1/],
  ['coffee als Text', { coffee: 'select.kaffee_aktives_programm' }, /coffee/],
  ['coffee als Liste', { coffee: [KAFFEE] }, /coffee/],
  ['coffee ohne active', { coffee: { counter: 'sensor.kaffee_tassen' } }, /coffee.*active/],
  ['birthdays als Text', { birthdays: 'Mia 03-14' }, /birthdays.*Liste/],
  ['birthdays als Objekt', { birthdays: { name: 'Mia', date: '03-14' } }, /birthdays.*Liste/],
  ['signals als Text', { signals: 'vacuum.saugroboter' }, /signals/],
  ['signals als Liste', { signals: [{ vacuum: 'vacuum.saugroboter' }] }, /signals/],
  ['signals.vacuum: true', { signals: { vacuum: true } }, /signals\.vacuum/],
  ['signals.door als Liste', { signals: { door: ['binary_sensor.haustuer'] } }, /signals\.door/],
  ['signals.waste als Zahl', { signals: { waste: 7 } }, /signals\.waste/],
  ['signals.window als Zahl', { signals: { window: 5 } }, /signals\.window/],
  ['signals.window nur mit Unbrauchbarem', { signals: { window: [3, { name: 'Bad' }] } }, /signals\.window/],
  ['coffee mit etwas anderem, aber ohne active', { coffee: { name: 'Jura' } }, /coffee.*active/],
  ['coffee.active als Liste', { coffee: { active: ['select.kaffee_aktives_programm'] } }, /coffee\.active/],
];

test('P23: eine falsche Form bei appliances, coffee, birthdays oder signals gibt eine Fehlerkarte, die sagt, was erwartet wird', () => {
  const { karte } = haus();
  const still = [];
  for (const [was, cfg, muster] of FALSCH) {
    let fehler = null;
    try {
      karte(cfg, was);
    } catch (e) {
      fehler = e;
    }
    if (!fehler) still.push(`${was}: kein Fehler`);
    else if (!/^pika-pet-card: /.test(fehler.message) || !muster.test(fehler.message)) still.push(`${was}: „${fehler.message}“`);
  }
  assert.deepEqual(still, []);
});

test('P23: was das README zeigt, was der Editor schreibt und was leer ist, läuft weiter (Absicherung)', async () => {
  const { W, T, karte } = haus();
  const GUT = [
    ['nichts', {}],
    ['Stub', T.PikaPetCard.getStubConfig?.() ?? { name: 'Pika' }],
    ['alles aus dem README', { appliances: GERAETE, coffee: KAFFEE, birthdays: [{ name: 'Mia', date: '03-14' }], signals: SIGNALE, height: 180, screen_entity: 'switch.tablet_bildschirm' }],
    ['leer im YAML', { appliances: null, coffee: null, birthdays: null, signals: null }],
    ['leere Behälter', { appliances: [], coffee: {}, birthdays: [], signals: {} }],
    ['im Editor geleerte Felder', { signals: { waste: '', vacuum: null, door: undefined, window: [], wardrobe: false }, screen_entity: '' }],
    ['ein Fenster als Text', { signals: { window: 'binary_sensor.fenster_bad' } }],
    ['ein Fenster mit Namen', { signals: { window: { entity: 'binary_sensor.fenster_bad', name: 'Bad' } } }],
    // Leer im „falschen“ Typ (der Editor liefert für ein geleertes YAML-Feld {}), und Zwischenstände beim Tippen
    ['leere Behälter vom anderen Typ', { appliances: {}, coffee: [], birthdays: {}, signals: [] }],
    ['leeres Fenster-Objekt, leere Einträge', { appliances: [null], birthdays: [null], signals: { window: {} } }],
    ['coffee mit lauter leeren Feldern', { coffee: { active: null, counter: '' } }],
    // Wo ein Teil stimmt, lief die Karte bisher mit diesem Teil: Das bleibt so
    ['ein Gerät stimmt, ein Eintrag nicht', { appliances: [GERAETE[0], 'sensor.trockner', null] }],
    ['ein Kontakt stimmt, zwei Einträge nicht', { signals: { window: ['binary_sensor.fenster_bad', 3, { name: 'Kammer' }] } }],
    ['Kaffee mit active, der Zähler ist Unsinn', { coffee: { active: 'select.kaffee_aktives_programm', counter: 5 } }],
    // (das meldet die Karte schon immer in der Konsole, eine Fehlerkarte gibt es dafür nicht)
    ['Gerät ohne state, Geburtstag ohne lesbares Datum', { appliances: [{ type: 'washer' }], birthdays: [{ name: 'Mia', date: 'März' }] }],
  ];
  for (const [was, cfg] of GUT) assert.doesNotThrow(() => karte(cfg, was), was);
  await W.vor(5000);
});

// ---------- Entitäten, die es nicht gibt ----------

test('P23: ein Tippfehler in screen_entity – nach einer Minute steht es einmal in der Konsole', async () => {
  const { W, karte } = haus();
  const A = karte({ screen_entity: 'switch.tablet_bildschrim' });
  const meldungen = () => W.warnungen.filter((w) => w.includes('switch.tablet_bildschrim'));
  await W.vor(30000);
  W.regung();
  await W.vor(1000);
  assert.deepEqual(meldungen(), [], 'nicht gleich: Beim Start von HA fehlen Entitäten kurz');
  await W.vor(40000);
  W.regung();
  await W.vor(1000);
  assert.equal(meldungen().length, 1);
  assert.match(meldungen()[0], /^pika-pet-card: screen_entity/);
  // … und nur einmal, auch nach dem Aus- und Einhängen und für eine zweite Karte mit demselben Fehler
  A.abhaengen();
  A.einhaengen();
  karte({ screen_entity: 'switch.tablet_bildschrim' }, 'B');
  await W.vor(90000);
  W.regung();
  await W.vor(1000);
  assert.equal(meldungen().length, 1);
});

test('P23: fehlende Entitäten bei Wetter, Sonne, Niederschlag, Kaffee und Haus-Signalen werden genannt, Vorgaben und Vorhandenes nicht', async () => {
  const { W, karte } = haus();
  for (const id of ['weather.zuhause', 'calendar.abfall', 'binary_sensor.fenster_bad', 'select.kaffee_aktives_programm']) W.ha.setze(id, 'x');
  karte({
    weather_entity: 'weather.zuhause', sun_entity: 'sun.sonne', precip_entity: 'sensor.regen',
    coffee: { active: 'select.kaffee_aktives_programm', counter: 'sensor.kaffee_tasen' },
    signals: { waste: 'calendar.abfall', vacuum: 'vacuum.sauger', door: 'binary_sensor.tuer', window: ['binary_sensor.fenster_bad', { entity: 'binary_sensor.fenster_kuche' }] },
  });
  await W.vor(61000);
  W.regung();
  await W.vor(1000);
  const fehlt = W.warnungen.filter((w) => /gibt es in Home Assistant nicht/.test(w)).map((w) => w.match(/^pika-pet-card: (\S+) /)?.[1]).sort();
  assert.deepEqual(fehlt, ['coffee.counter', 'precip_entity', 'signals.door', 'signals.vacuum', 'signals.window', 'sun_entity']);
  // (die Vorgaben für Wetter, Sonne und Flüge gelten als nicht eingetragen: Wer sie nicht hat, will keine Meldung)
  const { W: W2, karte: karte2 } = haus();
  karte2({});
  await W2.vor(61000);
  W2.regung();
  await W2.vor(1000);
  assert.deepEqual(W2.warnungen, []);
});

test('P23: HA startet gerade, die Entität kommt in der ersten Minute – keine Meldung (Absicherung)', async () => {
  const { W, karte } = haus();
  karte({ screen_entity: 'switch.tablet_bildschirm' });
  await W.vor(40000);
  W.ha.setze('switch.tablet_bildschirm', 'on');
  await W.vor(60000);
  W.regung();
  await W.vor(1000);
  assert.deepEqual(W.warnungen, []);
});

test('P23: ohne Verbindung wird nichts gemeldet (die Zustände sind dann alt)', async () => {
  const { W, karte } = haus();
  const A = karte({ screen_entity: 'switch.tablet_bildschrim' });
  await W.vor(5000);
  A.trennen();
  await W.vor(120000);
  assert.deepEqual(W.warnungen, []);
  A.verbinden();
  await W.vor(61000);
  W.regung();
  await W.vor(1000);
  assert.equal(W.warnungen.length, 1);
});

// ---------- Höhe ----------

test('P23: eine negative oder unlesbare Höhe ergibt die Vorgabe, eine zu kleine oder zu große die Grenze des Editors', () => {
  const { karte } = haus();
  const hoehe = (height, name) => karte({ height }, name).c._el.scene.style.minHeight;
  assert.deepEqual(
    [-50, 0, 'abc', null, undefined, 50, 5000, '300', 248].map((h, i) => hoehe(h, `K${i}`)),
    ['180px', '180px', '180px', '180px', '180px', '120px', '800px', '300px', '248px'],
  );
});

test('P23: die Prüfung als reine Funktion (cfgFehler, cfgEnts)', () => {
  const { T } = welt();
  assert.equal(T.cfgFehler({}), null);
  assert.equal(T.cfgFehler({ appliances: GERAETE, coffee: KAFFEE, birthdays: [], signals: SIGNALE }), null);
  for (const [was, cfg, muster] of FALSCH) assert.match(String(T.cfgFehler(cfg)), muster, was);
  // (was sich nicht darstellen lässt, gibt trotzdem die eigene Meldung)
  const kreis = {};
  kreis.selbst = kreis;
  assert.match(String(T.cfgFehler({ signals: { vacuum: kreis } })), /signals\.vacuum/);
  // Nur was eingetragen ist und eine Entität nennt: [Option, Entität]
  assert.deepEqual(
    Array.from(T.cfgEnts({ name: 'Pika', entity: 'input_text.pika', screen_entity: 'switch.a ', flight_entity: '  ', coffee: KAFFEE, signals: { wardrobe: true, window: SIGNALE.window, door: '' } }), (e) => e.join('=')),
    ['screen_entity=switch.a ', 'coffee.active=select.kaffee_aktives_programm', 'coffee.counter=sensor.kaffee_tassen', 'coffee.selected=select.kaffee_ausgewaehltes_programm',
      'signals.window=binary_sensor.fenster_kueche', 'signals.window=binary_sensor.fenster_bad', 'signals.window=binary_sensor.fenster_kammer'],
  );
});
