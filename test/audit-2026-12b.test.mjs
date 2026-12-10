// Tests für 0.49.3 (zweiter Durchgang des Audits vom Dezember 2026): Dunst der hinteren Spur ohne Filter auf dem Pika
// und auf den äußeren Hüllen von Maus, Frosch und Schnecke, Rand am Maibaum, nachts zurück über das Einhängen,
// ausgefallene Fensterkontakte, „seit 22. Dezember“ im Urlaub, Vogelhäuschen bei neuer Kartengröße, Tipp auf eine
// Blüte vor dem Vogelhäuschen, Sauger aus den Einstellungen entfernt, _foodDone wächst nicht mehr. node --test
//
// Wie audit-2026-12.test.mjs lädt die Datei das gebaute Bündel mit ein paar Attrappen in node: eigene Uhr (jetzt),
// Zeitgeber, die mit der Uhr laufen (vor), ein fester Zufall (zufall) und Elemente ohne Browser (El). Die Methoden der
// Karte laufen an einer Attrappe (Object.create(Prototyp)); echt ist jeweils, was der Test prüft. Das Einhängen
// (Abschnitt 3) läuft über die Testwelt (welt.mjs) mit dem echten _attach.
//
// Jeder Test hält einen Fehler fest, den es bis 0.49.2 gab. Zum Nachprüfen gegen ein älteres Bündel:
//   git show ec25621:pika-pet-card.js > alt.js   (in der Bash, nicht in der PowerShell)
//   PIKA_BUNDLE=/Pfad/zu/alt.js node --test test/audit-2026-12b.test.mjs
// Stil und Grafik liest die Datei darum aus dem geladenen Bündel (T.STYLES, das HTML von _festRender), nicht aus src/.
// Was gegen 0.49.2 grün bleibt, ist im Namen des Tests mit „(Absicherung)“ gekennzeichnet. „(Gegenprobe)“ / „(Gegenproben)“
// heißt: Das Verhalten galt schon vorher; rot ist der Test gegen 0.49.2 nur über seine Probe am Anfang bzw. die neuen
// Felder der Lage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { welt, ZUSTAND, PLAN } from './welt.mjs';

// (mit PIKA_BUNDLE lebt auch die Karte der Testwelt in diesem Bündel: welt({ alt }))
const ALT = process.env.PIKA_BUNDLE ? fs.readFileSync(process.env.PIKA_BUNDLE, 'utf8') : null;
const src = ALT ?? fs.readFileSync(new URL('../pika-pet-card.js', import.meta.url), 'utf8');
// (Werte aus dem vm-Kontext haben eigene Prototypen: für deepEqual als schlichte Daten; undefined bleibt undefined)
const plain = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

// ---------- die Welt der Karte ----------
let T = null;
const MITTAG = new Date(2026, 6, 14, 14).getTime(); // ein Julinachmittag
let jetzt = MITTAG;
let wecker = []; // { fn, at, aus }: Zeitgeber der Karte, laufen mit vor()
const zufall = { wert: 0.5 }; // Math.random der Karte: fester Wert
class Uhr extends Date {
  constructor(...a) {
    if (a.length) super(...a);
    else super(jetzt);
  }

  static now() {
    return jetzt;
  }
}
const Mathe = Object.create(Math);
Mathe.random = () => zufall.wert;

// Ein Element, soweit die geprüften Wege es anfassen. weg: mit remove() aus dem Bild genommen. kasten: was
// getBoundingClientRect liefert. Formen (querySelectorAll) hat es keine: _a2Zones nimmt dann die Box.
class El {
  constructor(tag = 'div') {
    this.tag = tag;
    this.cls = new Set();
    this.classList = {
      add: (...k) => k.forEach((x) => this.cls.add(x)), remove: (...k) => k.forEach((x) => this.cls.delete(x)),
      contains: (k) => this.cls.has(k), toggle: (k, an) => ((an ?? !this.cls.has(k)) ? this.cls.add(k) : this.cls.delete(k)),
    };
    this.style = {
      setProperty(n, v) {
        this[n] = v;
      },
      removeProperty(n) {
        delete this[n];
      },
    };
    this.dataset = {};
    this.kinder = [];
    this.hoerer = {};
    this.weg = false;
    this.parentElement = null;
    this.offsetLeft = 0;
    this.offsetWidth = 0;
    this.kasten = null;
    this.innerHTML = '';
    this.textContent = '';
  }

  set className(v) {
    this.cls = new Set(String(v).split(/\s+/).filter(Boolean));
  }

  get className() {
    return [...this.cls].join(' ');
  }

  get isConnected() {
    return !this.weg;
  }

  querySelector() {
    return (this.unter ??= new El());
  }

  querySelectorAll() {
    return [];
  }

  appendChild(k) {
    this.kinder.push(k);
    k.parentElement = this;
    return k;
  }

  remove() {
    this.weg = true;
  }

  setAttribute() {}

  addEventListener(k, f) {
    this.hoerer[k] = f;
  }

  getBoundingClientRect() {
    return this.kasten ?? { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
  }

  animate() {
    return { cancel() {}, finish() {}, pause() {}, finished: new Promise(() => {}) };
  }
}
const rechteck = (l, t, w, h) => ({ left: l, top: t, right: l + w, bottom: t + h, width: w, height: h });

const DOK = { hidden: false, addEventListener() {}, removeEventListener() {}, createElement: (tag) => new El(tag) };
vm.runInNewContext(src, {
  window: { matchMedia: () => ({ matches: false }), customCards: [] },
  document: DOK,
  HTMLElement: class {},
  customElements: { get: () => null, define() {} },
  console: { info() {}, log() {}, warn() {}, debug() {} },
  setTimeout: (fn, ms) => {
    const w = { fn, at: jetzt + Math.max(0, Number(ms) || 0), aus: false };
    wecker.push(w);
    return w;
  },
  clearTimeout: (w) => {
    if (w && typeof w === 'object') w.aus = true;
  },
  setInterval: () => 0, clearInterval() {}, queueMicrotask, Date: Uhr, Math: Mathe, JSON, Promise, Intl, AbortController, performance,
  // Die Ebene (z-index) steht bei Schätzen am Element (_a2FeederScene), bei Blumen im Stil (.flower): wie im Browser
  // liefert getComputedStyle beides.
  getComputedStyle: (el) => ({
    transform: el.style.transform ?? 'none', pointerEvents: 'auto',
    zIndex: el.style.zIndex ?? (el.cls.has('flower') ? String(blumenEbene()) : 'auto'),
  }),
  __pikaTest: (x) => (T = x),
}, { filename: 'pika-pet-card.js' });
const P = T.PikaPetCard.prototype;

// Zeitgeber, die gerade gestellt sind (nicht gelöscht, nicht abgelaufen)
const offen = () => wecker.filter((w) => !w.aus);
// Promise-Ketten zu Ende laufen lassen
const atmen = () => new Promise((r) => { setImmediate(r); });
// Uhr um ms vorstellen und alle Zeitgeber laufen lassen, die bis dahin fällig sind (der Reihe nach)
const vor = async (ms = 0) => {
  const ziel = jetzt + ms;
  for (;;) {
    await atmen();
    wecker = wecker.filter((w) => !w.aus);
    let h = null;
    for (const w of wecker) if (w.at <= ziel && (!h || w.at < h.at)) h = w;
    if (!h) break;
    h.aus = true;
    jetzt = Math.max(jetzt, h.at);
    h.fn();
  }
  jetzt = ziel;
  await atmen();
};

// ---------- Karte ohne Szene ----------
const leer = () => {};
// Geometrie wie _layout bei 600 × 248 (Hügel). Jede Karte beginnt mit leerer Uhr: keine Zeitgeber, Zufall 0,5.
// _el legt an, wonach gefragt wird; was der Test ausdrücklich setzt (auch null: _el.fen), bleibt so.
const karte = (felder = {}, start = MITTAG) => {
  jetzt = start;
  wecker = [];
  zufall.wert = 0.5;
  const c = Object.create(P);
  Object.assign(c, {
    _el: new Proxy({}, { get: (t, k) => (k in t ? t[k] : (t[k] = new El())) }),
    _cfg: { depth: true, gifts: true, signals: {} }, _W: 600, _H: 248, _Hs: 248, _x: 300, _dir: 1, _lift: 0, _lane: 0, _arealKey: 'huegel',
    _g: { gy: 210, pW: 119, pH: 99, hayL: 182, hayR: 222, hay: 202, stash: true, home: 96, xR: 546, fMin: 0.43, fMax: 0.72,
      rock: { l: 441, w: 150, ku: 1.5, cx: 516, top0: 135 }, hole: { l: 70, r: 121, cx: 96, top: 161, lip: 205 }, bur: { l: -9, base: 114, u: 1.79 } },
    _ac: new AbortController(), _attached: true, _asleep: false, _inside: false, _action: null, _next: null,
    _wx: {}, _wind: 0, _windDir: 1, _flowers: [], _foods: [],
    _away: () => false, _haNow: () => jetzt, _urlaubFern: () => false, _urlaubOn: () => false,
    ...felder,
  });
  return c;
};

// ---------- Stil des Bündels ----------

// Das Stylesheet ohne Kommentare (die neuen Kommentare nennen .br, .mf und .cf beim Namen) als Liste von Regeln:
// { sel: [Selektoren], body }. Verschachteltes (@media, @keyframes) zählt mit seinen inneren Regeln.
const STIL = T.STYLES.replace(/\/\*[\s\S]*?\*\//g, '');
const REGELN = [...STIL.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
  sel: m[1].split(',').map((s) => s.trim().replace(/\s+/g, ' ')),
  body: m[2].trim().replace(/\s+/g, ' '),
}));
// Die Regeln, in deren Selektorliste sel genau so steht
const regeln = (sel) => REGELN.filter((r) => r.sel.includes(sel));
// Genau eine Regel mit sel (stehen mehrere da: genau eine, deren Rumpf auf mit passt) → ihr Rumpf
const rumpf = (sel, mit = null) => {
  const R = regeln(sel).filter((r) => !mit || mit.test(r.body));
  assert.equal(R.length, 1, `genau eine Regel für „${sel}“${mit ? ` mit ${mit}` : ''} (gefunden: ${R.length})`);
  return R[0].body;
};
// Setzt der Rumpf filter (nicht transition: filter)?
const filtert = (body) => /(^|;)\s*filter\s*:/.test(body);
// Regeln mit filter, deren Selektor auf pred passt → „Selektor { Rumpf }“
const filterRegeln = (pred) => REGELN.filter((r) => filtert(r.body) && r.sel.some(pred)).map((r) => `${r.sel.join(', ')} { ${r.body} }`);
const DUNST = 'filter: saturate(.85) brightness(1.05);';
// Die Ebene der Blumen (.flower im Stil)
function blumenEbene() {
  const m = /(^|;)\s*z-index:\s*(-?\d+)\s*;/.exec(rumpf('.flower', /z-index/));
  assert.ok(m, 'z-index der Blume steht im Stil');
  return Number(m[2]);
}

// ---------- 1. Dunst der hinteren Spur ----------

// Die Tagesfarben des Fells, wie sie im Bündel stehen (PK_FILL in src/grafik/pika.js)
const FELL = (() => {
  const m = /\bPK_FILL = \{([^}]*)\}/.exec(src);
  assert.ok(m, 'PK_FILL steht im Bündel');
  return Object.fromEntries([...m[1].matchAll(/(\w+):\s*["'](#[0-9a-fA-F]{6})["']/g)].map((x) => [x[1], x[2]]));
})();
// Nachrechnung, unabhängig von PK_DIM: erst Helligkeit × b, dann Sättigung s um die Luminanz, auf 0–255 begrenzt
const dunst = (hex, b, s) => {
  const [r, g, bl] = [hex.slice(1, 3), hex.slice(3, 5), hex.slice(5, 7)].map((h) => Number.parseInt(h, 16) * b);
  const lum = 0.213 * r + 0.715 * g + 0.072 * bl;
  const kanal = (v) => Math.round(Math.min(255, Math.max(0, lum + (v - lum) * s))).toString(16).padStart(2, '0');
  return `#${kanal(r)}${kanal(g)}${kanal(bl)}`;
};

test('Dunst der hinteren Spur am Pika: kein Filter mehr auf seiner inneren Hülle (.br), die Fellfarben sind ausgerechnet (Helligkeit 1,05, Sättigung 0,85)', () => {
  // Bis 0.49.2: .day:not(.overcast) .pika.lane1 .br { filter: … }. Safari schneidet am Filter ab, was über die Box malt.
  // (die Regel des Freunds, .friend.lane1 .br in stil/pino.js, bleibt bewusst)
  assert.deepEqual(filterRegeln((s) => /\.lane1 \.br$/.test(s) && !s.includes('.friend')), [], 'keine filter-Regel für .lane1 .br des Pikas');
  assert.deepEqual(filterRegeln((s) => /\.pika\b.* \.br$/.test(s)), [], 'gar kein Filter auf .br des Pikas');
  // Stattdessen die Fellfarben, wie beim Nachtlicht
  const body = rumpf('.day:not(.overcast) .pika.lane1 .pk');
  assert.ok(!filtert(body), 'auch auf .pk kein Filter');
  const farben = Object.fromEntries([...body.matchAll(/--pk-(\w+):\s*(#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));
  // Die Tagesfarben: zehn, darunter das Weiß der Zipfelmütze (nur dort greift die Grenze 255)
  assert.equal(Object.keys(FELL).length, 10);
  assert.deepEqual([FELL.fu1, FELL.fu2, FELL.cpw], ['#d0ad8d', '#b08a68', '#ffffff']);
  assert.deepEqual(Object.keys(farben).sort(), Object.keys(FELL).sort(), 'jede Fellfarbe ist gesetzt');
  // von Hand gerechnet: fu1 #d0ad8d → 218,4 | 181,65 | 148,05, Luminanz 187,06 → 213,7 | 182,5 | 153,9
  assert.equal(farben.fu1, '#d6b69a');
  assert.equal(dunst('#d0ad8d', 1.05, 0.85), '#d6b69a', 'die Nachrechnung rechnet wie von Hand');
  // Weiß wird nicht heller als Weiß
  assert.equal(farben.cpw, '#ffffff');
  for (const [k, hex] of Object.entries(FELL)) assert.equal(farben[k], dunst(hex, 1.05, 0.85), `--pk-${k} aus ${hex}`);
  // … und es ist wirklich heller und blasser als am Tag (fu2: jeder Kanal näher an der helleren Luminanz)
  assert.notEqual(farben.fu2, FELL.fu2);
  // Gegenprobe der Nachrechnung an einer Regel, die es schon gab: nachts 0,8 und 0,85
  const nachts = Object.fromEntries([...rumpf('.night .pika .pk').matchAll(/--pk-(\w+):\s*(#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));
  for (const [k, hex] of Object.entries(FELL)) assert.equal(nachts[k], dunst(hex, 0.8, 0.85), `nachts --pk-${k}`);
});

test('Dunst der hinteren Spur am Zubehör: Schal, Hüte, Milchschaum und Tasse bekommen am Tag den Filter, den bis 0.49.2 die Hülle trug', () => {
  // Das Zubehör, wie es nachts gedimmt wird (PK_ACC): dieselbe Liste gilt für den Dunst
  const nachts = regeln('.night .pika .scarf');
  assert.equal(nachts.length, 1);
  const teile = nachts[0].sel.map((s) => {
    assert.ok(s.startsWith('.night .pika '), s);
    return s.slice('.night .pika '.length);
  });
  assert.deepEqual(teile, ['.scarf', '.hats', '.cfoam', '.cup > g > g > :not(.cps)']);
  const R = regeln('.day:not(.overcast) .pika.lane1 .scarf');
  assert.equal(R.length, 1, 'die Regel für das Zubehör auf der hinteren Spur gibt es');
  assert.deepEqual(R[0].sel, teile.map((s) => `.day:not(.overcast) .pika.lane1 ${s}`));
  assert.equal(R[0].body, DUNST);
  // (und sie blenden über: transition: filter steht für das Zubehör schon da)
  assert.match(rumpf('.pika .scarf'), /transition: filter 1s/);
});

test('Dunst bei Maus, Frosch und Schnecke: auf der äußeren Hülle (.mw, .cw) statt auf .mf und .cf, bei tiefer Sonne zusammen mit dem Lichtfilter in einer Regel', () => {
  // Bis 0.49.2: .day:not(.overcast) .lane1 .mf, … .lane1 .cf { filter: … } (Box so groß wie die Grafik)
  assert.deepEqual(filterRegeln((s) => /\.lane1 \.(mf|cf)$/.test(s)), [], 'kein Filter mehr auf den inneren Hüllen');
  assert.deepEqual(filterRegeln((s) => /(^| )\.(mf|cf)$/.test(s)), [], 'auch sonst keiner auf .mf und .cf');
  // neu: auf den Hüllen mit Rand
  const R = regeln('.day:not(.overcast) .lane1 .mw');
  assert.equal(R.length, 1, 'die Regel für .mw auf der hinteren Spur gibt es');
  assert.deepEqual(R[0].sel, ['.day:not(.overcast) .lane1 .mw', '.day:not(.overcast) .lane1 .cw']);
  assert.equal(R[0].body, DUNST);
  // Das Licht der Dämmerung liegt auf denselben Hüllen (.shade .mw, .shade .cw): Eine filter-Regel ersetzt die
  // andere, darum stehen bei tiefer Sonne beide Filter zusammen in einer dritten
  const licht = /^filter: (.+);$/.exec(rumpf('.shade .mw'));
  assert.ok(licht, 'der Lichtfilter der Dämmerung');
  assert.ok(regeln('.shade .mw')[0].sel.includes('.shade .cw'));
  const B = regeln('.shade.day:not(.overcast) .lane1 .mw');
  assert.equal(B.length, 1, 'die Regel für Licht und Dunst zusammen gibt es');
  assert.deepEqual(B[0].sel, ['.shade.day:not(.overcast) .lane1 .mw', '.shade.day:not(.overcast) .lane1 .cw']);
  assert.equal(B[0].body, `filter: ${licht[1]} saturate(.85) brightness(1.05);`);
  // Mehr filter-Regeln gibt es für die beiden Hüllen nicht (eine vierte könnte eine der drei verdrängen)
  assert.equal(filterRegeln((s) => /(^| )\.(mw|cw)$/.test(s)).length, 3);
});

// Rand links und rechts einer Hülle (Variable name) bei Kartenhöhe H, aus dem Stil gerechnet: max(<fest>px, calc(var(<breite>) * <k>))
const randBei = (body, name, breite, H) => {
  const m = new RegExp(`(^|;)\\s*${name}: max\\((\\d+)px, calc\\(var\\(${breite}\\) \\* (\\.\\d+)\\)\\);`).exec(body);
  assert.ok(m, body);
  return { fest: Number(m[2]), k: Number(m[3]), px: (w) => Math.max(Number(m[2]), w(H) * Number(m[3])) };
};

test('Frosch und Schnecke: Die Hülle .cw hat links und rechts mindestens 11 px Rand, der mit der Karte wächst, und steht um genau so viel weiter links', () => {
  const body = rumpf('.cw', /padding/);
  assert.match(body, /(^|;)\s*padding: 10px var\(--cr\) 6px;/, body);
  assert.match(body, /(^|;)\s*left: calc\(var\(--cw\) \* -\.5 - var\(--cr\)\);/, 'die Grafik bleibt, wo sie war');
  assert.match(body, /(^|;)\s*width: var\(--cw\);/);
  // --cw ist 0,13 × Kartenhöhe (Frosch). Das gestreckte Bein ragt rund 0,044 × H über die Grafik (Review von 0.49.3:
  // bei 248 px 10,8 px, bei 360 px 15,6 px); bis 0.49.2 waren es feste 8 px, in der ersten Fassung von 0.49.3 feste 11.
  const cw = (H) => H * 0.13;
  for (const H of [184, 248, 300, 360, 500]) {
    const R = randBei(body, '--cr', '--cw', H);
    assert.equal(R.fest, 11);
    assert.ok(R.px(cw) >= 0.044 * H, `Kartenhöhe ${H}: Rand ${R.px(cw).toFixed(1)} px, Bein ${(0.044 * H).toFixed(1)} px`);
  }
});

test('Maus: Die Hülle .mw hat links und rechts mindestens 8 px Rand, der mit der Karte wächst', () => {
  const body = rumpf('.mouse .mw', /padding/);
  assert.match(body, /(^|;)\s*padding: 10px var\(--mr\) 6px;/, body);
  assert.match(body, /(^|;)\s*left: calc\(var\(--mw\) \* -\.5 - var\(--mr\)\);/, 'die Grafik bleibt, wo sie war');
  // --mw ist 0,15 × Kartenhöhe. Der Schwanz ragt rund 0,0255 × H hinaus (Review: bei 248 px 6,3 px, 1,7 px Luft zu 8 px)
  const mw = (H) => H * 0.15;
  for (const H of [184, 248, 315, 400, 500]) {
    const R = randBei(body, '--mr', '--mw', H);
    assert.equal(R.fest, 8);
    assert.ok(R.px(mw) >= 0.0255 * H, `Kartenhöhe ${H}: Rand ${R.px(mw).toFixed(1)} px, Schwanz ${(0.0255 * H).toFixed(1)} px`);
  }
});

// ---------- 2. Maibaum ----------

// Die Karte zeichnet die Festdeko (echtes _festRender) → das HTML der Schicht hinter dem Bau
const festHinten = (fest, felder = {}) => {
  const c = karte({ _fest: fest, _festEls: { back: new El(), on: new El(), front: new El() }, _boteLayout: leer, _keyTap: leer, ...felder });
  c._festRender();
  return c._festEls.back.innerHTML;
};
// Zahlen einer Angabe wie „8.4 6.1 10.7 13.8“
const zahlen = (s) => s.trim().split(/[\s,]+/).filter(Boolean).map(Number);

test('Maibaum: Das <svg> trägt einen Rand von 34 Einheiten links und rechts und 5 unten, wie randStil ihn rechnet', () => {
  const html = festHinten({ maibaum: true });
  const m = /<div class="fi fmai" style="[^"]*"><svg class="b" viewBox="0 0 (\d+) (\d+)" aria-hidden="true"(?: style="([^"]*)")?>/.exec(html);
  assert.ok(m, 'der Maibaum steht hinter dem Bau');
  assert.deepEqual([m[1], m[2]], ['40', '160']);
  // 34 von 40 Einheiten sind 85 % der Breite der Hülle, 5 von 40 sind 12,5 % (Prozent zählen auch unten von der Breite)
  const soll = 'box-sizing:content-box;padding:0% 85% 12.5% 85%;margin:0 -85% -12.5% -85%';
  assert.equal(m[3], soll, 'bis 0.49.2 ohne Rand: Safari schnitt die Bänder im Licht der Dämmerung an der Box ab');
  assert.equal(T.randStil({ l: 34, r: 34, b: 5 }, 40), soll);
  // bei Ostwind (gespiegelte Bänder) derselbe Rand
  assert.ok(festHinten({ maibaum: true }, { _windDir: -1 }).includes(`--wd:-1"><svg class="b" viewBox="0 0 40 160" aria-hidden="true" style="${soll}">`));
  // andere Festdeko hinter dem Bau bekommt ihn nicht untergeschoben
  assert.equal(festHinten({}), '');
});

test('Maibaum: Der Rand reicht für das längste Band, auch im Schwung und bei Ostwind gespiegelt, und für den Stamm im Boden', () => {
  const html = festHinten({ maibaum: true });
  const stil = /<svg class="b" viewBox="0 0 40 160" aria-hidden="true" style="box-sizing:content-box;padding:([\d.]+)% ([\d.]+)% ([\d.]+)% ([\d.]+)%;/.exec(html);
  assert.ok(stil, 'der Rand steht am <svg>');
  // Rand in Einheiten der Grafik (viewBox 40 breit)
  const [oben, rechts, unten, links] = stil.slice(1, 5).map((p) => (Number(p) * 40) / 100);
  assert.deepEqual([oben, rechts, unten, links], [0, 34, 5, 34]);
  // Die Bänder: M x y, dann q (Kontrollpunkt, Schritt) und zweimal t (Schritt). Das Ende liegt bei x + Summe der Schritte.
  const baender = [...html.matchAll(/<path class="rb"[^>]*? d="([^"]+)" stroke="[^"]+" stroke-width="([\d.]+)"/g)].map((b) => {
    let [x, y] = [0, 0];
    for (const [, art, rest] of b[1].matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
      const n = zahlen(rest);
      if (art === 'M') [x, y] = n;
      else if (art === 'q') [x, y] = [x + n[2], y + n[3]];
      else if (art === 't') [x, y] = [x + n[0], y + n[1]];
      else assert.fail(`unbekannter Schritt ${art} im Band`);
    }
    return { x, y, dick: Number(b[2]) };
  });
  assert.equal(baender.length, 6, 'sechs Bänder');
  const ende = Math.max(...baender.map((b) => b.x));
  assert.ok(Math.abs(ende - 66) < 0.05, `das längste Band endet bei x 66 (${ende})`);
  // in Ruhe: 4 Einheiten Reserve für den Schwung, rechts und (um die Stammmitte x 20 gespiegelt) links
  assert.ok(ende <= 40 + rechts - 4, `rechts: ${ende} ≤ ${40 + rechts - 4}`);
  assert.ok(40 - ende >= -links + 4, `links gespiegelt: ${40 - ende} ≥ ${-links + 4}`);
  // im Schwung: Die Bänder drehen und scheren um den Kranz (20 | 46), die Gruppe spiegelt um dieselbe Achse
  assert.match(rumpf('.fmai .rb', /transform-origin/), /transform-origin: 20px 46px;/);
  assert.match(rumpf('.fmai .rd'), /transform-origin: 20px 46px; transform: scaleX\(var\(--wd, 1\)\);/);
  const k = /@keyframes frib \{ from \{ transform: rotate\((-?[\d.]+)deg\) skewY\((-?[\d.]+)deg\); \} to \{ transform: rotate\((-?[\d.]+)deg\) skewY\((-?[\d.]+)deg\); \} \}/.exec(STIL);
  assert.ok(k, 'das Wehen der Bänder steht im Stil');
  const grad = (g) => (Number(g) * Math.PI) / 180;
  let weit = 0;
  for (const b of baender) {
    for (const [dreh, scher] of [[k[1], k[2]], [k[3], k[4]]]) {
      // rotate(a) skewY(s): erst scheren (y wächst mit x), dann drehen
      const [dx, dy] = [b.x - 20, b.y - 46];
      const x = 20 + dx * Math.cos(grad(dreh)) - (dy + dx * Math.tan(grad(scher))) * Math.sin(grad(dreh));
      weit = Math.max(weit, x + b.dick / 2);
    }
  }
  assert.ok(weit > ende, 'im Schwung reicht das Band weiter als in Ruhe');
  assert.ok(weit <= 40 + rechts, `im Schwung rechts: ${weit.toFixed(2)} ≤ ${40 + rechts}`);
  assert.ok(40 - weit >= -links, `im Schwung links: ${(40 - weit).toFixed(2)} ≥ ${-links}`);
  // Der Stamm steckt im Boden: bis y 164 samt halber Kontur
  const stamm = /<rect x="18\.3" y="([\d.]+)" width="3\.4" height="([\d.]+)"[^>]*stroke-width="([\d.]+)"/.exec(html);
  assert.ok(stamm);
  const fuss = Number(stamm[1]) + Number(stamm[2]) + Number(stamm[3]) / 2;
  assert.ok(fuss > 160 && fuss <= 160 + unten, `unten: ${fuss} ≤ ${160 + unten}`);
});

// ---------- 3. Nachts zurück über das Einhängen (_attach) ----------

// Ein Wandtablet in der Testwelt: echtes _attach und _detach, die Uhr der Welt. ruf: was die Karte beim Einhängen
// rief. Schlafenszeit ist, wenn S.nacht gilt (echt: siehe den Test mit der echten Uhr).
const tablet = async ({ start = new Date(2026, 10, 21, 20).getTime(), echt = false } = {}) => {
  const W = welt({ start, alt: ALT });
  W.ha.setze(PLAN, W.T.planSer(W.T.planBlank(start)), 'test', { max: 255 });
  W.ha.setze(ZUSTAND, W.T.serialize(W.T.freshStats(start)), 'test', { max: 100 });
  const K = W.karte('Tablet', {}, { alt: !!ALT });
  await W.vor(1000);
  const c = K.c;
  // (nur, was _attach selbst ruft: Gleich danach setzt HA ein neues hass, das den Himmel ohnehin neu zeichnet)
  const ruf = [];
  const S = { nacht: false };
  let drin = false;
  const einhaengen = Object.getPrototypeOf(c)._attach;
  Object.assign(c, {
    _attach() {
      drin = true;
      try {
        return einhaengen.call(this);
      } finally {
        drin = false;
      }
    },
    _revealPending: () => drin && ruf.push('reveal'),
    _updateSky: () => drin && ruf.push('sky'),
  });
  if (echt) {
    // die echte Uhr der Karte (sleep_start 21:00, sleep_end 07:00) und das echte _sleepNow; still ist nur, was zeichnet
    delete c._sleepTime;
    const schlaf = Object.getPrototypeOf(c)._sleepNow;
    Object.assign(c, {
      _giftScene: leer, _pose: leer, _bedMark: leer, _pikaZ: leer, _bubbleRefit: leer,
      _sleepNow(an) {
        ruf.push(`sleepNow ${an}`);
        return schlaf.call(this, an);
      },
    });
  } else {
    Object.assign(c, {
      _sleepTime: () => S.nacht,
      _sleepNow(an) {
        ruf.push(`sleepNow ${an}`);
        this._asleep = an;
      },
    });
  }
  return { W, K, c, ruf, S };
};

test('Nachts zurück über das Einhängen: Abends abgehängt und nach Schlafenszeit wieder eingehängt, liegt er sofort im Bett (echte Uhr, echtes _sleepNow)', async () => {
  const { W, K, c, ruf } = await tablet({ echt: true });
  c._g = { home: 96, pW: 119, pH: 99, gy: 210 };
  c._x = 300;
  assert.equal(c._sleepTime(), false, 'Vorbedingung: 20 Uhr, er ist wach');
  // ein Häufchen war vorgemerkt
  c._next = 'poop';
  K.abhaengen();
  await W.vor(3 * 36e5);
  assert.equal(c._sleepTime(), true, 'Vorbedingung: 23 Uhr, Schlafenszeit');
  assert.deepEqual(ruf, [], 'abgehängt geschieht nichts');
  K.einhaengen();
  assert.equal(c._asleep, true, 'bis 0.49.2 stand er noch, wo er abends war, und ging erst jetzt schlafen');
  assert.equal(c._inside, true);
  assert.equal(c._x, 96, 'im Bau (_g.home)');
  assert.deepEqual([c._lift, c._lane], [0, 0]);
  assert.equal(c._next, null, 'das vorgemerkte Häufchen ist weg');
  // was fällig war, liegt da (_revealPending), dann schläft er, dann der Himmel
  assert.deepEqual(ruf, ['reveal', 'sleepNow true', 'sky']);
  await W.vor(2000);
  W.pruefe();
});

test('Nachts zurück über das Einhängen: nur nach mehr als 30 s Trennung, und nur das vorgemerkte Häufchen verfällt', async () => {
  // genau 30 s: nichts (ein kurzer Wechsel der Ansicht; er geht gleich von selbst schlafen)
  {
    const { W, K, c, ruf, S } = await tablet();
    K.abhaengen();
    S.nacht = true;
    await W.vor(30000);
    K.einhaengen();
    assert.deepEqual(ruf, [], '30 s');
    assert.ok(!c._asleep);
    // … derselbe Wechsel noch einmal, 1 ms länger
    K.abhaengen();
    await W.vor(30001);
    c._next = 'eatFood';
    K.einhaengen();
    assert.deepEqual(ruf, ['reveal', 'sleepNow true', 'sky'], '30 s und 1 ms');
    assert.equal(c._asleep, true);
    assert.equal(c._next, 'eatFood', 'anderes Vorgemerktes bleibt');
    await W.vor(1000);
  }
  // das vorgemerkte Häufchen verfällt auch hier
  {
    const { W, K, c, ruf, S } = await tablet();
    K.abhaengen();
    S.nacht = true;
    await W.vor(10 * 6e4);
    c._next = 'poop';
    K.einhaengen();
    assert.equal(c._next, null);
    assert.deepEqual(ruf, ['reveal', 'sleepNow true', 'sky']);
  }
});

test('Nachts zurück über das Einhängen (Gegenproben): tagsüber, verreist, schon schlafend, nicht zu sehen oder ohne ausgelegte Szene geschieht beim Einhängen nichts', async () => {
  // Erst die Probe, dass der Aufbau überhaupt auslöst (sonst wären die Gegenproben leer)
  {
    const { W, K, ruf, S } = await tablet();
    K.abhaengen();
    S.nacht = true;
    await W.vor(36e5);
    K.einhaengen();
    assert.deepEqual(ruf, ['reveal', 'sleepNow true', 'sky'], 'Probe: nachts, wach, zu sehen');
  }
  const probe = async (wie, was) => {
    const X = await tablet();
    X.K.abhaengen();
    X.S.nacht = true;
    await X.W.vor(36e5);
    X.c._next = 'poop';
    await wie(X);
    assert.deepEqual(X.ruf, [], was);
    assert.equal(X.c._next, 'poop', `${was}: Vorgemerktes bleibt`);
    return X;
  };
  // tagsüber
  await probe(({ K, S }) => {
    S.nacht = false;
    K.einhaengen();
  }, 'tagsüber');
  // verreist: Im Bett liegt niemand
  await probe(({ K, c }) => {
    c._fort = true;
    K.einhaengen();
  }, 'verreist');
  // er schlief schon, als abgehängt wurde: kein zweites _sleepNow
  const schlaeft = await probe(({ K, c }) => {
    c._asleep = true;
    K.einhaengen();
  }, 'schon schlafend');
  assert.equal(schlaeft.c._asleep, true);
  // Tab im Hintergrund, während HA die Ansicht einhängt
  const versteckt = await probe(({ W, K }) => {
    W.dok.hidden = true;
    try {
      K.einhaengen();
    } finally {
      W.dok.hidden = false;
    }
  }, 'beim Einhängen nicht zu sehen');
  assert.equal(versteckt.c._away0, true);
  // noch nie ausgelegt (_g fehlt): _sleepNow bräuchte die Geometrie
  await probe(({ K, c }) => {
    c._g = null;
    c._layout = leer;
    K.einhaengen();
  }, 'ohne Geometrie');
});

test('Nachts zurück (Absicherung): War der Tab schon vor dem Abhängen im Hintergrund, schläft er nicht beim Einhängen, sondern beim Hinsehen (_visSync)', async () => {
  const { W, K, c, ruf, S } = await tablet();
  // Tab in den Hintergrund, HA räumt das Panel nach fünf Minuten weg, nachts kommt beides zurück
  K.verstecken();
  await W.vor(5 * 6e4);
  K.abhaengen();
  S.nacht = true;
  await W.vor(3 * 36e5);
  K.einhaengen();
  assert.deepEqual(ruf, [], 'eingehängt, aber noch nicht zu sehen');
  assert.equal(c._away0, true);
  await W.vor(1000);
  K.zeigen();
  assert.deepEqual(ruf, ['sleepNow true'], 'beim Hinsehen liegt er im Bett');
  assert.equal(c._asleep, true);
  await W.vor(1000);
});

test('Nachts zurück: Sichtbar abgehängt und nachts versteckt wieder eingehängt (Tab im Hintergrund), liegt er beim Hinsehen im Bett', async () => {
  // (seit dem Abhängen gilt die Karte dann als versteckt: _hidAt setzte bis dahin nur das Wegsehen selbst, und ohne
  // _hidAt hielt _visSync die Pause für kurz)
  for (const spaeter of [10000, 5 * 6e4]) {
    const { W, K, c, ruf, S } = await tablet();
    K.abhaengen();
    S.nacht = true;
    await W.vor(3 * 36e5);
    W.dok.hidden = true;
    K.einhaengen();
    assert.deepEqual(ruf, [], 'eingehängt, aber nicht zu sehen');
    assert.equal(c._away0, true);
    await W.vor(spaeter);
    W.dok.hidden = false;
    c._visSync();
    assert.deepEqual(ruf, ['sleepNow true'], `${spaeter / 1000} s später hingesehen: Er liegt im Bett`);
    assert.equal(c._asleep, true);
    await W.vor(1000);
  }
});

// ---------- 4. Fensterkontakt fällt aus (winLage) ----------

const MIN = 6e4;
const T0 = new Date(2026, 10, 12, 15).getTime();
// Kontakte im Lauf der Zeit durch die Regel spielen, wie die Karte es tut: an jedem Wechsel und an jeder Frist (due)
// neu bestimmen, jeweils mit der vorigen Lage. anfang: { id: [Zustand, last_changed] } in der Reihenfolge der Option.
// Zeiten in ms ab T0. wechsel: wann das Fenster am Bau auf- und zuging.
const kontakte = (anfang, was = null) => {
  const cur = new Map(Object.entries(anfang).map(([id, [state, t]]) => [id, { state, t }]));
  let now = T0;
  let L = was;
  const wechsel = [];
  const sieh = () => {
    const vorher = L;
    L = T.winLage([...cur].map(([id, r]) => ({ id, name: id, ...r })), now, vorher);
    if (vorher && L.open !== !!vorher.open) wechsel.push([L.open ? 'auf' : 'zu', now - T0]);
    return plain(L);
  };
  sieh();
  return {
    wechsel,
    lage: () => plain(L),
    // Uhr auf T0 + ms; unterwegs wird jede Frist ausgewertet (wie der Zeitgeber der Karte)
    bis(ms) {
      for (let n = 0; L.due != null && L.due <= T0 + ms; n++) {
        assert.ok(n < 50 && L.due >= now, 'die Fristen laufen vorwärts');
        now = L.due;
        const due = L.due;
        sieh();
        assert.notEqual(L.due, due, 'eine abgelaufene Frist steht nicht noch einmal an');
      }
      now = T0 + ms;
      return sieh();
    },
    // Kontakt id meldet state, last_changed ist jetzt (oder lc, ms ab T0; null: nicht lesbar, in der Karte 0)
    setze(id, state, lc = now - T0) {
      cur.set(id, { state, t: lc == null ? 0 : T0 + lc });
      return sieh();
    },
  };
};
// Küche steht seit einer Stunde offen, das Bad ist zu
const kueche = () => kontakte({ kueche: ['on', T0 - 60 * MIN], bad: ['off', T0 - 120 * MIN] });
const ZU = { open: false, since: null, names: [], ids: [], hold: {}, due: null };

test('Fensterkontakt fällt aus: Ein offenes Fenster bleibt offen (Name, „seit“), die Frist endet 15 Minuten nach dem Ausfall; danach ist es sofort zu', () => {
  for (const s of ['unavailable', 'unknown', '', undefined, null]) {
    const K = kueche();
    const L0 = K.lage();
    assert.deepEqual([L0.open, L0.since, L0.names, L0.due], [true, T0 - 60 * MIN, ['kueche'], null], 'Vorbedingung: offen seit einer Stunde');
    K.bis(MIN);
    const L = K.setze('kueche', s);
    assert.deepEqual(L, { open: true, since: T0 - 60 * MIN, names: ['kueche'], ids: ['kueche'], hold: { kueche: T0 + MIN }, due: T0 + 16 * MIN }, `Zustand ${JSON.stringify(s)}`);
    // (die Lage trägt seit 0.49.3 ids und hold, auch ohne Ausfall)
    assert.deepEqual([L0.ids, L0.hold], [['kueche'], {}]);
    // (das Fähnchen sagt weiter, was offen ist)
    assert.equal(T.winText(L, T0 + MIN), 'offen: kueche · seit 1 Std 1 Min');
    // bis 0.49.2 ging es 20 s nach dem Ausfall zu
    assert.equal(K.bis(MIN + 20000).open, true, '20 s nach dem Ausfall');
    assert.deepEqual(K.bis(16 * MIN - 1), L, 'bis zum Ende der Frist unverändert');
    // nach 15 Minuten: zu, ohne weitere Nachfrist (der Ausfall ist länger als 20 s her)
    assert.deepEqual(K.bis(16 * MIN), ZU);
    assert.deepEqual(K.wechsel, [['zu', 16 * MIN]], `Zustand ${JSON.stringify(s)}`);
    assert.deepEqual(K.bis(60 * MIN), ZU);
  }
  assert.equal(T.WIN.dead, 15 * MIN, 'die Frist steht bei den anderen des Fensters (WIN.dead)');
});

test('Fensterkontakt fällt aus und kommt nach 60 s als „on“ mit neuem last_changed zurück: dasselbe Lüften, „seit“ bleibt, das Fenster am Bau war nie zu', () => {
  const K = kueche();
  K.bis(MIN);
  K.setze('kueche', 'unavailable');
  K.bis(2 * MIN);
  // (Neustart von HA: Der Kontakt meldet „on“, last_changed ist der Augenblick der Rückkehr)
  const L = K.setze('kueche', 'on');
  assert.deepEqual(L, { open: true, since: T0 - 60 * MIN, names: ['kueche'], ids: ['kueche'], hold: {}, due: null });
  assert.deepEqual(K.bis(30 * MIN), L);
  assert.deepEqual(K.wechsel, [], 'bis 0.49.2: zu nach 20 s, 30 s nach der Rückkehr wieder auf (er sagte noch einmal „frische Luft!“)');
  // er fällt wieder aus: Die Frist beginnt neu
  assert.deepEqual(K.setze('kueche', 'unknown').hold, { kueche: T0 + 30 * MIN });
  // … und kommt mit dem alten last_changed zurück (Funkloch, HA lief durch): ebenfalls dasselbe Lüften
  assert.deepEqual(K.setze('kueche', 'on', -60 * MIN), L);
  assert.deepEqual(K.wechsel, []);
});

test('Fensterkontakt fällt aus und kommt als „off“ zurück: ab da läuft die Nachfrist von 20 s, dann ist es zu', () => {
  const K = kueche();
  K.bis(MIN);
  K.setze('kueche', 'unavailable');
  K.bis(2 * MIN);
  const L = K.setze('kueche', 'off');
  assert.deepEqual(L, { open: true, since: T0 - 60 * MIN, names: [], ids: [], hold: {}, due: 2 * MIN + T0 + 20000 });
  assert.equal(K.bis(2 * MIN + 19999).open, true);
  assert.deepEqual(K.bis(2 * MIN + 20000), ZU);
  assert.deepEqual(K.wechsel, [['zu', 2 * MIN + 20000]], 'bis 0.49.2 war es schon 20 s nach dem Ausfall zu');
});

test('Fensterkontakt fehlt ganz (kein Zustand, last_changed nicht lesbar): Die Frist läuft ab dem ersten Mal, an dem er fehlt, auch über viele Aufrufe', () => {
  const K = kueche();
  K.bis(MIN);
  const L = K.setze('kueche', undefined, null);
  assert.deepEqual(L, { open: true, since: T0 - 60 * MIN, names: ['kueche'], ids: ['kueche'], hold: { kueche: T0 + MIN }, due: T0 + 16 * MIN });
  // jede Minute neu bestimmt (jedes hass, in dem er weiter fehlt): seit wann, bleibt stehen
  for (let m = 2; m < 16; m++) assert.deepEqual(K.bis(m * MIN), L, `Minute ${m}`);
  // ein anderer Kontakt meldet sich zwischendurch (bleibt zu): ändert daran nichts
  assert.deepEqual(K.setze('bad', 'off').hold, { kueche: T0 + MIN });
  assert.equal(K.bis(16 * MIN - 1).open, true);
  assert.deepEqual(K.bis(16 * MIN), ZU);
  assert.deepEqual(K.wechsel, [['zu', 16 * MIN]]);
  // last_changed ist lesbar, die Karte sieht den Ausfall aber erst 5 Minuten später (sie war abgehängt): Die Frist
  // läuft ab dem Ausfall in HA
  const S = kueche();
  S.bis(6 * MIN);
  assert.deepEqual(S.setze('kueche', 'unavailable', MIN), { open: true, since: T0 - 60 * MIN, names: ['kueche'], ids: ['kueche'], hold: { kueche: T0 + MIN }, due: T0 + 16 * MIN });
  // … und liegt er schon länger als 15 Minuten zurück, ist es gleich zu
  const A = kueche();
  A.bis(20 * MIN);
  assert.deepEqual(A.setze('kueche', 'unavailable', MIN), ZU);
  // last_changed in der Zukunft (die Uhr von HA geht vor): ab jetzt
  const V = kueche();
  V.bis(MIN);
  assert.deepEqual(V.setze('kueche', 'unavailable', MIN + 5000).hold, { kueche: T0 + MIN });
});

// (Gegenprobe: Im Verhalten galt das schon bis 0.49.2. Gegen das alte Bündel ist der Test nur rot, weil die Lage dort
// weder ids noch hold trägt.)
test('Fensterkontakt fällt aus (Gegenprobe): Wer zu war, wird dadurch nicht offen; in der Nachfrist und nach dem Laden hält ein Ausfall nichts', () => {
  // Das Bad war zu und fällt aus, während die Küche offen steht: offen ist nur die Küche
  const K = kueche();
  K.bis(MIN);
  let L = K.setze('bad', 'unavailable');
  assert.deepEqual(L, { open: true, since: T0 - 60 * MIN, names: ['kueche'], ids: ['kueche'], hold: {}, due: null });
  // die Küche geht zu: Nachfrist, dann zu (das ausgefallene Bad hält nichts offen)
  K.bis(5 * MIN);
  L = K.setze('kueche', 'off');
  assert.deepEqual(L, { open: true, since: T0 - 60 * MIN, names: [], ids: [], hold: {}, due: T0 + 5 * MIN + 20000 });
  assert.deepEqual(K.bis(5 * MIN + 20000), ZU);
  assert.deepEqual(K.bis(60 * MIN), ZU);
  assert.deepEqual(K.wechsel, [['zu', 5 * MIN + 20000]]);
  // alles zu, ein Kontakt fällt aus: bleibt zu
  const Z = kontakte({ kueche: ['off', T0 - 60 * MIN], bad: ['off', T0 - 120 * MIN] });
  assert.deepEqual(Z.lage(), ZU);
  assert.deepEqual(Z.setze('kueche', 'unavailable'), ZU);
  assert.deepEqual(Z.bis(60 * MIN), ZU);
  assert.deepEqual(Z.wechsel, []);
  // In der Nachfrist (alle zu, names leer) fällt die Küche aus: nichts wird gehalten, 20 s später ist es zu
  const N = kueche();
  N.bis(MIN);
  N.setze('kueche', 'off');
  N.bis(MIN + 5000);
  L = N.setze('kueche', 'unavailable');
  assert.deepEqual([L.open, L.names, L.ids, L.hold], [true, [], [], {}]);
  assert.ok(L.due <= T0 + MIN + 25000, 'die Nachfrist endet spätestens 20 s nach der letzten Meldung');
  assert.deepEqual(N.bis(MIN + 25000), ZU);
  assert.deepEqual(N.wechsel, [['zu', L.due - T0]]);
  // Nach dem Laden (keine vorige Lage) zählt ein ausgefallener Kontakt als zu, auch wenn der Ausfall frisch ist
  for (const s of ['unavailable', 'unknown', '', undefined]) {
    assert.deepEqual(plain(T.winLage([{ id: 'kueche', name: 'kueche', state: s, t: T0 - 5000 }], T0, null)), ZU, String(s));
    assert.deepEqual(plain(T.winLage([{ id: 'kueche', name: 'kueche', state: s, t: T0 - 5000 }], T0, { open: false })), ZU, String(s));
  }
});

test('Zwei Fenster offen, ein Kontakt fällt aus, das andere schließt: Offen bleibt es über den ausgefallenen, bis dessen Frist endet', () => {
  const K = kontakte({ kueche: ['on', T0 - 60 * MIN], bad: ['on', T0 - 10 * MIN] });
  const L0 = K.lage();
  assert.deepEqual([L0.open, L0.since, L0.names, L0.due], [true, T0 - 60 * MIN, ['kueche', 'bad'], null], 'Vorbedingung: beide offen');
  K.bis(MIN);
  // die Küche fällt aus: beide stehen weiter im Fähnchen, in der Reihenfolge der Option
  let L = K.setze('kueche', 'unavailable');
  assert.deepEqual(L, { open: true, since: T0 - 60 * MIN, names: ['kueche', 'bad'], ids: ['kueche', 'bad'], hold: { kueche: T0 + MIN }, due: T0 + 16 * MIN });
  assert.deepEqual([L0.ids, L0.hold], [['kueche', 'bad'], {}]);
  // das Bad schließt
  K.bis(5 * MIN);
  L = K.setze('bad', 'off');
  assert.deepEqual(L, { open: true, since: T0 - 60 * MIN, names: ['kueche'], ids: ['kueche'], hold: { kueche: T0 + MIN }, due: T0 + 16 * MIN });
  assert.deepEqual(K.bis(16 * MIN - 1), L, 'bis 0.49.2: 20 s nach dem Schließen des Bads zu');
  assert.deepEqual(K.bis(16 * MIN), ZU);
  assert.deepEqual(K.wechsel, [['zu', 16 * MIN]]);
  // Umgekehrt: Der ausgefallene hält, der andere öffnet später und bleibt offen. „seit“ ist weiter der frühere Beginn.
  const U = kueche();
  U.bis(MIN);
  U.setze('kueche', 'unavailable');
  U.bis(2 * MIN);
  L = U.setze('bad', 'on');
  assert.deepEqual(L, { open: true, since: T0 - 60 * MIN, names: ['kueche', 'bad'], ids: ['kueche', 'bad'], hold: { kueche: T0 + MIN }, due: T0 + 16 * MIN });
  assert.deepEqual(U.bis(16 * MIN), { open: true, since: T0 - 60 * MIN, names: ['bad'], ids: ['bad'], hold: {}, due: null });
  assert.deepEqual(U.wechsel, []);
});

// Die Karte mit zwei Fensterkontakten (echtes _winHass, _winEval, _winShow, Zeitgeber über die Uhr des Tests). Die
// Küche steht seit einer Stunde offen. ruf: _winOpened, _winClosed, _interrupt. setze(id, Zustand): Der Kontakt meldet
// sich, last_changed ist jetzt (undefined: Die Entität fehlt).
const fensterKarte = () => {
  const ruf = [];
  const c = karte({
    _cfg: { depth: true, signals: { window: ['binary_sensor.kueche', 'binary_sensor.bad'] } }, _running: true, _action: 'idle',
    _keyTap: leer, _interrupt: () => ruf.push('interrupt'),
  });
  c._el.fen = null;
  for (const k of ['_winOpened', '_winClosed']) {
    c[k] = function (...a) {
      ruf.push(k);
      return P[k].apply(this, a);
    };
  }
  const iso = (t) => new Date(t).toISOString();
  const S = {
    'binary_sensor.kueche': { state: 'on', last_changed: iso(jetzt - 60 * MIN), attributes: { friendly_name: 'Fenster Küche' } },
    'binary_sensor.bad': { state: 'off', last_changed: iso(jetzt - 120 * MIN), attributes: { friendly_name: 'Fenster Bad' } },
  };
  const melde = () => c._winHass({ states: { ...S } });
  const setze = (id, state) => {
    const k = `binary_sensor.${id}`;
    if (state === undefined) delete S[k];
    else S[k] = { state, last_changed: iso(jetzt), attributes: S[k]?.attributes ?? { friendly_name: `Fenster ${id}` } };
    melde();
  };
  melde();
  return { c, ruf, setze, seit: jetzt - 60 * MIN };
};
// Steht das Fenster am Bau offen?
const fensterAuf = (c) => c._winShown === true && c._el.fen instanceof El && c._el.fen.cls.has('auf') && c._el.fen.cls.has('da');

test('Fenster am Bau: 60 s „unavailable“, dann „on“ mit neuem last_changed – es geht zwischendurch nicht zu, und der Pika hoppelt nicht noch einmal hin', async () => {
  const { c, ruf, setze, seit } = fensterKarte();
  assert.ok(fensterAuf(c), 'Vorbedingung: Das Fenster steht offen (nach dem Laden ohne Auftritt)');
  assert.equal(c._winL.since, seit);
  // eine Minute später (die Schonfrist nach dem Laden ist vorbei: Wechsel lösen jetzt Auftritte aus)
  await vor(MIN);
  assert.ok(jetzt - c._winFresh >= T.WIN.open + T.WIN.close);
  assert.deepEqual(ruf, []);
  // Die Küche fällt aus
  const aus = jetzt;
  setze('kueche', 'unavailable');
  assert.deepEqual(plain(c._winL), { open: true, since: seit, names: ['Küche'], ids: ['binary_sensor.kueche'], hold: { 'binary_sensor.kueche': aus }, due: aus + 15 * MIN });
  // … 60 s lang, alle 5 s nachgesehen: Das Fenster bleibt offen (bis 0.49.2 ging es nach 20 s zu)
  for (let s = 5; s <= 60; s += 5) {
    await vor(5000);
    assert.ok(fensterAuf(c), `${s} s nach dem Ausfall steht es offen`);
    assert.deepEqual(ruf, [], `${s} s nach dem Ausfall`);
  }
  // Sie kommt zurück: „on“, last_changed ist jetzt
  setze('kueche', 'on');
  assert.equal(Date.parse(c._winSt[0].last_changed), jetzt, 'Vorbedingung: neues last_changed');
  assert.deepEqual(plain(c._winL), { open: true, since: seit, names: ['Küche'], ids: ['binary_sensor.kueche'], hold: {}, due: null });
  // … und zwei Minuten danach (bis 0.49.2: 30 s nach der Rückkehr „frisch geöffnet“, er hoppelte hin: _next 'winAuf')
  for (let s = 10; s <= 120; s += 10) {
    await vor(10000);
    assert.ok(fensterAuf(c), `${s} s nach der Rückkehr`);
    assert.equal(c._next, null, `${s} s nach der Rückkehr: kein Auftritt vorgemerkt`);
  }
  assert.deepEqual(ruf, [], 'weder _winClosed noch _winOpened, niemand wurde unterbrochen');
  assert.equal(c._winL.since, seit, 'dasselbe Lüften wie vor dem Ausfall');
  assert.equal(offen().length, 0, 'kein Zeitgeber steht aus');
  c._winDetach();
});

test('Fenster am Bau: Bleibt der Kontakt aus (oder fehlt die Entität ganz), schließt die Karte es nach 15 Minuten von selbst', async () => {
  for (const [was, zustand] of [['unavailable', 'unavailable'], ['Entität fehlt', undefined]]) {
    const { c, ruf, setze } = fensterKarte();
    // (er ist weit weg vom Bau: Das Fenster geht von selbst zu, ohne dass er hinläuft)
    c._x = 520;
    await vor(MIN);
    const aus = jetzt;
    setze('kueche', zustand);
    assert.deepEqual(plain(c._winL.hold), { 'binary_sensor.kueche': aus }, was);
    assert.equal(c._winL.due, aus + 15 * MIN);
    // die Karte hat sich die Frist gestellt
    assert.ok(offen().some((w) => w.at === aus + 15 * MIN + 60), `${was}: Zeitgeber auf das Ende der Frist`);
    // zwischendurch meldet sich das Bad (bleibt zu) und die Karte sieht im Takt nach: Die Frist läuft weiter
    await vor(7 * MIN);
    setze('bad', 'off');
    c._winEval();
    assert.deepEqual(plain(c._winL.hold), { 'binary_sensor.kueche': aus }, `${was}: die Frist beginnt nicht neu`);
    await vor(8 * MIN - 1);
    assert.ok(fensterAuf(c), `${was}: nach 14:59 noch offen`);
    assert.deepEqual(ruf, []);
    await vor(1 + 60);
    assert.deepEqual(ruf, ['_winClosed'], `${was}: nach 15 Minuten zu`);
    assert.equal(c._winShown, false);
    assert.ok(!c._el.fen.cls.has('auf'));
    assert.deepEqual(plain(c._winL), ZU);
    c._winDetach();
  }
});

// ---------- 5. Urlaub: „seit Dienstag“ wird nach sechs Tagen zum Datum ----------

test('Urlaub im Tagebuch: unter sechs Tagen „seit Dienstag, 09:30 Uhr“, ab sechs Tagen „seit 22. Dezember, 09:30 Uhr“', () => {
  // Dienstag, 22. Dezember 2026, 09:30 (Ortszeit)
  const ab = new Date(2026, 11, 22, 9, 30).getTime();
  assert.equal(new Date(ab).getDay(), 2, 'Vorbedingung: ein Dienstag');
  const TAG = 864e5;
  const box = (seit) => {
    const c = karte({ _cfg: { name: 'Pika' }, _plan: { ur: { t: ab } }, _haNow: () => ab + seit });
    delete c._urlaubOn;
    assert.equal(c._urlaubOn(), true, 'Vorbedingung: Der Urlaub läuft');
    const m = /<span>seit (.*?) Uhr\. Hunger/.exec(c._urlaubBox());
    assert.ok(m, 'der Satz „seit … Uhr.“ steht in der Box');
    return m[1];
  };
  // mit Wochentag, solange der Wochentag eindeutig ist
  for (const seit of [0, 3 * 36e5, TAG, 5 * TAG, 6 * TAG - 1]) assert.equal(box(seit), 'Dienstag, 09:30', `nach ${seit / TAG} Tagen`);
  // ab sechs Tagen mit Datum (bis 0.49.2 stand am Dienstag darauf immer noch „seit Dienstag“)
  for (const seit of [6 * TAG, 7 * TAG, 7 * TAG + 36e5, 30 * TAG]) assert.equal(box(seit), '22. Dezember, 09:30', `nach ${seit / TAG} Tagen`);
});

// ---------- 6. Vogelhäuschen bei neuer Kartengröße ----------

// Karte mit dem Vogelhäuschen auf Stufe lv. Er läuft los und kommt nicht an (das Laufen wartet, bis der Test es
// abbricht): Die Aktion steht mitten im Ablauf. ruf: wie oft _interrupt gerufen wurde.
const vogelhaus = (lv = 2) => {
  const ruf = [];
  let abbruch = null;
  const w = (lv >= 1 ? 1 : 0) | (lv >= 2 ? 0x100 : 0) | (lv >= 3 ? 0x10000 : 0);
  const c = karte({
    _plan: { gift: { u: 255, v: 255, w, z: 4, o: 4, i: 32 } }, _x: 200,
    _say: leer, _happy: leer, _jump: leer, _peep: leer, _mimik: leer, _sparkle: leer, _cls: leer, _keyTap: leer, _found: leer, _tweet: leer,
    _face(d) {
      this._dir = d;
    },
    _walkTo: () => new Promise((ja, nein) => { abbruch = nein; }),
    _wait: () => new Promise((ja, nein) => { abbruch = nein; }),
    // wie das echte _interrupt: Die laufende Aktion bricht ab
    _interrupt() {
      ruf.push('interrupt');
      abbruch?.(new Error('abgebrochen'));
    },
  });
  c._giftScene = () => c._a2Scene();
  return { c, ruf };
};

test('Vogelhäuschen: Ändert sich die Größe der Karte mitten in der Aktion, bricht die Szene sie einmal ab (Zuschauen und Nachfüllen merken sich die Größe)', async () => {
  for (const [akt, neu] of [['_a2FeederPlay', { _W: 420 }], ['_a2FeederFill', { _W: 420 }], ['_a2FeederPlay', { _H: 184 }], ['_a2FeederFill', { _H: 300 }]]) {
    const was = `${akt}, ${JSON.stringify(neu)}`;
    const { c, ruf } = vogelhaus(2);
    c._a2Scene();
    assert.ok(c._a2Els.get('feeder'), 'Vorbedingung: Das Häuschen steht');
    const lauf = c[akt]();
    lauf.catch(leer);
    await atmen();
    assert.equal(c._a2FeederBusy, true, `${was}: Vorbedingung, die Aktion läuft`);
    assert.deepEqual(plain(c._a2FeederWH), [600, 248], `${was}: die Größe zu Beginn ist gemerkt`);
    // die Szene zieht nach (jedes _layout ruft sie): bei gleicher Größe geschieht nichts
    c._a2Scene();
    c._a2FeederScene(2);
    assert.deepEqual(ruf, [], `${was}: gleiche Größe`);
    // neue Größe (Fenster gezogen, iPad gedreht)
    Object.assign(c, neu);
    c._a2FeederScene(2);
    assert.deepEqual(ruf, ['interrupt'], `${was}: bis 0.49.2 lief die Aktion weiter, die Vögel saßen an alten Pixeln`);
    // ein zweiter Aufruf der Szene (die Aktion räumt noch auf) unterbricht nicht noch einmal
    c._a2FeederScene(2);
    c._a2Scene();
    assert.deepEqual(ruf, ['interrupt'], `${was}: nur einmal`);
    await assert.rejects(lauf, /abgebrochen/);
    assert.equal(c._a2FeederBusy, false);
    // danach, ohne laufende Aktion: Eine weitere neue Größe unterbricht niemanden
    c._W = 500;
    c._a2Scene();
    assert.deepEqual(ruf, ['interrupt'], `${was}: ohne Aktion`);
  }
});

// (Gegenprobe: Bis 0.49.2 brach nie etwas ab. Gegen das alte Bündel ist der Test nur rot, weil es sich die Größe nicht merkt.)
test('Vogelhäuschen (Gegenprobe): Ohne laufende Aktion unterbricht eine neue Größe nichts, und die nächste Aktion beginnt mit der neuen Größe, statt sich selbst abzubrechen', async () => {
  const { c, ruf } = vogelhaus(2);
  c._a2Scene();
  // Er schaut den Vögeln zu, die Aktion endet (hier: abgebrochen wie durch einen Tipp)
  const erste = c._a2FeederPlay();
  erste.catch(leer);
  await atmen();
  c._interrupt();
  await assert.rejects(erste);
  ruf.length = 0;
  assert.equal(c._a2FeederBusy, false);
  // die Karte wird schmaler, während nichts läuft
  c._W = 420;
  c._a2Scene();
  assert.deepEqual(ruf, [], 'ohne Aktion kein Abbruch');
  // Nachfüllen an der neuen Größe: Die Szene in der Aktion (_a2FeederShow, _layout) bricht sie nicht ab
  const zweite = c._a2FeederFill();
  zweite.catch(leer);
  await atmen();
  c._a2Scene();
  c._a2FeederScene(2);
  assert.deepEqual(ruf, [], 'die neue Aktion läuft an der neuen Größe');
  assert.deepEqual(plain(c._a2FeederWH), [420, 248]);
  assert.equal(c._a2FeederBusy, true);
  // … und umgekehrt: erst Nachfüllen, dann an anderer Größe zuschauen
  c._interrupt();
  await assert.rejects(zweite);
  ruf.length = 0;
  c._H = 200;
  const dritte = c._a2FeederPlay();
  dritte.catch(leer);
  await atmen();
  c._a2FeederScene(2);
  assert.deepEqual(ruf, []);
  assert.deepEqual(plain(c._a2FeederWH), [420, 200]);
  c._interrupt();
  await assert.rejects(dritte);
});

// ---------- 7. Tipp auf eine Blüte vor dem Vogelhäuschen ----------

test('Tipp auf eine Blüte: Steht das Vogelhäuschen hinter der Blume, bekommt die Blume den Tipp (die vordere Ebene gewinnt)', () => {
  const c = karte({ _plan: { gift: { u: 255, v: 255, w: 1, z: 4, o: 4, i: 32 } }, _flowerPal: () => ['#e05a6d', '#f2c230', '#8c6fd1', '#f08a3c', '#ffffff'], _keyTap: leer });
  c._el.scene.kasten = rechteck(0, 0, 600, 248);
  // Das Häuschen steht (echte Szene): hintere Reihe am Fuß des Steins, seine Ebene setzt die Karte
  c._a2FeederScene(1);
  const haus = c._a2Els.get('feeder');
  const F = c._a2FeederPos();
  haus.kasten = rechteck(F.left, F.top, F.w, F.h);
  // Eine Blume wächst genau vor seinem Pfahl (auf schmalen Karten steht es hinter dem Blumenstreifen)
  c._addFlower(false, F.x / c._W);
  const blume = c._flowers[0].el;
  blume.kasten = rechteck(F.x - 8, c._g.gy - 24, 16, 26);
  const ebene = { haus: Number(haus.style.zIndex), blume: blumenEbene() };
  assert.equal(ebene.blume, T.BZ.blume);
  assert.ok(ebene.haus > 0 && ebene.haus < ebene.blume, `Vorbedingung: Das Häuschen (${ebene.haus}) liegt hinter der Blume (${ebene.blume})`);
  const Z = c._worldZones(0);
  const zb = Z.find((z) => z.k === 'flower');
  const zh = Z.find((z) => z.k === 'feeder');
  assert.ok(zb && zh, 'beide haben eine Tippfläche');
  // die Blüte: Mitte der Blume
  const [x, y] = [F.x, c._g.gy - 18];
  const drin = (z) => x >= z.l && x <= z.r && y >= z.t && y <= z.b;
  assert.ok(drin(zb) && drin(zh), 'Vorbedingung: Die Tippflächen überlappen sich an der Blüte');
  assert.equal(T.worldPick(x, y, Z).k, 'flower', 'bis 0.49.2 traf der Tipp das Häuschen dahinter');
  assert.ok(Z.indexOf(zb) < Z.indexOf(zh), 'die Blume steht in der Rangfolge vor dem Häuschen');
  // wo nur das Häuschen ist (das Dach), bleibt es beim Häuschen
  assert.equal(T.worldPick(F.x, F.top + 6, Z).k, 'feeder');
  // Liegt Schnee, sind die Blumen weg: Dann gehört die Stelle dem Häuschen
  c._el.scene.classList.add('snowcover');
  assert.equal(T.worldPick(x, y, c._worldZones(0)).k, 'feeder');
  c._el.scene.classList.remove('snowcover');
  // … ebenso eine gepflückte Blume
  blume.classList.add('picked');
  assert.equal(T.worldPick(x, y, c._worldZones(0)).k, 'feeder');
});

// ---------- 8. Sauger aus den Einstellungen entfernt ----------

const sauger = (signals = {}, felder = {}) => {
  const ruf = [];
  const c = karte({
    _cfg: { depth: true, signals },
    _sigBinSync: leer, _sigWearSync: leer, _sigDoorExpire: leer, _winHass: leer, _winAttach: leer, _winDetach: leer, _say: leer,
    _interrupt: () => ruf.push('interrupt'),
    ...felder,
  });
  return { c, ruf };
};
// Der Roboter steht bei 200 und putzt
const roboter = (c) => (c._sigVac = { el: new El(), mode: 'drive', x: 200, dir: 1, w: 34, top: 152, hold: false });
const putzt = () => ({ state: 'cleaning', last_changed: new Date(jetzt - MIN).toISOString(), attributes: {} });

test('Saugroboter: Steht signals.vacuum nicht mehr in den Einstellungen, ist er sofort weg, nicht erst nach 15 Minuten', async () => {
  // über das echte _hassSig: eben fuhr er noch, dann nimmt jemand die Zeile im Editor heraus
  const { c, ruf } = sauger({ vacuum: 'vacuum.robo' }, { _action: 'sigRide' });
  const V = roboter(c);
  const hass = { states: { 'vacuum.robo': putzt() } };
  c._sigV = hass.states['vacuum.robo'];
  c._sigVacSync();
  assert.equal(c._sigVac, V, 'Vorbedingung: Er fährt');
  c._cfg = { depth: true, signals: {} };
  c._hassSig(hass);
  assert.equal(c._sigVac, null, 'bis 0.49.2 fuhr er noch eine Viertelstunde weiter');
  assert.ok(V.el.cls.has('out'));
  // der Pika saß gerade drauf: Er steigt ab
  assert.deepEqual(ruf, ['interrupt']);
  assert.equal(V.el.weg, false, 'er blendet 0,7 s lang aus');
  await vor(700);
  assert.equal(V.el.weg, true);
  assert.equal(offen().length, 0);
  // … und bleibt weg, auch im Takt
  c._sigVacSync();
  assert.equal(c._sigVac, null);
  // ganz ohne signals in der Konfiguration ebenso
  const O = sauger();
  O.c._cfg = { depth: true };
  const V2 = roboter(O.c);
  O.c._sigVacSync();
  assert.equal(O.c._sigVac, null);
  assert.ok(V2.el.cls.has('out'));
});

test('Saugroboter (Absicherung): Ein eingestellter Sauger, der ausfällt oder dessen Entität fehlt, bleibt wie bisher 15 Minuten', async () => {
  for (const [was, st] of [['unavailable', () => ({ state: 'unavailable', last_changed: new Date(jetzt).toISOString() })], ['unknown', () => ({ state: 'unknown', last_changed: new Date(jetzt).toISOString() })], ['Entität fehlt', () => undefined]]) {
    const { c } = sauger({ vacuum: 'vacuum.robo' });
    const V = roboter(c);
    c._sigV = st();
    c._sigVacSync();
    assert.equal(c._sigVac, V, `${was}: gleich nach dem Ausfall`);
    assert.equal(V.mode, 'drive');
    await vor(T.SIG.vacDead - 1);
    c._sigVacSync();
    assert.equal(c._sigVac, V, `${was}: kurz vor Ablauf der Frist`);
    assert.ok(!V.el.cls.has('out'));
    await vor(1);
    c._sigVacSync();
    assert.equal(c._sigVac, null, `${was}: nach 15 Minuten`);
    assert.ok(V.el.cls.has('out'));
  }
  assert.equal(T.SIG.vacDead, 15 * MIN);
});

// ---------- 9. _foodDone wächst nicht mehr ----------

test('Gefressenes Futter: Die Liste _foodDone vergisst, was älter als 24 Stunden ist; Jüngeres bleibt und kommt nicht wieder auf die Wiese', () => {
  const TAG = 864e5;
  const c = karte({ _interrupt: leer, _mimik: leer, _cls: leer });
  const now = jetzt;
  // fünf alte Kennungen (Tage her), eine genau 24 h alt, zwei junge
  const alt = [now - 9 * TAG, now - 3 * TAG, now - 2 * TAG, now - TAG - 36e5, now - TAG - 1];
  const jung = [now - TAG, now - 36e5, now - 5000];
  c._foodDone = new Set([...alt, ...jung]);
  // im Tagesplan steht noch das Futter von vor 5 s (hier schon gefressen) und eines von vor einer Stunde
  c._plan = { fd: [{ t: now - 5000, x: 40, k: 0, e: false }, { t: now - 36e5, x: 60, k: 1, e: false }] };
  c._foodFromPlan();
  assert.deepEqual([...c._foodDone].sort((a, b) => a - b), [...jung].sort((a, b) => a - b), 'bis 0.49.2 blieb alles stehen, solange die Seite offen war');
  assert.equal(c._foods.length, 0, 'was er hier schon fraß, fällt nicht noch einmal');
  // ohne Tagesplan und ohne Liste läuft es wie bisher
  const o = karte();
  o._plan = null;
  o._foodFromPlan();
  assert.equal(o._foodDone.size, 0);
  // … und ein Tag später ist auch der Rest vergessen
  jetzt = now + TAG + 1;
  c._plan = { fd: [] };
  c._foodFromPlan();
  assert.equal(c._foodDone.size, 0);
});

// ---------- 10. Nachbesserungen aus dem Review von 0.49.3 ----------

test('Nachts zurück mit frischem Kaffee: Er wird nicht ins Bett gesetzt (die Schleife weckte ihn sonst gleich wieder), weder beim Einhängen noch beim Hinsehen', async () => {
  // Einhängen: über 30 s getrennt, Schlafenszeit, aber der Kaffee wartet
  {
    const { W, K, c, ruf, S } = await tablet();
    c._coffeeDue = () => true;
    K.abhaengen();
    S.nacht = true;
    await W.vor(3 * 36e5);
    K.einhaengen();
    assert.deepEqual(ruf, [], 'mit Kaffee: kein _sleepNow beim Einhängen');
    assert.equal(!!c._asleep, false);
    await W.vor(1000);
  }
  // … ohne Kaffee schon (Gegenprobe im selben Aufbau)
  {
    const { W, K, c, ruf, S } = await tablet();
    c._coffeeDue = () => false;
    K.abhaengen();
    S.nacht = true;
    await W.vor(3 * 36e5);
    K.einhaengen();
    assert.ok(ruf.includes('sleepNow true'));
    await W.vor(1000);
  }
  // Hinsehen nach langem Wegsehen (_visSync): dasselbe
  {
    const { W, K, c, ruf, S } = await tablet();
    c._coffeeDue = () => true;
    K.verstecken();
    S.nacht = true;
    await W.vor(3 * 36e5);
    K.zeigen();
    assert.deepEqual(ruf, [], 'mit Kaffee: kein _sleepNow beim Hinsehen');
    await W.vor(1000);
  }
});

test('Haustür: Nur von „zu“ nach „auf“ ist ein Öffnen; kommt der Kontakt einer offenen Tür nach einem Ausfall zurück, sagt er nicht noch einmal „Hallo?“', () => {
  const auf = [];
  const { c } = sauger({ door: 'binary_sensor.tuer' }, { _sigDoorOpen: (d) => auf.push(d.state), _sigVacSync: leer });
  const st = (state) => ({ state, last_changed: new Date(jetzt).toISOString(), attributes: {} });
  const melde = (state) => c._hassSig({ states: { 'binary_sensor.tuer': state == null ? undefined : st(state) } });
  melde('off');
  melde('on');
  assert.deepEqual(auf, ['on'], 'zu → auf: ein Öffnen');
  // die Tür steht offen, der Kontakt fällt aus und kommt wieder (Neustart von HA, Funkloch)
  for (const aus of ['unavailable', 'unknown', null]) {
    melde(aus);
    melde('on');
  }
  assert.deepEqual(auf, ['on'], 'bis 0.49.2 zählte jede Rückkehr als Öffnen');
  // zu und wieder auf: wieder ein Öffnen
  melde('off');
  melde('on');
  assert.deepEqual(auf, ['on', 'on']);
  // nach dem Laden steht die Tür schon offen: kein Öffnen
  const { c: d } = sauger({ door: 'binary_sensor.tuer' }, { _sigDoorOpen: () => auf.push('geladen'), _sigVacSync: leer });
  d._hassSig({ states: { 'binary_sensor.tuer': st('on') } });
  assert.deepEqual(auf, ['on', 'on']);
});
