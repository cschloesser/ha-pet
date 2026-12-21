import assert from 'node:assert/strict';

// Zählt nur ausstehende IDs der Testseite. Die Uhr und der Browser laufen frei.
export function zaehler() {
  const wecker = new Set(), takte = new Set(), bilder = new Set();
  const timeout = window.setTimeout, interval = window.setInterval;
  const clear = window.clearTimeout, raf = window.requestAnimationFrame, caf = window.cancelAnimationFrame;
  window.setTimeout = (fn, ms, ...args) => {
    const id = timeout(() => { wecker.delete(id); fn(...args); }, ms);
    wecker.add(id);
    return id;
  };
  window.setInterval = (...args) => {
    const id = interval(...args);
    takte.add(id);
    return id;
  };
  window.clearTimeout = window.clearInterval = (id) => {
    wecker.delete(id);
    takte.delete(id);
    clear(id);
  };
  window.requestAnimationFrame = (fn) => {
    const id = raf(t => { bilder.delete(id); fn(t); });
    bilder.add(id);
    return id;
  };
  window.cancelAnimationFrame = (id) => { bilder.delete(id); caf(id); };
  window.zeitgeber = () => ({ wecker: wecker.size, takte: takte.size, raf: bilder.size });
}

async function runde(i) {
  const { c } = piLabor;
  const warte = ms => new Promise(ok => setTimeout(ok, ms));
  const test = (ok, text) => { if (!ok) throw new Error(text); };
  const lage = (elev, cond, temp, wind, bearing = 270) => {
    c._dbgElev = elev;
    c._dbgWeather = { cond, temp, wind, bearing, precip: 4 };
    c._dbgSnow = cond === 'snowy' ? 1 : 0;
    c._applyWeather();
    c._updateSky();
  };
  const profil = renderer => c.setConfig({ ...c._cfg, renderer });
  const canvas = () => c.shadowRoot.querySelectorAll('canvas').length;
  const { pinoDazu } = await import('./pi-wenden.js');
  delete c._start;
  c._step = () => c._wait(120000); // keine eigenständig gewählte zweite Handlung
  lage(28, 'partlycloudy', 8, 8);
  c._start();
  test(c._running && !c._away(), 'Testkarte nicht sichtbar');
  c._setX(c._W * .45, true);
  await c._walkTo(c._W * .65, 1.4, true, 1);
  await c._walkTo(c._footX(-1), 1.4, true);
  await c._hopTo(c._g.rock.cx, c._g.rock.lift);
  await c._hopTo(c._footX(-1), 0);
  const fr = pinoDazu(c);
  c._face(1, true);
  for (const dir of [-1, 1, -1, 1]) {
    c._face(dir);
    c._frFace(fr, dir);
    test(c._el.pika._dreht && fr.el._dreht, 'Keine echte Drehung');
    await warte(350);
  }
  c._friendStop();
  lage(-12, 'partlycloudy', 6, 24, 90);
  c._smokeRing(false);
  await warte(3600);
  test(canvas() === 3, 'Rauch in der Nacht fehlt');
  c._stop();
  lage(3, 'rainy', 7, 14);
  await warte(1600);
  lage(3, 'pouring', 7, 30);
  await warte(3000);
  c._setX(c._g.home, true);
  c._start();
  await c._roomIn({ k: -1 });
  test(c._roomPk && c._roomAuf, 'Bau nicht offen');
  c._slot = { ...c._slotFor('bedread'), end: c._planNow() + 10000, r: () => .6 };
  await c._run('bedread');
  c._slot = null;
  c._cleanup();
  await c._run('roomLeave');
  c._cleanup();
  await c._comeOut();
  test(!c._roomOn, 'Bau nicht geschlossen');
  lage(28, 'snowy', -3, 8);
  await warte(4400);
  c.style.width = i % 2 ? '540px' : '820px';
  await warte(850);
  c.style.width = '1024px';
  await warte(850);
  profil('standard');
  test(canvas() === 0, 'Flächen nach Umschaltung');
  profil('raspberry_pi');
  test(canvas() === 3, 'Flächen nach Rückkehr fehlen');
  c._offscreen = true;
  c._visSync();
  test(c._away0 && !canvas(), 'Ressourcen im Standby');
  await warte(650);
  c._offscreen = false;
  c._visSync(true);
  if (!(i % 3)) {
    c.remove();
    test(!canvas(), 'Ressourcen nach Aushängen');
    await warte(400);
    document.body.append(c);
  }
  lage(28, 'partlycloudy', 8, 8);
  c._setX(c._W * .45, true);
  // Identische Stichprobe nach allen alten Wetterebenen und Übergängen
  await warte(4600);
  test(!document.hidden && !c._away() && !c._errs?.length, JSON.stringify(c._errs) || 'Karte ruht');
  const root = c.shadowRoot, status = c.rendererStatus();
  return {
    zeit: performance.now(), knoten: root.querySelectorAll('*').length,
    gluehwuermchen: root.querySelectorAll('.ff .fl').length,
    wolken: root.querySelectorAll('.pi-wolke').length,
    animationen: root.getAnimations().length, rauch: root.querySelectorAll('.pi-rauch').length,
    wetter: root.querySelectorAll('.pset').length, canvas: canvas(), ...zeitgeber(), ...status,
  };
}

// Auch entnommene, aber noch gehaltene Grafiken zählen. Die Handles nur
// für die Stichprobe halten, damit der Prüfer selbst nichts festhält.
async function lebend(seite, expression) {
  const objectGroup = 'pika-dauer';
  try {
    const { result } = await seite('Runtime.evaluate', { expression, objectGroup });
    const { objects } = await seite('Runtime.queryObjects', { prototypeObjectId: result.objectId, objectGroup });
    const antwort = await seite('Runtime.callFunctionOn', { objectId: objects.objectId,
      functionDeclaration: 'function() { return this.map(k => [k.width, k.height, k.isConnected]); }', returnByValue: true });
    return antwort.result.value;
  } finally { await seite('Runtime.releaseObjectGroup', { objectGroup }); }
}

async function abbauen(js, seite) {
  const ende = await js(`(() => {
    const c = piLabor.c;
    const alt = [...c.shadowRoot.querySelectorAll('canvas')];
    c.remove();
    return { ...c.rendererStatus(), anzahl: c.shadowRoot.querySelectorAll('canvas').length,
      wolken: c.shadowRoot.querySelectorAll('.pi-wolke').length,
      vorher: alt.length, entleert: alt.every(b => !b.width && !b.height && !b.isConnected), ...zeitgeber() };
  })()`);
  await seite('HeapProfiler.collectGarbage');
  ende.sofort = await lebend(seite, 'HTMLCanvasElement.prototype');
  // Zwischen Entfernen und nächstem Rendering kann Blink z. B. für noch
  // ausstehende animationcancel-Ereignisse die leeren Hüllen behalten.
  // Nur der Test wartet auf einen vollständigen Paint-Zyklus des Browsers.
  await js('new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)))');
  await seite('HeapProfiler.collectGarbage');
  ende.lebendeCanvas = (await lebend(seite, 'HTMLCanvasElement.prototype')).length;
  return ende;
}

function abgebaut(z) {
  assert.equal(z.vorher, 3);
  assert.ok(z.entleert);
  assert.ok(z.sofort.every(([w,h,da]) => !w && !h && !da));
  assert.equal(z.anzahl, 0);
  assert.equal(z.wolken, 0);
  assert.equal(z.bytes, 0);
  assert.equal(z.lebendeCanvas, 0);
  assert.equal(z.takte + z.raf + z.wecker, 0);
}

export async function abbauprobe({ system, js, seite, laden, schreiben }) {
  await seite('Page.addScriptToEvaluateOnNewDocument', { source: '(' + zaehler.toString() + ')()' });
  const info = await laden('raspberry_pi', { labor: 1 });
  await js(`(() => {
    const { c } = piLabor;
    c._dbgElev = 28;
    c._dbgWeather = { cond: 'partlycloudy', temp: 8, wind: 14 };
    c._applyWeather();
    c._updateSky();
  })()`);
  const proben = [];
  for (let i = 0; i < 40; i++) {
    await js(`new Promise(ok => {
      if (!piLabor.c.isConnected) document.body.append(piLabor.c);
      requestAnimationFrame(() => requestAnimationFrame(ok));
    })`);
    const ende = await abbauen(js, seite);
    proben.push(ende);
    await schreiben('abbau', { ...system, ...info, proben });
    abgebaut(ende);
  }
  console.log(proben.length, 'Abbauproben bestanden. Noch vorhandene leere Hüllen vor dem nächsten Bild in',
    proben.filter(p => p.sofort.length).length, 'Fällen.');
}

export async function dauer({ minuten, system, schreiben, js, seite, laden, fehler }) {
  await seite('Page.addScriptToEvaluateOnNewDocument', { source: '(' + zaehler.toString() + ')()' });
  const info = await laden('raspberry_pi', { labor: 1 });
  // Einmal laden statt für jede Probe den gesamten Test neu zu übersetzen.
  await js('window.piRunde = ' + runde.toString() + '; void 0');
  const start = Date.now(), messungen = [];
  do {
    const i = messungen.length + 1;
    const z = await js('piRunde(' + i + ')');
    // Nur an der Rundengrenze. Heap nach GC als Anhaltspunkt für gehaltene Objekte.
    await seite('HeapProfiler.collectGarbage');
    z.heapBytes = (await seite('Runtime.getHeapUsage')).usedSize;
    z.dom = await seite('Memory.getDOMCounters');
    z.lebendeCanvas = (await lebend(seite, 'HTMLCanvasElement.prototype')).length;
    z.renderer = (await lebend(seite, 'Object.getPrototypeOf(piLabor.c._pi)')).length;
    z.sekunden = +((Date.now() - start) / 1000).toFixed(2);
    // Eine Systempause zwischen zwei Stichproben zählt nicht zur Laufzeit.
    // Dieselbe Runde dauert hier etwa 48 s. Einen langen Aussetzer ausdrücklich
    // melden, statt die vergangene Wanduhrzeit als bestandenen Lauf auszugeben.
    z.rundeSekunden = +(z.sekunden - (messungen.at(-1)?.sekunden ?? 0)).toFixed(2);
    messungen.push(z);
    await schreiben('dauer', { ...system, ...info, minuten, start, messungen, fehler });
    assert.ok(z.rundeSekunden < 120, 'Lange Unterbrechung im Dauerlauf');
    console.log(i, z.sekunden, 's', z.knoten, 'Knoten', z.animationen, 'Animationen', z.bytes, 'Byte', z.heapBytes, 'Heap');
    assert.equal(fehler.length, 0, fehler.join('\n'));
    assert.equal(z.rauch, 1);
    assert.equal(z.wolken, 6);
    assert.equal(z.wetter, 0);
    assert.equal(z.canvas, 3);
    assert.equal(z.lebendeCanvas, 3);
    assert.equal(z.renderer, 1);
    assert.equal(z.bytes, messungen[0].bytes);
    assert.equal(z.takte, messungen[0].takte);
    assert.ok(z.wecker <= messungen[0].wecker + 8 && z.raf <= 2);
    assert.ok(z.knoten <= messungen[0].knoten + 50 && z.animationen <= messungen[0].animationen + 10);
    assert.deepEqual(z.rueckfaelle, []);
  } while (Date.now() - start < minuten * 60000);
  const ende = await abbauen(js, seite);
  await schreiben('dauer', { ...system, ...info, minuten, start, messungen, ende, fehler });
  abgebaut(ende);
}

// Ergänzung zum Belastungstest mit Wechseln. Eine ununterbrochen sichtbare
// Karte wählt ihr Programm selbst. Nur die beiden input_text-Helfer sind lokal.
function alltagStart() {
  const { c } = piLabor;
  const ha = c._hass;
  const states = { ...ha.states };
  let echo = 0, verborgen = document.hidden;
  document.addEventListener('visibilitychange', () => { verborgen ||= document.hidden; });
  const anzeigen = () => {
    c.hass = { ...ha, connected: true, states: { ...states }, async callService(domain, dienst, { entity_id: id, value }) {
      if (domain !== 'input_text' || dienst !== 'set_value' || !Object.hasOwn(states, id))
        throw new Error('Unbekannter Dienst in der lokalen Probe');
      const context = { id: 'sichtprobe-' + (++echo) };
      setTimeout(() => {
        const zeit = new Date().toISOString();
        states[id] = { ...states[id], state: value, context, last_changed: zeit, last_updated: zeit };
        if (c.isConnected) anzeigen();
      }, 25);
      return { context };
    } };
  };
  c._dbgElev = 28;
  c._dbgAz = 180;
  c._dbgWeather = { cond: 'partlycloudy', temp: 8, wind: 8 };
  anzeigen();
  c._applyWeather();
  c._updateSky();
  // Die Messseite hat diese drei Einstiege durch leere Funktionen ersetzt.
  // Weder _step noch die Browserzeit werden in dieser Probe überschrieben.
  for (const name of ['_start', '_startCritters', '_friendPlan']) delete c[name];
  if (c._running || window.foto) throw new Error('Zweite Schleife oder Fotouhr aktiv');
  c._start();
  c._startCritters();
  c._friendPlan();
  const lauf = c._runId;
  window.sichtprobe = () => {
    if (verborgen || !c.isConnected || c._away() || !c._running || lauf !== c._runId || c._errs?.length)
      throw new Error('Sichtbarer Lauf unterbrochen: ' + JSON.stringify(c._errs));
    const root = c.shadowRoot;
    return { lauf, zeit: performance.now(), aktion: c._action ?? null, echo,
      breite: c.clientWidth, hoehe: c.clientHeight, dpr: devicePixelRatio,
      pixel: c._pixelBreite, tasten: c._cfg.large_controls, tiefe: c._cfg.depth,
      knoten: root.querySelectorAll('*').length, animationen: root.getAnimations().length,
      wolken: root.querySelectorAll('.pi-wolke').length, canvas: root.querySelectorAll('canvas').length,
      ...c.rendererStatus() };
  };
}

export async function sichtbar({ minuten, system, schreiben, js, seite, laden, fehler, warte }) {
  const info = await laden('raspberry_pi', { labor: 1 });
  await js('(' + alltagStart.toString() + ')()');
  const start = Date.now(), proben = [];
  for (;;) {
    const z = await js('sichtprobe()');
    z.ms = Date.now() - start;
    z.heapBytes = (await seite('Runtime.getHeapUsage')).usedSize;
    assert.deepEqual([z.breite, z.hoehe, z.dpr, z.pixel, z.tasten, z.tiefe], [1024, 600, 1, 1.07421875, true, true]);
    assert.deepEqual([z.profil, z.wolken, z.canvas, z.bytes], ['raspberry_pi', 6, 3, 30000]);
    assert.deepEqual(z.rueckfaelle, []);
    assert.deepEqual(fehler, []);
    assert.ok(z.ms - (proben.at(-1)?.ms ?? 0) < 45000, 'Lücke in den Echtzeitproben');
    proben.push(z);
    await schreiben('sichtbar', { ...system, ...info, minuten, start, proben, fehler });
    console.log(Math.round(z.ms / 1000), 's, Lauf', z.lauf, z.aktion, z.knoten, 'Knoten');
    if (z.ms >= minuten * 60000 && z.zeit - proben[0].zeit >= minuten * 60000) break;
    await warte(30000);
  }
  await js('piLabor.c.remove()');
}
