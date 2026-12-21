// Lokaler Chromium-Vergleich. Beispiele und Einheiten in docs/raspberry-pi-pruefbericht.md.
// Pro Profil eine neue Seite im selben Browser. Keine Screenshots im Leistungsdurchlauf.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { arg, KARTE, port, cdp, sid, seite, js, warte, frist, schliessen } from './chromium.mjs';
import { Stilspur } from './pi-stilspur.mjs';

const modus = arg('modus', 'leistung');
const referenz = modus === 'leistung' && KARTE;
const buendel = async () => createHash('sha256')
  .update(await fs.readFile(referenz || new URL('../pika-pet-card.js', import.meta.url))).digest('hex');
const minuten = Number(arg('minuten', '31'));
const runden = Number(arg('runden', '1'));
const ab = Number(arg('ab', '1'));
const ziel = path.resolve(arg('ausgabe', path.join(os.tmpdir(), 'pika-vergleich')));
const detail = process.argv.includes('--detail');
const spur = detail || process.argv.includes('--spur');
const leseprobe = arg('szene')?.startsWith('lesen-');
const zustand = process.argv.includes('--zustand');
const ereignisnamen = new Set(['Paint', 'PrePaint', 'RasterTask', 'Layout', 'UpdateLayoutTree', 'FireAnimationFrame',
  'Layerize', 'Commit', 'CompositeLayers', 'DrawFrame', 'UpdateLayer', 'TimerFire', 'MajorGC', 'MinorGC']);
const zeit = frist((['dauer', 'sichtbar'].includes(modus) ? minuten : 0) + 10 * (Number.isFinite(runden) ? runden : 1));
const schreiben = (name, daten) => fs.writeFile(path.join(ziel, name + '.json'), JSON.stringify(daten, null, 2) + '\n');
const start = () => Promise.withResolvers();
const geraet = (deviceScaleFactor = 1, width = 1024, height = 600) =>
  seite('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile: false });
const fehler = [];
let fertig, bereit, werte, ereignisse, spurende, ersteSzene;
let ebenen, ebenenJePunkt, stilspur;
function spurStart() {
  const categories = 'devtools.timeline,blink.user_timing' + (detail
    ? ',disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.invalidationTracking' : '');
  return cdp.ruf('Tracing.start', { categories, options: 'record-as-much-as-possible' });
}
cdp.bei(({ method, params, sessionId }) => {
  if (method === 'Tracing.dataCollected') {
    for (const e of params.value) {
      stilspur?.aufnehmen(e);
      if (e.name?.startsWith('pika-') || ereignisnamen.has(e.name)) {
        const ort = e.name.startsWith('pika-start-') ? { zeit: e.ts, pid: e.pid, tid: e.tid } : null;
        ereignisse.push([e.name, e.ts, e.dur || 0, e.args?.data?.nodeName, e.args?.elementCount, ort]);
      } else if (detail && e.name.endsWith('InvalidationTracking')) {
        const { nodeName, reason, extraData } = e.args?.data || {};
        ereignisse.push(['Invalidierung', e.ts, 0, [nodeName, reason, extraData].join(' · ').slice(0, 130)]);
      }
    }
  }
  if (method === 'Tracing.tracingComplete') spurende.resolve(params);
  if (sessionId !== sid) return;
  if (method === 'LayerTree.layerTreeDidChange') ebenen = params.layers;
  if (method === 'Runtime.exceptionThrown') {
    const d = params.exceptionDetails;
    fehler.push(d.exception?.description || d.text);
  }
  if (method === 'Runtime.consoleAPICalled' && ['error', 'assert', 'warning'].includes(params.type)) {
    fehler.push(params.args.map((x) => x.value ?? x.description).join(' '));
  }
  if (method !== 'Runtime.bindingCalled' || params.name !== '__piMeldung') return;
  const { phase, nummer, szene, ...rest } = JSON.parse(params.payload);
  if (phase === 'ebenen' && ebenen) {
    ebenenJePunkt[rest.punkt] = { gesamt: ebenen.length, mitInhalt: ebenen.filter(e => e.drawsContent).length };
  }
  if (phase === 'regen' && spur && leseprobe) {
    ersteSzene = werte.length;
    spurStart().catch(fertig.reject);
  }
  if (phase === 'fehler') {
    (bereit ?? fertig).reject(new Error(rest.fehler));
    return;
  }
  if (phase === 'bereit') bereit.resolve(rest);
  if (phase === 'fertig') fertig.resolve(rest);
  if (phase === 'start' || phase === 'ende') {
    // Nur an Szenengrenzen. Keine Abfrage der Seite während des Abspielens.
    (werte[nummer] ??= {})[phase] = seite('Performance.getMetrics').then(({ metrics }) =>
      Object.fromEntries(metrics.map((m) => [m.name, m.value])));
    if (phase === 'start') console.log('  ' + szene);
  }
});

async function laden(profil, optionen = {}) {
  fertig = start();
  bereit = 'labor' in optionen ? start() : null;
  werte = [];
  await geraet(['bilder', 'lesebilder', 'gartenbilder', 'schneebilder'].includes(modus) ? Number(arg('dpr', '1')) : 1);
  const url = new URL('/dev/pi-messung.html', 'http://127.0.0.1:' + port);
  url.search = new URLSearchParams({ renderer: profil, ...(referenz ? { original: 1 } : {}), ...optionen });
  await seite('Page.navigate', { url: url.href });
  return (bereit ?? fertig).promise;
}

function zeichnen(nummer) {
  const marker = (name) => ereignisse.find(([n]) => n === 'pika-' + name + '-' + nummer);
  const start = marker('start');
  const a = start?.[1], b = marker('ende')?.[1];
  if (!(b > a)) throw new Error('Messmarken der Chrome-Spur fehlen: ' + nummer);
  const anzahl = {}, mikrosekunden = {}, elemente = {}, ursachen = {}, spitzen = [];
  for (const [name, t, dauer, el, anzahlElemente] of ereignisse) {
    if (t < a || t > b || name.startsWith('pika-')) continue;
    anzahl[name] = (anzahl[name] || 0) + 1;
    if (name === 'UpdateLayoutTree' && anzahlElemente != null)
      anzahl.stilElemente = (anzahl.stilElemente || 0) + anzahlElemente;
    mikrosekunden[name] = (mikrosekunden[name] || 0) + dauer;
    if (detail && name === 'Invalidierung') ursachen[el] = (ursachen[el] || 0) + 1;
    if (detail && dauer > 500) spitzen.push([name, Math.round((t - a) / 1000), dauer, el]);
    if (name === 'Paint' && el) elemente[el] = (elemente[el] || 0) + 1;
  }
  const haeufig = (obj) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, 18);
  return { anzahl, mikrosekunden, lichtPaint: elemente["DIV class='lights'"] || 0, elemente: haeufig(elemente),
    ...(stilspur ? { stil: stilspur.auswerten(start[5], b) } : {}),
    ...(detail ? { ursachen: haeufig(ursachen), spitzen: spitzen.sort((a, b) => b[2] - a[2]).slice(0, 10) } : {}) };
}

async function leistung() {
  const reihe = arg('szene');
  const geschichte = {};
  if (zustand) {
    if (!leseprobe || spur) throw new Error('--zustand nur getrennt von Spuren bei einer Leseprobe verwenden');
    const { zaehler } = await import('./pi-dauer.mjs');
    const { beobachterZaehlen } = await import('./pi-lesen.js');
    await seite('LayerTree.enable');
    await seite('Page.addScriptToEvaluateOnNewDocument', {
      source: '(' + zaehler.toString() + ')();(' + beobachterZaehlen.toString() + ')()',
    });
    geschichte.zustand = 1;
  }
  if (process.argv.includes('--tipp')) geschichte.tipp = 1;
  if (process.argv.includes('--kontrolle')) geschichte.kontrolle = 1;
  const profile = arg('profil') ? [arg('profil')] : ['standard', 'raspberry_pi'];
  // Folgerunden können an bestehende Dateien anschließen. Auch bei einer
  // geraden Startrunde bleibt die Reihenfolge der Profile erhalten.
  if (ab % 2 === 0) profile.reverse();
  for (let i = ab; i < ab + runden; i++, profile.reverse()) {
    for (const profil of profile) {
      console.log('Runde', i, profil);
      ebenenJePunkt = {};
      await seite('Storage.clearDataForOrigin', { origin: 'http://127.0.0.1:' + port, storageTypes: 'local_storage' });
      if (spur) {
        ereignisse = [];
        stilspur = detail && leseprobe ? new Stilspur() : null;
        spurende = start();
        ersteSzene = 0;
        if (!leseprobe) await spurStart();
      }
      const b = await laden(profil, reihe ? { szene: reihe, ...geschichte, ...(i % 2 ? {} : { rueckwaerts: 1 }) } : { zusatz: 1 });
      if (spur) {
        await cdp.ruf('Tracing.end');
        const status = await spurende.promise;
        if (status.dataLossOccurred) throw new Error('Chrome-Spur unvollständig');
      }
      if (fehler.length) throw new Error(fehler.join('\n'));
      if (system.sha256 !== await buendel()) throw new Error('Das Bündel hat sich während des Laufs geändert');
      if (b.aktiv.profil !== profil || b.breite !== 1024 || b.hoehe !== 600 || b.dpr !== 1 ||
          !b.depth || !b.large_controls || b.pixel_aspect !== 1.07421875) {
        throw new Error('Unerwartete Messbedingungen: ' + JSON.stringify(b.aktiv));
      }
      if (!reihe && b.zeilen.length !== 15) throw new Error('Unvollständige Messreihe');
      for (const [n, z] of b.zeilen.entries()) {
        const a = await werte[n].start, e = await werte[n].ende;
        z.msProS = {};
        for (const k of ['TaskDuration', 'LayoutDuration', 'RecalcStyleDuration', 'ScriptDuration', 'ThreadTime', 'ProcessTime']) {
          if (a[k] == null || e[k] == null) continue;
          z.msProS[k] = +((e[k] - a[k]) * 1000 / (e.Timestamp - a.Timestamp)).toFixed(3);
        }
        z.heapBytes = [a.JSHeapUsedSize, e.JSHeapUsedSize];
        z.zaehler = Object.fromEntries(['LayoutCount', 'RecalcStyleCount'].map(k => [k, e[k] - a[k]]));
        if (spur && n >= ersteSzene) z.spur = zeichnen(n);
      }
      const typ = zustand ? 'diagnose' : detail ? 'detail' : spur ? 'spur' : 'frei';
      const name = [reihe || 'szenen', ...Object.keys(geschichte), profil, i, typ].join('-');
      await schreiben(name, { ...system, runde: i, spur, detail, zustand, ...(zustand ? { ebenenJePunkt } : {}), ...b });
      console.table(b.zeilen.map((z) => ({ szene: z.szene, fps: z.fps, p95: z.p95, max: z.max,
        msProS: z.msProS.TaskDuration, ...(z.spur ? { paint: z.spur.anzahl.Paint || 0 } : {}) })));
    }
  }
}

const system = { plattform: os.platform(), cpu: os.cpus()[0].model.trim(), datum: new Date().toISOString(),
  software: process.argv.includes('--software') };
try {
  if (!Number.isSafeInteger(ab) || ab < 1) throw new Error('Ungültige Startrunde');
  if (!Number.isInteger(runden) || runden < 1 || !(minuten > 0) || !Number.isFinite(minuten)) throw new Error('Ungültige Laufzeit');
  await fs.mkdir(ziel, { recursive: true });
  for (const d of ['Runtime', 'Page', 'Performance']) await seite(d + '.enable');
  await seite('Runtime.addBinding', { name: '__piMeldung' });
  await seite('Emulation.setFocusEmulationEnabled', { enabled: true });
  await seite('Page.bringToFront');
  system.sha256 = await buendel();
  system.browser = (await cdp.ruf('Browser.getVersion')).product;
  const { gpu } = await cdp.ruf('SystemInfo.getInfo');
  system.grafik = { geraet: gpu.devices[0]?.deviceString, compositing: gpu.featureStatus?.gpu_compositing,
    raster: gpu.featureStatus?.rasterization, canvas: gpu.featureStatus?.canvas_oop_rasterization ?? 'nicht gemeldet' };
  console.log(system, ziel);
  if (modus === 'leistung') await leistung();
  else {
    const { pruefen } = await import('./pi-labor.mjs');
    await pruefen({ modus, minuten, ziel, system, KARTE, js, seite, warte, laden, schreiben, geraet, fehler,
      zweiter: arg('zweiter'), maske: arg('maske'), vollbild: process.argv.includes('--vollbild') });
  }
  if (fehler.length) throw new Error(fehler.join('\n'));
} finally {
  clearTimeout(zeit);
  await schliessen();
}
