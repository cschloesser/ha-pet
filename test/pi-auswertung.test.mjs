import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kennzahlen, zusammenfassen, tabelle, paarvergleich, geschichten, ruhe } from '../dev/pi-auswertung.mjs';

const szene = (ms, fps, pi) => ({
  sekunden: ms / 1000, bilder: 1 + fps * ms / 1000, p95: fps === 60 ? 16.7 : 33.3,
  max: fps === 60 ? 17 : 50, verpasst60: (60 - fps) * ms / 1000,
  msProS: { TaskDuration: fps, RecalcStyleDuration: 10 },
  heapBytes: [1,2].map(n => n * 1048576),
  aktiv: { bytes: pi ? 30000 : 0, aktiv: pi ? ['Canvas'] : [], profil: pi ? 'raspberry_pi' : 'standard', rueckfaelle: [] },
  spur: { anzahl: { Paint: 5 }, mikrosekunden: { Paint: 1000 }, lichtPaint: pi ? 0 : 5 },
});

test('Bildabstände aus freien Läufen, Paint nur aus der separaten Spur, ungleiche Dauer gewichtet', () => {
  const d = kennzahlen([szene(1000, 60), szene(3000, 50)], [szene(2000, 30)]);
  assert.deepEqual(d, {
    sekunden: 4, rafProS: 52.5, p95Ms: 33.3, maxMs: 50, verpasstProS: 7.5,
    hauptthreadMsProS: 52.5, stilMsProS: 10, heapMiB: 2, canvasBytes: 0,
    paintMsProS: .5, paintProS: 2.5, lichtPaint: 5, aktiv: [],
  });
});

test('A/B-Auswertung lehnt andere Bündel, Messbedingungen, fehlende Gegenläufe und unbemerkten Rückfall ab', () => {
  const alle = [];
  for (const runde of [1,2]) for (const spur of [true,false]) for (const pi of [false,true]) {
    const profil = pi ? 'raspberry_pi' : 'standard';
    alle.push({
      runde, spur, profil, sha256: 'a'.repeat(64), version: 'test', dpr: 1, software: true,
      wende: { eingabe: 'Enter', nachweis: Array(6).fill(null) },
      zeilen: Array.from({ length: 15 }, (_, i) => ({ szene: 'Motiv ' + i, ...szene(1000, 60, pi) })),
    });
  }
  const b = zusammenfassen(alle);
  assert.equal(b.szenen[0].raspberry_pi.canvasBytes, 30000);
  assert.deepEqual(b.runden, [1,2]);
  const neu = structuredClone(alle);
  for (const lauf of neu) if (lauf.profil === 'raspberry_pi') {
    for (const z of lauf.zeilen) z.aktiv.aktiv.push('Wolkenkuppen');
  }
  assert.ok(zusammenfassen(neu).szenen[7].raspberry_pi.aktiv.includes('Wolkenkuppen'));
  neu.at(-1).zeilen[7].aktiv.aktiv.pop();
  assert.throws(() => zusammenfassen(neu), /Wolkenpfad/);
  assert.throws(() => zusammenfassen([...alle, ...alle]), /Doppelte Messrunde/);
  assert.match(tabelle(b), /Motiv 14/);
  assert.throws(() => zusammenfassen(alle.slice(0,-1)), /Unvollständige Paare/);
  for (const fehler of [
    x => { x.sha256 = 'f'.repeat(64); }, x => { x.dpr = 2; }, x => { x.zeilen[0].aktiv.bytes = 0; },
    x => { x.zeilen[0].aktiv.rueckfaelle.push('Kontext verloren'); }, x => { x.zeilen.reverse(); },
    x => { x.detail = true; }, x => { x.zustand = true; },
  ]) {
    const kopie = structuredClone(alle);
    fehler(kopie.at(-1));
    assert.throws(() => zusammenfassen(kopie));
  }
});

test('Paardifferenzen behalten die Rundenfolge und trennen ms/s von ms pro Browseraufruf', () => {
  const a = [50, 60, 50, 60].map(f => szene(2000, f));
  const b = [90, 50, 55, 60].map(f => szene(3000, f));
  b[0].msProS.TaskDuration = 180;
  const p = paarvergleich(a, b);
  assert.deepEqual(p.paare.map(x => x.differenz), [130, -10, 5, 0]);
  assert.equal(p.paare[0].raspberry_pi.msProAufruf, 2);
  assert.equal(p.medianMsProS, 2.5);
  assert.equal(paarvergleich(a.slice(0,3), b.slice(0,3)).medianMsProS, 5);
});

test('Eigene Geschichtenpaare ohne Eingriff in die vollständige Szenenfolge', () => {
  const alle = [];
  for (const name of ['Briefkasten · Tipp','See · Zuschauen']) {
    for (const runde of [1,2]) for (const spur of [true,false]) for (const pi of [false,true]) {
      const profil = pi ? 'raspberry_pi' : 'standard';
      alle.push({ profil, runde, spur, sha256: 'a'.repeat(64), aufraeumen: [], dpr: 1,
        zeilen: [{ szene: name, ...szene(10000, 60, pi) }] });
    }
  }
  const daten = geschichten(alle);
  assert.deepEqual(daten.szenen.map(z => z.szene), ['Briefkasten · Tipp','See · Zuschauen']);
  assert.equal(daten.szenen[0].paare.length, 2);
  assert.throws(() => zusammenfassen(alle), /Zwölf Kiosk-Szenen/);
  assert.throws(() => geschichten(alle.slice(1)), /Mindestens zwei Durchgänge/);
  assert.throws(() => geschichten(alle.slice(0, -1)), /Unvollständige Paare/);
  const anders = structuredClone(alle);
  for (const lauf of anders.slice(8)) lauf.dpr = 2;
  assert.throws(() => geschichten(anders), /verschiedenen Bedingungen/);
  alle[0].aufraeumen.push({ wann: 'Nach Abbruch' });
  assert.throws(() => geschichten(alle), /Abbruchproben/);
});

test('Lange Ruheprobe fängt warm an und prüft den Rauch getrennt bei Kälte und Nacht', () => {
  const alle = [];
  for (const runde of [1,2]) for (const spur of [true,false]) for (const pi of [false,true]) {
    const profil = pi ? 'raspberry_pi' : 'standard';
    const zeilen = ['Warmer Tag', 'Kalter Tag', 'Nacht'].map(name => ({ szene: name, ...szene(15000, 60, pi) }));
    zeilen[0].aktiv.bytes = 0;
    zeilen[0].aktiv.aktiv = [];
    alle.push({ profil, runde, spur, sha256: 'a'.repeat(64), aufraeumen: [], zeilen });
  }
  const daten = ruhe(alle);
  assert.deepEqual(daten.szenen.map(z => z.raspberry_pi.canvasBytes), [0, 30000, 30000]);
  assert.equal(daten.szenen[0].standard.sekunden, 30);
  assert.throws(() => zusammenfassen(alle), /Zwölf Kiosk-Szenen/);
  assert.throws(() => ruhe(alle.slice(0, -1)), /Unvollständige Paare/);
  for (const [i, meldung] of [[0, /Rauch bei Wärme/], [1, /Zeichenweg/], [2, /Nachtpfad/]]) {
    const kopie = structuredClone(alle);
    kopie.at(-1).zeilen[i].aktiv.bytes = i === 0 ? 30000 : 0;
    assert.throws(() => ruhe(kopie), meldung);
  }
  alle[0].zeilen.reverse();
  assert.throws(() => ruhe(alle), /Andere Ruhefolge/);
});
