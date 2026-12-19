// Ein Garten an zwei Karten der Testwelt. Die Uhr, der Verbindungsaufbau und die
// verspäteten Schreibvorgänge nehmen dieselben Wege wie in zwei-karten.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gardenAhead, gardenApply, gardenDue, gardenMayEat, gardenMerge, gardenParse, gardenPortions, gardenRipeAt, gardenSer, gardenStage } from '../src/logik/garten.js';
import { pikaDay } from '../src/logik/tagesplan.js';
import { welt, PLAN, ZUSTAND } from './welt.mjs';

const H = 36e5;
const BEET = 'input_text.pika_garten';
const START = new Date(2026, 10, 21, 3, 59, 59).getTime();
const REIF = { id: 1, sorte: 'erdbeere', saat: START - 48 * H, schritt: 'saat' };
const ERNTE = { ...REIF, schritt: 'ernte' };
const ALTGLAS = { ...REIF, schritt: 'glas' };
const GLAS = { ...ALTGLAS, portionen: 4 };

const garten = (beet = REIF, opt = {}) => {
  const W = welt({ start: START, ...opt });
  W.ha.setze(ZUSTAND, W.T.serialize(W.T.freshStats(START)), 'Anfang', { max: 100 });
  W.ha.setze(PLAN, W.T.planSer(W.T.planBlank(START)), 'Anfang', { max: 255 });
  W.ha.setze(BEET, gardenSer(beet), 'Anfang', { max: 64 });
  const karte = (name, cfg) => {
    const K = W.karte(name, { garden_entity: BEET, ...cfg });
    const { c } = K;
    // Die Testwelt lässt die eigentliche Schleife und den ersten Gruß aus. Der
    // Bildschirm ist anfangs sichtbar. Bei Rückkehr gilt die echte Sichtfrist.
    c._running = c._sicht = true;
    c._showReq = () => { c._ioDa = true; c._sichtArm(); };
    c._start = () => { c._running = true; c._runId++; };
    c._stop = () => { c._running = false; c._runId++; c._ac?.abort(); };
    return K;
  };
  return { W, karte };
};

test('Besuchspause gilt nur für dieselbe Saat und denselben Schritt im selben Garten', () => {
  const { W, karte } = garten(REIF, { speicher: true });
  const c = karte('A').c;
  const bis = START + 3 * H;
  c._gardenFertig();
  assert.equal(c._gardenPause, bis);
  assert.equal(c._gardenPauseLesen(START), bis);
  const schluessel = 'pika-pet-garden-pause:' + BEET;
  assert.equal(W.ha.zeilen(BEET).length, 1, 'kein Schreibzugriff auf den Helfer');
  for (const stand of [null, ERNTE, GLAS, { ...REIF, id: 2 }, { ...REIF, saat: REIF.saat + 1 }]) {
    c._gardenState = stand;
    assert.equal(c._gardenPauseLesen(START), 0);
  }
  c._gardenState = { ...REIF, portionen: 1 };
  assert.equal(c._gardenPauseLesen(START), bis, 'weniger Marmelade ändert die Besuchspause nicht');
  c._gardenKey = 'lokal:Pika';
  assert.equal(c._gardenPauseLesen(START), 0);
  c._gardenKey = BEET;
  const ok = JSON.parse(W.speicher.get(schluessel));
  for (const ende of [String(bis), bis + 1, START - 1, START, START + .5, null]) {
    W.speicher.set(schluessel, JSON.stringify({ ...ok, bis: ende }));
    assert.equal(c._gardenPauseLesen(START), 0);
  }
  W.speicher.set(schluessel, '{kaputt');
  assert.equal(c._gardenPauseLesen(START), 0);
  assert.equal(c._gardenProblem, '');
});

test('Gartenformat unterscheidet leere, bekannte und fremde Helfer', () => {
  assert.equal(gardenParse(''), null);
  for (const stand of [REIF, ERNTE, ALTGLAS, GLAS, { ...REIF, portionen: 4 },
    { ...ERNTE, id: Number.MAX_SAFE_INTEGER, saat: Number.MAX_SAFE_INTEGER, fruehstueck: 100000000, teilen: 99999999, portionen: 2 },
    { ...GLAS, id: Number.MAX_SAFE_INTEGER, saat: Number.MAX_SAFE_INTEGER, fruehstueck: 100000000, teilen: 99999999, portionen: 0 }]) {
    assert.deepEqual(gardenParse(gardenSer(stand)), stand);
    assert.ok(gardenSer(stand).length <= 64);
  }
  for (const v of ['2|1|erdbeere|1|glas', '1|0|erdbeere|0|saat', '1|1|constructor|1|saat',
    '1|1|erdbeere|NaN|glas', '1|1|erdbeere|-1|glas', '1|1|erdbeere|10|saft',
    '2|1|erdbeere|1|glas|5||', '2|1|erdbeere|1|glas|3|NaN|', '2|1|erdbeere|1|glas|3|', '2|1|erdbeere|1|saat|3||',
    gardenSer(REIF) + '|extra', gardenSer(GLAS).replace(/^2/, '3'), '4|1|erdbeere|1|saat|3||', 'unknown', null, undefined]) {
    assert.equal(gardenParse(v), undefined);
  }
});

test('Wachstum über 4 Uhr, Blüte und Reife bis zum Pflücken, pro Aussaat genau ein Glas', () => {
  const beet = gardenApply(null, 'saeen', null, START);
  assert.equal(gardenRipeAt(beet), START + 48 * H);
  for (const [ms, stufe] of [
    [-1, 'saat'], [1000, 'saat'], [6 * H - 1, 'saat'], [6 * H, 'keim'], [24 * H - 1, 'keim'],
    [24 * H, 'bluete'], [48 * H - 1, 'bluete'], [48 * H, 'reif'], [500 * H, 'reif'],
  ]) assert.equal(gardenStage(beet, START + ms), stufe);
  const jetzt = START + 48 * H;
  assert.equal(gardenApply(beet, 'ernten', 1, jetzt - 1), beet);
  assert.equal(gardenApply(beet, 'kochen', 1, jetzt), beet);
  const ernte = gardenApply(beet, 'ernten', 1, jetzt);
  assert.equal(gardenStage(ernte, jetzt), 'ernte');
  assert.equal(gardenApply(ernte, 'ernten', 1, jetzt), ernte);
  assert.equal(gardenApply(ernte, 'saeen', 1, jetzt), ernte);
  const glas = gardenApply(ernte, 'kochen', 1, jetzt);
  assert.equal(gardenStage(glas, jetzt), 'glas');
  assert.equal(gardenApply(glas, 'kochen', 1, jetzt), glas);
  assert.equal(gardenDue(glas, START + 72 * H - 1), false);
  assert.equal(gardenApply(glas, 'saeen', 1, START + 72 * H - 1), glas);
  assert.equal(gardenDue(glas, START + 72 * H), true);
  const neu = gardenApply(glas, 'saeen', 1, START + 72 * H);
  assert.equal(neu.id, 2);
  assert.equal(gardenPortions(neu), 4);
  assert.equal(gardenApply(neu, 'ernten', 1, jetzt + 72 * H), neu);
});

test('Das Glas bleibt beim Säen und Ernten. Beim Kochen bleiben nur die Tagesgrenzen', () => {
  const t = START + 24 * H;
  for (const stand of [REIF, ERNTE]) {
    assert.equal(gardenApply(stand, 'saeen', 1, t + 240 * H), stand, 'erst pflücken und verarbeiten');
  }
  const voll = gardenApply(ALTGLAS, 'saeen', 1, t);
  assert.equal(gardenPortions(voll), 4, 'auch aus einem alten Garten');
  assert.match(gardenSer(voll), /^3\|/);
  assert.equal(gardenApply(voll, 'teilen', 1, t, 4, 'glas'), voll, 'falsche Aussaat');
  const reif = t + 48 * H;
  const korb = gardenApply(voll, 'ernten', 2, reif);
  const gekocht = gardenApply(korb, 'kochen', 2, reif);
  assert.equal(gardenPortions(gekocht), 4, 'zwei volle Gläser werden nicht gestapelt');
  assert.equal(gardenApply(gekocht, 'fruehstueck', 2, reif, 4, 'ernte'), gekocht, 'alte Entnahme trotz gleichem Rest');
  const frueh = gardenApply(GLAS, 'fruehstueck', 1, t, 4, 'glas');
  const saat = gardenApply(frueh, 'saeen', 1, t);
  assert.equal(gardenPortions(saat), 3);
  assert.equal(gardenMayEat(saat, 'fruehstueck', t), false);
  assert.equal(gardenMayEat(saat, 'teilen', t), true);
  const gegessen = gardenApply(saat, 'fruehstueck', 2, reif, 3, 'saat');
  assert.equal(gardenPortions(gegessen), 2);
  const ernte = gardenApply(gegessen, 'ernten', 2, reif);
  assert.equal(gardenPortions(ernte), 2);
  const brote = gardenApply(ernte, 'teilen', 2, reif, 2, 'saat');
  assert.equal(gardenPortions(brote), 1, 'zwischen Saat und Ernte ist es dasselbe Glas');
  const frisch = gardenApply(brote, 'kochen', 2, reif);
  assert.equal(gardenPortions(frisch), 4);
  for (const stand of [saat, gegessen, ernte, brote, frisch]) assert.deepEqual(gardenParse(gardenSer(stand)), stand);
  for (const aktion of ['fruehstueck', 'teilen']) {
    assert.equal(gardenMayEat(frisch, aktion, reif), false, 'ein neues Glas ist kein neuer Tag');
    assert.equal(gardenMayEat(frisch, aktion, reif + 24 * H), true);
  }
  assert.deepEqual(gardenMerge(frisch, brote), frisch, 'altes Glas reduziert nicht das neue');
  assert.ok(gardenAhead(brote, ernte) && !gardenAhead(ernte, brote));
  assert.ok(gardenAhead(gegessen, saat) && !gardenAhead(saat, gegessen));
});

test('Vier Portionen, je Pika-Tag ein Frühstück und einmal teilen', () => {
  assert.equal(gardenPortions(null), 0);
  assert.equal(gardenPortions(ERNTE), 0);
  assert.equal(gardenPortions(ALTGLAS), 4, 'Gläser aus Version 1 sind voll');
  assert.match(gardenSer(ALTGLAS), /^1\|/);
  assert.match(gardenSer(GLAS), /^2\|/);
  assert.equal(gardenMayEat(ALTGLAS, 'fruehstueck', START), true);
  assert.equal(gardenMayEat(ALTGLAS, 'unbekannt', START), false);
  assert.equal(gardenApply(ALTGLAS, 'fruehstueck', 1, START), ALTGLAS, 'ohne erwarteten Rest keine Entnahme');
  assert.equal(gardenApply(ALTGLAS, 'fruehstueck', 2, START, 4), ALTGLAS);
  const frueh = gardenApply(ALTGLAS, 'fruehstueck', 1, START, 4);
  assert.equal(gardenPortions(frueh), 3);
  assert.equal(frueh.fruehstueck, pikaDay(START));
  assert.ok(gardenAhead(frueh, GLAS) && !gardenAhead(GLAS, frueh));
  assert.equal(gardenApply(frueh, 'fruehstueck', 1, START, 3), frueh);
  assert.equal(gardenApply(frueh, 'teilen', 1, START, 4), frueh, 'anderer Bildschirm hat schon gegessen');
  const geteilt = gardenApply(frueh, 'teilen', 1, START, 3);
  assert.equal(gardenPortions(geteilt), 2);
  assert.equal(geteilt.teilen, pikaDay(START));
  assert.deepEqual(gardenParse(gardenSer(geteilt)), geteilt);
  for (const aktion of ['fruehstueck', 'teilen']) {
    assert.equal(gardenMayEat(geteilt, aktion, START + 999), false);
    assert.equal(gardenMayEat(geteilt, aktion, START + 1000), true, '4 Uhr beginnt ein neuer Pika-Tag');
  }
  const letzte = gardenApply(geteilt, 'fruehstueck', 1, START + 1000, 2);
  const leer = gardenApply(letzte, 'teilen', 1, START + 1000, 1);
  assert.equal(gardenPortions(leer), 0);
  assert.equal(gardenStage(leer, START + 1000), 'glas');
  assert.equal(gardenMayEat(leer, 'fruehstueck', START + 48 * H), false);
  assert.equal(gardenApply(leer, 'teilen', 1, START + 48 * H, 0), leer);
  assert.equal(gardenDue(leer, START + 1000), false);
  assert.equal(gardenDue(leer, START + 24 * H), true);
});

test('Auch ohne Pino wird das Glas leer. Zwei Tabs und Neuladen verdoppeln das Frühstück nicht', async () => {
  const { W, karte } = garten(null, { speicher: true });
  const cfg = { garden_entity: null, friend: false };
  const key = 'pika-pet-garden:Pika';
  W.speicher.set(key, gardenSer(ALTGLAS));
  const A = karte('A', cfg);
  const B = karte('B', cfg);
  for (let i = 0; i < 4; i++) {
    A.c._dbgGardenMs = B.c._dbgGardenMs = 24 * H * i;
    assert.ok(await A.c._gardenCommit('fruehstueck', 1, 4 - i));
    assert.equal(await B.c._gardenCommit('fruehstueck', 1, 4 - i), false);
    const neu = karte('neu', cfg);
    neu.c._dbgGardenMs = 24 * H * i;
    assert.equal(gardenPortions(neu.c._gardenState), 3 - i);
    assert.equal(await neu.c._gardenCommit('fruehstueck', 1, 3 - i), false);
  }
  assert.ok(await A.c._gardenCommit('saeen', 1));
  assert.equal(gardenParse(W.speicher.get(key)).id, 2);
  assert.equal(await B.c._gardenCommit('fruehstueck', 1, 4), false);
});

test('Gemeinsames Glas mit Pino. Gleichzeitige Geräte und späte HA-Echos füllen es nicht nach', async () => {
  const { W, karte } = garten(ALTGLAS);
  const A = karte('A');
  const B = karte('B');
  B.antwort = 'danach';
  for (const [aktion, rest] of [['fruehstueck', 4], ['teilen', 3]]) {
    if (aktion === 'teilen') A.c._fr = B.c._fr = { kind: 'pino' };
    const beide = [A, B].map((K) => K.c._gardenCommit(aktion, 1, rest));
    await W.vor(100);
    assert.deepEqual(await Promise.all(beide), [true, true]);
    assert.equal(gardenPortions(gardenParse(W.ha.wert(BEET))), rest - 1);
    assert.equal(await A.c._gardenCommit(aktion, 1, rest - 1), false);
  }
  assert.equal(W.ha.zeilen(BEET).length, 3, 'Glas, ein Frühstück, einmal teilen');
  const stand = W.ha.wert(BEET);
  W.ha.setze(BEET, gardenSer(ALTGLAS), 'verspätete Meldung einer älteren Karte');
  await W.vor(100);
  assert.equal(W.ha.wert(BEET), stand);
  assert.equal(gardenPortions(karte('neu').c._gardenState), 2);
  assert.equal(await B.c._gardenCommit('teilen', 1, 2), false);
});

test('Unterschiedliche Aktionen mit demselben vorherigen Rest verbrauchen dieselbe Portion', async () => {
  for (const aktionen of [['fruehstueck', 'teilen'], ['teilen', 'fruehstueck']]) {
    const { W, karte } = garten(GLAS);
    const A = karte('A');
    const B = karte('B');
    const beide = [A, B].map((K, i) => K.c._gardenCommit(aktionen[i], 1, 4));
    await W.vor(300);
    await Promise.all(beide);
    const stand = gardenParse(W.ha.wert(BEET));
    assert.equal(gardenPortions(stand), 3);
    for (const K of [A, B, karte('neu')]) {
      assert.equal(K.c._gardenProblem, '');
      assert.equal(gardenSer(K.c._gardenState), W.ha.wert(BEET));
    }
  }
});

test('Eine Karte bewirtschaftet das Beet, die andere frühstückt gleichzeitig', async () => {
  const saat = { ...REIF, id: 2, portionen: 4 };
  for (const [arbeit, vorher, schritt, rest] of [
    ['saeen', { ...GLAS, saat: START - 72 * H }, 'saat', 3],
    ['ernten', saat, 'ernte', 3],
    ['kochen', { ...saat, schritt: 'ernte' }, 'glas', 4],
  ]) {
    for (const [essenZuerst, nurLetzter, antwort] of [
      [false, false, 'zuerst'], [true, false, 'danach'], [false, true, 'zuerst'],
      [false, true, 'danach'], [true, true, 'zuerst'], [true, true, 'danach'],
    ]) {
      const { W, karte } = garten(vorher);
      const A = karte('A');
      const B = karte('B');
      for (const K of [A, B]) Object.assign(K, { nurLetzter, antwort });
      const aktionen = [
        () => A.c._gardenCommit(arbeit, vorher.id),
        () => B.c._gardenCommit('fruehstueck', vorher.id, 4, vorher.schritt),
      ];
      if (essenZuerst) aktionen.reverse();
      const beide = aktionen.map((aktion) => aktion());
      await W.vor(300);
      await Promise.all(beide);
      const stand = gardenParse(W.ha.wert(BEET));
      assert.equal(stand.id, 2);
      assert.equal(stand.schritt, schritt);
      assert.equal(gardenPortions(stand), rest, arbeit);
      assert.equal(stand.fruehstueck, pikaDay(START), arbeit);
      for (const K of [A, B, karte('neu')]) {
        assert.equal(K.c._gardenProblem, '');
        assert.equal(K.c._gardenPending, null);
        assert.equal(gardenSer(K.c._gardenState), W.ha.wert(BEET));
        assert.equal(await K.c._gardenCommit('fruehstueck', 2, rest, schritt), false);
      }
      W.ha.setze(BEET, gardenSer(vorher), 'späte Antwort auf den alten Stand');
      await W.vor(300);
      assert.equal(W.ha.wert(BEET), gardenSer(stand), 'keine Rückkehr zum alten Beet oder Füllstand');
    }
  }
});

test('Kein Nachtrag ohne bestätigtes Schreiben oder nach Helferwechsel, Löschen oder neuerem Format', async () => {
  const alt = { ...GLAS, saat: START - 72 * H };
  for (const art of ['verloren', 'wechsel', 'geleert', 'neuer', 'ausgeblendet']) {
    const { W, karte } = garten(alt);
    const A = karte('A');
    let fertig;
    A.c._hass.callService = () => new Promise((ok) => { fertig = ok; });
    const offen = A.c._gardenCommit('saeen', 1);
    const frueh = gardenSer(gardenApply(alt, 'fruehstueck', 1, W.jetzt(), 4, 'glas'));
    W.ha.setze(BEET, frueh, 'B');
    await W.vor(100);
    assert.ok(A.c._gardenPending?.frist);
    if (art === 'wechsel') A.c.setConfig({ ...A.c._cfg, garden_entity: 'input_text.anderes_beet' });
    if (art === 'geleert') W.ha.setze(BEET, '');
    if (art === 'neuer') W.ha.setze(BEET, '4|neues-format');
    if (art === 'ausgeblendet') A.verstecken();
    await W.vor(art === 'verloren' ? 1000 : 100);
    fertig();
    await W.vor(100);
    assert.equal(await offen, false, art);
    assert.equal(A.c._gardenPending, null);
    assert.equal(W.ha.wert(BEET), art === 'geleert' ? '' : art === 'neuer' ? '4|neues-format' : frueh);
    assert.deepEqual(A.geschrieben(BEET), [], art);
    if (art === 'verloren') assert.equal(gardenSer(A.c._gardenState), frueh);
  }
});

test('Browserstand je Pika überlebt mehrere Tage ohne Dashboard und ohne Wetter', async () => {
  const { W, karte } = garten(null, { speicher: true });
  const lokal = { garden_entity: null };
  const A = karte('A', lokal);
  assert.equal(await A.c._gardenCommit('saeen', null), true);
  const text = W.speicher.get('pika-pet-garden:Pika');
  assert.equal(gardenStage(gardenParse(text), W.jetzt()), 'saat');
  A.abhaengen();
  await W.vor(96 * H);
  // Das Dashboard war aus, HA lief weiter. Ein aktueller Sensorwert genügt der gemeinsamen
  // Uhr als erste Probe (sonst sähe sie nur die vier Tage alten Helfer als HA-Zeit).
  W.regung();
  const B = karte('B', lokal);
  const C = karte('C', { ...lokal, name: 'Momo' });
  assert.equal(C.c._gardenState, null);
  assert.equal(gardenStage(B.c._gardenState, B.c._gardenNow()), 'reif');
  assert.equal(W.speicher.get('pika-pet-garden:Pika'), text);
  B.c._plan.ur = { t: W.jetzt() };
  assert.equal(await B.c._gardenCommit('ernten', 1), false);
  B.c._plan.ur = null;
  assert.equal(await B.c._gardenCommit('ernten', 1), true);
  A.einhaengen();
  await W.vor(1600);
  assert.equal(await A.c._gardenCommit('ernten', 1), false, 'liest vor dem Pflücken den anderen Tab');
  assert.equal(await A.c._gardenCommit('kochen', 1), true);
  assert.equal(karte('D', lokal).c._gardenState.schritt, 'glas');
  assert.equal(W.ha.wert(BEET), '');
});

test('Zwei Karten ernten und kochen gleichzeitig, die nächste Aussaat weist den alten Auftrag ab', async () => {
  const { W, karte } = garten();
  const A = karte('A');
  const B = karte('B');
  B.antwort = 'danach';
  const alt = A.bild;
  for (const [aktion, stand] of [['ernten', ERNTE], ['kochen', GLAS]]) {
    const a = A.c._gardenCommit(aktion, 1);
    const b = B.c._gardenCommit(aktion, 1);
    assert.equal(await A.c._gardenCommit(aktion, 1), false, 'zweiter Auftrag gesperrt');
    await W.vor(100);
    assert.ok(await a && await b);
    assert.equal(W.ha.wert(BEET), gardenSer(stand));
    for (const K of [A, B]) assert.equal(gardenSer(K.c._gardenState), gardenSer(stand));
  }
  assert.equal(W.ha.zeilen(BEET).length, 3, 'Saat, eine Ernte, ein Glas');
  assert.equal(await A.c._gardenCommit('saeen', 1), false);
  for (const [aktion, rest] of [['fruehstueck', 4], ['teilen', 3], ['fruehstueck', 2], ['teilen', 1]]) {
    if (rest === 2) A.c._dbgGardenMs = 24 * H;
    const leerer = A.c._gardenCommit(aktion, 1, rest);
    await W.vor(100);
    assert.ok(await leerer);
  }
  const neu = A.c._gardenCommit('saeen', 1);
  await W.vor(100);
  assert.ok(await neu);
  assert.equal(B.c._gardenState.id, 2);
  assert.equal(await B.c._gardenCommit('saeen', 1), false);
  assert.equal(await B.c._gardenCommit('kochen', 1), false);
  B.bild = alt;
  B.setzeHass();
  assert.equal(B.c._gardenState.id, 2, 'alte Meldung ignoriert');
  assert.equal(B.geschrieben(BEET).length, 2, 'kein Rückschreiben wegen einer alten Meldung');
  for (const id of [ZUSTAND, PLAN]) assert.equal(W.ha.zeilen(id).length, 1);
});

test('Verspätetes Schreiben der Ernte nach dem Kochen und Wiederverbinden', async () => {
  const { W, karte } = garten();
  const A = karte('A');
  const B = karte('B');
  B.leitung = 'halten';
  const ernte = B.c._gardenCommit('ernten', 1);
  assert.equal(B.stau.length, 1);
  B.trennen();
  assert.equal(await ernte, false);
  for (const aktion of ['ernten', 'kochen']) {
    const ok = A.c._gardenCommit(aktion, 1);
    await W.vor(100);
    assert.ok(await ok);
  }
  B.aufbauen();
  assert.equal(await B.c._gardenCommit('ernten', 1), false);
  B.verbinden();
  assert.equal(await B.c._gardenCommit('ernten', 1), false, 'frisches hass fehlt noch');
  await W.vor(100);
  assert.equal(B.c._gardenState.schritt, 'glas');
  B.leitung = 'sofort';
  B.freigeben();
  await W.vor(1000);
  assert.equal(W.ha.wert(BEET), gardenSer(GLAS));
  for (const K of [A, B, karte('neu')]) assert.equal(gardenSer(K.c._gardenState), gardenSer(GLAS));
  const n = W.ha.zeilen(BEET).length;
  await W.vor(60000);
  assert.equal(W.ha.zeilen(BEET).length, n, 'kein Schreibkreislauf');
});

test('Kein Schreiben bei fremdem Format, Offline-Stand, fehlendem Speicher oder Editor-Vorschau', async () => {
  const { W, karte } = garten();
  const A = karte('A');
  A.c.preview = true;
  assert.equal(await A.c._gardenCommit('ernten', 1), false);
  A.c.preview = false;
  for (const text of ['2|1|erdbeere|10|saat', 'unavailable', 'unknown', 'kaputt']) {
    W.ha.setze(BEET, text);
    await W.vor(100);
    assert.ok(A.c._gardenProblem);
    assert.equal(await A.c._gardenCommit('ernten', 1), false);
    assert.equal(W.ha.wert(BEET), text);
  }
  W.ha.setze(BEET, '');
  await W.vor(100);
  assert.ok(A.c._gardenProblem, 'kein Wechsel auf ein leeres Beet während eines Gartenbesuchs');
  assert.equal(await A.c._gardenCommit('ernten', 1), false);
  W.ha.setze(BEET, gardenSer(REIF));
  await W.vor(100);
  assert.equal(A.c._gardenProblem, '');
  W.ha.setze(BEET, '', 'kurz', { max: 10 });
  const kurz = karte('kurz');
  assert.equal(await kurz.c._gardenCommit('saeen', null), false);
  const fehlt = karte('fehlt', { garden_entity: 'input_text.fehlt' });
  assert.equal(await fehlt.c._gardenCommit('saeen', null), false);
  const lokal = karte('lokal', { garden_entity: null });
  assert.equal(await lokal.c._gardenCommit('saeen', null), false);
  assert.ok(lokal.c._gardenProblem);
  assert.deepEqual(A.geschrieben(BEET), []);
});

test('Abgelehntes, verloren gegangenes und nach Abhängen eintreffendes Schreiben', async () => {
  const { W, karte } = garten();
  const A = karte('A');
  A.leitung = 'ablehnen';
  assert.equal(await A.c._gardenCommit('ernten', 1), false);
  A.leitung = 'verlieren';
  const weg = A.c._gardenCommit('ernten', 1);
  await W.vor(11000);
  assert.equal(await weg, false);
  assert.equal(A.c._gardenState.schritt, 'saat');
  assert.equal(W.ha.wert(BEET), gardenSer(REIF));
  A.leitung = 'halten';
  const spaet = A.c._gardenCommit('ernten', 1);
  A.abhaengen();
  assert.equal(await spaet, false);
  assert.equal(await A.c._gardenCommit('ernten', 1), false);
  A.freigeben();
  await W.vor(100);
  A.einhaengen();
  await W.vor(100);
  assert.equal(A.c._gardenState.schritt, 'ernte');
  assert.equal(A.geschrieben(BEET).length, 3, 'kein blindes Wiederholen');
});

test('Ein frischer Abruf schützt vor ungesehenen Änderungen und einem Helferwechsel', async () => {
  const { W, karte } = garten();
  const A = karte('A');
  let abruf;
  A.c._hass.callApi = async (...args) => {
    abruf = args;
    return { state: gardenSer(GLAS) };
  };
  assert.equal(await A.c._gardenCommit('ernten', 1), false);
  assert.deepEqual(abruf, ['GET', 'states/' + BEET]);
  let liefern;
  A.c._hass.callApi = () => new Promise((ok) => { liefern = ok; });
  const offen = A.c._gardenCommit('ernten', 1);
  A.c.setConfig({ ...A.c._cfg, garden_entity: 'input_text.anderes_beet' });
  liefern(W.ha.zustand[BEET]);
  assert.equal(await offen, false);
  await W.vor(100);
  assert.equal(A.c._gardenState, null);
  assert.deepEqual(A.geschrieben(BEET), []);
  const B = karte('B');
  B.c._hass.callApi = async () => W.ha.zustand[BEET];
  const ernte = B.c._gardenCommit('ernten', 1);
  await W.vor(100);
  assert.equal(await ernte, true);
  assert.deepEqual(B.geschrieben(BEET), [gardenSer(ERNTE)]);
});

test('Nur eine aktive Karte mit frischem Tagesplan darf selbst säen, auch im Browser', async () => {
  for (const garden_entity of [BEET, null]) {
    const { W, karte } = garten(null, { speicher: true });
    const A = karte('A', { garden_entity });
    const c = A.c;
    for (const [feld, wert] of [
      ['preview', true], ['_running', false], ['_sicht', false], ['_offscreen', true], ['_screenSt', 'off'],
      ['_planStale', true], ['_planNewer', true], ['_planOk', false], ['_asleep', true], ['_fort', true],
    ]) {
      const alt = c[feld];
      c[feld] = wert;
      assert.equal(await c._gardenCommit('saeen', null), false, feld);
      c[feld] = alt;
    }
    c._plan.ur = { t: W.jetzt() };
    assert.equal(await c._gardenCommit('saeen', null), false);
    c._plan.ur = null;
    A.verstecken();
    assert.equal(await c._gardenCommit('saeen', null), false);
    A.zeigen();
    assert.equal(await c._gardenCommit('saeen', null), false, 'noch nicht sichtbar bestätigt');
    A.trennen();
    await W.vor(1600);
    assert.equal(await c._gardenCommit('saeen', null), false);
    A.verbinden();
    assert.equal(await c._gardenCommit('saeen', null), false, 'noch keine frischen Zustände');
    await W.vor(100);
    assert.deepEqual(A.geschrieben(BEET), []);
    assert.equal(W.speicher.has('pika-pet-garden:Pika'), false);
    const saat = c._gardenCommit('saeen', null);
    await W.vor(100);
    assert.equal(await saat, true);
    assert.equal(c._gardenState.id, 1);
  }
});

test('Besuch während der HA-Abfrage abgebrochen, der andere Bildschirm kann die Ernte übernehmen', async () => {
  const { W, karte } = garten();
  const A = karte('A');
  const B = karte('B');
  A.c._ac = new AbortController();
  delete A.c._interrupt; // echte Unterbrechung der Lebensschleife statt der Attrappe
  let liefern;
  A.c._hass.callApi = () => new Promise((ok) => { liefern = ok; });
  const offen = A.c._gardenCommit('ernten', 1);
  A.c._interrupt();
  liefern(W.ha.zustand[BEET]);
  await W.vor(100);
  assert.equal(await offen, false);
  assert.deepEqual(A.geschrieben(BEET), []);
  A.verstecken();
  const ernte = B.c._gardenCommit('ernten', 1);
  await W.vor(100);
  assert.ok(await ernte);
  assert.equal(A.c._gardenState.schritt, 'ernte', 'verdeckte Karte liest weiter mit');
  assert.equal(await A.c._gardenCommit('kochen', 1), false);
});

test('Versteckte Karte verschiebt den Abgleich eines verspäteten Schreibens bis zum Wiedersehen', async () => {
  const { W, karte } = garten(GLAS);
  const A = karte('A');
  A.verstecken();
  await W.vor(100);
  W.ha.setze(BEET, gardenSer(ERNTE), 'späte Ernte');
  await W.vor(100);
  assert.deepEqual(A.geschrieben(BEET), []);
  A.zeigen();
  await W.vor(1600);
  let liefern;
  A.c._hass.callApi = () => new Promise((ok) => { liefern = ok; });
  A.c._gardenSync();
  // Während der Prüfung wieder in den Hintergrund und nach vorn. Eine alte Antwort
  // darf jetzt auch dann nicht schreiben, wenn der Tab schon wieder sichtbar ist.
  A.verstecken();
  A.zeigen();
  await W.vor(1600);
  liefern(W.ha.zustand[BEET]);
  await W.vor(100);
  assert.deepEqual(A.geschrieben(BEET), []);
  delete A.c._hass.callApi;
  A.c._gardenSync();
  await W.vor(100);
  assert.deepEqual(A.geschrieben(BEET), [gardenSer(GLAS)]);
  assert.equal(A.c._gardenProblem, '');
  assert.equal(karte('neu').c._gardenState.schritt, 'glas');
});

test('Fehler beim Einlesen erzeugt keine weitere HA-Anfrage für jede Sensormeldung', async () => {
  const { W, karte } = garten(GLAS);
  const A = karte('A');
  A.verstecken();
  await W.vor(100);
  W.ha.setze(BEET, gardenSer(ERNTE), 'späte Ernte');
  await W.vor(100);
  A.zeigen();
  await W.vor(1600);
  let anfragen = 0;
  A.c._hass.callApi = async () => {
    anfragen++;
    throw new Error('Verbindungsfehler');
  };
  for (let i = 0; i < 10; i++) {
    A.c._gardenSync();
    await W.vor(100);
  }
  assert.equal(anfragen, 1);
  assert.deepEqual(A.geschrieben(BEET), []);
  await W.vor(20000);
  A.c._hass.callApi = async () => W.ha.zustand[BEET];
  A.c._gardenSync();
  await W.vor(100);
  assert.deepEqual(A.geschrieben(BEET), [gardenSer(GLAS)]);
});
