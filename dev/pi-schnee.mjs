import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs/promises';

// Beide Fassungen im Pi-Profil, damit derselbe Schornstein zu sehen ist.
// Die optionalen Alternativen liegen ausschließlich auf der Testseite.
async function* motive(versuch) {
  const { c } = piLabor;
  const { jetzt } = foto;
  const vor = async ms => {
    // Die letzte 60-Hz-Phase vor dem Motiv auch dem Compositor übergeben.
    // Messungen und Spiellogik verwenden diese Uhr nie.
    const ziel = jetzt() + ms;
    await foto.zeichnen(); // neues Wolkentempo zuerst übernehmen
    await foto.vor(ms - 1000 / 60);
    await foto.zeichnen();
    await foto.vor(ziel - jetzt());
  };
  const regen = c._el.precip;
  const wetter = (wind, bearing, cond = 'snowy') => {
    c._dbgElev = 28;
    c._dbgWeather = { cond, temp: -2, wind, bearing };
    c._dbgSnow = cond === 'snowy' ? 1 : 0;
    c._applyWeather();
    c._updateSky();
  };
  if (versuch) {
    const { schneemaske } = await import('./pi-wetterversuch.js');
    const stil = document.createElement('style');
    stil.textContent = schneemaske(versuch);
    c.shadowRoot.append(stil);
  }
  window.schneeStand = () => {
    const fall = [...regen.querySelectorAll('.pl')];
    const hoch = c._el.scene.classList.contains('hoch');
    const schnee = fall.filter(el => el.querySelector('.pw'));
    if (schnee.length < 3 || c._errs?.length || c.rendererStatus().rueckfaelle.length) throw new Error('Schneeprobe unvollständig');
    for (const el of fall) {
      const innen = el.querySelector('.pw');
      const soll = !versuch || hoch || !innen ? 'hidden' : 'visible';
      if (getComputedStyle(el).overflow !== soll || (innen && getComputedStyle(innen).overflow !== 'hidden'))
        throw new Error('Falscher Ausschnitt bei ' + c._W + ' × ' + c._Hs);
    }
    const phasen = namen => c.shadowRoot.getAnimations().filter(a => namen.includes(a.animationName))
      .map(a => [a.animationName, a.currentTime, a.playState, a.effect.getTiming().delay]).sort();
    const animationen = phasen(['pfall','psway']);
    if (animationen.length !== fall.length + schnee.length) throw new Error('Fall oder Pendel fehlt');
    return { t: jetzt(), w: c.clientWidth, h: c.clientHeight, hoch, pixel: c._pixelBreite,
      wind: regen.style.getPropertyValue('--slant'), flocken: regen.querySelectorAll('.s').length,
      tropfen: regen.querySelectorAll('.r').length, animationen,
      himmel: phasen(['smoke','drift','sway-wind','fflame','fblink','breathe']),
      pose: c._el.pika.className, blende: c._roomAnim?.currentTime, innen: c._roomInAnim?.currentTime,
      lage: [...c.shadowRoot.querySelectorAll('.cloud, .pika .br, .fwreath .flm')].map(el => getComputedStyle(el).transform) };
  };
  wetter(30, 270, 'pouring');
  await vor(4250);
  wetter(8, 270);
  for (const [i, dt] of [180, 1190, 1000, 1830].entries()) {
    await vor(dt);
    yield 'wechsel-' + i;
  }
  for (const [i, wind] of [0, 8, 20, 40, 100].entries()) for (const richtung of [90, 270]) {
    wetter(wind, richtung);
    for (const dt of [265, 1140]) {
      await vor(dt);
      yield 'wind-' + i + '-' + richtung + '-' + dt;
    }
  }
  wetter(40, 90, 'snowy-rainy');
  await vor(1370);
  yield 'schneeregen';
  await vor(3000);
  yield 'gemischt';
  wetter(40, 270);
  await vor(4300);
  c._ac = new AbortController();
  c._setX(c._g.home, true);
  const hinein = c._roomIn({ k: -1 });
  await vor(1450);
  if (!c._roomAnim) throw new Error('Kreisblende fehlt');
  yield 'blende';
  await vor(1550);
  await hinein;
  yield 'fenster';
  c._roomShut();
  for (const [i, [w, h, pixel]] of [[360, 560, 1], [350, 248, .75], [371, 248, 1],
    [372, 248, 1], [373, 248, 1], [640, 360, 1.07421875], [1024, 600, .75]].entries()) {
    c.style.width = w + 'px';
    c.style.height = h + 'px';
    c.setConfig({ ...c._cfg, pixel_aspect: pixel });
    c._layout();
    wetter(40, i % 2 ? 90 : 270);
    await vor(4250);
    yield 'format-' + i;
  }
}

export async function schneebilder({ system, js, seite, laden, warte, ziel, schreiben, KARTE, maske, vollbild }, vergleich) {
  assert.ok(KARTE, 'Gesicherte Ausgangsdatei mit Pi-Profil über --karte angeben');
  assert.ok(!maske || ['einfach', 'isoliert', 'aussen'].includes(maske), 'Unbekannter Maskenversuch');
  await seite('Animation.enable');
  const proben = [], versionen = {}, phasen = {};
  const pfad = (name, art) => path.join(ziel, name + '-' + art + '.png');
  for (const art of ['original', 'profil']) {
    const alt = art === 'original';
    await seite('Animation.setPlaybackRate', { playbackRate: 0 });
    const b = await laden('raspberry_pi', { labor: 1, foto: 1, ...(alt ? { original: 1 } : {}) });
    versionen[art] = b.version;
    await seite('Animation.setPlaybackRate', { playbackRate: 0 });
    await js('document.fonts.ready.then(() => true)');
    await warte(120);
    await js('window.bildfolge = (' + motive.toString() + ')(' + JSON.stringify(alt ? null : maske) + '); void 0');
    phasen[art] = [];
    for (;;) {
      const name = await js('(async () => (await bildfolge.next()).value)()');
      if (!name) break;
      const z = await js('schneeStand()');
      if (vollbild) {
        // Getrennte Kontrolle der Teilaktualisierung in Chrome. Die Testuhr
        // steht still. Vor dem Foto die gesamte Szene neu zeichnen lassen.
        const danach = await js(`(async () => {
          const el = piLabor.c._el.scene;
          const alt = el.style.visibility;
          try {
            el.style.visibility = 'hidden';
            await foto.zeichnen();
          } finally { el.style.visibility = alt; }
          await foto.zeichnen();
          return schneeStand();
        })()`);
        assert.deepEqual(danach, z, 'Zeit oder Geometrie beim Neuzeichnen verändert');
      }
      phasen[art].push({ name, phase: z });
      await warte(120);
      const clip = { x: 0, y: 0, width: z.w, height: z.h, scale: 1 };
      const { data } = await seite('Page.captureScreenshot', { format: 'png', clip });
      await fs.writeFile(pfad(name, art), Buffer.from(data, 'base64'));
    }
    await schreiben('schnee-phasen', phasen);
    assert.equal(phasen[art].length, 35);
  }
  for (const [i, z] of phasen.original.entries()) {
    assert.deepEqual(phasen.profil[i], z, 'Unsynchrone Schneeaufnahme ' + z.name);
    proben.push(z);
  }
  const dpr = await js('devicePixelRatio');
  await seite('Page.navigate', { url: 'about:blank' });
  await seite('Animation.setPlaybackRate', { playbackRate: 1 });
  for (const z of proben) {
    const pngs = await Promise.all(['original','profil'].map(art => fs.readFile(pfad(z.name, art), 'base64')));
    const titel = ['Pi · ' + versionen.original, maske ? 'Maskenversuch' : 'Pi · ' + versionen.profil];
    const { png, ...delta } = await js('(' + vergleich.toString() + ')(' + JSON.stringify(pngs) + ',' + JSON.stringify(titel) + ')');
    z.delta = delta;
    if (delta.pixel || z.name === 'wechsel-3') await fs.writeFile(pfad(z.name, 'vergleich'), Buffer.from(png, 'base64'));
  }
  await schreiben('schneebilder', { ...system, versionen, dpr, maske, vollbild, proben });
  assert.equal(proben.find(z => z.name === 'format-2').phase.hoch, true);
  assert.equal(proben.find(z => z.name === 'format-3').phase.hoch, false);
  for (const { name, delta } of proben) assert.ok(!delta.ueber16 && delta.mae < .002, 'Schneebild ' + name);
  console.log(proben.length, 'Schneebilder, davon', proben.filter(z => !z.delta.pixel).length, 'pixelgleich');
}
