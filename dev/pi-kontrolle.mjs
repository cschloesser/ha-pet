// Ergänzende Diagnose zu zwei getrennten Bildläufen. Sie ändert weder
// Bilder noch Grenzwerte und überschreibt keinen der beiden Prüfberichte.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

async function pixel(pngs, alle) {
  const b = document.createElement('canvas'), g = b.getContext('2d', { willReadFrequently: true });
  const daten = [];
  for (const png of pngs) {
    const bild = new Image();
    bild.src = 'data:image/png;base64,' + png;
    await bild.decode();
    if (daten.length && (bild.width !== b.width || bild.height !== b.height)) throw new Error('Andere Bildgröße');
    b.width = bild.width;
    b.height = bild.height;
    g.drawImage(bild, 0, 0);
    daten.push(g.getImageData(0, 0, b.width, b.height).data);
  }
  const [a, b0, a2, b2] = daten;
  const abstand = (x, y, i) => Math.max(Math.abs(x[i]-y[i]), Math.abs(x[i+1]-y[i+1]), Math.abs(x[i+2]-y[i+2]));
  const punkte = [];
  let offen = 0, anzahl = 0;
  for (let i = 0; i < a.length; i += 4) {
    const d = abstand(a,b0,i);
    if (d === 0 || (!alle && d <= 16)) continue;
    // Zeigt exakt dieser Pixel in derselben Version den RGB-Wert der
    // Gegenseite? Abweichungen an Nachbarpixeln gelten hier nicht als Beleg.
    const gleich = abstand(a,b2,i) === 0 || abstand(b0,a2,i) === 0;
    anzahl++;
    if (!gleich) offen++;
    if (punkte.length < 50) punkte.push({ x: i / 4 % b.width, y: Math.floor(i / 4 / b.width), d,
      werte: daten.map(x => Array.from(x.slice(i,i+3))), gleich });
  }
  return { anzahl, offen, punkte };
}

export async function bildkontrolle({ ziel, zweiter, js, schreiben, modus }) {
  assert.ok(zweiter && path.resolve(zweiter) !== ziel, 'Zweiten unabhängigen Ordner mit --zweiter angeben');
  const ordner = [ziel, path.resolve(zweiter)];
  const json = (name) => Promise.all(ordner.map(async x => JSON.parse(await fs.readFile(path.join(x, name), 'utf8'))));
  const schnee = modus === 'schneekontrolle';
  const laden = async () => {
    if (!schnee) return json('bildvergleich.json');
    const daten = await json('schneebilder.json');
    for (const k of ['maske','vollbild']) assert.equal(daten[0][k], daten[1][k]);
    return daten.map(({ versionen, dpr, proben, ...system }) => ({
      version: versionen.profil, original: versionen.original, dpr, system,
      unterschiede: Object.fromEntries(proben.map(z => [z.name, { stand: z.delta }])),
    }));
  };
  const [a,b] = await laden();
  for (const k of ['version','original','dpr']) assert.equal(a[k], b[k]);
  for (const k of ['sha256','browser','software','grafik']) assert.deepEqual(a.system[k], b.system[k]);
  assert.notEqual(a.system.datum, b.system.datum);
  const [pa,pb] = await json(schnee ? 'schnee-phasen.json' : 'phasen.json');
  assert.deepEqual(pa, pb, 'Nicht dieselben Phasen');
  const stellen = [];
  for (const [name, { stand }] of Object.entries(a.unterschiede)) {
    // Bei einer Warnung über den mittleren Abstand auch alle Unterschiede
    // von nur einer Stufe kontrollieren. Die eigentliche Bildprüfung bleibt separat.
    const alle = stand.mae >= .002;
    if (!stand.ueber16 && !alle) continue;
    assert.match(name, /^[a-z0-9-]+$/);
    const pngs = [];
    for (const dir of ordner) for (const profil of ['original', schnee ? 'profil' : 'standard']) {
      pngs.push(await fs.readFile(path.join(dir, name + '-' + profil + '.png'), 'base64'));
    }
    const werte = await js('(' + pixel.toString() + ')(' + JSON.stringify(pngs) + ',' + alle + ')');
    assert.equal(werte.anzahl, alle ? stand.pixel : stand.ueber16);
    stellen.push({ name, alle, ...werte });
  }
  const summe = k => stellen.reduce((s,z) => s + z[k], 0);
  await schreiben('kontrolle', { system: a.system, zweiterStart: b.system.datum, dpr: a.dpr,
    reihenfolge: schnee ? ['Pi vorher', 'Pi nachher', 'Pi vorher wiederholt', 'Pi nachher wiederholt']
      : ['Original', 'Standard', 'Original wiederholt', 'Standard wiederholt'], stellen });
  console.log(summe('anzahl'), 'auffällige Pixel, davon', summe('offen'), 'ohne exakt gleiche Gegenprobe');
}
