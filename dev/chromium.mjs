// Gemeinsamer lokaler Testbrowser für Rauchtest und Renderer-Vergleich (Node ab 22).
// Eigener Server, leeres Profil und genau eine Seite, keine Verbindung zu Home Assistant.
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
const KARTE = arg('karte');
const raus = (code, text) => {
  console.error(text);
  process.exit(code);
};
if (typeof WebSocket !== 'function') raus(2, 'Der Browserlauf braucht Node ab Version 22 (WebSocket).');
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
  ...(process.argv.includes('--software') ? ['--disable-gpu'] : []),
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
// Ausdruck in der Seite auswerten (darf ein Promise liefern) → Wert
const js = async (expression) => {
  const r = await seite('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(`In der Seite: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
  return r.result.value;
};

const schliessen = async () => {
  cdp.zu();
  await aufraeumen();
};
const frist = (minuten) => setTimeout(async () => {
  await schliessen();
  raus(2, 'Browserlauf nach ' + minuten + ' Minuten abgebrochen');
}, minuten * 60000);

export { arg, KARTE, pfad, port, cdp, sid, seite, js, warte, frist, schliessen };
