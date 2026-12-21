// node dev/pi-auswertung.mjs <Messordner> — zwei Profile, identisches Bündel.
// Die freien Durchgänge liefern Bildabstände und Hauptthread-Zeit. Die
// aufwendigeren Chrome-Spuren werden nur für den separaten Paint-Vergleich benutzt.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const summe = (a, f) => a.reduce((s, x) => s + f(x), 0);
const runden = x => Math.round(x * 1000) / 1000;
const max = (a, f) => Math.max(...a.map(f));
const dauer = z => z.dauerMs == null ? Number(z.sekunden) : z.dauerMs / 1000;
const zeit = a => summe(a, dauer);

// Für die Streuung immer zwei benachbarte Seitenladungen zusammenlassen.
// Eine Spanne über alle Läufe würde z. B. einen langsamen zweiten Block
// mit dem ersten mischen. Die Haupttabelle bleibt nach Dauer gewichtet.
export function paarvergleich(standard, pi) {
  const werte = z => ({
    hauptthread: z.msProS.TaskDuration, stil: z.msProS.RecalcStyleDuration,
    layout: z.msProS.LayoutDuration, skript: z.msProS.ScriptDuration,
    msProAufruf: runden(z.msProS.TaskDuration * dauer(z) / (z.bilder - 1)),
    ...z.zaehler,
  });
  const paare = standard.map((z, i) => ({
    standard: werte(z), raspberry_pi: werte(pi[i]),
    differenz: runden(pi[i].msProS.TaskDuration - z.msProS.TaskDuration),
  }));
  const d = paare.map(p => p.differenz).sort((a, b) => a - b);
  const m = Math.floor(d.length / 2);
  return { paare, medianMsProS: d.length % 2 ? d[m] : runden((d[m - 1] + d[m]) / 2) };
}

export function kennzahlen(frei, spuren) {
  const sekunden = zeit(frei);
  const bildrate = summe(frei, z => z.bilder - 1) / sekunden;
  return {
    sekunden: runden(sekunden), rafProS: runden(bildrate),
    p95Ms: max(frei, z => z.p95), maxMs: max(frei, z => z.max),
    verpasstProS: runden(summe(frei, z => z.verpasst60) / sekunden),
    hauptthreadMsProS: runden(summe(frei, z => z.msProS.TaskDuration * dauer(z)) / sekunden),
    stilMsProS: runden(summe(frei, z => z.msProS.RecalcStyleDuration * dauer(z)) / sekunden),
    heapMiB: runden(max(frei, z => Math.max(...z.heapBytes)) / 1048576),
    canvasBytes: max(frei, z => z.aktiv.bytes),
    paintMsProS: runden(summe(spuren, z => z.spur.mikrosekunden.Paint || 0) / 1000 / zeit(spuren)),
    paintProS: runden(summe(spuren, z => z.spur.anzahl.Paint || 0) / zeit(spuren)),
    lichtPaint: summe(spuren, z => z.spur.lichtPaint),
    aktiv: [...new Set(frei.flatMap(z => z.aktiv.aktiv))],
  };
}

export function zusammenfassen(laeufe) {
  return vergleich(laeufe, 'szenen');
}

// Bei der langen Ruheprobe beginnt die Karte warm und noch ohne Rauch.
export function ruhe(laeufe) {
  return vergleich(laeufe, 'ruhe');
}

// Eine Geschichte hat ein eigenes zehnsekündiges Messfenster. Sie bleibt
// getrennt von den 15 Szenen und von den Wiederholungen mit Abbruchkontrolle.
export function geschichten(laeufe) {
  const gruppen = Map.groupBy(laeufe, b => b.zeilen[0].szene);
  assert.ok(gruppen.size, 'Keine Geschichten');
  let kopf;
  const szenen = [];
  for (const name of [...gruppen.keys()].sort()) {
    const { szenen: [zeile], ...daten } = vergleich(gruppen.get(name), 'geschichte');
    kopf ??= daten;
    assert.deepEqual(daten, kopf, 'Geschichten mit verschiedenen Bedingungen oder Runden');
    szenen.push(zeile);
  }
  return { ...kopf, szenen };
}

function vergleich(laeufe, art) {
  const bedingungen = b => Object.fromEntries(['version','sha256','plattform','cpu','browser','software','grafik',
    'breite','hoehe','dpr','pixel_aspect','large_controls','depth','reduziert'].map(k => [k, b[k]]));
  const system = bedingungen(laeufe[0]);
  const namen = laeufe[0].zeilen.map(z => z.szene);
  // Auch die alte Referenz ohne Wolkenhüllen bleibt auswertbar. Sobald
  // dieser Pfad vorkommt, muss er in allen Pi-Szenen aktiv bleiben.
  const wolken = laeufe.some(b => b.zeilen.some(z => z.aktiv.aktiv.includes('Wolkenkuppen')));
  if (art === 'geschichte') {
    assert.equal(namen.length, 1, 'Ein Messfenster pro Geschichte erwartet');
    assert.match(namen[0], / · (Tipp|Zuschauen)$/);
  } else if (art === 'ruhe') {
    assert.deepEqual(namen, ['Warmer Tag', 'Kalter Tag', 'Nacht'], 'Andere Ruhefolge');
  } else assert.equal(namen.length, 15, 'Zwölf Kiosk-Szenen und drei Zusatzproben erwartet');
  assert.match(system.sha256, /^[0-9a-f]{64}$/);
  for (const b of laeufe) {
    assert.ok(!b.detail && !b.zustand, 'Diagnosen getrennt von den Vergleichsläufen auswerten');
    assert.deepEqual(bedingungen(b), system, 'Andere Version oder Messbedingungen');
    assert.deepEqual(b.zeilen.map(z => z.szene), namen, 'Abweichende Szenenfolge');
    if (art !== 'szenen') assert.deepEqual(b.aufraeumen, [], 'Abbruchproben separat auswerten');
    else {
      assert.equal(b.wende?.eingabe, 'Enter');
      assert.equal(b.wende.nachweis.length, 6);
    }
    for (const z of b.zeilen) {
      assert.equal(z.aktiv.profil, b.profil);
      assert.deepEqual(z.aktiv.rueckfaelle, []);
      if (wolken) assert.equal(z.aktiv.aktiv.includes('Wolkenkuppen'), b.profil === 'raspberry_pi',
        'Wolkenpfad stimmt nicht mit dem Profil überein');
      assert.ok(z.sekunden > 0 && z.bilder > 1 && z.msProS.TaskDuration > 0);
      if (b.spur) assert.ok(Number.isInteger(z.spur.lichtPaint));
    }
    if (art === 'ruhe') {
      assert.equal(b.zeilen[0].aktiv.bytes, 0, 'Rauch bei Wärme');
      assert.equal(b.zeilen[2].aktiv.bytes > 0, b.profil === 'raspberry_pi', 'Nachtpfad nicht erreicht');
    }
    const kalt = b.zeilen[art === 'ruhe' ? 1 : 0];
    assert.equal(kalt.aktiv.bytes > 0, b.profil === 'raspberry_pi', 'Zeichenweg nicht erreicht');
  }
  const reihe = (spur, profil) => laeufe.filter(b => b.spur === spur && b.profil === profil).sort((a,b) => a.runde - b.runde);
  const gruppen = {};
  for (const typ of ['frei','spur']) {
    const standard = reihe(typ === 'spur', 'standard');
    const raspberry_pi = reihe(typ === 'spur', 'raspberry_pi');
    assert.ok(standard.length >= 2, 'Mindestens zwei Durchgänge pro Profil für ' + typ);
    assert.deepEqual(standard.map(b => b.runde), raspberry_pi.map(b => b.runde), 'Unvollständige Paare');
    assert.equal(new Set(standard.map(b => b.runde)).size, standard.length, 'Doppelte Messrunde');
    gruppen[typ] = { standard, raspberry_pi };
  }
  const zahlen = (profil, j) => kennzahlen(gruppen.frei[profil].map(b => b.zeilen[j]), gruppen.spur[profil].map(b => b.zeilen[j]));
  return { system, frei: gruppen.frei.standard.length, spur: gruppen.spur.standard.length,
    runden: gruppen.frei.standard.map(b => b.runde),
    szenen: namen.map((szene, j) => ({ szene, standard: zahlen('standard', j), raspberry_pi: zahlen('raspberry_pi', j),
      ...paarvergleich(gruppen.frei.standard.map(b => b.zeilen[j]), gruppen.frei.raspberry_pi.map(b => b.zeilen[j])) })) };
}

export function tabelle({ system, frei, spur, szenen }) {
  const zahl = (n, stellen) => n.toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
  const paar = (s, key, stellen = 1) => [s.standard, s.raspberry_pi].map(p => zahl(p[key], stellen)).join(' / ');
  const spalten = [['rafProS'], ['p95Ms'], ['maxMs',0], ['verpasstProS',2], ['hauptthreadMsProS'], ['paintMsProS',2], ['heapMiB']];
  const zeilen = szenen.map(s => '| ' + s.szene + ' | ' + spalten.map(k => paar(s, ...k)).join(' | ') + ' |');
  return [
    '# Desktopvergleich · Pika ' + system.version,
    '',
    '**Standard / Raspberry Pi** in jeder Zelle. ' + system.browser + ', ' + system.cpu + ', ' +
      (system.software ? 'Software-Rasterung' : system.grafik.geraet) + '.',
    '',
    'Je Profil ' + frei + ' freie Läufe und ' + spur + ' separate Läufe für die Paint-Spur. ' +
      'Die Bildabstände stammen aus requestAnimationFrame. p95 ist der höchste p95 der freien Läufe. ' +
      'Max ist der größte Einzelabstand. Raten und Zeiten pro Sekunde sind nach Dauer gewichtet. ' +
      'Heap bezeichnet das größte Stichprobenergebnis am Szenenanfang oder -ende.',
    '',
    '| Szene | rAF/s | p95 ms | Max ms | Verpasst/s | Hauptthread ms/s | Paint ms/s | Heap MiB |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
    ...zeilen, '',
  ].join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = path.resolve(process.argv[2] || '.');
  const einzeln = process.argv.includes('--geschichten');
  const leerlauf = process.argv.includes('--ruhe');
  assert.ok(!(einzeln && leerlauf), 'Geschichten und Ruhe getrennt auswerten');
  const [name, auswerten, muster] = einzeln
    ? ['geschichten', geschichten, /^(?!(szenen|ruhe)-)[a-z0-9_]+(-tipp)?-(standard|raspberry_pi)-\d+-(frei|spur)\.json$/]
    : leerlauf
      ? ['ruhe', ruhe, /^ruhe-(standard|raspberry_pi)-\d+-(frei|spur)\.json$/]
      : ['vergleich', zusammenfassen, /^szenen-(standard|raspberry_pi)-\d+-(frei|spur)\.json$/];
  const dateien = (await fs.readdir(dir)).filter(n => muster.test(n));
  assert.ok(dateien.length, 'Keine Messreihen in ' + dir);
  const daten = auswerten(await Promise.all(dateien.map(async n => JSON.parse(await fs.readFile(path.join(dir,n), 'utf8')))));
  await fs.writeFile(path.join(dir, name + '.json'), JSON.stringify(daten, null, 2) + '\n');
  await fs.writeFile(path.join(dir, name + '.md'), tabelle(daten));
  console.log(tabelle(daten));
}
