import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

// Im leeren Browserfenster aus den echten PNGs auswerten. Kein Bildpaket nötig.
// Das Differenzbild zeigt den absoluten Abstand je RGB-Kanal, achtfach verstärkt.
async function vergleich(pngs, titel) {
  const bilder = await Promise.all(pngs.map(async (url) => {
    const bild = new Image();
    bild.src = 'data:image/png;base64,' + url;
    await bild.decode();
    return bild;
  }));
  const { width: w, height: h } = bilder[0];
  const blatt = document.createElement('canvas');
  blatt.width = 3 * w;
  blatt.height = h + 40;
  const g = blatt.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#13232b';
  g.fillRect(0, 0, blatt.width, blatt.height);
  g.fillStyle = '#f2f5ef';
  g.font = 'bold 17px system-ui';
  [...titel, 'Differenz × 8'].forEach((text, i) => g.fillText(text, i * w + 16, 26));
  const [a, b] = bilder.map((bild, i) => {
    if (bild.width !== w || bild.height !== h) throw new Error('Andere Bildgröße');
    g.drawImage(bild, i * w, 40);
    return g.getImageData(i * w, 40, w, h).data;
  });
  const d = g.createImageData(w, h);
  let sum = 0, max = 0, pixel = 0, ueber16 = 0, ueber64 = 0, l = w, r = -1, o = h, u = -1;
  for (let i = 0; i < a.length; i += 4) {
    let v = 0;
    for (let j = i; j < i + 3; j++) {
      const delta = Math.abs(b[j] - a[j]);
      sum += delta;
      v = Math.max(v, delta);
      d.data[j] = delta * 8;
    }
    d.data[i + 3] = 255;
    if (!v) continue;
    const x = i / 4 % w, y = Math.floor(i / 4 / w);
    l = Math.min(l, x); r = Math.max(r, x); o = Math.min(o, y); u = Math.max(u, y);
    pixel++;
    if (v > 16) ueber16++;
    if (v > 64) ueber64++;
    max = Math.max(max, v);
  }
  g.putImageData(d, 2 * w, 40);
  return { w, h, pixel, ueber16, ueber64, max, mae: +(sum / (3 * w * h)).toFixed(6),
    bereich: pixel ? [l, o, r, u] : null, png: blatt.toDataURL().split(',')[1] };
}

async function fotos({ js, laden, seite, ziel, KARTE, schreiben, system, warte, modus }) {
  assert.ok(KARTE, 'Bitte --karte mit der gesicherten Ausgangsdatei angeben');
  const [datei, generator] = {
    bilder: ['pi-fotos', 'motive'], lesebilder: ['pi-lesen', 'lesebilder'], gartenbilder: ['pi-fotos', 'gartenbilder'],
  }[modus];
  const phasen = {}, unterschiede = {}, versionen = {};
  await seite('Animation.enable');
  await seite('Animation.setPlaybackRate', { playbackRate: 0 });
  for (const profil of ['original', 'standard', 'raspberry_pi']) {
    const original = profil === 'original';
    const { version } = await laden(original ? 'standard' : profil, { labor: 1, foto: 1, ...(original ? { original: 1 } : {}) });
    await seite('Animation.setPlaybackRate', { playbackRate: 0 });
    versionen[profil] = version;
    console.log(profil, version);
    phasen[profil] = [];
    await js(`(async () => {
      await document.fonts.ready;
      window.motive = (await import('./${datei}.js')).${generator}();
    })()`);
    for (;;) {
      const z = await js(`(async () => {
        const { value: name, done } = await window.motive.next();
        if (done) return null;
        const { c } = piLabor;
        if (c._errs?.length) throw new Error(JSON.stringify(c._errs));
        const p = c._el.pika;
        return { name, t: foto.jetzt(), width: c.clientWidth, height: c.clientHeight, dpr: devicePixelRatio,
          aktiv: c.rendererStatus?.(), pose: p.className, wende: p._dreht?.zeit,
          blende: c._roomAnim?.currentTime, innen: c._roomInAnim?.currentTime, wetter: c._wxKey,
          gleiten: [c._el.sun, c._el.moon].map(el => el._glide?.anim?.currentTime ?? null),
          fell: [...p.querySelectorAll('#fur stop')].map(e => getComputedStyle(e).stopColor),
          pfoten: getComputedStyle(p.querySelector('.feet')).fill,
          lichter: [...c.shadowRoot.querySelectorAll('.flights .fbl')].map(e => getComputedStyle(e).opacity),
          animationen: c.shadowRoot.getAnimations().filter(a => ['smoke', 'pfall', 'psway', 'breathe', 'flicker', 'drift',
            'st-flamme', 'st-dampf', 'read', 'flip', 'jump', 'st-zug', 'st-flacker', 'st-flacker2', 'bed-ab'].includes(a.animationName))
            .map(a => [a.animationName, +a.currentTime.toFixed(3), a.playState]).sort() };
      })()`);
      if (!z) break;
      phasen[profil].push(z);
      const clip = { x: 0, y: 0, width: z.width, height: z.height, scale: 1 };
      // Vor der Aufnahme erst die ausstehenden Rasteraufträge
      // fertigstellen lassen. Die Fotouhr und Dokumentzeit stehen dabei still.
      if (!system.software || z.dpr > 1 || modus !== 'bilder') await warte(120);
      const { data } = await seite('Page.captureScreenshot', { format: 'png', clip });
      await fs.writeFile(path.join(ziel, z.name + '-' + profil + '.png'), Buffer.from(data, 'base64'));
    }
    await schreiben('phasen', phasen);
  }
  const ohneStatus = (reihe) => reihe.map(({ aktiv, ...zeiten }) => zeiten);
  for (const p of ['standard', 'raspberry_pi']) {
    assert.deepEqual(ohneStatus(phasen[p]), ohneStatus(phasen.original), 'Unsynchrone Aufnahme: ' + p);
    for (const z of phasen[p]) {
      assert.equal(z.aktiv.profil, p);
      assert.deepEqual(z.aktiv.rueckfaelle, []);
      assert.equal(z.aktiv.aktiv.some(n => n.includes('Canvas')), p === 'raspberry_pi' && z.name !== 'tag');
    }
  }
  await seite('Page.navigate', { url: 'about:blank' });
  await seite('Animation.setPlaybackRate', { playbackRate: 1 });
  for (const { name } of phasen.original) {
    const ladeBild = (p) => fs.readFile(path.join(ziel, name + '-' + p + '.png'), 'base64');
    for (const [a, b, paar, titel] of [
      ['original', 'standard', 'stand', ['Ausgangsstand', 'Standard']],
      ['standard', 'raspberry_pi', 'pi', ['Standard', 'Raspberry Pi']],
    ]) {
      const pngs = await Promise.all([ladeBild(a), ladeBild(b)]);
      const { png, ...werte } = await js('(' + vergleich.toString() + ')(' + JSON.stringify(pngs) + ',' + JSON.stringify(titel) + ')');
      await fs.writeFile(path.join(ziel, name + '-' + paar + '.png'), Buffer.from(png, 'base64'));
      (unterschiede[name] ??= {})[paar] = werte;
    }
  }
  assert.equal(versionen.standard, versionen.raspberry_pi);
  const daten = { system, unterschiede, version: versionen.standard, original: versionen.original, dpr: phasen.standard[0].dpr };
  await schreiben('bildvergleich', daten);
  const vorlage = await fs.readFile(new URL('./pi-galerie.html', import.meta.url), 'utf8');
  const json = JSON.stringify({ ...daten, phasen: phasen.standard }).replaceAll('<', '\\u003c');
  await fs.writeFile(path.join(ziel, 'index.html'), vorlage.replace('DATEN_HIER', () => json));
  console.table(Object.entries(unterschiede).map(([name, { stand, pi }]) =>
    ({ name, standard: stand.pixel, pi: pi.pixel, mae: pi.mae, max: pi.max, ueber16: pi.ueber16 })));
  // Auch eine leere Canvas-Fläche oder eine falsch einsortierte Rückwand fällt
  // auf. Das Differenzbild für die Sichtkontrolle liegt vor der Prüfung vor.
  for (const [name, { stand, pi }] of Object.entries(unterschiede)) {
    assert.ok(stand.ueber16 === 0 && stand.mae < .002, 'Standard prüfen: ' + name);
    assert.ok(pi.ueber64 === 0 && pi.mae < .04, 'Pi-Ausgabe prüfen: ' + name);
  }
}

export async function pruefen(umgebung) {
  if (umgebung.modus === 'schneebilder') return (await import('./pi-schnee.mjs')).schneebilder(umgebung, vergleich);
  if (['kontrollbilder', 'schneekontrolle'].includes(umgebung.modus)) {
    return (await import('./pi-kontrolle.mjs')).bildkontrolle(umgebung);
  }
  if (umgebung.modus === 'bewegung') return (await import('./pi-bewegung.mjs')).bewegung(umgebung, vergleich);
  if (umgebung.modus === 'abbau') return (await import('./pi-dauer.mjs')).abbauprobe(umgebung);
  if (umgebung.modus === 'dauer') return (await import('./pi-dauer.mjs')).dauer(umgebung);
  if (umgebung.modus === 'sichtbar') return (await import('./pi-dauer.mjs')).sichtbar(umgebung);
  if (['bilder', 'lesebilder', 'gartenbilder'].includes(umgebung.modus)) return fotos(umgebung);
  if (umgebung.modus === 'funktion') return (await import('./pi-funktion.mjs')).funktionen(umgebung);
  if (umgebung.modus === 'wolken') {
    const daten = await (await import('./pi-funktion.mjs')).wolkenwechsel(umgebung);
    console.log(daten.proben, 'Wolkenproben bestanden');
    return umgebung.schreiben('wolken', { ...umgebung.system, ...daten });
  }
  if (umgebung.modus === 'lichtwechsel') return (await import('./pi-funktion.mjs')).lichtwechsel(umgebung);
  throw new Error('Unbekannter Modus: ' + umgebung.modus);
}
