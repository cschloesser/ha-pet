import { test } from 'node:test';
import assert from 'node:assert/strict';
import { welt, PLAN, ZUSTAND } from './welt.mjs';
import { ausflugswelt, zuhause } from './ausflugswelt.mjs';
import { gardenDue, gardenSer, gardenWork } from '../src/logik/garten.js';
import { pikaDay } from '../src/logik/tagesplan.js';

const HELFER = 'input_text.beet';
const STUNDE = 36e5;
const START = +new Date(2026, 8, 7, 12);
const beet = (alter, schritt = 'saat') => ({ id: 2, sorte: 'erdbeere', saat: START - alter * STUNDE, schritt });
const besuch = (stand, ruhig = false) => ausflugswelt('garten', ruhig, START, stand);

for (const ruhig of [false, true]) {
  test('Frühstück in der Stube und im Freien verbraucht gemeinsam die letzte Portion' + (ruhig ? ' (ruhig)' : ''), async () => {
    const stand = { ...beet(71, 'glas'), portionen: 1 };
    const { W, A, B } = await ausflugswelt('fruehstueck', ruhig, START - 3 * STUNDE, stand);
    await W.vor(6200);
    assert.ok(A.c._roomPk && A.c._jamSzene?.tuch);
    assert.ok(!A.c._el.raumkreis.classList.contains('marmelade-glas'), 'Glas ist auf der Decke');
    assert.ok(!B.c._roomPk && B.c._jamSzene?.tuch, 'auch ohne Innenraum');
    assert.equal(B.c._jamSzene.tuch['data-portions'], '0');
    assert.equal(B.c._jamSzene.tuch.inhalt.style.transform, 'scaleY(0)');
    await W.vor(17000);
    assert.equal(W.ha.zeilen(HELFER).length, 2, 'ein Glas und eine Entnahme');
    for (const k of [A, B]) {
      assert.equal(k.c._gardenState.portionen, 0);
      assert.ok(k.c.worte.includes('Bis zum letzten Klecks!'));
      assert.ok(!k.c._jamSzene && !k.c._roomOn);
      assert.equal(k.c._el.fx.teile.length + k.c._el.fxr.teile.length, 0);
      assert.equal(k.c._jamDran(), null);
      assert.equal(k.c._foods.length, 0);
    }
    assert.equal(A.c._el.raumkreis['data-portions'], '0');
    assert.ok(A.c._el.raumkreis.classList.contains('marmelade-glas'), 'das leere Glas steht zurück am Herd');
  });
}

test('Beim Ausblenden vor dem Bestreichen bleibt das Glas voll, danach bleibt der Bissen gezählt', async () => {
  for (const ms of [1400, 4600]) {
    const { W, A, B } = await ausflugswelt('fruehstueck', false, START - 2 * STUNDE, beet(55, 'glas'));
    A.verstecken();
    await W.vor(ms);
    B.verstecken();
    await W.vor(100);
    assert.equal(W.T.gardenPortions(B.c._gardenState), ms === 1400 ? 4 : 3);
    assert.ok(!B.c._jamSzene);
    assert.equal(B.c._el.fx.teile.length, 0);
    assert.ok(!B.c._el.pika.classList.contains('carry'));
  }
});

test('Erst nachmittags oder abends sichtbar. Das Marmeladenbrot zählt wie das verpasste Frühstück.', async () => {
  for (const stunde of [12, 15, 20]) {
    const zeit = START + (stunde - 12) * STUNDE;
    const stand = { ...beet(55, 'glas'), portionen: 3 };
    const { W, A, B } = await ausflugswelt('fruehstueck', false, zeit, stand);
    await W.vor(21000);
    for (const { c } of [A, B]) {
      assert.ok(c.worte.includes('Marmeladenbrot!'));
      assert.ok(!c.worte.includes('Frühstück!'));
      assert.equal(c._gardenState.fruehstueck, pikaDay(zeit));
      assert.equal(c._gardenState.portionen, 2);
      c._jamPause = 0;
      assert.equal(c._jamDran(), null, 'kein zweites Brot am selben Tag');
    }
    assert.equal(W.ha.zeilen(HELFER).length, 2, 'ein Glas, ein Brot');
  }
});

test('Ein Frühstück schließt das spätere Brot aus. Teilen mit Pino bleibt möglich.', async () => {
  const { W, A } = await ausflugswelt('fruehstueck', false, START - 4 * STUNDE, beet(51, 'glas'));
  await W.vor(22000);
  const c = A.c;
  assert.ok(c.worte.includes('Frühstück!'));
  c._dbgGardenMs = 11 * STUNDE;
  assert.equal(c._jamDran(), null);
  c._cfg.friend = true;
  c._fr = { kind: 'pino', arrived: true, greeted: true, until: W.jetzt() + 60000 };
  assert.equal(c._jamDran(), 'jamFriend');
  c._fr = null;
  c._dbgGardenMs = 24 * STUNDE;
  assert.equal(c._jamDran(), 'jamBreakfast');
});

for (const ruhig of [false, true]) {
  test('Pika wählt die Aussaat selbst, gießt und läuft heim' + (ruhig ? ' bei reduzierter Bewegung' : ''), async () => {
    const { W, A, B } = await besuch(null, ruhig);
    const c = A.c;
    const s = c._gardenVisit;
    assert.ok(!c._forced && !c._gardenDemo, 'normale Auswahl in _step');
    if (!ruhig) {
      assert.ok(c._x < 0, 'läuft links aus dem Bild');
      await W.vor(1900);
      assert.ok(c._x > c._W, 'kommt von rechts herein');
      await W.vor(1800);
    }
    await W.vor(2100);
    for (const k of [A.c, B.c]) {
      assert.ok(k._gardenVisit.drin && k._el.scene.classList.contains('im-garten'));
      assert.ok(k._el.gifts.inert && !k._el.pika.inert);
      assert.ok(!k._gardenUi.beet.hidden);
      assert.equal(k._gardenJob.aktion, 'saeen');
      assert.match(k._gardenUi.beet.innerHTML, /beet-tuete/);
      assert.equal(k._ausflugFenster, undefined);
      assert.equal(k._ausflugTage, undefined);
    }
    await W.vor(4200);
    assert.equal(c._gardenJob.aktion, 'giessen');
    assert.match(c._gardenUi.beet.innerHTML, /beet-kanne/);
    const saat = W.ha.wert(HELFER);
    assert.equal(A.c._gardenState.id, 1);
    assert.equal(B.c._gardenState.id, 1);
    assert.equal(gardenSer(B.c._gardenState), saat);
    await W.vor(4500);
    if (!ruhig) assert.ok(c._x > c._W, 'geht rechts nach Hause');
    await W.vor(5100);
    zuhause(c, s);
    assert.ok(c._gardenUi.beet.hidden);
    assert.equal(c._gardenJob, null);
    assert.equal(W.ha.wert(HELFER), saat, 'Gießen schreibt nichts');
    assert.equal(c._gardenDran(), false, 'kein sofortiger zweiter Besuch');
    const rest = c._gardenPause - c._gardenNow();
    assert.ok(rest > 3 * STUNDE - 15000 && rest <= 3 * STUNDE);
    c._dbgGardenMs = rest - 1;
    assert.equal(c._gardenDran(), false, 'eine Millisekunde vor Ende der Pause');
    c._dbgGardenMs++;
    assert.equal(c._gardenDran(), true, 'wieder Zeit zum Gießen');
  });
}

for (const lokal of [true, false]) {
  test('Ein fremder Erntekorb löst die übernommene Gießpause ab ' + (lokal ? 'lokal' : 'mit Helfer'), async () => {
    const stand = beet(47.99);
    const { W, A, B, geraet } = await ausflugswelt('garten', false, START, stand, { lokal, speicher: true });
    B.verstecken();
    await W.vor(20000);
    A.abhaengen();
    const C = geraet('neu', 380, 184, 'alpin');
    await W.vor(40000);
    assert.ok(!C.c._gardenDran());
    const korb = gardenSer({ ...stand, schritt: 'ernte' });
    if (lokal) W.speicher.set('pika-pet-garden:Pika', korb);
    else W.ha.setze(HELFER, korb);
    await W.vor(100);
    C.c._gardenSync();
    assert.equal(C.c._gardenState.schritt, 'ernte');
    assert.ok(C.c._gardenDran(), 'mit dem Korb kann Pika sofort weiterkochen');
    C.c._interrupt();
    await W.vor(5800);
    assert.equal(C.c._gardenJob.aktion, 'kochen');
  });

  test('Gießen während der Ernte setzt keine dreistündige Pause auf den Korb ' + (lokal ? 'lokal' : 'mit Helfer'), async () => {
    const stand = { ...beet(48), saat: beet(48).saat + 500 };
    const { W, A, B, geraet } = await ausflugswelt('garten', false, START, stand, { lokal, speicher: true });
    B.verstecken();
    await W.vor(1000);
    const C = geraet('ernte', 380, 184, 'alpin');
    await W.vor(8000);
    C.abhaengen();
    A.c._gardenSync();
    await W.vor(12000);
    assert.equal(A.c._gardenState.schritt, 'ernte');
    assert.equal(A.c._gardenPause, START + 5 * 60000, 'nur die kurze Sperre ab Aufbruch bleibt auf dieser Karte');
  });

  test('Neuladen mit vollem Korb führt direkt zum Kochen ' + (lokal ? 'lokal' : 'mit Helfer'), async () => {
    const { W, A, B, geraet } = await ausflugswelt('garten', false, START, beet(48), { lokal, speicher: true });
    B.verstecken();
    await W.vor(8500);
    assert.equal(A.c._gardenState.schritt, 'ernte');
    A.abhaengen();
    const C = geraet('neu', 380, 184, 'alpin');
    await W.vor(5800);
    assert.equal(C.c._gardenJob.aktion, 'kochen');
    await W.vor(12000);
    assert.equal(gardenSer(C.c._gardenState), gardenSer({ ...beet(48, 'glas'), portionen: 4 }));
    assert.deepEqual(W.warnungen, []);
  });

  for (const alter of [6, 80]) {
    test('Neuladen bewahrt die Besuchspause ' + (lokal ? 'lokal' : 'mit Helfer') + ' nach ' + (alter === 6 ? 'Gießen' : 'spätem Einkochen'), async () => {
      const vorher = beet(alter);
      const { W, A, B, geraet } = await ausflugswelt('garten', false, START, vorher, { lokal, speicher: true });
      B.verstecken();
      const text = () => lokal ? W.speicher.get('pika-pet-garden:Pika') : W.ha.wert(HELFER);
      await W.vor(5800);
      assert.equal(A.c._gardenJob.aktion, alter === 6 ? 'giessen' : 'ernten');
      await W.vor(30000);
      const stand = text();
      assert.equal(stand, gardenSer(alter === 6 ? vorher : { ...vorher, schritt: 'glas', portionen: 4 }));
      const bis = A.c._gardenPause;
      assert.ok(bis - W.jetzt() > 3 * STUNDE - 30000);
      assert.ok(!A.c._gardenDran());
      A.abhaengen();
      W.regung();
      const C = geraet('neu', 380, 184, 'alpin');
      const c = C.c;
      await W.vor(5800);
      assert.equal(c._gardenState.id, vorher.id);
      assert.equal(c._gardenState.saat, vorher.saat);
      assert.equal(c._gardenJob?.aktion, undefined, 'kein vorzeitiger Besuch nach dem Neuladen');
      assert.ok(!c.aktionen.includes('gardenTrip'));
      // Das jetzt fällige Marmeladenbrot darf genau eine Portion verbrauchen.
      const nachher = alter === 6 ? stand : gardenSer({ ...vorher, schritt: 'glas', portionen: 3, fruehstueck: pikaDay(START) });
      assert.equal(text(), nachher);
      assert.deepEqual(C.geschrieben(HELFER), !lokal && alter === 80 ? [nachher] : []);
      assert.equal(c._gardenPause, bis, 'Restzeit übernommen, Frist nicht neu gestartet');
      c._dbgGardenMs = bis - c._gardenNow() - 1;
      assert.equal(c._gardenDran(), false);
      c._dbgGardenMs++;
      assert.equal(c._gardenDran(), true);
      c._interrupt();
      await W.vor(5800);
      assert.equal(c._gardenJob?.aktion, alter === 6 ? 'giessen' : 'saeen');
      await W.vor(3400);
      assert.equal(c._gardenState.id, alter === 6 ? vorher.id : vorher.id + 1);
      if (alter === 6) assert.equal(c._gardenState.saat, vorher.saat);
      else assert.ok(c._gardenState.saat > bis);
      assert.deepEqual(W.warnungen, []);
    });
  }
}

test('Eine rückwärts korrigierte Uhr verlängert die bereits gelesene Pause nicht über drei Stunden', async () => {
  const { W, A, B, geraet } = await ausflugswelt('garten', false, START, beet(24), { speicher: true });
  B.verstecken();
  await W.vor(20000);
  A.abhaengen();
  const { c } = geraet('neu', 380, 184, 'alpin');
  await W.vor(100);
  assert.ok(!c._gardenDran());
  c._clockSample(W.jetzt() - 4 * STUNDE, W.jetzt(), true);
  assert.ok(c._gardenDran());
});

test('Auf Wachstum folgt Gießen ohne Schreibzugriff, bei Reife Ernte und Marmelade', async () => {
  for (const [alter, bild] of [[6, 'keim'], [24, 'bluete'], [48, 'reif']]) {
    const stand = beet(alter);
    const { W, A, B } = await besuch(stand);
    const c = A.c;
    const s = c._gardenVisit;
    await W.vor(5800);
    assert.equal(c._gardenUi.beet.dataset.stufe, bild);
    assert.equal(c._gardenJob.aktion, bild === 'reif' ? 'ernten' : 'giessen');
    assert.ok(c._el.pika.classList.contains('beet-arbeit'));
    if (bild === 'reif') {
      assert.match(c._gardenUi.beet.innerHTML, /beet-pfluecken/);
      await W.vor(2600);
      assert.equal(c._gardenUi.beet.dataset.stufe, 'ernte');
      assert.equal(B.c._gardenState.schritt, 'ernte');
      await W.vor(2400);
      assert.equal(B.c._gardenJob.aktion, 'kochen', 'alpin kocht weiter im Garten');
      assert.match(B.c._gardenUi.beet.innerHTML, /beet-topf/);
      assert.equal(c._gardenVisit.stufe, 'getragen');
      assert.match(c._el.mfood.querySelector('.mf-item').innerHTML, /beet-tragekorb/);
      await W.vor(2800);
      assert.equal(B.c._gardenUi.beet.dataset.stufe, 'glas');
      assert.equal(W.ha.wert(HELFER), gardenSer({ ...beet(48, 'glas'), portionen: 4 }));
      await W.vor(7000);
      assert.ok(!c._gardenVisit && c._roomPk && c._gardenKitchen);
      assert.ok(c._el.pika.classList.contains('cooking'));
      assert.ok(c._el.raumkreis.classList.contains('marmelade-kocht'));
      assert.ok(!c._el.raumkreis.classList.contains('marmelade-glas'));
      await W.vor(4500);
      assert.ok(c._el.raumkreis.classList.contains('marmelade-glas'));
      assert.equal(W.ha.zeilen(HELFER).length, 3, 'Saat, ein Korb, ein Glas');
    }
    await W.vor(11000);
    zuhause(c, s);
    if (bild !== 'reif') assert.equal(W.ha.zeilen(HELFER).length, 1);
  }
});

test('Abbruch vor dem Pflücken, am Korb, beim Kochen und auf beiden Wegen', async () => {
  for (const ms of [300, 1400, 2000, 2900, 4100, 5900, 8500, 10400, 13500, 16000, 17200, 18500, 20000, 22700, 25600]) {
    const { W, A, B } = await besuch(beet(48));
    const c = A.c;
    const s = c._gardenVisit;
    B.verstecken();
    await W.vor(ms);
    c._interrupt();
    await W.vor(5300);
    c._ausflugEnde();
    zuhause(c, s);
    assert.ok(c._x > 0 && c._x < c._W);
    assert.ok(c._gardenUi.beet.hidden && !c._gardenJob && !c._el.pika.classList.contains('beet-arbeit'));
    assert.ok(!c._gardenKitchen && !c._roomOn && !c._el.pika.classList.contains('cooking'));
    assert.ok(!c._el.raumkreis.classList.contains('marmelade-kocht'));
    assert.equal(c._gardenState.schritt, ms < 8000 ? 'saat' : ms < 24500 ? 'ernte' : 'glas');
  }
});

test('Voller Korb nach einer Pause kommt ohne zweite Ernte heim, die neue Saat wartet', async () => {
  const { W, A } = await besuch(beet(48, 'ernte'));
  await W.vor(5800);
  assert.ok(A.c._el.pika.classList.contains('carry'));
  await W.vor(11500);
  assert.equal(A.c._gardenJob.aktion, 'kochen');
  assert.ok(A.c._roomPk && A.c._el.raumv.classList.contains('t-cook'));
  await W.vor(12000);
  assert.equal(A.c._gardenState.schritt, 'glas');
  assert.equal(W.ha.zeilen(HELFER).length, 2);
  assert.equal(gardenDue(beet(48, 'glas'), START), false);
  assert.equal(gardenDue(beet(72, 'glas'), START), true, 'auch ein altes volles Glas gibt das Beet frei');
  assert.equal(gardenDue({ ...beet(72, 'glas'), portionen: 0 }, START), true);
  assert.deepEqual(gardenWork('glas'), ['saeen', 'giessen']);
  const neu = await besuch({ ...beet(72, 'glas'), portionen: 0 });
  await neu.W.vor(9600);
  assert.equal(neu.A.c._gardenState.id, 3);
  assert.equal(neu.A.c._gardenState.schritt, 'saat');
});

test('Nach 72 Stunden sät Pika mit Rest im Glas. Das späte Brot kommt aus dem bisherigen Vorrat.', async () => {
  for (const rest of [2, 4]) {
    const stand = { ...beet(72, 'glas'), portionen: rest };
    assert.equal(gardenDue(stand, START - 1), false);
    const { W, A, B } = await besuch(stand);
    await W.vor(9500);
    for (const { c } of [A, B]) {
      assert.equal(c._gardenState.id, 3);
      assert.equal(c._gardenState.schritt, 'saat');
      assert.equal(c._gardenState.portionen, rest);
    }
    A.c._roomDraw();
    assert.ok(A.c._el.raumkreis.classList.contains('marmelade-glas'));
    assert.equal(A.c._el.raumkreis['data-portions'], String(rest));
    const saat = A.c._gardenState.saat;
    await W.vor(32000);
    assert.ok(A.c.worte.includes('Marmeladenbrot!'));
    assert.equal(A.c._gardenState.portionen, rest - 1);
    assert.equal(A.c._gardenState.saat, saat);
    assert.equal(A.c._gardenState.schritt, 'saat');
  }
});

test('Am Herd wird erst nach dem Probieren gespeichert. Eine Saat ohne Vorrat zeigt kein Glas.', async () => {
  for (const ruhig of [false, true]) {
    const { W, A, B } = await besuch(beet(48), ruhig);
    B.verstecken();
    const c = A.c;
    for (let i = 0; i < 300 && !c._el.raumv.classList.contains('t-taste'); i++) await W.vor(100);
    assert.ok(c._el.raumv.classList.contains('t-taste') && c._roomPk);
    assert.equal(c._gardenState.schritt, 'ernte');
    await W.vor(3000);
    assert.equal(c._gardenState.schritt, 'glas');
    c._tickGarden();
    assert.ok(c._el.raumkreis.classList.contains('marmelade-glas'));
    await W.vor(9500);
    assert.ok(!c._roomOn);
    c._roomDraw();
    assert.ok(c._el.raumkreis.classList.contains('marmelade-glas'));
    W.ha.setze(HELFER, gardenSer({ ...beet(0), id: 3, portionen: 0 }));
    await W.vor(100);
    c._roomDraw();
    assert.ok(!c._el.raumkreis.classList.contains('marmelade-glas'));
  }
});

test('Besuche respektieren Tagesplan, Schlaf, Unwetter und andere Aktivitäten', async () => {
  const { W, A, B } = await besuch(beet(6));
  B.verstecken();
  A.c._interrupt();
  await W.vor(150);
  const c = A.c;
  assert.equal(c._gardenPause, START + 5 * 60000, 'nach Abbruch fünf Minuten ab Aufbruch');
  c._gardenPause = 0;
  assert.ok(c._gardenDran());
  for (const [key, wert] of [['_fr', {}], ['_foods', [{}]], ['_gb', {}], ['_wx', { shelter: true }],
    ['_asleep', true], ['_sicht', false], ['_slotNext', W.jetzt() + 15000], ['preview', true], ['_fort', true]]) {
    const vorher = c[key];
    c[key] = wert;
    assert.equal(c._gardenDran(), false, key);
    c[key] = vorher;
  }
  c.setConfig({ ...c._cfg, garden: false });
  assert.equal(c._gardenDran(), false);
  assert.equal(W.ha.wert(HELFER), gardenSer(beet(6)));
});

test('Eigener Text-Helfer im Karteneditor, getrennt von Pflege und Tagesplan', () => {
  const W = welt();
  const { c } = W.karte('A');
  for (const id of [ZUSTAND, PLAN, 'todo.garten', 'input_text.', 'sensor.beet']) {
    assert.throws(() => c.setConfig({ ...c._cfg, garden_entity: id }), /garden_entity/);
  }
  const form = W.T.PikaPetCard.getConfigForm();
  const garten = form.schema.find((f) => f.name === 'garden_entity');
  assert.equal(garten.selector.entity.filter.domain, 'input_text');
  assert.match(form.computeLabel(garten), /Garten/);
  assert.match(form.computeHelper(garten), /Browser/);
  assert.equal(c._cfg.garden, true);
  assert.equal(c._cfg.garden_entity, null);
});

test('Ein bewusst geleerter Helfer darf auf einem zweiten Gerät einen neuen Garten bekommen', async () => {
  const W = welt();
  const cfg = { garden_entity: HELFER, entity: null, plan_entity: null };
  W.ha.setze(HELFER, gardenSer({ id: 8, sorte: 'erdbeere', saat: 1, schritt: 'glas' }));
  const A = W.karte('A', cfg);
  A.c._sicht = A.c._running = true;
  await W.vor(100);
  W.ha.setze(HELFER, '');
  await W.vor(100);
  const B = W.karte('B', cfg);
  B.c._sicht = B.c._running = true;
  const saat = B.c._gardenCommit('saeen', null);
  await W.vor(500);
  assert.ok(await saat);
  assert.equal(B.c._gardenState.id, 1);
  assert.equal(W.ha.wert(HELFER), gardenSer(B.c._gardenState));
  assert.deepEqual(A.geschrieben(HELFER), []);
  assert.equal(await A.c._gardenCommit('saeen', 8), false);
});
