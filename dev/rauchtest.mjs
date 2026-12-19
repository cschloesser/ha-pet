// Rauchtest der echten Karte im Browser: node dev/rauchtest.mjs [--zeit <Minuten>] [--karte <Datei>] [--liste <Datei>] [--tour | --pfotenpost] [--erdbeere | --briefkasten | --schatz | --freunde] [--wald] [--flaschenpost | --waldsee] [--garten]
//
// Die Tests unter test/ laden die Karte ohne Browser und legen dafür still, was zeichnet oder die Lebensschleife
// treibt (_build, _loop, _start …). Ein Fehler dort fällt ihnen nicht auf. Dieses Skript lässt die gebaute Karte in
// einem echten Chrome ohne Fenster laufen, in der Vorschau (preview.html) mit beiden Karten an denselben Helfern:
//   1. laden und ein paar Sekunden zusehen,
//   2. alle Knöpfe der Vorschau der Reihe nach drücken, dazu die Knöpfe der Karten selbst,
//   3. die Karten aus- und wieder einhängen,
//   optional mit --tour zusätzlich die Morgentour in Echtzeit mit Touch und Tastatur prüfen,
//   optional mit --freunde alle Freundesgeschichten oder mit --erdbeere nur Pinos Erdbeere mit Tipp, Zuschauen
//   und Tastatur auf beiden Kartengrößen prüfen,
//   optional mit --wald einen Waldspaziergang mit beiden Antworten auf den Specht bis zur Heimkehr verfolgen,
//   optional mit --waldsee das zurückbleibende Spiegelbild, einen Zufallsbesuch und die Flaschenpost bis zur Heimkehr prüfen,
//   optional mit --garten Pika auf beiden Karten von der Aussaat bis zum Marmeladenglas folgen,
//   4. die Seite neu laden, Mittag einstellen und die Uhr des Browsers vorspulen (--zeit, Vorgabe 30 Minuten):
//      Lebensschleife, Besuche und Zeitgeber laufen im Zeitraffer.
// Gemeldet wird jede Ausnahme, jede Fehlermeldung in der Konsole und alles, was die Karte in _errs geschluckt hat;
// dazu, wie viele Knoten und Animationen am Ende übrig sind und wie viele Methoden der Karte gelaufen sind (--liste
// schreibt die, die nie liefen, in eine Datei). Endet mit 1, wenn etwas gefunden wurde, mit 2, wenn der Test nicht
// laufen konnte (kein Chrome, zu altes Node).
//
// Ohne zusätzliche Pakete: Chrome wird über das DevTools-Protokoll gesteuert (WebSocket von Node ab Version 22). Gesucht
// wird Chrome oder Edge an den üblichen Orten; PIKA_CHROME=<Pfad> nennt einen anderen. Die Seite kommt von einem eigenen
// kleinen Server auf einem freien Port, der Browser bekommt ein eigenes, leeres Profil: Die Vorschau auf Port 8765 und
// ihr localStorage bleiben unberührt. --karte <Datei> lädt statt pika-pet-card.js ein anderes Bündel (ein älterer
// Stand, ein Versuch). Das Skript gehört nicht zu `node --test`: Es braucht einen Browser und dauert eine Minute.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name, vorgabe = null) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : vorgabe;
};
const MINUTEN = Number(arg('zeit', '30'));
const KARTE = arg('karte');
const LISTE = arg('liste');
const raus = (code, text) => {
  console.error(text);
  process.exit(code);
};
if (typeof WebSocket !== 'function') raus(2, 'Der Rauchtest braucht Node ab Version 22 (WebSocket).');
if (!(MINUTEN >= 0)) raus(2, `--zeit ${arg('zeit')}: keine Zahl`);
if (KARTE && !fs.existsSync(KARTE)) raus(2, `--karte ${KARTE}: Datei nicht gefunden`);

// ---------- Browser finden ----------
const chrome = () => {
  const env = process.env;
  const orte = [
    env.PIKA_CHROME, arg('chrome'),
    `${env.PROGRAMFILES}\\Google\\Chrome\\Application\\chrome.exe`,
    `${env['PROGRAMFILES(X86)']}\\Google\\Chrome\\Application\\chrome.exe`,
    `${env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
    `${env['PROGRAMFILES(X86)']}\\Microsoft\\Edge\\Application\\msedge.exe`,
    `${env.PROGRAMFILES}\\Microsoft\\Edge\\Application\\msedge.exe`,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ];
  return orte.find((p) => p && fs.existsSync(p)) || null;
};

// ---------- Server: Dateien aus dem Repo, sonst nichts ----------
const TYPEN = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json' };
// Ausgeliefert wird nur, was die Vorschau braucht: Dateien dieser Typen innerhalb des Repos, nichts aus Ordnern oder
// Dateien, die mit einem Punkt beginnen (.git, .claude, .env), und nur an den Browser auf diesem Rechner.
const datei = (req) => {
  if (!/^127\.0\.0\.1:\d+$/.test(req.headers.host || '')) return null;
  let rel;
  try {
    rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  } catch {
    return null;
  }
  // (--karte: das andere Bündel unter einem festen Namen, wo auch immer es liegt)
  if (rel === '/__karte.js' && KARTE) return path.resolve(KARTE);
  const file = path.join(ROOT, rel);
  const innen = path.relative(ROOT, file);
  if (rel.includes('\0') || innen.startsWith('..') || path.isAbsolute(innen) || innen.split(path.sep).some((t) => t.startsWith('.')) || !TYPEN[path.extname(file).toLowerCase()]) return null;
  return file;
};
const server = http.createServer((req, res) => {
  const file = datei(req);
  const nichts = () => {
    res.writeHead(404);
    res.end();
  };
  if (!file) return nichts();
  fs.readFile(file, (err, data) => {
    if (err) return nichts();
    res.writeHead(200, { 'content-type': `${TYPEN[path.extname(file).toLowerCase()]}; charset=utf-8`, 'cache-control': 'no-store' });
    res.end(data);
  });
});

// ---------- DevTools-Protokoll ----------
const verbinde = (url) => new Promise((ja, nein) => {
  const ws = new WebSocket(url);
  let lfd = 0;
  const offen = new Map();
  const lauscher = [];
  let zu = false;
  // Reißt die Verbindung (der Browser ist abgestürzt), scheitert jeder offene und jeder spätere Befehl: Sonst wartete
  // der Lauf für immer auf eine Antwort
  ws.addEventListener('close', () => {
    zu = true;
    for (const o of offen.values()) o.fehl(new Error(`${o.method}: Die Verbindung zum Browser ist weg`));
    offen.clear();
  });
  ws.addEventListener('open', () => ja({
    // Befehl senden → Antwort (sid: an die Seite statt an den Browser)
    ruf: (method, params = {}, sid = undefined) => new Promise((ok, fehl) => {
      if (zu) return fehl(new Error(`${method}: Die Verbindung zum Browser ist weg`));
      const id = ++lfd;
      offen.set(id, { ok, fehl, method });
      ws.send(JSON.stringify({ id, method, params, ...(sid ? { sessionId: sid } : {}) }));
    }),
    bei: (fn) => lauscher.push(fn),
    zu: () => ws.close(),
  }));
  ws.addEventListener('error', () => nein(new Error('Verbindung zum Browser fehlgeschlagen')));
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id) {
      const o = offen.get(m.id);
      offen.delete(m.id);
      if (m.error) o?.fehl(new Error(`${o.method}: ${m.error.message}`));
      else o?.ok(m.result);
    } else for (const fn of lauscher) fn(m);
  });
});
const warte = (ms) => new Promise((r) => { setTimeout(r, ms); });

// ---------- Ablauf ----------
const pfad = chrome();
if (!pfad) raus(2, 'Kein Chrome oder Edge gefunden. PIKA_CHROME=<Pfad zur chrome.exe> nennt einen.');
await new Promise((r) => { server.listen(0, '127.0.0.1', r); });
const port = server.address().port;
const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'pika-rauch-'));
const browser = spawn(pfad, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profil}`, '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--mute-audio', '--window-size=1280,900',
  // (ohne Fenster gilt die Seite sonst als Hintergrund: Zeitgeber liefen dann nur einmal je Sekunde)
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let browserWeg = false;
const beendet = new Promise((r) => {
  browser.on('exit', () => {
    browserWeg = true;
    r();
  });
});
browser.on('error', (e) => {
  server.close();
  raus(2, `Der Browser lässt sich nicht starten (${pfad}): ${e.message}`);
});
// Browser beenden, Server schließen, das Profil löschen (Chrome gibt es erst kurz nach seinem Ende frei)
const aufraeumen = async () => {
  try {
    if (!browserWeg) browser.kill();
  } catch { /* schon weg */ }
  server.close();
  server.closeAllConnections?.();
  await Promise.race([beendet, warte(5000)]);
  for (let i = 0; i < 10; i++) {
    try {
      fs.rmSync(profil, { recursive: true, force: true });
      return;
    } catch {
      await warte(300);
    }
  }
};
// Der ganze Lauf hat eine Frist: Hängt etwas, endet er mit 2 statt nie
const FRIST = setTimeout(async () => {
  await aufraeumen();
  raus(2, 'Der Rauchtest war nach 12 Minuten nicht fertig: abgebrochen');
}, 12 * 60000);
const wsUrl = await new Promise((ja, nein) => {
  let text = '';
  const t = setTimeout(() => nein(new Error(`Der Browser meldet sich nicht (${pfad})`)), 20000);
  browser.stderr.on('data', (d) => {
    text += d;
    const m = text.match(/DevTools listening on (ws:\/\/\S+)/);
    if (m) {
      clearTimeout(t);
      ja(m[1]);
    }
  });
  browser.on('exit', (c) => nein(new Error(`Der Browser endete gleich wieder (Code ${c})`)));
}).catch(async (e) => {
  await aufraeumen();
  raus(2, e.message);
});

const funde = []; // { phase, was }
let phase = 'Laden';
const fund = (was) => funde.push({ phase, was: String(was).slice(0, 400) });
let cdp;
let sid;
try {
  cdp = await verbinde(wsUrl);
  // (die Seite, mit der der Browser gestartet ist: Sie liegt vorn. Eine neu angelegte gälte als Hintergrund.)
  const { targetInfos } = await cdp.ruf('Target.getTargets');
  const targetId = targetInfos.find((t) => t.type === 'page')?.targetId ?? (await cdp.ruf('Target.createTarget', { url: 'about:blank' })).targetId;
  ({ sessionId: sid } = await cdp.ruf('Target.attachToTarget', { targetId, flatten: true }));
} catch (e) {
  await aufraeumen();
  raus(2, e.message);
}
const seite = (method, params) => cdp.ruf(method, params, sid);
let abgelaufen = null; // wird gerufen, wenn die vorgespulte Zeit um ist
cdp.bei((m) => {
  if (m.sessionId !== sid) return;
  if (m.method === 'Runtime.exceptionThrown') {
    const d = m.params.exceptionDetails;
    fund(`Ausnahme: ${d.exception?.description || d.text} (${d.url || ''}:${d.lineNumber})`);
  } else if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'assert')) {
    fund(`console.error: ${m.params.args.map((a) => a.value ?? a.description ?? '').join(' ')}`);
  } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'warning') {
    warnungen.push(m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
  } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !/favicon/.test(m.params.entry.url || '')) {
    fund(`Browser: ${m.params.entry.text} ${m.params.entry.url || ''}`);
  } else if (m.method === 'Page.javascriptDialogOpening') {
    // (ein alert oder confirm hielte die Seite an und damit den Lauf: annehmen und melden)
    fund(`Dialog der Seite: ${m.params.message}`);
    seite('Page.handleJavaScriptDialog', { accept: true }).catch(() => {});
  } else if (m.method === 'Emulation.virtualTimeBudgetExpired') abgelaufen?.();
});
const warnungen = [];
// Ausdruck in der Seite auswerten (darf ein Promise liefern) → Wert
const js = async (expression) => {
  const r = await seite('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(`In der Seite: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
  return r.result.value;
};
// Was die Karten geschluckt haben (_guard → _errs), seit dem letzten Aufruf
const geschluckt = async () => {
  for (const e of await js(`(() => { const out = []; for (const c of document.querySelectorAll('pika-pet-card')) { const E = c._errs || []; const n = c.__rauchN || 0;
    for (const e of E.slice(n)) out.push(e.where + ': ' + e.msg); c.__rauchN = E.length; } return out; })()`)) fund(`_errs: ${e}`);
};
const stand = () => js(`(() => { const cs = [...document.querySelectorAll('pika-pet-card')];
  return { karten: cs.length, knoten: cs.reduce((n, c) => n + (c.shadowRoot ? c.shadowRoot.querySelectorAll('*').length : 0), 0), animationen: cs.reduce((n, c) => n + (c.shadowRoot?.getAnimations?.().length || 0), 0) }; })()`);

let ende = 0;
try {
  for (const d of ['Page', 'Runtime', 'Log', 'Profiler']) await seite(`${d}.enable`);
  await seite('Emulation.setFocusEmulationEnabled', { enabled: true });
  await seite('Page.bringToFront');
  await seite('Profiler.startPreciseCoverage', { callCount: true, detailed: false });

  // Die Vorschau laden und warten, bis beide Karten ausgelegt sind → Knoten und Animationen
  const lade = async (tour = false) => {
    await seite('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    const optionen = [tour === 'pfotenpost' ? 'tour=pfotenpost' : tour && 'tour', KARTE && 'karte=__karte.js'].filter(Boolean).join('&');
    await seite('Page.navigate', { url: `http://127.0.0.1:${port}/preview.html${optionen ? '?' + optionen : ''}` });
    let da = false;
    for (let i = 0; i < 100 && !da; i++) {
      await warte(100);
      da = await js(`(() => { const cs = [...document.querySelectorAll('pika-pet-card')]; return cs.length > 0 && cs.every((c) => c._g && c._hass); })()`).catch(() => false);
    }
    if (!da) throw new Error('Die Karten sind nach 10 s nicht ausgelegt');
    // Das Fenster so hoch wie die Seite: Karten, die nicht im Bild sind, ruhen (wie auf dem Dashboard) und täten nichts
    const hoch = await js('document.documentElement.scrollHeight');
    await seite('Emulation.setDeviceMetricsOverride', { width: 1280, height: Math.max(900, Math.ceil(hoch) + 20), deviceScaleFactor: 1, mobile: false });
    await warte(3000);
    await geschluckt();
    if (await js(`[...document.querySelectorAll('pika-pet-card')].some((c) => c._away())`)) throw new Error('Die Karten halten sich für unsichtbar und ruhen: So prüft der Lauf nichts');
    return stand();
  };
  // Welche Methoden der Karte sind gelaufen? (Name → ja/nein; Methoden heißen _name, gleiche Namen in mehreren Klassen
  // zählen zusammen. Vor jedem Neuladen abholen: Danach gehört die Zählung zur neuen Seite.)
  const M = new Map();
  const deckung = async () => {
    const { result } = await seite('Profiler.takePreciseCoverage');
    for (const sk of result) {
      if (!/pika-pet-card\.js|__karte\.js/.test(sk.url)) continue;
      for (const f of sk.functions) if (/^_[A-Za-z]/.test(f.functionName)) M.set(f.functionName, (M.get(f.functionName) || false) || f.ranges[0].count > 0);
    }
  };

  // 1. Laden
  const anfang = await lade();
  console.log(`Geladen: ${anfang.karten} Karten, ${anfang.knoten} Knoten, ${anfang.animationen} Animationen (${path.basename(pfad)}${KARTE ? `, Bündel ${path.basename(KARTE)}` : ''})`);

  // 2. Knöpfe: erst die der Vorschau, dann die der Karten (in Scheiben, damit keine Auswertung zu lang wird)
  phase = 'Knöpfe';
  const druecke = async (wahl, pause) => {
    await js(`(() => { window.__rauch = { i: 0, bs: ${wahl} }; })()`);
    for (;;) {
      const r = await js(`(async () => { const R = window.__rauch; const t0 = performance.now();
        while (R.i < R.bs.length && performance.now() - t0 < 8000) { const b = R.bs[R.i++]; R.name = (b.textContent || b.title || b.className || '').trim().slice(0, 40);
          try { b.click(); } catch (e) { console.error('Knopf „' + R.name + '“: ' + e.message); } await new Promise((r) => setTimeout(r, ${pause})); }
        return [R.i, R.bs.length]; })()`);
      await geschluckt();
      if (r[0] >= r[1]) return r[1];
    }
  };
  // Das gemeinsame Beet bekommt mit --garten eine frische Seite und Zeit für die Rückmeldung des Helfers.
  const n1 = await druecke(`[...document.querySelectorAll('button')].filter((b) => !b.closest('pika-pet-card, #bar-garten'))`, 60);
  const n2 = await druecke(`[...document.querySelectorAll('pika-pet-card')].flatMap((c) => [...(c.shadowRoot?.querySelectorAll('button') || [])])`, 150);
  await warte(2000);
  await geschluckt();
  console.log(`Knöpfe: ${n1} der Vorschau, ${n2} in den Karten gedrückt`);

  // 3. Aus- und Einhängen (kurz und länger)
  phase = 'Ein- und Aushängen';
  await js(`(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms));
    for (const c of [...document.querySelectorAll('pika-pet-card')]) for (let i = 0; i < 5; i++) {
      const p = c.parentNode; const n = c.nextSibling; c.remove(); await w(i % 2 ? 50 : 400); p.insertBefore(c, n); await w(200); } })()`);
  await warte(1000);
  await geschluckt();
  const mitte = await stand();
  console.log(`Danach: ${mitte.knoten} Knoten, ${mitte.animationen} Animationen`);
  // (gemessen: gut 2400 Knoten nach allen Knöpfen; wächst es weit darüber, bleibt etwas liegen)
  if (mitte.knoten > 4 * Math.max(anfang.knoten, 1500)) fund(`${mitte.knoten} Knoten in den Karten (am Anfang ${anfang.knoten}): Da bleibt etwas liegen`);
  await deckung();

  if (process.argv.includes('--tour')) {
    phase = 'Morgentour';
    const { tourProbe } = await import('./tourprobe.mjs');
    await lade(true);
    try {
      await tourProbe({ js, warte, seite, geschluckt });
    } catch (e) {
      fund(e.message);
    }
    await geschluckt();
    await deckung();
  }

  if (process.argv.includes('--pfotenpost')) {
    phase = 'Pfotenpost';
    const { pfotenProbe } = await import('./tourprobe.mjs');
    await lade('pfotenpost');
    try {
      await pfotenProbe({ js, warte, seite });
    } catch (e) {
      fund(e.message);
    }
    await geschluckt();
    await deckung();
  }

  const alleFreunde = process.argv.includes('--freunde');
  const spiele = [];
  if (alleFreunde || process.argv.includes('--erdbeere')) spiele.push(['erdbeere', 'berryFriend', '.beere-rot, .fr-beerenteller']);
  if (alleFreunde || process.argv.includes('--briefkasten')) spiele.push(['briefkasten', 'mailFriend',
    '.fr-post, .post-blick, .post-reicht, .post-spaeht, .post-staunt, .post-lugt, .post-liest, .post-laechelt']);
  if (alleFreunde || process.argv.includes('--schatz')) spiele.push(['schatz', 'treasureFriend',
    '.fr-fund, .fund-blick, .fund-nase, .fund-buddelt, .fund-schaut, .fund-greift, .fund-faengt, .fund-stolz']);
  if (alleFreunde) spiele.push(
    ['karton', 'boxFriend', '.fr-schachtel, .karton-versteckt, .karton-stimme, .karton-oben, .karton-schlaf'],
    ['rufus', 'shakeFriend', '.rufus-blatt, .rufus-nass, .rufus-tropft, .rufus-schild, .rufus-spritzer'],
  );
  const ausfluege = {
    wald: { ziel: 'button.wald-stamm', klasse: 'im-wald', mit: 'Nochmal!', ohne: 'Kann ich auch!', ende: 'Tschüss, Specht!' },
    waldsee: { ziel: 'button.see-wasser', klasse: 'am-waldsee', mit: 'Ich auch!', ohne: 'Bist du ich?', ende: 'Bis bald!' },
  };
  for (const [ort, a] of Object.entries(ausfluege)) {
    const alle = process.argv.includes('--' + ort);
    let reste = `.auf-ausflug, .${a.klasse}, .${ort}-h, .${ort}-v, .ausflug-busch`;
    if (ort === 'waldsee') reste += ', .see-spiegel, .see-duckt, .see-winkt, .see-seerose, .see-sitz, .see-post, .see-schief, .see-mitlesen, .see-traegt';
    if (alle) spiele.push([ort, ort + 'Ausflug', reste]);
    if (ort === 'waldsee' && (alle || process.argv.includes('--flaschenpost'))) spiele.push([ort, ort + 'Ausflug', reste, 'flaschenpost']);
  }
  if (spiele.length) {
    phase = 'Geschichten';
    await lade();
    for (const [id, aktion, reste, vorgabe] of spiele) {
      const ausflug = ausfluege[id];
      const ziel = ausflug?.ziel ?? `button.fr-${id}`;
      const szene = JSON.stringify({ spiel: id, ziel, aktion, reste, ausflug });
      const durchlauf = async (klein) => {
        const variante = vorgabe ?? (id === 'waldsee' && !klein ? 'verkehrt' : null);
        phase = `${variante || aktion} (${klein ? 'Tastatur' : 'Touch'})`;
        const start = `document.getElementById('${variante || id}')`;
        // Desktop: nur links tippen. Hochformat: beide Tasten erproben.
        const beide = (fn) => js(`[...document.querySelectorAll('pika-pet-card')].map((c, i) => (${fn})(c, ${szene}, ${klein} || i === 0))`);
        await seite('Emulation.setDeviceMetricsOverride', { width: klein ? 360 : 1280, height: klein ? 640 : 800, deviceScaleFactor: 1, mobile: false });
        await js(`${start}.scrollIntoView()`);
        await warte(200);
        if (id === 'waldsee') await beide((c) => {
          const f = c._el.pika.querySelector('.clipw .feet');
          c.__fuesse = { f, ort: f.parentElement, danach: f.nextSibling };
        });
        await js(`${start}.click()`);
        if (id === 'briefkasten') await beide((c) => {
          c.__pfoten = [c._el.pika, c._fr.el].map((el) => el.querySelector('.feet > .ffoot:last-child'));
        });
        // Beim Sprung muss dieselbe Katze sichtbar über den Rand schauen.
        if (id === 'karton') await beide((c) => { c.__katze = c._fr?.el.querySelector('.pk'); });
        // Die Karten ruhen beim Knopf weit oberhalb der Wiese. Der Start muss beide ins Bild holen.
        let ziele;
        for (let n = 0; n < (id === 'waldsee' ? 240 : 180); n++) {
          ziele = await beide((c, { ziel, spiel }) => {
            const el = c.shadowRoot.querySelector(ziel + ':enabled');
            if (!el) return null;
            if (spiel === 'briefkasten' || spiel === 'schatz') {
              const signal = c.shadowRoot.querySelector(spiel === 'briefkasten' ? '.post-bereit .post-fahne path:nth-child(2)' : '.fund-da .pfotensiegel');
              if (!signal) return null;
              const t = el.getBoundingClientRect(), f = signal.getBoundingClientRect();
              if (t.width < 44 || t.height < 44 || f.width <= 0 || f.left + f.width / 2 < t.left || f.left + f.width / 2 > t.right
                || f.top + f.height / 2 < t.top || f.top + f.height / 2 > t.bottom) return null;
            }
            if (spiel === 'waldsee') {
              const spiegel = c._ausflug?.bild;
              if (!spiegel?.matches('.see-spiegel') || !spiegel.getBoundingClientRect().width || getComputedStyle(spiegel).opacity === '0') return null;
              // Im Spiegel liegt die gehobene Pfote tiefer im Bild. Oben
              // stehen noch beide Vorderpfoten auf gleicher Höhe am Steg.
              const abstand = (figur) => {
                const pfoten = [...figur.querySelectorAll('.feet > .ffoot')].map((e) => e.getBoundingClientRect().top);
                return pfoten.length === 2 ? pfoten[1] - pfoten[0] : NaN;
              };
              if (!(abstand(spiegel) > c._g.pH * .1 && Math.abs(abstand(c._el.pika.querySelector('.clipw'))) < 2)) return null;
              if (c._ausflug.variante === 'flaschenpost') {
                const oben = c._el.pika.querySelector('.clipw .fl-blatt');
                const unten = spiegel.querySelector('.fl-blatt');
                const siegel = (blatt) => getComputedStyle(blatt.querySelector('.pfotensiegel')).opacity;
                if (!oben || !unten || siegel(oben) !== '0' || siegel(unten) !== '1') return null;
                const a = oben.getBoundingClientRect(), b = unten.getBoundingClientRect();
                const g = c._ausflug.g, basis = c._el.scene.getBoundingClientRect().bottom - c._H;
                if (a.width < 20 || b.width < 20 || Math.abs(a.left - b.left) > 3
                    || a.bottom > basis + g.weg * g.u + 2 || b.top < basis + g.spiegel * g.u - 2) return null;
              }
            }
            const r = el.getBoundingClientRect();
            const x = r.left + r.width / 2, y = r.top + r.height / 2;
            return c.shadowRoot.elementFromPoint(x, y)?.closest('button') === el ? { x, y } : null;
          });
          if (ziele.every(Boolean)) break;
          await warte(100);
        }
        if (ziele.length !== 2 || !ziele.every(Boolean)) throw new Error('Das Tippziel war nicht auf beiden Karten erreichbar.');
        if (id === 'waldsee') {
          const [a, b] = await beide((c) => c._ausflug.variante);
          if (!a || a !== b || (variante && a !== variante)) throw new Error('Falsche Waldsee-Variante: ' + a + '/' + b);
          console.log(`Waldsee (${klein ? 'Tastatur' : 'Touch'}): ${a}${variante ? '' : ' (Zufall)'}`);
        }
        if (klein) {
          for (const [i, key, code, windowsVirtualKeyCode] of [[0, 'Enter', 'Enter', 13], [1, ' ', 'Space', 32]]) {
            await js(`document.querySelectorAll('pika-pet-card')[${i}].shadowRoot.querySelector('${ziel}:enabled').focus()`);
            // Ein nativer HTML-Knopf wird bei Enter über keypress ausgelöst.
            // Chrome erzeugt das nur, wenn zum Tastendruck das Zeichen mitkommt.
            await seite('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode, text: key === 'Enter' ? '\r' : ' ' });
            await seite('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode });
            if (['briefkasten', 'schatz', 'waldsee'].includes(id) && !await js(`(() => { const c = document.querySelectorAll('pika-pet-card')[${i}]; return c.shadowRoot.activeElement === c._el.pika; })()`)) {
              fund('Der Fokus fehlt nach der Wahl bei Pika.');
            }
          }
        } else {
          await seite('Emulation.setTouchEmulationEnabled', { enabled: true });
          await seite('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [ziele[0]] });
          await warte(60);
          await seite('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        }
        // Die Sprechblasen und das zugehörige Bild erscheinen teils zeitversetzt.
        const text = [], bild = [], abschied = [], bleibt = [];
        for (let n = 0; n < (ausflug ? 350 : 180); n++) {
          const stand = await beide((c, { spiel, ausflug }, tipp) => {
            const sagt = (s, el) => el?.classList.contains('on') && el.textContent === s;
            const p = c._el.pika.classList;
            if (ausflug) {
              const s = c._ausflug;
              if (s?.variante === 'flaschenpost') {
                const passt = s.ort === spiel && !!s.tipp === tipp && c._el.scene.classList.contains(ausflug.klasse)
                  && s.brief?.k.contains('fl-gruss') && !s.taste && (tipp
                    ? s.brief.k.contains('fl-auge') && s.spiegelbrief.k.contains('fl-auge')
                    : s.bild.classList.contains('see-zunge') && s.spiegelbrief.k.contains('fl-grimasse'));
                const abschied = sagt(ausflug.ende, c._el.say) && s.brief?.k.contains('fl-traegt') && s.brief.k.contains('fl-zu');
                return [c._action, sagt(tipp ? 'Kuckuck!' : 'Von unten?', c._el.say), !!passt, !!abschied];
              }
              const passt = s?.ort === spiel && !!s.tipp === tipp && c._el.scene.classList.contains(ausflug.klasse)
                && (spiel !== 'waldsee' || !tipp || s.bild?.classList.contains('see-duckt'));
              let schautNach = false;
              if (s?.sitz && s.ruf.textContent === 'Ich bleib noch!') {
                const r = s.bild.getBoundingClientRect();
                const szene = c._el.scene.getBoundingClientRect();
                // Das Bild sitzt weiter an der alten Stelle, obwohl Pika links davon steht.
                const x = r.left + r.width / 2;
                const oben = c._el.pika.getBoundingClientRect();
                schautNach = Math.abs(x - szene.left - s.g.platz * s.g.u) < 2
                  && x - (oben.left + oben.width / 2) > oben.width * .6 && s.bild.classList.contains('left');
              }
              return [c._action, sagt(tipp ? ausflug.mit : ausflug.ohne, c._el.say), !!passt, sagt(ausflug.ende, c._el.say), schautNach];
            }
            if (spiel === 'erdbeere') return [c._action, sagt('Wir teilen!', tipp ? c._el.say : c._fr?.say),
              p.contains('beere-rot') && c._fr?.el.classList.contains('beere-rot')];
            if (spiel === 'schatz') {
              const dose = c._el.fx.querySelector('.fund-auf.fund-entdeckt.fund-im-maul');
              const sichtbar = dose?.classList.contains('fund-wurf') === tipp && c._fr?.el.classList.contains('fund-stolz')
                && c._fr.mfood.querySelector('.mf-item')?.getBoundingClientRect().width > 0;
              return [c._action, tipp ? sagt('Hier unten!', c._el.say) : sagt('Da drunter!', c._fr?.say), !!sichtbar];
            }
            if (spiel === 'briefkasten') {
              const k = c._el.fx.querySelector(tipp ? '.post-glatt' : '.post-dach');
              const zeichen = k?.querySelector('.pfotensiegel');
              const sichtbar = zeichen?.getBoundingClientRect().width > c._g.pH * .2
                && k.querySelector('.post-griff-p .ffoot') === c.__pfoten[0] && k.querySelector('.post-griff-f .ffoot') === c.__pfoten[1]
                && (tipp ? getComputedStyle(k.querySelector('.post-kritzelei')).opacity === '1' : p.contains('post-lugt') && c._fr.el.classList.contains('post-lugt'));
              return [c._action, sagt(tipp ? 'Das sind wir!' : 'Kurz?!', c._el.say), !!sichtbar];
            }
            if (spiel === 'karton') {
              const katze = c._fr?.el;
              const rand = c._el.fx.querySelector('.fr-schachtel .karton-pfoetchen');
              const sichtbar = katze?.classList.contains(tipp ? 'karton-oben' : 'karton-schlaf')
                && katze.querySelector('.pk') === c.__katze && getComputedStyle(katze).opacity === '1'
                && rand && getComputedStyle(rand).opacity === '1'
                && katze.querySelector('.nose').getBoundingClientRect().bottom < rand.getBoundingClientRect().top;
              return [c._action, sagt(tipp ? 'Erwischt!' : 'Ein Katzenbett!', c._el.say), !!sichtbar];
            }
            return [c._action, sagt(tipp ? 'Hinterm Blatt!' : 'Pitschnass!', c._el.say),
              p.contains(tipp ? 'rufus-blatt' : 'rufus-nass')];
          });
          stand.forEach(([, t, b, a, n], i) => { text[i] ||= t; bild[i] ||= b; abschied[i] ||= a; bleibt[i] ||= n; });
          if (stand.every(([a]) => a !== aktion)) break;
          await warte(100);
        }
        for (const i of [0, 1]) {
          if (!text[i] || !bild[i]) fund(`Karte ${i + 1}: erwartete Reaktion fehlt (Text: ${text[i]}, Bild: ${bild[i]}).`);
          if (ausflug && !abschied[i]) fund(`Karte ${i + 1}: „${ausflug.ende}“ fehlt.`);
          if (variante === 'verkehrt' && !bleibt[i]) fund(`Karte ${i + 1}: Das Spiegelbild blieb beim Abschied nicht am Steg sitzen.`);
        }
        const offen = await beide((c, { ausflug, ziel, aktion, reste }) => {
          if (c._action === aktion || c.shadowRoot.querySelector(ziel + ', ' + reste)) return true;
          if (aktion === 'waldseeAusflug') {
            const { f, ort, danach } = c.__fuesse;
            delete c.__fuesse;
            if (f.parentElement !== ort || f.nextSibling !== danach || f.querySelectorAll('.ffoot').length !== 2) return true;
          }
          if (aktion === 'mailFriend') {
            const ok = [c._el.pika, c._fr?.el].every((el, i) => el?.querySelector('.feet > .ffoot:last-child') === c.__pfoten[i]);
            delete c.__pfoten;
            if (!ok) return true;
          }
          if (ausflug) return !!c._ausflug || c._el.pika.inert || c._el.gifts.inert || !c._running;
          return c._action === 'greetFriend' || !c._fr?.greeted;
        });
        if (offen.some(Boolean)) fund(ausflug ? 'Nach dem Ausflug blieb die Wiese gesperrt oder die Kulisse stehen.' : 'Besuch nach dem Spiel nicht aufgeräumt oder neu begrüßt.');
      };
      for (const klein of id === 'wald' ? [false] : [false, true]) {
        try {
          await durchlauf(klein);
        } catch (e) {
          fund(e.message);
        } finally {
          if (!klein) await seite('Emulation.setTouchEmulationEnabled', { enabled: false });
        }
        await geschluckt();
      }
      console.log(id === 'wald' ? 'Wald: beide Rhythmen und Heimkehr geprüft.' : `${vorgabe || aktion}: Tipp, Zuschauen, Enter und Leertaste mit beiden Kartengrößen geprüft.`);
    }
    await deckung();
  }

  if (process.argv.includes('--garten')) {
    phase = 'Grüner Daumen';
    const { gartenProbe } = await import('./gartenprobe.mjs');
    await lade();
    try {
      await gartenProbe({ js, warte, seite, geschluckt });
    } catch (e) {
      fund(e.message);
    }
    await geschluckt();
    await deckung();
  }

  // 4. Zeitraffer: frisch geladen, Mittag eingestellt (sonst schliefe er, wenn der Test abends läuft). Der Browser
  // spult seine Uhr vor (Date und Zeitgeber), so schnell er rechnen kann. Danach steht die Uhr der Seite: Darum kommt
  // dieser Teil zuletzt, und nach ihm wird in der Seite nur noch gelesen.
  if (MINUTEN > 0) {
    phase = 'Zeitraffer';
    const frisch = await lade();
    if (!await js(`(() => { const b = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Mittag'); b?.click(); return !!b; })()`)) throw new Error('Der Knopf „Mittag“ der Vorschau fehlt');
    await warte(500);
    const t0 = Date.now();
    // (gezählt wird auch, wie oft die Lebensschleife in der Zeit einen Schritt macht: Steht sie, prüft der Zeitraffer wenig)
    await js(`(() => { window.__rauchT = Date.now(); window.__rauchTakt = 0; window.__rauchI = setInterval(() => window.__rauchTakt++, 1000); window.__rauchS = 0;
      for (const c of document.querySelectorAll('pika-pet-card')) { const f = c._step; if (typeof f === 'function') c._step = function (...a) { window.__rauchS++; return f.apply(this, a); }; } })()`);
    const um = new Promise((r) => { abgelaufen = r; });
    await seite('Emulation.setVirtualTimePolicy', { policy: 'advance', budget: MINUTEN * 60000 });
    let frist = null;
    const fertig = await Promise.race([um.then(() => true), new Promise((r) => { frist = setTimeout(() => r(false), 300000); })]);
    clearTimeout(frist);
    if (!fertig) {
      await seite('Emulation.setVirtualTimePolicy', { policy: 'pause', budget: 0 }).catch(() => {});
      fund(`Zeitraffer: ${MINUTEN} Minuten waren nach 5 Minuten Rechenzeit nicht um`);
    }
    await geschluckt();
    // (die Probe: Ist die Uhr der Seite wirklich so weit gelaufen, und liefen ihre Zeitgeber dabei?)
    const lauf = await js('[Date.now() - window.__rauchT, window.__rauchTakt, window.__rauchS]');
    if (fertig && (lauf[0] < MINUTEN * 60000 * 0.9 || lauf[1] < MINUTEN * 60 * 0.9)) fund(`Zeitraffer: Die Uhr der Seite lief nur ${Math.round(lauf[0] / 1000)} s (${lauf[1]} Sekundentakte) statt ${MINUTEN * 60} s`);
    if (fertig && lauf[2] < MINUTEN) fund(`Zeitraffer: Die Lebensschleife machte in ${MINUTEN} Minuten nur ${lauf[2]} Schritte`);
    const schluss = await stand();
    console.log(`Zeitraffer: ${Math.round(lauf[0] / 60000)} Minuten in ${((Date.now() - t0) / 1000).toFixed(1)} s, ${lauf[2]} Schritte der Lebensschleife; Knoten ${frisch.knoten} → ${schluss.knoten}, Animationen ${frisch.animationen} → ${schluss.animationen}`);
    if (schluss.knoten > 4 * Math.max(frisch.knoten, 1500)) fund(`${schluss.knoten} Knoten in den Karten (am Anfang ${frisch.knoten}): Da bleibt etwas liegen`);
    await deckung();
  }

  phase = 'Ende';
  if (M.size) {
    const nie = [...M].filter(([, lief]) => !lief).map(([n]) => n).sort();
    console.log(`Methoden der Karte: ${M.size - nie.length} von ${M.size} sind gelaufen`);
    if (LISTE) {
      fs.writeFileSync(LISTE, `${nie.join('\n')}\n`);
      console.log(`Nie gelaufen: ${nie.length}, Liste in ${LISTE}`);
    }
  }
} catch (e) {
  fund(`Abbruch: ${e.message}`);
  ende = 2;
}
clearTimeout(FRIST);
cdp.zu();
await aufraeumen();

if (warnungen.length) {
  const je = new Map();
  for (const w of warnungen) je.set(w, (je.get(w) || 0) + 1);
  console.log(`Warnungen in der Konsole (${warnungen.length}):`);
  for (const [w, n] of je) console.log(`  ${n}× ${w}`);
}
if (funde.length) {
  console.log(`\n${funde.length} Fund${funde.length === 1 ? '' : 'e'}:`);
  for (const f of funde) console.log(`  [${f.phase}] ${f.was}`);
  process.exitCode = ende || 1;
} else console.log('\nKein Fund.');
