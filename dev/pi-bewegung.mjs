import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import assert from 'node:assert/strict';

const hash = text => createHash('sha256').update(text).digest('hex');

// Fünf der verglichenen Zeitpunkte als Streifen. Originalgröße und
// Differenzen stammen aus genau den PNGs, die der Pixeltest ausgewertet hat.
async function streifen(teilstuecke, w, h) {
  const b = document.createElement('canvas');
  b.width = w * teilstuecke.length;
  b.height = 3 * (h + 36);
  const g = b.getContext('2d');
  g.fillStyle = '#13232b';
  g.fillRect(0, 0, b.width, b.height);
  g.fillStyle = '#f2f5ef';
  g.font = 'bold 16px system-ui';
  for (const [j, { ms, png }] of teilstuecke.entries()) {
    const bild = new Image();
    bild.src = 'data:image/png;base64,' + png;
    await bild.decode();
    for (const [i, titel] of ['Standard', 'Raspberry Pi', 'Differenz × 8'].entries()) {
      const y = (h + 36) * i;
      g.fillText(titel + ' · ' + Math.round(ms) + ' ms', j * w + 12, y + 24);
      g.drawImage(bild, i * w, 40, w, h, j * w, y + 36, w, h);
    }
  }
  return b.toDataURL().split(',')[1];
}

export async function bewegung({ system, js, seite, laden, ziel, schreiben, KARTE }, vergleich) {
  assert.ok(KARTE, 'Gesicherte Ausgangsdatei mit --karte angeben');
  const folgen = {}, bilder = {};
  await seite('Animation.enable');
  await seite('Animation.setPlaybackRate', { playbackRate: 0 });
  for (const p of ['original','standard','raspberry_pi']) {
    await laden(p === 'original' ? 'standard' : p, { labor: 1, foto: 1, ...(p === 'original' ? { original: 1 } : {}) });
    await seite('Animation.setPlaybackRate', { playbackRate: 0 });
    await js(`(async () => {
      await document.fonts.ready;
      window.drehung = (await import('./pi-wenden.js')).drehbilder();
    })()`);
    const daten = folgen[p] = [];
    for (;;) {
      const z = await js('(async () => (await drehung.next()).value)()');
      if (!z) break;
      const { pika, pino, ...phase } = z;
      daten.push({ ...phase, pika: hash(pika), pino: pino && hash(pino) });
      const { data } = await seite('Page.captureScreenshot', { format: 'png', clip: { ...z.clip, scale: 1 } });
      const key = z.motiv + '-' + z.nr;
      (bilder[key] ??= {})[p] = data;
      await fs.writeFile(path.join(ziel, key + '-' + p + '.png'), Buffer.from(data, 'base64'));
    }
    assert.equal(daten.length, 6 * 17);
    assert.deepEqual(await js('piLabor.c._errs || []'), []);
    await schreiben('bewegung-phasen', folgen);
    console.log(p, daten.length, 'Zeitpunkte');
  }
  await seite('Page.navigate', { url: 'about:blank' });
  await seite('Animation.setPlaybackRate', { playbackRate: 1 });
  const resultate = [], auswahl = [];
  for (const z of folgen.standard) {
    const name = z.motiv + '-' + z.nr;
    const werte = { motiv: z.motiv, nr: z.nr, ms: z.ms };
    for (const [a,b,k] of [['original','standard','stand'],['standard','raspberry_pi','pi']]) {
      const paar = [bilder[name][a], bilder[name][b]];
      const { png, ...delta } = await js('(' + vergleich.toString() + ')(' + JSON.stringify(paar) + ',["A","B"])');
      werte[k] = delta;
      if (k === 'pi' && [0,4,8,12,16].includes(z.nr)) auswahl.push({ ms: z.ms, png });
    }
    if (z.nr === 16) {
      const png = await js('(' + streifen.toString() + ')(' + JSON.stringify(auswahl) + ',' + z.clip.width + ',' + z.clip.height + ')');
      await fs.writeFile(path.join(ziel, z.motiv + '.png'), Buffer.from(png, 'base64'));
      auswahl.length = 0;
    }
    resultate.push(werte);
  }
  await schreiben('bewegung', { ...system, resultate });
  assert.deepEqual(folgen.original, folgen.standard, 'Andere Wende gegenüber dem Ausgangsstand');
  assert.deepEqual(folgen.standard, folgen.raspberry_pi, 'Unterschiedliche Figuren oder Zeitpunkte');
  for (const z of resultate) {
    assert.ok(z.stand.ueber16 === 0 && z.pi.ueber16 === 0, 'Wende prüfen: ' + z.motiv + '-' + z.nr);
  }
  console.log('Alle Drehungen mit identischer SVG-Struktur, Blickrichtung und Nasenposition.');
}
