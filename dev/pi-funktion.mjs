import assert from 'node:assert/strict';

function vergleicheFilter(soll, filter, typ) {
  // getKeyframes() serialisiert den Startwert nach einer Umkehr auf
  // sechs Stellen. Zulässig ist die Rundung um eine letzte Stelle.
  const zahl = /[0-9.]+/g;
  assert.equal(filter.replace(zahl, '#'), soll.replace(zahl, '#'));
  for (const [j, wert] of (filter.match(zahl) ?? []).entries()) {
    assert.ok(Math.abs(+wert - +soll.match(zahl)[j]) < .00000101, typ + ' ' + filter + ' / ' + soll);
  }
}

// Nur die Bühnenklassen wechseln. Ein Neustart der drei Rauchbewegungen
// bliebe bei einem Vergleich des vollständig verdeckten Bildes unentdeckt.
async function rauchphasen(c) {
  const { scene } = c._el;
  const bilder = [...scene.querySelectorAll('.pi-rauch canvas')];
  const rauch = b => b.getAnimations().find(a => a.animationName === 'smoke');
  const anfang = bilder.map(rauch);
  const bild = () => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));
  if (bilder.length !== 3 || anfang.some(a => a?.playState !== 'running')) return false;
  for (const [klassen, verdeckt, pause] of [
    [['stube'], false, false],
    [['stube', 'raum-offen'], true, true],
    [['auf-ausflug', 'am-waldsee'], true, true],
    [['auf-ausflug', 'im-wald'], true, true],
    [['auf-ausflug', 'im-garten'], true, true],
  ]) {
    scene.classList.add(...klassen);
    try {
      await bild();
      const zeit = anfang.map(a => a.currentTime);
      await bild();
      if (bilder.some((b, i) => rauch(b) !== anfang[i] ||
          getComputedStyle(b).visibility !== (verdeckt ? 'hidden' : 'visible') ||
          anfang[i].playState !== (pause ? 'paused' : 'running') ||
          (pause ? anfang[i].currentTime !== zeit[i] : anfang[i].currentTime <= zeit[i]))) return false;
    } finally { scene.classList.remove(...klassen); }
    await bild();
    if (bilder.some((b, i) => !b.isConnected || rauch(b) !== anfang[i] ||
        getComputedStyle(b).visibility !== 'visible' || anfang[i].playState !== 'running')) return false;
  }
  return true;
}

// Browserinteraktionen über normale Trefferflächen. Während der Fehlerproben
// wird nur die jeweils zu prüfende Ressource der Testseite gestört.
export async function funktionen({ js, laden, seite, warte, geraet, schreiben, system }) {
  const pruefungen = [];
  const pruefe = async (ausdruck, name) => {
    const ok = await js('Boolean(' + ausdruck + ')');
    if (!ok) console.error(name, await js(`({ dpr:devicePixelRatio, beobachtet:c._pi?.medien?.media,
      passt:c._pi?.medien?.matches, w:c._W, status:c.rendererStatus(), anzahl:anzahl(), fehler:c._errs })`));
    assert.ok(ok, name);
    pruefungen.push(name);
  };
  const tippen = async (ziel) => {
    const ort = await js(`(() => {
      const el = c._el.${ziel}, r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    })()`);
    await seite('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [ort] });
    await warte(75);
    if (ziel === 'pika') await pruefe('c._press', 'Finger auf dem Fell');
    await seite('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await warte(150);
  };
  const taste = async (key) => {
    const windowsVirtualKeyCode = key === 'Enter' ? 13 : 27;
    for (const type of ['keyDown', 'keyUp']) await seite('Input.dispatchKeyEvent', { type, key, windowsVirtualKeyCode });
    await warte(100);
  };
  const profil = (r) => js(`c.setConfig({...c._cfg, renderer: '${r}'})`);
  const ruhig = (on) => seite('Emulation.setEmulatedMedia', { features: [
    { name: 'prefers-reduced-motion', value: on ? 'reduce' : 'no-preference' },
  ] });
  await seite('Emulation.setTouchEmulationEnabled', { enabled: true });
  for (const r of ['standard', 'raspberry_pi']) {
    await laden(r, { labor: 1 });
    await js(`(() => {
      window.c = piLabor.c;
      c.style.pointerEvents = 'auto';
      c._hass.callWS = async ({ entity_ids }) => Object.fromEntries(entity_ids.map(id =>
        [id, [{ s: c._hass.states[id].state, lu: Date.now() / 1000 - 20 }]]));
      c._setX(c._W * .52, true);
      c._dbgElev = 28;
      c._dbgWeather = {cond:'partlycloudy',temp:8,wind:12};
      c._applyWeather();
      c._updateSky();
      delete c._start;
      c._step = () => c._wait(60000);
      c._start();
      window.anzahl = () => c.shadowRoot.querySelectorAll('canvas').length;
      window.rauch = () => c._el.lights.querySelector('svg .smoke');
      window.zeiten = el => el.getAnimations({subtree:true}).filter(a=>a.animationName==='smoke');
      window.ausgabe = () => anzahl()===3 && zeiten(rauch()).length===0 &&
        getComputedStyle(rauch()).display==='none' && c.rendererStatus().bytes>0 &&
        [...c.shadowRoot.querySelectorAll('canvas')].every(b => b.width>0 && b.height>0 &&
          getComputedStyle(b).pointerEvents==='none' && b.closest('[aria-hidden=true]') &&
          b.getContext('2d').getImageData(b.width/2,b.height/2,1,1).data[3]===255);
      window.svg = () => !anzahl() && getComputedStyle(rauch()).display!=='none' &&
        zeiten(rauch()).length===3 && c.rendererStatus().bytes===0;
    })()`);
    await warte(400);
    await pruefe(r === 'standard' ? 'svg()' : 'ausgabe()', r + ' zeichnet Rauch');
    // Die Beleuchtung folgt der Sichtbarkeit der Requisiten. Beim
    // Herausnehmen des Buchs und bei allen Tassen wieder die vollen 1 s.
    const farben = await js(`(() => {
      const p=c._el.pika;
      const zeit=s=>getComputedStyle(p.querySelector(s)).transitionDuration.split(',')[0];
      const buch='.book [fill^="var(--pk-"]';
      const tasse='.cup .k-capp > path';
      const verborgen=[zeit(buch),zeit(tasse)];
      p.classList.add('reading');
      const sichtbar=[zeit(buch)];
      p.classList.remove('reading');
      for (const typ of ['glass','capp','esp','mug']) {
        p.classList.add('coffee','ck-'+typ);
        sichtbar.push(zeit('.cup .k-'+typ+' > path'));
        p.classList.remove('coffee','ck-'+typ);
      }
      return { verborgen,sichtbar };
    })()`);
    assert.deepEqual(farben.verborgen, ['1s', r === 'standard' ? '1s' : '0s']);
    assert.deepEqual(farben.sichtbar, Array(5).fill('1s'));
    pruefungen.push(r + ' vollständige Beleuchtungswechsel von Buch und vier Gefäßen');
    await tippen('pika');
    await pruefe('!c._press && c._combo?.length===1', r + ' Streicheln per Touch zählt einmal');
    await js('c._el.pika.focus()');
    await taste('Enter');
    await pruefe('c.shadowRoot.activeElement===c._el.pika && c._combo?.length===2', r + ' Streicheln per Enter und Fokus');
    await tippen('feed');
    await pruefe('c._foods.length===1 && c._plan.fd.length===1', r + ' Füttern');
    await js('c._el.stats.focus()');
    await taste('Enter');
    await pruefe('c._dia?.root.activeElement', r + ' Fokus im Tagebuch');
    await taste('Escape');
    await pruefe('!c._dia && c.shadowRoot.activeElement===c._el.stats', r + ' Fokus nach Escape');
    await js(`c._el.pika.classList.add('kuenftige-pose'); c._face(-c._dir)`);
    await warte(70);
    await pruefe("c._el.pika._dreht?.zeit>0 && c._el.pika.querySelector('.face').style.translate", r + ' unbekannte Haltung bleibt SVG');
    await warte(350);
    await pruefe("!c._el.pika._dreht && !c._el.pika.classList.contains('wendet')", r + ' Wende vollständig aufgeräumt');
    await pruefe('!c._errs?.length', r + ' ohne Kartenfehler');
  }
  await pruefe("c._smokeRing(false) && c._el.lights.querySelector('.wring')", 'Separater Rauchring');
  await warte(1800);
  await pruefe("!c._el.lights.querySelector('.wring') && ausgabe()", 'Rauchring aufgeräumt');
  await js("c._el.scene.classList.add('raum-offen')");
  await pruefe("zeiten(c._el.scene).every(a=>a.playState==='paused') && zeiten(c._el.scene).length===3", 'Verdeckte Wolken ruhen');
  await js("c._el.scene.classList.remove('raum-offen')");
  await warte(100);
  assert.ok(await js('(' + rauchphasen.toString() + ')(c)'), 'Rauchflächen und Phasen bei Blende und Ausflug');
  pruefungen.push('Rauch nur bei voller Überdeckung ausgeblendet, gleiche Animationen und Pausenzeiten');
  await ruhig(true);
  await warte(100);
  await js('c._face(-c._dir)');
  await pruefe(`ausgabe() && zeiten(c._el.scene).length===0 && !c._el.pika._dreht &&
    [...c.shadowRoot.querySelectorAll('canvas')].map(b=>getComputedStyle(b).opacity).join(',')==='0.6,0.45,0.3'`, 'Ruhige Darstellung ohne Wende mit drei festen Wolken');
  await ruhig(false);
  await warte(100);

  const bytes = await js('c.rendererStatus().bytes');
  await geraet(2);
  await warte(500);
  // CDP ändert nur devicePixelRatio. Es meldet weder resize noch change.
  await js('c._tick()');
  await pruefe('ausgabe() && c.rendererStatus().bytes > ' + bytes * 3, 'DPR 2 zeichnet mit voller Auflösung');
  await geraet(1);
  await warte(450);
  await js('c._tick()');
  await pruefe('ausgabe() && c.rendererStatus().bytes === ' + bytes, 'DPR 1 wiederhergestellt');
  for (const [w, h] of [[350, 248], [1024, 480], [1024, 600]]) {
    await js(`c.style.width='${w}px'; c.style.height='${h}px'`);
    await warte(500);
    await pruefe(`c._W===Math.round(${w}*c._pixelBreite) && ausgabe()`, 'Breite ' + w + ' × ' + h);
  }
  for (const areal of ['fels', 'stumpf', 'alpin', 'huegel']) {
    await js(`c.setConfig({...c._cfg,areal:'${areal}'})`);
    await pruefe(areal === 'huegel' ? 'ausgabe()' : '!anzahl()', 'Areal ' + areal);
  }
  await js(`(() => {
    window.wolken = () => [...c.shadowRoot.querySelectorAll('.pi-rauch canvas')];
    window.wechsel = (cond, bearing) => {
      c._dbgWeather = { cond, wind: 25, temp: 0, bearing, precip: 3 };
      c._applyWeather();
    };
    wechsel('snowy-rainy', 90);
    window.regen = c._precipSets.r.el;
    window.schnee = c._precipSets.s.el;
    window.wolke = wolken()[0];
    window.wind = c._el.scene.style.getPropertyValue('--smx');
  })()`);
  await warte(350);
  await js("wechsel('snowy-rainy', 270)");
  await pruefe(`c._precipSets.r.el === regen && c._precipSets.s.el === schnee &&
    regen.querySelectorAll('i').length === 50 && schnee.querySelectorAll('i').length === 50 &&
    wolken()[0]===wolke && wind!==c._el.scene.style.getPropertyValue('--smx')`, 'Windwechsel ohne Neustart und ohne neue Rauchflächen');
  await js("wechsel('pouring', 90)");
  await pruefe(`c._el.precip.children.length===3 && !regen.classList.contains('on') &&
    !schnee.classList.contains('on') && c._precipSets.r.el.querySelectorAll('i').length===190`, 'Intensitätswechsel mit allen überblendeten Ebenen');
  await js(`(async () => {
    const t = zeiten(c._el.scene)[0].currentTime;
    c._dbgElev=-12;
    c._updateSky();
    await Promise.resolve();
    window.delta = Math.abs(t-zeiten(c._el.scene)[0].currentTime);
  })()`);
  await pruefe(`delta<1 && !wolke.width && wolken().every(b=>
    b.getContext('2d').getImageData(b.width/2,b.height/2,1,1).data.join(',')==='143,153,173,255')`,
    'Nachtfarbe, Phase und Freigabe der alten Puffer beim Farbwechsel');
  await js("wechsel('partlycloudy', 270); c._dbgElev=28; c._updateSky()");
  await warte(2900);
  await pruefe(`!c._el.precip.children.length && wolken().every(b=>
    b.getContext('2d').getImageData(b.width/2,b.height/2,1,1).data.join(',')==='238,241,244,255')`,
    'Alle auslaufenden Wetterebenen entfernt und Tagesfarbe wiederhergestellt');
  for (const wert of [.75,1,1.07421875]) {
    await js(`c.setConfig({...c._cfg,pixel_aspect:${wert}})`);
    await warte(400);
    await pruefe(`c._W===Math.round(1024*${wert}) && ausgabe() && wolken().every(b=>
      b.width>=2*2.2*c._g.bur.u*2.3*Math.max(1,1/c._pixelBreite))`, 'Pixelkorrektur ' + wert);
  }
  for (let i = 0; i < 10; i++) {
    await profil('standard');
    assert.ok(await js("svg() && !c.shadowRoot.querySelector('.pi-wolke')"));
    await profil('raspberry_pi');
    assert.ok(await js("ausgabe() && c.shadowRoot.querySelectorAll('.pi-wolke').length === 6"));
  }
  pruefungen.push('Zehn Wechsel in beide Richtungen');
  await js(`(() => {
    const original = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');
    try {
      Object.defineProperty(window, 'devicePixelRatio', { value: 16, configurable: true });
      c._tick();
    } finally { Object.defineProperty(window, 'devicePixelRatio', original); }
  })()`);
  await pruefe("svg() && c.rendererStatus().rueckfaelle[0].includes('Speichergrenze')", 'Bei Speichergrenze zur vollen SVG-Auflösung');
  await js('c._tick()');
  await pruefe('ausgabe()', 'Rückkehr zur normalen Dichte');
  await js(`(() => {
    c._dbgElev = -12;
    c._updateSky();
    window.altRenderer = c._pi;
    if (!altRenderer.auftrag) throw new Error('Kein Auftrag in der Warteschlange');
    c.setConfig({ ...c._cfg, renderer:'standard' });
    c._dbgElev = 28;
    c._updateSky();
    c.setConfig({ ...c._cfg, renderer:'raspberry_pi' });
  })()`);
  await pruefe('ausgabe() && !altRenderer.beobachter && !altRenderer.auftrag && !altRenderer.rauch && c._pi!==altRenderer',
    'Überholter Lichtwechsel darf keine alte Fläche zurückbringen');
  await profil('standard');
  await js(`(() => {
    const vorher = window.CSSTransition;
    try {
      window.CSSTransition = undefined;
      c.setConfig({ ...c._cfg, renderer:'raspberry_pi' });
    } finally { window.CSSTransition = vorher; }
  })()`);
  await pruefe(`ausgabe() && !c._el.scene.classList.contains('pi') &&
    c.rendererStatus().rueckfaelle[0].includes('Gefäßfilter')`, 'Fehlende Animationsschnittstelle belässt Filter beim SVG');
  await profil('unbekannt');
  await pruefe("svg() && c.rendererStatus().profil==='standard' && c.rendererStatus().rueckfaelle.length", 'Ungültiges Profil');
  for (const [name, code] of [
    ['fehlender Kontext', 'HTMLCanvasElement.prototype.getContext = () => null'],
    ['Zeichenfehler', "CanvasRenderingContext2D.prototype.fill = () => { throw Error('Probe'); }"],
    ['verlorener Kontext', 'CanvasRenderingContext2D.prototype.isContextLost = () => true'],
  ]) {
    await js(`(() => {
      const h=HTMLCanvasElement.prototype, p=CanvasRenderingContext2D.prototype;
      const get=h.getContext, fill=p.fill, lost=p.isContextLost;
      try { ${code}; c.setConfig({...c._cfg,renderer:'raspberry_pi'}); }
      finally { h.getContext=get; p.fill=fill; p.isContextLost=lost; }
    })()`);
    await pruefe('svg() && c.rendererStatus().rueckfaelle.length===1', name + ' führt zurück zum SVG');
    await profil('standard');
  }
  await profil('raspberry_pi');
  await js("c.shadowRoot.querySelector('canvas').dispatchEvent(new Event('contextlost'))");
  await pruefe('svg() && c.rendererStatus().rueckfaelle.length', 'Kontextverlust nach der ersten Ausgabe');
  await profil('raspberry_pi');
  await pruefe('ausgabe()', 'Neuer Versuch nach Rückfall');
  await js('c._offscreen=true; c._visSync()');
  await pruefe("!anzahl() && !c.rendererStatus().bytes && c._away0 && !c.shadowRoot.querySelector('.pi-wolke')", 'Standby gibt Flächen frei');
  await js('c._offscreen=false; c._visSync(true)');
  await pruefe('ausgabe()', 'Wiederkehr');
  await js('window.alt=[...c.shadowRoot.querySelectorAll("canvas")]; c.remove()');
  await pruefe("!anzahl() && !c.rendererStatus().bytes && alt.every(b=>!b.width && !b.height) && !c.shadowRoot.querySelector('.pi-wolke')",
    'Aushängen entleert Canvas und entfernt Wolkenhüllen');
  await js('document.body.append(c)');
  await warte(300);
  await js("alt[0].dispatchEvent(new Event('contextlost'))");
  await pruefe('ausgabe() && !c._errs?.length', 'Alte Grafik darf neue Karte nicht stören');
  await seite('Animation.enable');
  await seite('Animation.setPlaybackRate', { playbackRate: 0 });
  const licht = async (profil) => {
    await laden(profil, { labor: 1, foto: 1 });
    await seite('Animation.setPlaybackRate', { playbackRate: 0 });
    return js('(' + lichtprobe.toString() + ')(' + JSON.stringify(profil) + ')');
  };
  const lichtAlt = await licht('standard'), lichtPi = await licht('raspberry_pi');
  assert.ok(lichtAlt[0][1].includes('brightness') && lichtAlt[0][1] !== lichtAlt[1][1]);
  for (const [i, [typ, filter, pfote]] of lichtPi.entries()) {
    const [alt, soll, farbe] = lichtAlt[i];
    assert.deepEqual([typ, pfote], [alt, farbe]);
    vergleicheFilter(soll, filter, typ);
  }
  pruefungen.push('Spätes Einblenden, Gegenwechsel und Profilwechsel bei allen vier Gefäßen');
  const wolken = await wolkenwechsel({ laden, seite, js });
  pruefungen.push(wolken.proben + ' Wolkenpositionen, Farben, Wind, Profilwechsel und Wolkentipp');
  const paar = async (profil) => {
    await laden('standard', { labor: 1, foto: 1 });
    const { flaechen, ...daten } = await js('(' + helferpaar.toString() + ')(' + JSON.stringify(profil) + ')');
    assert.deepEqual(flaechen, [0, profil === 'standard' ? 0 : 3]);
    assert.deepEqual(daten.staende[0], daten.staende[1]);
    assert.deepEqual(daten.staende[0].slice(0, 2), daten.helfer);
    assert.equal(daten.staende[0][2], 1);
    assert.equal(new Set(daten.schreiben.map(([i]) => i)).size, 2);
    return daten;
  };
  const kontrolle = await paar('standard');
  const gemischt = await paar('raspberry_pi');
  assert.deepEqual(gemischt, kontrolle);
  pruefungen.push('Zwei sichtbare Karten, gleiche Stände und ' + gemischt.schreiben.length + ' identische HA-Schreibvorgänge');
  console.log(pruefungen.length + ' Browserprüfungen bestanden');
  await schreiben('funktionen', { ...system, pruefungen, gemischt, kontrolle, lichtAlt, lichtPi, wolken });
}

// Gleiche Uhr, zwei unterschiedliche Profile. Auch bei einer Umkehr mitten
// in den drei Sekunden Farbwechsel müssen alle drei Teile die Farbe teilen.
async function wolkenprobe(pi) {
  const { c } = piLabor;
  const vor = async ms => {
    // updatePlaybackRate wird erst im nächsten Browserbild wirksam.
    // Vor jedem Sprung muss der Browser die neue Windgeschwindigkeit
    // bei noch angehaltener Dokumentuhr übernommen haben.
    await foto.zeichnen();
    await foto.vor(ms);
  };
  const wolken = c._el.clouds;
  const daten = [];
  const pruefen = () => {
    const status = c.rendererStatus?.();
    if (c._errs?.length || status?.rueckfaelle.length) throw new Error('Wolkenprobe unterbrochen');
    const hybrid = status?.profil === 'raspberry_pi';
    if (!!status?.aktiv.includes('Wolkenkuppen') !== hybrid) throw new Error('Falscher Wolkenpfad');
    for (const w of wolken) {
      const stil = getComputedStyle(w);
      const drift = w.getAnimations().find(a => a.animationName === 'drift');
      const r = w.getBoundingClientRect();
      const form = w.querySelector('.pi-wolke');
      if (!!form !== hybrid || w.childElementCount !== Number(hybrid)) throw new Error('Wolkenhülle fehlt oder doppelt');
      if (form && (getComputedStyle(form).pointerEvents !== 'none' || form.getAttribute('aria-hidden') !== 'true'))
        throw new Error('Wolkenhülle im Weg');
      const teile = ['::before','::after'].map(pseudo => {
        if (form && getComputedStyle(w, pseudo).content !== 'none') throw new Error('Doppelte Wolkenkuppe');
        const s = getComputedStyle(form || w, pseudo);
        if (s.backgroundColor !== stil.backgroundColor || s.content === 'none')
          throw new Error('Wolkenfarbe abweichend: ' + stil.backgroundColor + ' / ' + s.backgroundColor);
        return [s.left, s.bottom, s.width, s.height, s.borderRadius];
      });
      daten.push([stil.backgroundColor, stil.opacity, r.left, r.top, r.width, r.height, teile,
        drift.playState, drift.currentTime, drift.effect.getTiming().direction, drift._rate]);
    }
  };
  const welt = (hoehe, wind, cond, bearing) => {
    c._dbgElev = hoehe;
    c._dbgWeather = { cond, temp: 8, wind, bearing };
    c._applyWeather();
    c._updateSky();
  };
  const wechseln = an => c.setConfig({ ...c._cfg, renderer: pi && an ? 'raspberry_pi' : 'standard' });
  welt(28, 8, 'partlycloudy', 270);
  await vor(4250);
  pruefen();
  for (const [e, wind, art, richtung] of [
    [-12, 21, 'rainy', 90], [3, 30, 'pouring', 270], [28, 0, 'sunny', 90], [3, 12, 'partlycloudy', 270],
  ]) {
    wechseln(wind !== 30);
    welt(e, wind, art, richtung);
    await vor(385);
    pruefen();
    wechseln(false);
    await vor(260);
    pruefen();
    wechseln(true);
    await vor(570);
    pruefen();
    welt(e === 28 ? -12 : 28, wind, art, richtung === 90 ? 270 : 90);
    for (const t of [50, 460, 750, 2000]) {
      await vor(t);
      pruefen();
    }
  }
  // Ein Tipp geht durch die reguläre Trefferauswahl. Alle Tropfen gehören
  // hinter die Hügel und die Wolke muss ihre laufende Bahn beibehalten.
  c.style.pointerEvents = 'auto';
  const w = wolken.find(w => {
    const r = w.getBoundingClientRect();
    return w.classList.contains('on') && r.left > 0 && r.right < c.clientWidth && r.top > 65;
  });
  const r = w.getBoundingClientRect();
  const clientX = r.left + r.width / 2, clientY = r.top + r.height / 2;
  const ziel = c.shadowRoot.elementFromPoint(clientX, clientY);
  ziel.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX, clientY }));
  await vor(137);
  if (c.shadowRoot.querySelectorAll('.clouds > .gdrop').length !== 5) throw new Error('Wolkentipp fehlt');
  pruefen();
  await vor(930);
  if (c.shadowRoot.querySelector('.gdrop')) throw new Error('Wolkentropfen nicht abgebaut');
  pruefen();
  return daten;
}

// Ein Dashboard kann den Slot austauschen, obwohl dieselbe Karte eingehängt bleibt.
// Bei stehender Dokumentuhr müssen alle sechs Wolken exakt am selben Ort weiterziehen.
async function wolkenslot() {
  const { c } = piLabor;
  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<slot></slot>';
  document.body.append(host);
  host.append(c);
  await foto.zeichnen();
  const drift = w => w.getAnimations().find(a => a.animationName === 'drift');
  for (const bearing of [270, 90, 270]) {
    c._dbgWeather = { cond: 'cloudy', cover: 100, wind: 20, bearing };
    c._applyWeather();
    await foto.zeichnen();
    c._el.clouds.forEach((w, i) => { drift(w).currentTime += 23000 + i * 57000; });
    await foto.zeichnen();
    const vorher = c._el.clouds.map(w => w.getBoundingClientRect().x);
    root.innerHTML = '<div><slot></slot></div>';
    await foto.zeichnen();
    for (const [i, w] of c._el.clouds.entries()) {
      const a = drift(w);
      if (Math.abs(w.getBoundingClientRect().x - vorher[i]) > .01 || a !== w._drift ||
          a.effect.getTiming().direction !== (bearing === 270 ? 'reverse' : 'normal') ||
          Math.abs(a.playbackRate - c._cloudRate) > .001) throw new Error('Wolke ' + i + ' nach Slotwechsel versetzt');
    }
  }
}

export async function wolkenwechsel({ laden, seite, js, KARTE }) {
  const reihen = [], versionen = {};
  await seite('Animation.enable');
  for (const profil of [...(KARTE ? ['original'] : []), 'standard', 'raspberry_pi']) {
    await seite('Animation.setPlaybackRate', { playbackRate: 0 });
    const original = profil === 'original';
    const b = await laden(original ? 'standard' : profil, { labor: 1, foto: 1, ...(original ? { original: 1 } : {}) });
    versionen[profil] = b.version;
    await seite('Animation.setPlaybackRate', { playbackRate: 0 });
    await js('foto.zeichnen()');
    reihen.push(await js('(' + wolkenprobe.toString() + ')(' + (profil === 'raspberry_pi') + ')'));
    if (!original) await js('(' + wolkenslot.toString() + ')()');
  }
  assert.equal(reihen[0].length, 31 * 6);
  assert.ok(new Set(reihen[0].map(z => z[0])).size >= 10, 'Kein echter Farbwechsel');
  for (const reihe of reihen.slice(1)) {
    assert.equal(reihe.length, reihen[0].length);
    for (const [i, wert] of reihe.entries()) assert.deepEqual(wert, reihen[0][i], 'Wolkenprobe ' + i);
  }
  return { proben: reihen[0].length, versionen };
}

// Zwei echte Schattenbäume im selben Fenster. Nur der HA-Transport ist
// simuliert. Die Karte empfängt das Echo wie üblich über ihren hass-Setter.
async function helferpaar(profil) {
  const { c, T } = piLabor;
  c.remove();
  const entity = 'input_text.zustand', plan_entity = 'input_text.plan';
  const zeit = () => new Date().toISOString();
  const helfer = (state, max, context) => ({ state, attributes: { max }, last_updated: zeit(), last_changed: zeit(), context });
  let states = {
    [entity]: helfer(T.serialize({ ...T.freshStats(), s: 45, g: 55 }), 100),
    [plan_entity]: helfer(T.planSer(T.planApply(T.planBlank(), { t:'gstart', k:Date.now() })), 255),
  };
  const schreiben = [], karten = [];
  const anzeigen = () => karten.forEach((karte, i) => {
    karte.hass = { connected: true, states, config: { latitude: 50, longitude: 8 },
      async callService(domain, service, { entity_id: id, value }) {
        if (domain !== 'input_text' || service !== 'set_value' || !states[id]) throw new Error('Unbekannter Dienst');
        schreiben.push([i, Date.now(), id, value]);
        const context = { id: 'probe-' + schreiben.length };
        setTimeout(() => {
          states = { ...states, [id]: helfer(value, states[id].attributes.max, context) };
          anzeigen();
        }, 25);
        return { context };
      },
    };
  });
  const reihe = document.createElement('div');
  reihe.style.display = 'flex';
  for (const renderer of ['standard', profil]) {
    const k = document.createElement('pika-pet-card');
    k._start = k._startCritters = k._friendPlan = k._messung = async () => {};
    k._dbgSleep = false;
    k._dbgElev = 28;
    k._dbgWeather = { cond: 'partlycloudy', temp: 8, wind: 10 };
    k.setConfig({ renderer, entity, plan_entity, name: 'Feldprobe', gifts: false, garden: false, festive: false });
    k.style.cssText = 'width:512px;height:300px;pointer-events:auto';
    karten.push(k);
    reihe.append(k);
  }
  anzeigen();
  document.body.append(reihe);
  for (const k of karten) { k._applyWeather(); k._updateSky(); }
  const [a, b] = karten;
  await foto.vor(500);
  const flaechen = karten.map(k => k.shadowRoot.querySelectorAll('canvas').length);
  a._el.pika.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  await foto.vor(3600);
  b._el.feed.click();
  await foto.vor(3400);
  b._el.pika.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
  await foto.vor(4000);
  const staende = karten.map(k => {
    if (!k._g || k._away() || k._errs?.length) throw new Error('Fehler auf der gemeinsamen Wiese');
    return [T.serialize(k._stats), T.planSer(k._plan), k._foods.length];
  });
  return { flaechen, staende, schreiben, helfer: [states[entity].state,states[plan_entity].state] };
}

// Ein Gefäß wird erst während des Abdunkelns sichtbar. Es muss genau die
// laufende Helligkeit zeigen, auch bei erneutem Umschalten vor dem Ende.
async function lichtprobe(profil) {
  const { c } = piLabor;
  const { vor } = foto;
  const p = c._el.pika;
  c._dbgWeather = { cond: 'partlycloudy', temp: 18, wind: 8 };
  c._applyWeather();
  const zustand = [];
  const zeit = (elev) => {
    c._dbgElev = elev;
    c._updateSky();
  };
  const filter = (k) => getComputedStyle(p.querySelector('.cup .k-' + k + ' > path')).filter;
  for (const [i, k] of ['glass','capp','esp','mug'].entries()) {
    c.setConfig({ ...c._cfg, renderer: profil });
    zeit(28);
    await vor(3200);
    zeit(-12);
    await vor(85);
    if (i === 3) c.setConfig({ ...c._cfg, renderer: 'standard' });
    p.classList.add('coffee','ck-' + k);
    await vor(245);
    zustand.push([k, filter(k), getComputedStyle(p.querySelector('.cup .k-' + k + ' .cps')).fill]);
    if (i === 0) {
      p.classList.remove('coffee');
      await vor(100);
      p.classList.add('coffee');
    }
    zeit(28);
    await vor(100);
    zustand.push([k, filter(k)]);
    await vor(1200);
    zustand.push([k, filter(k)]);
    if (c.rendererStatus().rueckfaelle.length) throw new Error('Unerwarteter Filterrückfall');
    p.classList.remove('coffee','ck-' + k);
  }
  return zustand;
}

// Nur für den Farbstresstest. Gleichzeitige Änderungen im selben Tick und
// unterbrochene Übergänge mit einem eigenen, wiederholbaren Eingabestrom.
async function wechselreihe() {
  const { c } = piLabor;
  const p = c._el.pika, schal = p.querySelector('.scarf'), pfad = p.querySelector('.cup .k-glass > path');
  const himmel = (elev) => { c._dbgElev = elev; c._updateSky(); };
  const filter = el => getComputedStyle(el).filter;
  c._dbgWeather = { cond: 'partlycloudy', temp: 18, wind: 8 };
  c._applyWeather();
  himmel(28);
  await foto.vor(3300);
  p.classList.add('coffee', 'ck-glass');
  let z = 12141;
  const r = () => (z = Math.imul(z, 48271) >>> 0) / 4294967296;
  const reihe = [];
  for (let i = 0; i < 1000; i++) {
    if (r() < .65) himmel(r() < .5 ? 28 : -12);
    if (r() < .25) p.classList.toggle('inside');
    if (r() < .35) p.classList.toggle('lane1');
    if (r() < .5) p.classList.toggle('coffee');
    await foto.vor(25 + Math.floor(r() * 510));
    if (p.classList.contains('coffee')) reihe.push([i, filter(schal), filter(pfad)]);
  }
  if (c._errs?.length || c.rendererStatus().rueckfaelle.length) throw new Error('Filterfehler');
  return reihe;
}

export async function lichtwechsel({ laden, seite, js, schreiben, system }) {
  const reihen = {};
  await seite('Animation.enable');
  for (const profil of ['standard', 'raspberry_pi']) {
    await seite('Animation.setPlaybackRate', { playbackRate: 0 });
    await laden(profil, { labor: 1, foto: 1 });
    await seite('Animation.setPlaybackRate', { playbackRate: 0 });
    reihen[profil] = await js('(' + wechselreihe.toString() + ')()');
    console.log(profil, reihen[profil].length, 'sichtbare Stichproben');
  }
  const { standard, raspberry_pi } = reihen;
  await schreiben('lichtwechsel', { ...system, ...reihen });
  assert.equal(standard.length, 495);
  assert.equal(standard.length, raspberry_pi.length);
  for (const [j, [i, schal, wert]] of standard.entries()) {
    const [zeit, ref, pi] = raspberry_pi[j];
    assert.deepEqual([i, schal, wert], [zeit, ref, ref]);
    vergleicheFilter(wert, pi, 'Schritt ' + i);
  }
  console.log('1.000 Licht- und Posenwechsel geprüft');
}
