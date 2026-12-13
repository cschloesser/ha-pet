// Der Bau von innen (seit 0.51), Ablauf an der Karte: hinein (_roomIn), an den Platz (_roomGo), Kochen von Anfang bis
// Ende, hinaus über _step (roomLeave), Abbruch an jeder Wartestelle, _roomShut, _stop, Größe, Areal, Füttern,
// Schlafenszeit, Kaffee, Urlaub, Einstieg mitten ins Fenster, „Bewegung reduzieren“. node --test
//
// Die Datei lädt das gebaute Bündel in eine eigene Welt (wie regen.test.mjs und welt.mjs, hier mit beidem: eigene Uhr,
// Zeitgeber, die mit der Uhr laufen, ein Schalter für „Bewegung reduzieren“ und Elemente mit echten Klassenlisten).
// An der Karte ist echt, worum es geht: Konstruktor, setConfig, _applyAreal, _layout, die Schleife (_start, _step,
// _run, _wait, _interrupt, _cleanup, _stop), Tagesplan (_planOp, _slotNow, _runSlot), Haltung und Ebene (_pose, _setX,
// _pikaZ), Laufen (_walkTo), Bau (_enterBurrow, _comeOut), Futter (_onFeed, _foodFromPlan, _eatFood), Schlaf
// (_sleepTime, _goSleep) und alles aus src/karte/stube*.js. Stillgelegt ist, was nur zeichnet oder von selbst etwas
// anfängt (ATTRAPPEN). Von den Aktionen der Schleife laufen die in ECHT wirklich; jede andere wird nur notiert und
// dauert 600 ms (KURZ).
//
// welt.mjs trägt diesen Test nicht: Seine Elemente haben keine Klassen, _layout, _stop und _interrupt sind dort
// stillgelegt, und „Bewegung reduzieren“ lässt sich nicht umschalten.
//
// An jeder Wartestelle (_wait) und nach jedem Aufräumen (_cleanup) prüft stand(), dass Raum und Pika zusammenpassen
// (nie _roomPk mit .inside, nie .inroom ohne _roomOn, …); was nicht passt, sammelt c.falsch.
//
// Drei Tests hier sind rot und zeigen Fehler im Gerüst (jeweils mit „FUND“ überschrieben): die Tür des Raums liegt
// außerhalb dessen, was _walkTo erreicht; das Verschwinden in der Tür (rout) hat keinen Übergang; der Frosch auf der
// Wiese erschrickt vor dem Pika im Raum, und sein „quak!“ steht über der Ansicht.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const src = fs.readFileSync(process.env.PIKA_BUNDLE || new URL('../pika-pet-card.js', import.meta.url), 'utf8');
const quell = (f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

// ---------- die Welt der Karte ----------
let T = null;
let jetzt = new Date(2026, 10, 18, 12).getTime();
let wecker = []; // { id, at, fn, alle }: Zeitgeber der Karte, laufen mit vor() und bis()
let lfd = 0;
const ruhe = { matches: false }; // prefers-reduced-motion: Die Karte liest es einmal beim Laden und behält das Objekt
const warnungen = [];
// Math.random der Karte: eine feste Folge (mulberry32), mit saat() neu begonnen. Jeder Lauf mit derselben Saat würfelt
// dasselbe: So liegt die Wartestelle n in jedem Lauf an derselben Stelle.
let saatWert = 1;
const saat = (n) => { saatWert = n >>> 0; };
const wuerfel = () => {
  saatWert = (saatWert + 0x6D2B79F5) >>> 0;
  let t = saatWert;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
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
Mathe.random = wuerfel;
const stellen = (fn, ms, alle = null) => {
  const h = { id: ++lfd, at: jetzt + Math.max(0, Number(ms) || 0), fn, alle };
  wecker.push(h);
  return h;
};
const abstellen = (h) => {
  const i = wecker.indexOf(h);
  if (i >= 0) wecker.splice(i, 1);
};
// Promise-Ketten zu Ende laufen lassen
const atmen = () => new Promise((r) => { setImmediate(r); });
const naechster = (bis = Infinity) => {
  let h = null;
  for (const x of wecker) if (x.at <= bis && (!h || x.at < h.at || (x.at === h.at && x.id < h.id))) h = x;
  return h;
};
const laeute = (h) => {
  jetzt = Math.max(jetzt, h.at);
  if (h.alle != null) h.at = jetzt + h.alle;
  else abstellen(h);
  h.fn();
};
// Uhr um ms vorstellen; was bis dahin fällig wird, läuft der Reihe nach (auch die Promise-Ketten dazwischen)
const vor = async (ms) => {
  const ziel = jetzt + ms;
  for (;;) {
    await atmen();
    const h = naechster(ziel);
    if (!h) break;
    laeute(h);
  }
  jetzt = ziel;
  await atmen();
};
// Von Zeitgeber zu Zeitgeber, bis ok() gilt (geprüft nach jedem). Höchstens max ms: sonst hängt etwas.
const bis = async (ok, max = 300000, was = 'Bedingung') => {
  const ende = jetzt + max;
  for (;;) {
    await atmen();
    if (ok()) return;
    const h = naechster(ende);
    assert.ok(h, `${was}: nach ${max} ms nicht erreicht${wecker.length ? '' : ' (kein Zeitgeber mehr gestellt: Die Schleife steht)'}`);
    laeute(h);
  }
};

// Klassenliste, die mitschreibt, was je gesetzt wurde (je)
class Kl {
  constructor() {
    this.s = new Set();
    this.je = new Set();
  }

  add(...k) {
    for (const x of k) {
      this.s.add(x);
      this.je.add(x);
    }
  }

  remove(...k) {
    for (const x of k) this.s.delete(x);
  }

  toggle(k, an) {
    const v = an === undefined ? !this.s.has(k) : !!an;
    if (v) this.add(k);
    else this.s.delete(k);
    return v;
  }

  contains(k) {
    return this.s.has(k);
  }
}
// Ein Element, soweit die Karte es hier anfasst: Klassen, Stil, Kinder, Inhalt
class El {
  constructor(tag = 'div') {
    this.tag = tag;
    this.classList = new Kl();
    this.style = { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; }, getPropertyValue(k) { return this[k] ?? ''; } };
    this.children = [];
    this.parentElement = null;
    this.teile = {};
    this.attr = {};
    this.html = '';
    this.textContent = '';
    this.hidden = false;
    this.offsetLeft = 0;
    this.offsetWidth = 0;
    this.clientWidth = 0;
    this.scrollWidth = 0;
  }

  set className(v) {
    this.classList.s = new Set();
    String(v).split(/\s+/).filter(Boolean).forEach((k) => this.classList.add(k));
  }

  get className() {
    return [...this.classList.s].join(' ');
  }

  set innerHTML(v) {
    this.html = String(v);
    this.gesetzt = (this.gesetzt || 0) + 1;
  }

  get innerHTML() {
    return this.html;
  }

  get isConnected() {
    return !!this.parentElement;
  }

  appendChild(k) {
    k.parentElement = this;
    this.children.push(k);
    return k;
  }

  append(...k) {
    k.forEach((x) => this.appendChild(x));
  }

  remove() {
    const p = this.parentElement;
    if (p) p.children.splice(p.children.indexOf(this), 1);
    this.parentElement = null;
  }

  querySelector(sel) {
    return (this.teile[sel] ??= new El());
  }

  querySelectorAll() {
    return [];
  }

  closest() {
    return null;
  }

  contains() {
    return false;
  }

  setAttribute(k, v) {
    this.attr[k] = String(v);
  }

  getAttribute(k) {
    return this.attr[k] ?? null;
  }

  removeAttribute(k) {
    delete this.attr[k];
  }

  toggleAttribute() {}

  addEventListener() {}

  removeEventListener() {}

  getBoundingClientRect() {
    return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
  }

  getAnimations() {
    return [];
  }

  animate() {
    return { cancel() {}, pause() {}, play() {}, playState: 'finished' };
  }

  focus() {}
}
class Beobachter {
  constructor(cb) {
    this.cb = cb;
  }

  observe() {}

  disconnect() {}
}
const leer = () => {};
const DOK = { hidden: false, addEventListener: leer, removeEventListener: leer, createElement: (t) => new El(t) };
vm.runInNewContext(src, {
  window: { matchMedia: () => ruhe, customCards: [], addEventListener: leer, removeEventListener: leer },
  document: DOK,
  HTMLElement: class {
    attachShadow() {
      return (this.shadowRoot = new El());
    }
  },
  customElements: { get: () => null, define: leer },
  console: { info: leer, log: leer, debug: leer, warn: (...a) => warnungen.push(a.map(String).join(' ')) },
  setTimeout: (fn, ms) => stellen(fn, ms),
  clearTimeout: abstellen,
  setInterval: (fn, ms) => stellen(fn, ms, Math.max(1, Number(ms) || 0)),
  clearInterval: abstellen,
  ResizeObserver: Beobachter, IntersectionObserver: Beobachter,
  queueMicrotask, Date: Uhr, Math: Mathe, JSON, Promise, Intl, AbortController, performance,
  __pikaTest: (x) => (T = x),
}, { filename: 'pika-pet-card.js' });

const plain = (v) => JSON.parse(JSON.stringify(v));
const ROOM_ACTS = [...T.ROOM_ACTS];
const { ROOM_T, RU } = T;
// Kartengrößen: das schmalste Verhältnis (1,5), das Handy, die Vorschau, breit, und hohe Karten (H < Kartenhöhe)
const GROESSEN = [[372, 248], [380, 184], [600, 248], [900, 248], [320, 400], [400, 600]];

// ---------- die Karte ----------

// Was nur zeichnet oder von selbst etwas anfängt: ohne Wirkung. (Die Kleinigkeiten der Schleife _loop – Blinzeln,
// Ohrenzucken – würfelten sonst zwischen den Wartestellen mit.)
const ATTRAPPEN = {
  _diarySync: leer, _btnFit: leer, _renderStats: leer, _loop: leer, _tick: leer, _regrow: leer,
  _startCritters: leer, _stopCritters: leer, _restartCritters: leer, _readFlights: leer, _planeLoop: leer, _planeSnap: leer,
  _attachSky: leer, _attachFest: leer, _attachFriend: leer, _attachBote: leer, _attachGift: leer, _attachSig: leer,
  _layoutSky: leer, _layoutFest: leer, _layoutFriend: leer, _layoutBote: leer, _layoutGift: leer, _layoutSig: leer,
  _fxAnims: leer, _hiddenFeatures: leer, _updateSky: leer, _readWeather: leer, _wxHistAsk: leer, _placePiles: leer,
  _hassSky: leer, _hassFest: leer, _hassFriend: leer, _hassBote: leer, _hassCoffee: leer, _hassSig: leer,
  _hayFromPlan: leer, _giftFromPlan: leer, _flowerFromPlan: leer, _friendFromPlan: leer, _sigBinSync: leer, _giftCredit: leer,
  _diaryLog: leer, _careEval: () => null, _messung: async () => {}, _giftScene: leer, _giftBell: leer, _bubbleRefit: leer,
  _initFlowers: leer, _hearts: leer, _puff: leer, _earSwing: leer, _layPending: leer, _revealPending: leer, _found: leer, _memo: leer,
  _friendUrgent: () => null, _giftDue: () => null, _sigDoorExpire: leer, _poops: () => ({ piles: [], clean: 100 }),
  // (ohne Browser kein getComputedStyle: Er steht, wo sein Stil ihn hinstellt)
  _liveX() { return this._x; },
  _liveLift() { return this._lift; },
};
// Aktionen der Schleife, die wirklich laufen. Jede andere notiert _run nur (c.ruf) und wartet KURZ ms.
const ECHT = new Set(['cook', 'roomLeave', 'comeOut', 'eatFood', 'goSleep', 'shelter', 'hideout', 'hopDown']);
const KURZ = 600;

const REGEN = { wet: true, rain: 40, storm: false, shelter: false, snowcover: false };
// Fenster der großen Beschäftigung, in dem die Tests spielen: ein Mittwochnachmittag im November
const K0 = Math.floor(new Date(2026, 10, 18, 14).getTime() / T.ACT_WIN.big);
const fensterVon = (k, act = 'cook') => {
  const r = (n) => T.seedRnd('big', k, n);
  const start = T.bigStart(k);
  return { k, start, end: start + T.ACT_WALK + T.ACT_LEN[act](r) };
};

// Eine echte Karte, ausgelegt auf W × Hs, in der Uhr der Welt. Im Tagesplan steht für das Fenster k die Beschäftigung
// act (als hätte ein anderes Gerät sie begonnen). ab: so viele ms vor (negativ) oder nach dem Beginn des Fensters
// beginnt die Uhr. start: false lässt die Schleife ruhen (der Test ruft _start selbst).
const karte = ({ W = 600, Hs = 248, k = K0, act = 'cook', ab = -3000, wx = REGEN, cfg = {}, saatN = 8, start = true } = {}) => {
  const F = fensterVon(k, act);
  jetzt = F.start + ab;
  wecker = [];
  warnungen.length = 0;
  saat(saatN);
  const c = new T.PikaPetCard();
  Object.assign(c, ATTRAPPEN);
  const scene = new El();
  Object.assign(scene, { clientWidth: W, clientHeight: Hs });
  c._build = function () {
    this._el = new Proxy({ scene, clouds: [] }, { get: (t, key) => (t[key] ??= new El()) });
  };
  DOK.hidden = false;
  Object.assign(c, {
    ruf: [], // Aktionen der Schleife, der Reihe nach
    warten: 0, // Zahl der Wartestellen (_wait) bisher
    wo: [], // je Wartestelle die Aktion, die dort wartet
    wartet: null, // (n, c, ms): an jeder Wartestelle, während das Warten läuft
    falsch: [], // Stände, die nicht zusammenpassen (stand), an jeder Wartestelle und nach jedem Aufräumen geprüft
    sagt: [], spruenge: [], abbr: 0, hinaus: 0, erste: null, xHinein: null, xHinaus: null, xOfen: null,
  });
  const run = c._run;
  c._run = function (name, ...a) {
    this.ruf.push(name);
    if (name === act) this.erste ??= this.warten;
    if (ECHT.has(name)) return run.call(this, name, ...a);
    this._action = name;
    return this._wait(KURZ);
  };
  const wait = c._wait;
  c._wait = function (ms) {
    const n = this.warten++;
    this.wo[n] = this._action;
    const wo = `Wartestelle ${n} (${this._action}, ${Math.round(ms)} ms)`;
    if (!(Number.isFinite(ms) && ms >= 0)) this.falsch.push(`${wo}: keine Wartezeit`);
    this.falsch.push(...stand(this, wo));
    if (hat(this._el.pika, 'cooking')) this.xOfen = this._x;
    // Der Haken des Tests läuft, sobald das Warten steht (im selben Augenblick, vor dessen Ende): So trifft ein Abbruch,
    // ein _stop oder ein neues Auslegen die Aktion mitten im Warten, wie im Browser. (Liefe er vorher und startete die
    // Schleife neu, wartete die alte Aktion am neuen Abbruchsignal weiter: zwei Schleifen, die es so nicht gibt.)
    if (this.wartet) stellen(() => this.wartet?.(n, this, ms), 0);
    return wait.call(this, ms);
  };
  const cleanup = c._cleanup;
  c._cleanup = function (...a) {
    const r = cleanup.apply(this, a);
    this.falsch.push(...stand(this, `nach _cleanup (Wartestelle ${this.warten})`));
    return r;
  };
  const unterbrich = c._interrupt;
  c._interrupt = function () {
    this.abbr++;
    return unterbrich.call(this);
  };
  const say = c._say;
  c._say = function (t, ...a) {
    this.sagt.push(t);
    return say.call(this, t, ...a);
  };
  const jump = c._jump;
  c._jump = function (kind, ...a) {
    this.spruenge.push(kind);
    return jump.call(this, kind, ...a);
  };
  // hinein und hinaus: wo er dabei steht, und wie oft roomLeave zu Ende kam
  const pkIn = c._roomPkIn;
  c._roomPkIn = function (x, ...a) {
    this.xHinein = x;
    return pkIn.call(this, x, ...a);
  };
  const pkOut = c._roomPkOut;
  c._roomPkOut = function () {
    this.xHinaus = this._x;
    return pkOut.call(this);
  };
  const leave = c._roomLeave;
  c._roomLeave = async function () {
    await leave.call(this);
    this.hinaus++;
  };
  c._wx = { ...wx };
  if (!start) c._start = leer;
  c.setConfig({ name: 'Pika', sleep_start: '21:00', sleep_end: '07:00', ...cfg });
  c._planOp({ t: 'rec', k, a: act });
  // (erst jetzt hängt HA die Karte ein: setConfig an einer eingehängten Karte legte gleich aus und begänne das Fenster
  // schon, bevor der Eintrag im Plan steht)
  c.isConnected = true;
  c.connectedCallback();
  c.hass = { connected: true, config: {}, states: {}, callService: () => Promise.resolve(), callWS: () => Promise.reject(new Error('unknown_command')) };
  if (!start) delete c._start;
  return c;
};
const hat = (el, k) => el.classList.contains(k);
const klassen = (el) => [...el.classList.s];
// Fehler, die die Karte geschluckt hat (_guard, _err → _errs)
const fehler = (c) => (c._errs || []).map((e) => `${e.where}: ${e.msg}`);

// Der Stand von Raum und Pika, wie er zu jeder Zeit zusammenpassen muss → Liste dessen, was nicht passt
const stand = (c, wo) => {
  const { pika, raum, raumv, scene } = c._el;
  const an = hat(raum, 'on');
  const F = [];
  const soll = (ok, was) => {
    if (!ok) F.push(`${wo}: ${was}`);
  };
  // die beiden Zustände, die es nie geben darf
  soll(!(c._roomPk && hat(pika, 'inside')), '_roomPk und .inside zugleich');
  soll(!(!c._roomOn && hat(pika, 'inroom')), '.inroom ohne _roomOn');
  // … und was dazugehört
  soll(hat(pika, 'inroom') === !!c._roomPk, '.inroom und _roomPk gehen auseinander');
  soll(!c._roomPk || c._roomOn, '_roomPk ohne _roomOn');
  soll(!c._roomPk || !c._inside, '_roomPk und _inside');
  soll(!c._roomPk || an, 'Pika im Raum, die Ansicht ist zu');
  soll(!an || c._roomOn, 'Ansicht offen ohne _roomOn');
  soll(hat(raumv, 'on') === an && hat(scene, 'stube') === an, '.raum, .raumv und .scene.stube gehen auseinander');
  // Ebene: im Raum zwischen den Schichten, sonst eine Zahl der Bühne
  if (c._roomPk) soll(pika.style.zIndex === 'var(--z-stp)', `Ebene im Raum ist ${pika.style.zIndex}`);
  else if (pika.style.zIndex != null) soll(/^\d+$/.test(String(pika.style.zIndex)), `Ebene außerhalb des Raums ist ${pika.style.zIndex}`);
  // Werkzeug und Haltung der Station nur, solange er im Raum steht und die Ansicht offen ist
  const t = (el) => klassen(el).filter((k) => k.startsWith('t-')).sort().join(' ');
  soll(an || !t(raum) && !t(raumv), 'Werkzeug bei geschlossener Ansicht');
  soll(t(raum) === t(raumv), 'Werkzeug nicht an beiden Schichten');
  soll(c._roomPk || !hat(pika, 'cooking'), '.cooking außerhalb des Raums');
  soll(c._roomPk || !hat(pika, 'rout'), '.rout außerhalb des Raums');
  return F;
};
// Er sitzt wieder verborgen im Bau, vom Raum ist nichts geblieben
const draussen = (c, wo) => {
  const { pika, raum, raumv, scene } = c._el;
  assert.deepEqual([!!c._roomOn, !!c._roomPk], [false, false], `${wo}: _roomOn, _roomPk`);
  assert.equal(c._inside, true, `${wo}: _inside`);
  assert.equal(c._poseName, 'hidden', `${wo}: Haltung`);
  assert.equal(c._x, c._g.home, `${wo}: an der Tür des Hügels`);
  assert.equal(c._lift, 0, wo);
  assert.ok(hat(pika, 'inside'), `${wo}: .inside`);
  nichtsVomRaum(c, wo);
  for (const k of ['rin', 'rout']) assert.ok(!hat(pika, k), `${wo}: .${k}`);
  assert.deepEqual([klassen(raum).filter((k) => k !== 'cut'), klassen(raumv).filter((k) => k !== 'cut'), hat(scene, 'stube')], [[], [], false], wo);
};
// Am Ende eines Laufs: hinausgegangen (dann sitzt er im Bau) oder, war der Raum schon zu und das Fenster vorbei, einfach nichts mehr davon
const amEnde = (c, wo) => (c.hinaus >= 1 ? draussen(c, wo) : nichtsVomRaum(c, wo));
// Was auch dann weg sein muss, wenn er schon weitergegangen ist (aus dem Bau, zum Futter)
const nichtsVomRaum = (c, wo) => {
  const { pika, raum, raumv, scene } = c._el;
  for (const k of ['inroom', 'cooking']) assert.ok(!hat(pika, k), `${wo}: .pika.${k}`);
  for (const el of [raum, raumv]) {
    assert.ok(!hat(el, 'on'), `${wo}: Ansicht offen`);
    assert.deepEqual(klassen(el).filter((k) => k.startsWith('t-') || k.startsWith('w-')), [], `${wo}: Werkzeug oder Werkstück`);
  }
  assert.ok(!hat(scene, 'stube'), `${wo}: .scene.stube`);
  assert.match(String(pika.style.zIndex), /^\d+$/, `${wo}: Ebene`);
  assert.deepEqual([[...(c._roomTools || [])], c._roomMarks ?? null], [[], null], wo);
};

// ---------- 5a. Von Anfang bis Ende ----------

test('Welt: die Karte wird ausgelegt, die Schleife läuft, der Raum ist zu', async () => {
  const c = karte();
  assert.deepEqual(fehler(c), []);
  assert.ok(c._g && c._W === 600 && c._H === 248, 'ausgelegt');
  assert.equal(c._arealKey, 'huegel');
  assert.equal(c._roomOk(), true);
  assert.equal(c._running, true);
  assert.deepEqual(plain(c._plan.rec), [[K0, 'cook', '']]);
  await vor(1000);
  assert.deepEqual(fehler(c), []);
  assert.deepEqual([!!c._roomOn, !!c._roomPk], [false, false]);
  assert.match(String(c._el.pika.style.zIndex), /^\d+$/);
  // (die Schleife macht bis zum Fenster Kleinigkeiten, hier nur notiert)
  assert.ok(c.ruf.length >= 1 && !c.ruf.includes('cook'));
  assert.deepEqual(c.falsch, []);
});

test('Kochen von Anfang bis Ende: in den Bau, die Ansicht öffnet sich, durch die Tür an den Ofen, am Ende die Suppe; dann führt _step hinaus', async () => {
  const c = karte();
  const F = fensterVon(K0);
  const { pika, raum, raumv, scene } = c._el;
  const px = (u) => (u * c._H) / RU;
  // Beginn des Fensters: Die Kleinigkeit bricht ab, er geht zum Bau
  await bis(() => c.ruf.includes('cook'), 10000, 'Beginn');
  // (eine Kleinigkeit bricht sofort ab; was keine ist – hier der Gruß –, darf noch ausreden: KURZ ms)
  assert.ok(jetzt >= F.start && jetzt - F.start <= KURZ + 100, `beginnt ${jetzt - F.start} ms nach dem Fenster`);
  assert.equal(c._slot.id, `b${K0}`);
  assert.deepEqual([!!c._roomOn, !!c._roomPk, c._inside], [false, false, false], 'noch draußen');
  // Die Ansicht geht auf: Er sitzt verborgen im Bau, der Kreis öffnet sich von der Tür des Hügels aus
  await bis(() => c._roomOn, 30000, 'Ansicht');
  const tAuf = jetzt;
  assert.deepEqual([c._inside, c._poseName, c._x, !!c._roomPk], [true, 'hidden', c._g.home, false]);
  assert.ok(hat(pika, 'inside') && !hat(pika, 'inroom'));
  for (const el of [raum, raumv]) {
    assert.deepEqual([hat(el, 'on'), hat(el, 'cut')], [true, false], 'offen, mit Übergang');
    assert.equal(el.style['--rx'], `${c._g.hole.cx.toFixed(1)}px`);
    assert.equal(el.style['--ry'], `${((c._g.hole.top + c._g.hole.lip) / 2 - (c._Hs - c._H)).toFixed(1)}px`);
  }
  assert.ok(hat(scene, 'stube'));
  // Der Raum ist für diese Größe gezeichnet, die Suppe hat die Farbe des Monats (November: Kürbis)
  const G = c._roomG;
  assert.equal(G.key, T.roomGeo(c._W, c._H, c._g.pW).key);
  assert.equal(raum.html, T.roomBack(G));
  assert.equal(raumv.html, T.roomFront(G));
  assert.equal(raum.style['--suppe'], T.roomSoup(10).c);
  // Er kommt durch die Tür des Raums herein
  await bis(() => c._roomPk, 5000, 'im Raum');
  assert.equal(jetzt - tAuf, ROOM_T.open, 'nach dem Öffnen des Kreises');
  assert.ok(Math.abs(c._x - px(G.spots.door.x)) < 0.01, `steht bei ${c._x}, Tür bei ${px(G.spots.door.x)}`);
  assert.deepEqual([c._inside, c._poseName, c._dir, c._lift, c._lane], [false, 'out', 1, 0, 0]);
  assert.ok(hat(pika, 'inroom') && hat(pika, 'rin') && !hat(pika, 'inside') && !hat(pika, 'left'));
  assert.equal(pika.style.zIndex, 'var(--z-stp)');
  assert.match(c._el.clipw.style.clipPath, /^inset\(-/, 'ohne den Ausschnitt der Tür');
  // … und geht an den Ofen: Blick nach links, Pfoten und Löffel
  await bis(() => hat(pika, 'cooking'), 30000, 'am Ofen');
  const tOfen = jetzt;
  assert.ok(Math.abs(c._x - px(G.spots.cook.x)) < 0.01, `steht bei ${c._x}, Platz bei ${px(G.spots.cook.x)}`);
  assert.deepEqual([c._dir, hat(pika, 'left'), hat(pika, 'walking')], [-1, true, false]);
  assert.deepEqual([klassen(raum).filter((k) => k.startsWith('t-')), klassen(raumv).filter((k) => k.startsWith('t-'))], [['t-cook'], ['t-cook']]);
  assert.ok(tOfen < F.end - 30000, `am Ofen ${tOfen - F.start} ms nach Beginn, das Fenster dauert ${F.end - F.start} ms`);
  // Bis zum Ende des Fensters kocht er; alles spielt im Raum
  await bis(() => c.ruf.includes('roomLeave'), 150000, 'Ende');
  assert.ok(jetzt >= F.end + 1500 && jetzt < F.end + 1500 + 200, `fertig ${jetzt - F.end} ms nach dem Ende des Hauptteils`);
  assert.deepEqual(c.ruf.filter((a) => a === 'cook' || a === 'roomLeave'), ['cook', 'roomLeave']);
  assert.equal(c.sagt.at(-1), 'Kürbissuppe!');
  assert.ok(c._slotsDone.has(`b${K0}`), 'das Fenster ist erledigt');
  // die Zwischenspiele kamen alle vor (probieren und heiß, probieren und lecker, schnuppern, reden)
  assert.ok(raumv.classList.je.has('t-taste') && raum.classList.je.has('t-taste'), 'probiert');
  assert.ok(c.sagt.includes('heiß!') && pika.classList.je.has('lick'), `heiß und lecker: ${c.sagt.join(' ')}`);
  assert.ok(pika.classList.je.has('look-up'), 'schnuppert');
  assert.ok(c.sagt.some((t) => ['rühr, rühr', 'blubb', 'la-la ♪'].includes(t)), 'redet');
  assert.deepEqual(c.spruenge, c.sagt.filter((t) => t === 'heiß!').map(() => 'hop1'), 'hüpft nur, wenn es heiß ist');
  // er stand bis zuletzt am Ofen (jetzt ist er schon unterwegs zur Tür: _x ist das Ziel)
  assert.ok(Math.abs(c.xOfen - px(G.spots.cook.x)) < 0.01);
  assert.ok(hat(pika, 'walking') && c._dir === -1, 'geht nach links zur Tür');
  assert.ok(c._roomOn && c._roomPk && !hat(pika, 'cooking') && !hat(raumv, 't-cook'), 'Werkzeug weg, Ansicht steht noch');
  // Hinaus: zur Tür, dort verschwindet er, der Kreis schließt sich
  const tRaus = jetzt;
  await bis(() => c.hinaus === 1, 30000, 'hinaus');
  draussen(c, 'nach roomLeave');
  assert.ok(pika.classList.je.has('rout'), 'verschwand in der Tür');
  assert.ok(!hat(raum, 'cut') && !hat(raumv, 'cut'), 'mit Übergang geschlossen');
  assert.ok(jetzt - tRaus >= ROOM_T.pk + ROOM_T.close && jetzt - tRaus < 12000, `hinaus in ${jetzt - tRaus} ms`);
  assert.equal(pika.style.zIndex, String(T.buehneZ(0, 'pikaBau')));
  // Danach geht es weiter wie nach dem Fernsehen: aus dem Bau (es regnet nur, kein Unwetter)
  await bis(() => !c._inside, 10000, 'aus dem Bau');
  assert.deepEqual(c.ruf.slice(c.ruf.indexOf('roomLeave')), ['roomLeave', 'comeOut']);
  await vor(60000);
  nichtsVomRaum(c, 'eine Minute später');
  assert.equal(c.ruf.filter((a) => a === 'cook').length, 1, 'beginnt nicht noch einmal');
  assert.equal(c.ruf.filter((a) => a === 'roomLeave').length, 1);
  assert.equal(raum.gesetzt, 1, 'einmal gezeichnet');
  assert.deepEqual(c.falsch, []);
  assert.deepEqual(fehler(c), []);
  assert.deepEqual(warnungen, []);
});

test('Kochen bei Unwetter: Nach dem Hinausgehen bleibt er im Bau (hideout), der Raum ist zu', async () => {
  const c = karte({ wx: { ...REGEN, storm: true, shelter: true } });
  await bis(() => c.hinaus === 1, 200000, 'hinaus');
  draussen(c, 'nach roomLeave');
  await vor(20000);
  assert.equal(c._inside, true);
  const danach = c.ruf.slice(c.ruf.indexOf('roomLeave') + 1);
  assert.ok(danach.length >= 1 && danach.every((a) => a === 'hideout'), `danach: ${danach}`);
  nichtsVomRaum(c, 'im Bau');
  assert.deepEqual(c.falsch, []);
  assert.deepEqual(fehler(c), []);
});

test('Unwetter, er sitzt schon im Bau: Die Ansicht öffnet sich von dort, ohne dass er erst herauskommt', async () => {
  // 15 s vor dem Fenster geladen, bei Gewitter: Bis das Fenster beginnt, ist er in den Bau geflüchtet und schaut heraus
  const c = karte({ wx: { ...REGEN, storm: true, shelter: true }, ab: -15000 });
  const { pika } = c._el;
  await bis(() => c.ruf.includes('cook'), 40000, 'Beginn');
  assert.equal(c._inside, true, 'sitzt im Bau');
  const haltung = c._poseName;
  const gelaufen = pika.classList.je.has('walking');
  pika.classList.je.delete('walking');
  const t0 = jetzt;
  await bis(() => c._roomOn, 5000, 'Ansicht');
  // nur von der Haltung im Eingang (Kopf, Ohren) zurück ins Dunkel, dann öffnet sich der Kreis
  assert.ok(jetzt - t0 <= 400, `${jetzt - t0} ms aus der Haltung ${haltung}`);
  assert.deepEqual([c._inside, c._poseName, c.ruf.includes('comeOut'), pika.classList.je.has('walking')], [true, 'hidden', false, false]);
  assert.ok(gelaufen, 'vorher war er in den Bau gelaufen');
  await bis(() => hat(pika, 'cooking'), 30000, 'am Ofen');
  await bis(() => c.hinaus === 1, 200000, 'hinaus');
  draussen(c, 'nach roomLeave');
  assert.deepEqual(c.falsch, []);
  assert.deepEqual(fehler(c), []);
});

test('Vorschau-Knopf (_next) außerhalb jedes Fensters: Er kocht eine volle Länge, mit Weg und Übergang, und geht dann hinaus', async () => {
  // 400 s nach Beginn des Fensters: Das ist vorbei; trocken und hell (aus dem Plan käme jetzt nichts aus dem Raum)
  const c = karte({ ab: 400000, wx: {} });
  await vor(2000);
  assert.ok(!c.ruf.includes('cook') && !c._roomOn);
  c._next = 'cook';
  c._interrupt();
  await bis(() => c.ruf.includes('cook'), 1000, 'Beginn');
  const t0 = jetzt;
  assert.equal(c._forced, true);
  await bis(() => c._roomOn, 30000, 'Ansicht');
  assert.ok(!hat(c._el.raum, 'cut'), 'mit Übergang');
  await bis(() => c.hinaus === 1, 200000, 'hinaus');
  assert.ok(jetzt - t0 > 60000 && jetzt - t0 < 115000, `dauert ${jetzt - t0} ms`);
  draussen(c, 'am Ende');
  assert.equal(c.sagt.at(-1), 'Kürbissuppe!');
  assert.equal(c._next, null);
  // … und aus dem Bau heraus (er sitzt verborgen darin): ohne erst herauszukommen
  await vor(100);
  assert.equal(c._inside, true);
  const rufe = c.ruf.length;
  c._next = 'cook';
  c._interrupt();
  await bis(() => c._roomPk, 3000, 'im Raum');
  assert.deepEqual(c.ruf.slice(rufe), ['cook'], 'kein comeOut davor');
  c._stop();
  nichtsVomRaum(c, 'angehalten');
  assert.deepEqual(c.falsch, []);
  assert.deepEqual(fehler(c), []);
});

test('Karte abgehängt und wieder eingehängt (anderes Dashboard): zu; zurück geht es wieder hinein, mit frischem Stand ohne Übergang', async () => {
  for (const frisch of [true, false]) {
    const c = karte();
    const { pika, raum } = c._el;
    const wo = frisch ? 'HA liefert gleich neue Zustände' : 'HA liefert dieselben Zustände';
    await bis(() => hat(pika, 'cooking'), 60000, 'am Ofen');
    await vor(6000);
    c.disconnectedCallback();
    assert.equal(c._running, false, wo);
    assert.deepEqual([!!c._roomOn, !!c._roomPk, c._inside, c._poseName], [false, false, true, 'hidden'], wo);
    nichtsVomRaum(c, `${wo}: abgehängt`);
    await vor(8000);
    assert.deepEqual([!!c._roomOn, c.ruf.filter((a) => a === 'cook').length], [false, 1], `${wo}: abgehängt läuft nichts`);
    const t0 = jetzt;
    c.connectedCallback();
    c.hass = frisch ? { ...c._hass, states: {} } : { ...c._hass };
    await bis(() => hat(pika, 'cooking'), 30000, `${wo}: am Ofen`);
    assert.ok(c._roomOn && c._roomPk && hat(raum, 'on'), wo);
    assert.ok(Math.abs(c._x - (c._roomG.spots.cook.x * c._H) / RU) < 0.01, wo);
    if (frisch) {
      // der Stand ist frisch, niemand hat ihn inzwischen woanders gesehen: Er steht gleich wieder am Ofen
      assert.ok(jetzt - t0 < 100, `${wo}: nach ${jetzt - t0} ms`);
      assert.ok(hat(raum, 'cut') && !hat(pika, 'rin'), `${wo}: ohne Übergang`);
    } else {
      // erst nach der Frist für den Stand (0,6 s): Inzwischen sah man den Bau, also öffnet sich die Ansicht wie sonst
      assert.ok(jetzt - t0 > 600 + ROOM_T.open, `${wo}: nach ${jetzt - t0} ms`);
      assert.ok(!hat(raum, 'cut'), `${wo}: mit Übergang`);
    }
    assert.deepEqual(c.ruf.slice(c.ruf.indexOf('cook')), ['cook', 'cook'], `${wo}: aus dem Bau gleich in den Raum`);
    await bis(() => c.hinaus === 1, 200000, 'hinaus');
    draussen(c, `${wo}: am Ende`);
    assert.deepEqual(c.falsch, [], wo);
    assert.deepEqual(fehler(c), [], wo);
  }
});

test('Jede Kartengröße: Er kommt an der Tür herein, steht am Ofen im Bild und sitzt am Ende wieder im Bau', async () => {
  for (const [W, Hs] of GROESSEN) {
    const c = karte({ W, Hs });
    const wo = `${W} × ${Hs}`;
    const px = (u) => (u * c._H) / RU;
    await bis(() => hat(c._el.pika, 'cooking'), 60000, `${wo}: am Ofen`);
    const G = c._roomG;
    assert.equal(G.key, T.roomGeo(W, c._H, c._g.pW).key, wo);
    assert.equal(c._H, T.sceneUnit(W, Hs), wo);
    assert.match(c._el.raum.html, new RegExp(`viewBox="0 0 ${G.Wu} ${RU}"`), wo);
    assert.ok(Math.abs(c.xHinein - px(G.spots.door.x)) < 0.01, `${wo}: herein bei ${c.xHinein}`);
    assert.ok(Math.abs(c._x - px(G.spots.cook.x)) < 0.01, `${wo}: steht bei ${c._x}, Platz bei ${px(G.spots.cook.x)}`);
    assert.ok(c._x >= c._g.pW * 0.45 && c._x <= W - c._g.pW * 0.45, `${wo}: im Bild`);
    // Auf hohen Karten liegt der Mittelpunkt des Übergangs in der Bühne (den unteren H px), nicht in der ganzen Karte
    const ry = parseFloat(c._el.raum.style['--ry']);
    assert.ok(ry > 0 && ry < c._H, `${wo}: --ry ${ry}`);
    assert.ok(Math.abs(ry + (Hs - c._H) - (c._g.hole.top + c._g.hole.lip) / 2) < 0.06, `${wo}: Mitte der Tür`);
    await bis(() => c.hinaus === 1, 200000, `${wo}: hinaus`);
    draussen(c, wo);
    assert.deepEqual(c.falsch, [], wo);
    assert.deepEqual(fehler(c), [], wo);
  }
});

// FUND (Gerüst): Die Tür des Raums liegt links von der Stelle, bis zu der _walkTo geht (siehe stube.test.mjs). Hinein
// stellt ihn _roomPkIn dorthin, hinaus kommt er nur bis zur Klemme: Er verschwindet neben der Tür.
test('Jede Kartengröße: hinaus verschwindet er an der Stelle, an der er hereinkam (in der Tür des Raums)', async () => {
  const daneben = [];
  for (const [W, Hs] of GROESSEN) {
    const c = karte({ W, Hs });
    await bis(() => c.hinaus === 1, 200000, `${W} × ${Hs}: hinaus`);
    if (Math.abs(c.xHinaus - c.xHinein) > 0.5) daneben.push(`${W} × ${Hs}: herein bei ${c.xHinein.toFixed(1)} px, hinaus bei ${c.xHinaus.toFixed(1)} px`);
  }
  assert.deepEqual(daneben, []);
});

// FUND (Gerüst, Stil gegen Skript): Das Verschwinden in der Tür steht im Stil als Übergang an .clipw
// (.pika.rout .clipw { opacity: 0; transform: scale(.8); transition: opacity .26s, transform .26s }). An genau diesem
// Element setzt _pose bei jedem Aufruf style="transition: clip-path …" (src/karte/alltag.js, zuletzt _roomPkIn →
// _pose('out', 0)). Ein Stil am Element schlägt jede Regel des Stylesheets: Deckkraft und Größe springen, er ist
// sofort weg, und die Karte wartet danach ROOM_T.pk ms auf einen Übergang, den es nicht gibt. (Das Erscheinen, rin,
// ist eine Animation und davon nicht betroffen.)
test('Hinaus: Verschwindet er in der Tür (rout), wirkt der Übergang aus dem Stil – kein Stil am selben Element überstimmt ihn', async () => {
  const regel = T.STYLES.match(/\.pika\.rout \.clipw \{([^}]*)\}/);
  assert.ok(regel, 'Regel für das Verschwinden');
  const perUebergang = /(?:^|[\s;])transition:/.test(regel[1]) && !/!important/.test(regel[1]);
  assert.match(T.STYLES, /\.pika\.rin \.clipw \{ animation: st-rin/, 'das Erscheinen ist eine Animation');
  const c = karte();
  let amElement = null;
  c.wartet = () => {
    if (hat(c._el.pika, 'rout')) amElement ??= c._el.clipw.style.transition ?? '';
  };
  await bis(() => c.hinaus === 1, 200000, 'hinaus');
  assert.ok(amElement != null, 'er verschwand in der Tür');
  assert.ok(!(perUebergang && amElement),
    `Der Stil blendet .clipw mit „${regel[1].trim()}“ aus, am Element steht aber style="transition: ${amElement}" (aus _pose): Das gewinnt, er verschwindet ohne Übergang`);
});

// ---------- 5b. Abbruch ----------

// Wird roomLeave selbst abgebrochen, fängt _step es wieder an: In der Folge der Aktionen zählt es einmal
// (ebenso comeOut: Landet das Futter, während er aus dem Bau kommt, bricht das ab und beginnt noch einmal)
const einmal = (L) => L.filter((a, i) => !(['roomLeave', 'comeOut'].includes(a) && L[i - 1] === a));
// Ein voller Lauf → { c, erste: erste Wartestelle der Beschäftigung, n: Zahl der Wartestellen bis er draußen ist }
const voll = async (opt) => {
  const c = karte(opt);
  await bis(() => c.hinaus === 1, 200000, 'hinaus');
  return { c, erste: c.erste, n: c.warten };
};
// Ein Lauf, in dem an der Wartestelle stopp etwas geschieht (tu), bis er (wieder) draußen ist
// (ziel ohne Angabe: Er ist hinausgegangen, oder das Fenster ist vorbei und der Raum zu)
const mitStopp = async (opt, stopp, tu, ziel = null) => {
  const c = karte(opt);
  const F = fensterVon(opt.k ?? K0);
  ziel ??= (k) => k.hinaus >= 1 || (!k._roomOn && jetzt > F.end + 6000);
  c.wartet = (n) => {
    if (n !== stopp) return;
    c.wartet = null;
    c.stoppBei = { action: c._action, roomOn: !!c._roomOn, roomPk: !!c._roomPk, t: jetzt, cooks: c.ruf.filter((a) => a === 'cook').length };
    tu(c);
  };
  await bis(() => c.stoppBei && ziel(c), 300000, `Wartestelle ${stopp}: Ziel`);
  return c;
};

test('Abbruch an jeder Wartestelle: Die Schleife räumt auf und macht weiter; am Ende sitzt er im Bau, vom Raum bleibt nichts', async () => {
  for (const still of [false, true]) {
    ruhe.matches = still;
    try {
      const V = await voll();
      assert.ok(V.n - V.erste >= 30, `nur ${V.n - V.erste} Wartestellen`);
      const orte = new Set();
      for (let stopp = V.erste; stopp < V.n; stopp++) {
        const wo = `${still ? 'Bewegung reduzieren, ' : ''}Abbruch an Wartestelle ${stopp}`;
        const c = await mitStopp({}, stopp, (k) => k._interrupt());
        orte.add(`${c.stoppBei.action}:${c.stoppBei.roomOn}:${c.stoppBei.roomPk}`);
        draussen(c, wo);
        assert.deepEqual(c.falsch, [], wo);
        assert.deepEqual(fehler(c), [], wo);
        // ohne Anlass abgebrochen nimmt er die Beschäftigung wieder auf, solange ihr Fenster läuft (höchstens einmal neu)
        const cooks = c.ruf.filter((a) => a === 'cook').length;
        assert.ok(cooks >= 1 && cooks <= 2, `${wo}: ${cooks}-mal begonnen`);
        assert.ok(c.hinaus === 1, wo);
        await vor(3000);
        nichtsVomRaum(c, `${wo}, 3 s später`);
        assert.deepEqual(fehler(c), [], wo);
      }
      // abgebrochen wurde in jedem Zwischenstand: auf dem Weg zum Bau, beim Öffnen, im Raum, beim Hinausgehen
      for (const o of ['cook:false:false', 'cook:true:false', 'cook:true:true', 'roomLeave:true:true', 'roomLeave:true:false']) {
        assert.ok(orte.has(o), `${still ? 'still: ' : ''}kein Abbruch im Stand ${o} (${[...orte].join(' ')})`);
      }
    } finally {
      ruhe.matches = false;
    }
  }
});

test('Abbruch mit Anlass (etwas anderes steht an): von jeder Wartestelle aus zuerst hinaus, dann erst das andere', async () => {
  const V = await voll();
  for (let stopp = V.erste; stopp < V.n; stopp++) {
    const wo = `Wartestelle ${stopp}`;
    // wie ein Vorschau-Knopf oder der Haus-Bote: _next und Abbruch
    const c = await mitStopp({}, stopp, (k) => {
      k._next = 'squeak';
      k._interrupt();
    }, (k) => k.ruf.includes('squeak'));
    const i = c.ruf.lastIndexOf('cook');
    const danach = einmal(c.ruf.slice(i + 1));
    if (c.stoppBei.roomOn) {
      assert.deepEqual(danach, ['roomLeave', 'comeOut', 'squeak'], wo);
      assert.equal(c.hinaus, 1, wo);
      assert.equal(c.ruf.filter((a) => a === 'roomLeave').length, c.stoppBei.action === 'roomLeave' ? 2 : 1, wo);
    } else assert.deepEqual(danach.filter((a) => a !== 'comeOut'), ['squeak'], `${wo}: der Raum war noch zu`);
    assert.equal(c.ruf.filter((a) => a === 'cook').length, 1, `${wo}: nicht neu begonnen`);
    assert.deepEqual([!!c._roomOn, !!c._roomPk, c._inside], [false, false, false], wo);
    nichtsVomRaum(c, wo);
    assert.deepEqual(c.falsch, [], wo);
    assert.deepEqual(fehler(c), [], wo);
  }
});

test('Abbruch beim Hinausgehen, zweimal hintereinander: _step fängt roomLeave jedes Mal wieder an', async () => {
  const V = await voll();
  const raus = V.c.wo.map((a, n) => (a === 'roomLeave' ? n : -1)).filter((n) => n >= 0);
  assert.ok(raus.length >= 3, `Wartestellen in roomLeave: ${raus}`);
  let laeufe = 0;
  for (const erster of raus) {
    // der zweite Abbruch an jeder Wartestelle des zweiten Anlaufs (bis zu vier weiter)
    for (let d = 1; d <= 4; d++) {
      const c = karte();
      let zweiter = -1;
      c.wartet = (n) => {
        if (n === erster) {
          zweiter = n + d;
          c._interrupt();
        } else if (n === zweiter && c._action === 'roomLeave') {
          c.doppelt = true;
          c._interrupt();
        }
      };
      await bis(() => c.hinaus >= 1, 300000, 'hinaus');
      const wo = `Abbruch an ${erster} und ${erster + d}`;
      draussen(c, wo);
      assert.deepEqual(c.falsch, [], wo);
      assert.deepEqual(fehler(c), [], wo);
      assert.equal(c.ruf.filter((a) => a === 'roomLeave').length, c.doppelt ? 3 : 2, wo);
      if (c.doppelt) laeufe++;
    }
  }
  assert.ok(laeufe >= 4, `nur ${laeufe} Läufe mit zwei Abbrüchen in roomLeave`);
});

// Abbruch im letzten Warten von roomLeave (der Kreis schließt sich schon, _roomOn gilt noch), und gleich steht wieder
// etwas im Raum an: _roomIn muss die Ansicht neu öffnen. Bis 0.51-Arbeitsstand 6410952 stand er dann im Raum hinter
// geschlossener Ansicht (Fund des Basteln-Agents).
test('Abbruch, während sich die Ansicht schließt, und gleich wieder in den Raum: Die Ansicht geht wieder auf', async () => {
  const V = await voll();
  const raus = V.c.wo.map((a, n) => (a === 'roomLeave' ? n : -1)).filter((n) => n >= 0);
  const letzte = raus[raus.length - 1];
  const c = karte();
  let zu = false;
  c.wartet = (n) => {
    if (n !== letzte) return;
    // er sitzt schon verborgen im Bau, die Ansicht ist zu, der Zustand gilt noch
    zu = !c._roomPk && c._roomOn && !hat(c._el.raum, 'on');
    c._next = 'cook';
    c._interrupt();
  };
  await bis(() => zu, 300000, 'Abbruch im letzten Warten');
  await bis(() => c._roomPk && hat(c._el.pika, 'cooking'), 120000, 'wieder am Ofen');
  assert.ok(c._roomOn && hat(c._el.raum, 'on') && hat(c._el.raumv, 'on') && hat(c._el.scene, 'stube'), 'die Ansicht steht wieder');
  assert.deepEqual(fehler(c), []);
});

// Päckchen: Unter der Ansicht sähe niemand den Ballon, der Knopf wirkte tot. Wartet draußen eins (am Ballon oder am
// Boden), bleibt er nicht im Raum und geht nicht hinein; bei Unwetter wartet es wie immer, bis er herauskommt.
test('Päckchen im Raum: Wartet draußen eins, geht er hinaus und nicht wieder hinein (außer bei Unwetter)', async () => {
  const c = karte();
  await bis(() => hat(c._el.pika, 'cooking'), 60000, 'am Ofen');
  assert.equal(c._roomGift(), false, 'ohne Ballon');
  assert.equal(c._actOk('cook'), true);
  c._cfg.gifts = true;
  c._gb = { stage: 'hover' };
  assert.equal(c._roomGift(), true, 'Ballon schwebt');
  assert.equal(c._actOk('cook'), false, 'solange beginnt nichts im Raum');
  assert.equal(c._roomStay(), false, 'und er bleibt nicht');
  const shelter = c._wx.shelter;
  c._wx.shelter = true;
  assert.equal(c._roomGift(), false, 'bei Unwetter wartet das Päckchen');
  assert.equal(c._actOk('cook'), true);
  c._wx.shelter = shelter;
  c._cfg.gifts = false;
  assert.equal(c._roomGift(), false, 'ohne Päckchen in der Konfiguration');
  c._cfg.gifts = true;
  // der Abbruch, den der neue Ballon auslöst: hinaus, und solange das Päckchen wartet, nicht wieder hinein
  c._interrupt();
  await bis(() => c.hinaus >= 1, 200000, 'hinaus');
  draussen(c, 'Päckchen');
  assert.equal(c._slotNow(), null, 'kein Fenster im Raum, solange das Päckchen wartet');
  c._gb = null;
  assert.deepEqual(fehler(c), []);
});

// ---------- Funde aus dem Review von 0.51 ----------

// Eine Fest-Aktion (Feuerwerk um Mitternacht, Konfetti am 11.11.) schiebt sich an _step vorbei: Im Raum muss sie
// trotzdem erst hinaus, sonst stünde er 40 Sekunden im Raum, und das Feuerwerk liefe unter der Ansicht.
test('Fest-Aktion im Raum (_festForce): erst hinaus, dann die Aktion', async () => {
  const c = karte();
  await bis(() => hat(c._el.pika, 'cooking'), 60000, 'am Ofen');
  // (die Feste sind in dieser Welt stillgelegt: hier das echte _festForce; die Aktion selbst wird nur notiert)
  let bei = null;
  const run = c._run;
  c._run = function (name, ...a) {
    if (name === 'festConfetti') bei = { on: !!this._roomOn, pk: !!this._roomPk, inside: !!this._inside };
    return run.call(this, name, ...a);
  };
  c._urlaubFern = () => false;
  T.PikaPetCard.prototype._festForce.call(c, 'festConfetti');
  await bis(() => bei, 200000, 'Fest-Aktion');
  assert.deepEqual(bei, { on: false, pk: false, inside: true }, 'er sitzt im Bau, die Ansicht ist zu');
  assert.ok(c.ruf.indexOf('roomLeave') >= 0 && c.ruf.indexOf('roomLeave') < c.ruf.lastIndexOf('festConfetti'), String(c.ruf));
  assert.deepEqual(fehler(c), []);
});

// Effekte, die zum Pika gehören, liegen im Raum in einer eigenen Ebene: .fx mit allem von draußen ist dort verborgen
test('Herzchen und Schriftzüge des Pikas: im Raum in .fxr, draußen in .fx', async () => {
  const c = karte();
  assert.equal(c._fxEl(), c._el.fx, 'draußen');
  await bis(() => hat(c._el.pika, 'cooking'), 60000, 'am Ofen');
  assert.ok(c._el.fxr && c._el.fxr !== c._el.fx);
  assert.equal(c._fxEl(), c._el.fxr, 'im Raum');
  await bis(() => c.hinaus >= 1, 300000, 'hinaus');
  assert.equal(c._fxEl(), c._el.fx, 'wieder draußen');
});

// 0.53: Erinnerungen im Raum. Der Raum wird nur bei neuer Größe gezeichnet; gefüllt wird beim Öffnen und mit jedem
// neuen Stand, und nur, wenn sich etwas geändert hat.
test('Erinnerungen im Raum: _roomMemSync füllt die Plätze aus dem Tagesplan, nur bei Änderung, und nach neuem Zeichnen wieder', async () => {
  const c = karte();
  await bis(() => hat(c._el.pika, 'cooking'), 60000, 'am Ofen');
  const platz = (p) => (p === 'plv' ? c._el.raumv : c._el.raum).querySelector(`.st-m-${p}`);
  const stand = () => ['bild', 'glas', 'brett', 'pl', 'plv'].map((p) => platz(p).gesetzt || 0);
  assert.ok(stand().every((n) => n >= 1), `beim Öffnen gefüllt: ${stand()}`);
  // Ein Stand mit Blüten, Erlebnissen und Schätzen
  const d = T.pikaDay(c._haNow());
  const bit = (k) => 1 << T.MEM_BITS.indexOf(k);
  c._plan = {
    ...c._plan,
    hay: { n: 6, t: c._haNow(), c: '012340', m: 0 },
    cute: { d, n: 3, m: bit('coffee') | bit('bird') | bit('lz') },
    gift: { u: 0b00011100, v: (1 << 2) | (1 << 10), z: 4, o: 4, i: 0, w: (1 << 3) | (1 << 4) | (1 << 11) | (1 << 19) },
  };
  const vor = stand();
  c._roomMemSync();
  assert.deepEqual(stand(), vor.map((n) => n + 1), 'neuer Stand: jeder Platz einmal gesetzt');
  assert.ok(platz('bild').html.includes(T.DREAM.bird.match(/fill="#[0-9a-f]+"/)[0]), 'Bild: der Vogel (Kaffee nur ohne Besseres)');
  assert.equal(platz('glas').html.split('<rect').length - 1, 6, 'sechs Blüten in den Gläsern');
  const pal = c._flowerPal();
  assert.ok(platz('glas').html.includes(`fill="${pal[0]}"`) && platz('glas').html.includes(`fill="${pal[4 % pal.length]}"`));
  assert.ok(platz('pl').html.includes('<svg x=') && platz('pl').html.includes('#fff7d6'), 'goldener Plüsch-Pino auf dem Kissen');
  assert.ok(platz('plv').html.includes('st-dunkel'));
  // Brett: je nach Breite der Karte; hier (600 breit) vier Plätze: Fernrohr, Sonnenbrille, Kamera (golden), Radio
  assert.equal(c._roomG.brett.n, 4);
  assert.equal(platz('brett').html.split('<svg x=').length - 1, 4);
  assert.equal(platz('brett').html.split('fill="#f2c230"').length - 1, 1, 'die Kamera ist golden');
  // Gleicher Stand: nichts wird neu gesetzt
  const nach = stand();
  c._roomMemSync();
  c._roomMemSync();
  assert.deepEqual(stand(), nach);
  // Ein Erlebnis von gestern zählt nicht: Es hängt wieder das Blumenbild
  c._plan = { ...c._plan, cute: { d: d - 1, n: 3, m: bit('bird') } };
  c._roomMemSync();
  assert.ok(platz('bild').html.includes('#9fd07a'), 'Blumenbild');
  // Vorschau: genau dieses Motiv
  c._dbgRoomPic = 'kirby';
  c._roomMemSync();
  assert.ok(platz('bild').html.includes('#d9a55a'));
  delete c._dbgRoomPic;
  // Neu gezeichnet (andere Größe): Die Plätze sind leer und werden wieder gefüllt
  const key = c._roomMemKey;
  c._roomG = null;
  c._roomDraw();
  assert.ok(c._roomMemKey && platz('glas').gesetzt > nach[1], 'nach dem Zeichnen wieder gefüllt');
  assert.equal(c._roomMemKey.split('|')[0], key.split('|')[0]);
  assert.deepEqual(fehler(c), []);
});

test('Erinnerungen im Raum: ohne Plan, ohne Raum und ohne Päckchen geschieht nichts Falsches', () => {
  const c = karte({ start: false });
  c._roomG = null;
  c._roomMemSync(); // noch nie gezeichnet
  assert.equal(c._roomMemKey ?? null, null);
  c._roomDraw();
  // ohne Plan: nichts geschieht, der Stand bleibt
  const plan0 = c._plan;
  const key0 = c._roomMemKey;
  c._plan = null;
  c._roomMemSync();
  assert.equal(c._roomMemKey, key0);
  c._plan = plan0;
  const leer = { ...c._plan, gift: null, cute: null, hay: { n: 3, t: c._haNow(), c: '', m: 0 } };
  c._plan = leer;
  c._roomMemSync();
  assert.equal(c._el.raum.querySelector('.st-m-glas').html, '', 'drei Bündel, keine Blüte: leere Gläser');
  assert.equal(c._el.raum.querySelector('.st-m-brett').html, '');
  assert.equal(c._el.raum.querySelector('.st-m-pl').html, '');
  assert.ok(c._el.raum.querySelector('.st-m-bild').html.includes('#9fd07a'));
  // Die Laterne brennt draußen neben der Tür: Dann steht sie nicht zugleich auf dem Brett
  c._plan = { ...leer, gift: { u: 0, v: 0, z: 2, o: 2, i: 0, w: (1 << 1) | (1 << 3) | (1 << 4) } };
  c._roomMemSync();
  const brett = () => c._el.raum.querySelector('.st-m-brett').html.split('<svg x=').length - 1;
  assert.equal(brett(), 3, 'Kamera, Radio, Laterne');
  c._a2LanternStand = { until: Date.now() + 60000 };
  c._roomMemSync();
  assert.equal(brett(), 2, 'die Laterne steht draußen');
  c._a2LanternStand = null;
  c._roomMemSync();
  assert.equal(brett(), 3);
  // Dieselben Schranken wie draußen. Ein Schatz, der hier noch am Ballon hängt oder im Päckchen liegt (woanders schon
  // ausgepackt), steht noch nicht im Raum: der Plüsch-Pino (Album 1) und die Kamera (Album 2)
  c._plan = { ...leer, gift: { u: 1 << 2, v: 0, z: 3, o: 3, i: 2, w: (1 << 1) | (1 << 3) | (1 << 4) } };
  c._roomMemSync();
  assert.ok(c._el.raum.querySelector('.st-m-pl').html.includes('<svg x='), 'Plüsch-Pino ausgepackt');
  c._gb = { item: 2, alb: 1, z: 3, stowed: false };
  c._roomMemSync();
  assert.equal(c._el.raum.querySelector('.st-m-pl').html, '', 'liegt hier noch im Päckchen');
  c._gb = { item: 3, alb: 2, z: 3, stowed: false };
  c._roomMemSync();
  assert.equal(brett(), 2, 'die Kamera liegt hier noch im Päckchen');
  c._gb = null;
  // Ohne Päckchen (gifts: false) gibt es im Raum wie draußen keinen Schatz
  c._roomMemSync();
  assert.equal(brett(), 3);
  const cfg = c._cfg;
  c._cfg = { ...cfg, gifts: false };
  c._roomMemSync();
  assert.equal(brett(), 0);
  assert.equal(c._el.raum.querySelector('.st-m-pl').html, '');
  c._cfg = cfg;
  // Mit dem Takt wird nachgefüllt, solange die Ansicht offen ist (die Laterne geht aus, ohne dass sich der Plan ändert)
  assert.match(quell('karte/lebensschleife.js'), /if \(this\._plan\) this\._hayFromPlan\(\);\n\s+if \(this\._roomOn\) this\._roomMemSync\(\);/);
  // Der Stand des Tagesplans ruft das Füllen, solange die Ansicht offen ist
  assert.match(quell('karte/tagesplan.js'), /this\._giftFromPlan\(\);\n\s+if \(this\._roomOn\) this\._roomMemSync\(\);/);
});

// Eine Karte ohne Raum wählt selbst keine Station. Steht aber eine im Plan (ein anderes Gerät hat den Raum), zeigt sie
// in dem Fenster ersatzweise Fernsehen (wie bis 0.50 bei Regen), statt nichts zu zeigen, und lässt die Station stehen.
test('Karte ohne Raum (anderes Areal): Fenster mit einer Station zeigt Fernsehen, im Plan bleibt die Station', async () => {
  const F = fensterVon(K0, 'cook');
  const c = karte({ cfg: { areal: 'fels' } });
  assert.equal(c._roomOk(), false);
  const S = c._bigAt(F.start + 1000);
  assert.deepEqual([S.act, S.rec], ['tv', 'cook']);
  const ops = [];
  c._planOp = (op) => ops.push(op);
  c._run = async () => {};
  await c._runSlot(S);
  assert.deepEqual(ops.filter((o) => o.t === 'rec').map((o) => o.a), ['cook']);
  // mit Raum: die Station selbst
  const d = karte();
  const D = d._bigAt(F.start + 1000);
  assert.deepEqual([D.act, D.rec], ['cook', 'cook']);
});

// ---------- 5c. Sofort zu: _roomShut, _stop, Größe, Areal ----------

test('_roomShut aus jedem Zwischenstand: sofort zu, ohne Übergang; er sitzt verborgen im Bau; ohne offenen Raum geschieht nichts', async () => {
  const V = await voll();
  const F = fensterVon(K0);
  const orte = new Set();
  for (let stopp = V.erste; stopp < V.n; stopp++) {
    const wo = `Wartestelle ${stopp}`;
    let vorher = null;
    let gleich = null;
    const c = await mitStopp({}, stopp, (k) => {
      const { pika, raum, raumv, scene } = k._el;
      vorher = { on: !!k._roomOn, pk: !!k._roomPk, x: k._x, inside: k._inside, pose: k._poseName, kl: klassen(pika).sort().join(' '), z: pika.style.zIndex };
      // wie in _layout: sofort zu, dann bricht die Aktion ab (das räumt Haltung und Werkzeug weg)
      k._roomShut();
      gleich = {
        on: !!k._roomOn, pk: !!k._roomPk, x: k._x, inside: k._inside, pose: k._poseName, kl: klassen(pika).sort().join(' '), z: pika.style.zIndex,
        raum: [hat(raum, 'on'), hat(raumv, 'on'), hat(scene, 'stube')], cut: [hat(raum, 'cut'), hat(raumv, 'cut')],
        t: [...klassen(raum), ...klassen(raumv)].filter((x) => x.startsWith('t-')), raumIn: ['inroom', 'rin', 'rout'].filter((x) => hat(pika, x)),
      };
      k._interrupt();
    });
    orte.add(`${vorher.on}:${vorher.pk}`);
    if (!vorher.on) {
      // kein Raum offen: _roomShut rührt nichts an
      assert.deepEqual([gleich.on, gleich.pk, gleich.x, gleich.inside, gleich.pose, gleich.kl, gleich.z], [false, false, vorher.x, vorher.inside, vorher.pose, vorher.kl, vorher.z], wo);
    } else {
      assert.deepEqual([gleich.on, gleich.pk], [false, false], wo);
      assert.deepEqual([gleich.inside, gleich.pose, gleich.x], [true, 'hidden', c._g.home], `${wo}: verborgen im Bau`);
      assert.deepEqual(gleich.raum, [false, false, false], `${wo}: Ansicht zu`);
      assert.deepEqual(gleich.cut, [true, true], `${wo}: ohne Übergang`);
      assert.deepEqual([gleich.t, gleich.raumIn], [[], []], wo);
      assert.match(String(gleich.z), /^\d+$/, `${wo}: Ebene`);
    }
    // die Schleife geht weiter (die Beschäftigung beginnt noch einmal, solange ihr Fenster läuft) und endet draußen
    amEnde(c, wo);
    if (vorher.on && c.stoppBei.t < F.end - 6000) assert.ok(c.hinaus === 1 && c.ruf.filter((a) => a === 'cook').length === 2, `${wo}: beginnt noch einmal`);
    assert.deepEqual(c.falsch, [], wo);
    assert.deepEqual(fehler(c), [], wo);
  }
  assert.deepEqual([...orte].sort(), ['false:false', 'true:false', 'true:true']);
  // zweimal hintereinander und ohne Szene: nichts
  const c = karte();
  c._roomShut();
  c._roomShut();
  assert.deepEqual([!!c._roomOn, !!c._roomPk, klassen(c._el.raum)], [false, false, []]);
  const leerK = Object.create(T.PikaPetCard.prototype);
  leerK._roomOn = true;
  assert.doesNotThrow(() => leerK._roomShut());
});

test('_stop() mitten im Raum: Die Schleife hält, die Ansicht ist sofort zu, er sitzt im Bau; wieder gestartet steigt er wieder ein', async () => {
  const V = await voll();
  const F = fensterVon(K0);
  for (let stopp = V.erste; stopp < V.n; stopp++) {
    const wo = `Wartestelle ${stopp}`;
    const c = karte();
    let vorher = null;
    c.wartet = (n) => {
      if (n !== stopp) return;
      c.wartet = null;
      vorher = { on: !!c._roomOn, pk: !!c._roomPk, inside: c._inside, x: c._x };
      c._stop();
    };
    await bis(() => vorher, 300000, wo);
    // gleich nach _stop: Schleife aus, Raum zu, nichts von der Station am Pika
    assert.equal(c._running, false, wo);
    assert.equal(c._action, null, wo);
    assert.deepEqual([!!c._roomOn, !!c._roomPk], [false, false], wo);
    nichtsVomRaum(c, wo);
    for (const k of ['inroom', 'rin', 'rout', 'cooking', 'walking', 'lick', 'look-up']) assert.ok(!hat(c._el.pika, k), `${wo}: .${k}`);
    if (vorher.on) {
      assert.deepEqual([c._inside, c._poseName, c._x], [true, 'hidden', c._g.home], `${wo}: verborgen im Bau`);
      assert.ok(hat(c._el.raum, 'cut') && hat(c._el.raumv, 'cut'), `${wo}: ohne Übergang`);
    } else assert.equal(c._inside, vorher.inside, wo);
    assert.deepEqual(stand(c, wo, true), [], wo);
    // angehalten geschieht nichts mehr
    const rufe = c.ruf.length;
    const tStop = jetzt;
    await vor(5000);
    assert.equal(c.ruf.length, rufe, `${wo}: die Schleife steht`);
    assert.deepEqual([!!c._roomOn, !!c._roomPk], [false, false], wo);
    // wieder gestartet (Karte wieder zu sehen): Läuft das Fenster noch, kocht er weiter, sonst kommt er aus dem Bau
    c._start();
    if (tStop + 5000 < F.end - 4000) {
      await bis(() => c.hinaus >= 1, 300000, `${wo}: hinaus`);
      draussen(c, wo);
      assert.ok(c.ruf.filter((a) => a === 'cook').length === 2, `${wo}: kocht weiter`);
    } else {
      await vor(4000);
      assert.equal(c.ruf.filter((a) => a === 'cook').length, 1, `${wo}: das Fenster ist vorbei`);
      nichtsVomRaum(c, wo);
    }
    assert.deepEqual(c.falsch, [], wo);
    assert.deepEqual(fehler(c), [], wo);
  }
});

test('Karte nicht mehr zu sehen und wieder da (_visSync): zu, und beim Wiedersehen steht er ohne Übergang wieder am Ofen', async () => {
  const c = karte();
  const { pika, raum, raumv } = c._el;
  const px = (u) => (u * c._H) / RU;
  await bis(() => hat(pika, 'cooking'), 60000, 'am Ofen');
  await vor(8000);
  DOK.hidden = true;
  c._visSync();
  assert.equal(c._running, false);
  assert.deepEqual([!!c._roomOn, !!c._roomPk, c._inside, c._poseName], [false, false, true, 'hidden']);
  nichtsVomRaum(c, 'versteckt');
  await vor(10000);
  DOK.hidden = false;
  const n0 = c.warten;
  c._visSync();
  // der erste Schritt der Schleife: gleich wieder im Raum, am Platz, ohne Weg und ohne Kreis
  await bis(() => c.warten > n0, 2000, 'Schleife läuft');
  await bis(() => hat(pika, 'cooking'), 1000, 'am Ofen');
  assert.ok(c._roomOn && c._roomPk);
  assert.deepEqual([hat(raum, 'on'), hat(raum, 'cut'), hat(raumv, 'on'), hat(raumv, 'cut')], [true, true, true, true], 'steht ohne Übergang');
  assert.ok(Math.abs(c._x - px(c._roomG.spots.cook.x)) < 0.01);
  assert.equal(pika.style.transition, 'none');
  assert.ok(!hat(pika, 'rin') && !hat(pika, 'walking') && !hat(pika, 'inside'));
  assert.equal(pika.style.zIndex, 'var(--z-stp)');
  await bis(() => c.hinaus === 1, 200000, 'hinaus');
  draussen(c, 'am Ende');
  assert.deepEqual(c.falsch, []);
  assert.deepEqual(fehler(c), []);
});

test('Größe ändert sich mitten im Raum: sofort zu, die Beschäftigung beginnt in der neuen Größe noch einmal, der Raum wird neu gezeichnet', async () => {
  const V = await voll();
  const F = fensterVon(K0);
  let imRaum = 0;
  for (let stopp = V.erste; stopp < V.n; stopp++) {
    const wo = `Wartestelle ${stopp}`;
    let vorher = null;
    let gleich = null;
    const c = await mitStopp({}, stopp, (k) => {
      vorher = { on: !!k._roomOn, pk: !!k._roomPk, key: k._roomG?.key, n: k.abbr };
      k._el.scene.clientWidth = 460;
      k._layout();
      gleich = { on: !!k._roomOn, pk: !!k._roomPk, inside: k._inside, pose: k._poseName, x: k._x, home: k._g.home, abbr: k.abbr - vorher.n, cut: hat(k._el.raum, 'cut'), an: hat(k._el.raum, 'on') };
      // dieselbe Größe noch einmal: nichts
      k._layout();
      gleich.nochmal = k.abbr - vorher.n;
    });
    assert.equal(c._W, 460, wo);
    assert.deepEqual([gleich.on, gleich.pk, gleich.an], [false, false, false], `${wo}: Raum zu`);
    if (vorher.on) {
      imRaum++;
      assert.deepEqual([gleich.inside, gleich.pose, gleich.x], [true, 'hidden', gleich.home], `${wo}: verborgen im Bau, an der neuen Tür`);
      assert.equal(gleich.cut, true, `${wo}: ohne Übergang`);
      assert.ok(gleich.abbr >= 1, `${wo}: die Beschäftigung bricht ab`);
    }
    assert.equal(gleich.nochmal, gleich.abbr, `${wo}: gleiche Größe bricht nicht ab`);
    amEnde(c, wo);
    // Lief das Fenster noch, stand er danach im neu gezeichneten Raum am Ofen der neuen Größe
    if (vorher.on && c.stoppBei.t < F.end - 6000) {
      assert.equal(c.ruf.filter((a) => a === 'cook').length, 2, `${wo}: beginnt noch einmal`);
      assert.notEqual(c._roomG.key, vorher.key, wo);
      assert.equal(c._roomG.key, T.roomGeo(460, c._H, c._g.pW).key, wo);
      assert.equal(c._el.raum.html, T.roomBack(c._roomG), `${wo}: neu gezeichnet`);
      assert.equal(c._el.raumv.html, T.roomFront(c._roomG), wo);
      assert.ok(Math.abs(c.xOfen - (c._roomG.spots.cook.x * c._H) / RU) < 0.01, `${wo}: am Ofen der neuen Größe (${c.xOfen})`);
    }
    assert.deepEqual(c.falsch, [], wo);
    assert.deepEqual(fehler(c), [], wo);
  }
  assert.ok(imRaum >= 25, `nur ${imRaum} Wartestellen im Raum`);
});

test('Areal wechselt mitten im Raum (Editor): zu, kein Raum mehr; das Fenster läuft im Felsbau als Fernsehen weiter', async () => {
  const V = await voll();
  // (jede dritte Wartestelle: Jeder Wechsel legt die Szene neu an)
  for (let stopp = V.erste; stopp < V.n; stopp += 3) {
    const wo = `Wartestelle ${stopp}`;
    const c = karte();
    let vorher = null;
    c.wartet = (n) => {
      if (n !== stopp) return;
      c.wartet = null;
      vorher = { on: !!c._roomOn, t: jetzt };
      c.setConfig({ ...c._cfg, areal: 'fels' });
    };
    await bis(() => vorher, 300000, wo);
    assert.equal(c._arealKey, 'fels', wo);
    assert.equal(c._roomOk(), false, wo);
    assert.deepEqual([!!c._roomOn, !!c._roomPk, c._roomG ?? null], [false, false, null], wo);
    nichtsVomRaum(c, wo);
    assert.ok(!hat(c._el.pika, 'inside') && !c._inside, `${wo}: die Wiese fängt neu an, er steht draußen`);
    assert.deepEqual(stand(c, wo, true), [], wo);
    // im Felsbau gibt es den Raum nicht: Das Fenster läuft, aber er kocht nicht
    assert.equal(c._actOk('cook'), false, wo);
    await vor(4000);
    assert.equal(c.ruf.filter((a) => a === 'cook').length, 1, `${wo}: beginnt im Felsbau nicht neu`);
    assert.deepEqual([!!c._roomOn, !!c._roomPk], [false, false], wo);
    assert.deepEqual(fehler(c), [], wo);
    // zurück zum Erdhügel
    c.setConfig({ ...c._cfg, areal: 'huegel' });
    assert.equal(c._roomOk(), true, wo);
    // Das Fenster hat der Felsbau ersatzweise als Fernsehen gezeigt (die Station steht schon im Plan, _bigAt): Am
    // Erdhügel geht es erst im nächsten Fenster wieder in den Raum, in diesem bleibt die Ansicht zu.
    await vor(4000);
    assert.deepEqual([!!c._roomOn, !!c._roomPk], [false, false], wo);
    assert.equal(c.ruf.filter((a) => a === 'cook').length, 1, wo);
    assert.deepEqual(c.falsch, [], wo);
    assert.deepEqual(fehler(c), [], wo);
  }
});

// ---------- 5d. Füttern, Schlafenszeit, Kaffee, Urlaub ----------

test('Füttern im Raum: Er geht gleich hinaus und frisst draußen; solange Futter da ist, beginnt die Beschäftigung nicht neu', async () => {
  const V = await voll();
  const F = fensterVon(K0);
  let sofort = 0;
  for (let stopp = V.erste; stopp < V.n; stopp++) {
    const wo = `Füttern an Wartestelle ${stopp}`;
    let frisst = null;
    const c = karte();
    const eat = c._eatFood;
    c._eatFood = function (food) {
      frisst = { on: !!this._roomOn, pk: !!this._roomPk, inside: this._inside, cooks: this.ruf.filter((a) => a === 'cook').length, t: jetzt, raum: klassen(this._el.raum).filter((k) => k !== 'cut') };
      return eat.call(this, food).then(() => { this.satt = jetzt; });
    };
    c.wartet = (n) => {
      if (n !== stopp) return;
      c.wartet = null;
      c.stoppBei = { action: c._action, roomOn: !!c._roomOn, t: jetzt, cooks: c.ruf.filter((a) => a === 'cook').length, abbr: c.abbr };
      c._onFeed();
      c.stoppBei.sofort = c.abbr > c.stoppBei.abbr;
      assert.equal(c._foods.length, 1, 'das Futter fällt');
      assert.equal(c._actOk('cook'), false, 'solange Futter fällt, geht Kochen nicht');
    };
    await bis(() => c.satt, 300000, `${wo}: gefressen`);
    // im Raum: sofort abgebrochen (nicht erst, wenn das Futter liegt)
    assert.equal(c.stoppBei.sofort, c.stoppBei.roomOn, `${wo}: Abbruch sofort nur im Raum`);
    if (c.stoppBei.roomOn) sofort++;
    // gefressen hat er draußen, bei geschlossenem Raum
    assert.deepEqual([frisst.on, frisst.pk, frisst.inside, frisst.raum], [false, false, false, []], `${wo}: frisst draußen`);
    // … und vom Füttern bis zum Fressen hat die Beschäftigung nicht neu begonnen
    assert.equal(frisst.cooks, c.stoppBei.cooks, `${wo}: beginnt nicht neu, solange Futter da ist`);
    const i = c.ruf.lastIndexOf('eatFood');
    const davor = einmal(c.ruf.slice(c.ruf.lastIndexOf('cook', i) + 1, i));
    if (c.stoppBei.roomOn) assert.deepEqual(davor, ['roomLeave', 'comeOut'], wo);
    else assert.ok(!davor.includes('cook') && davor.every((a) => ['roomLeave', 'comeOut', 'idle', 'look', 'wander', 'burrow', 'haySnack', 'squeak'].includes(a) || T.ACT_SMALL.includes(a)), `${wo}: ${davor}`);
    assert.equal(c._foods.length, 0, wo);
    assert.equal(c._plan.fd.filter((f) => f.e).length, 1, `${wo}: im Plan als gefressen vermerkt`);
    nichtsVomRaum(c, wo);
    // danach: Läuft das Fenster noch, geht er wieder hinein
    if (c.satt < F.end - 6000) {
      await bis(() => c.ruf.filter((a) => a === 'cook').length > frisst.cooks, 5000, `${wo}: kocht weiter`);
      const h0 = c.hinaus;
      await bis(() => c.hinaus > h0, 300000, `${wo}: hinaus`);
      draussen(c, wo);
    }
    assert.deepEqual(c.falsch, [], wo);
    assert.deepEqual(fehler(c), [], wo);
  }
  assert.ok(sofort >= 25, `nur ${sofort} Wartestellen im Raum`);
});

test('Futter von einem anderen Gerät (aus dem Plan): Er kocht weiter, bis es liegt, geht dann hinaus und frisst', async () => {
  const c = karte();
  await bis(() => hat(c._el.pika, 'cooking'), 60000, 'am Ofen');
  await vor(5000);
  const abbr = c.abbr;
  // wie _onFeed auf einem anderen Gerät: nur der Eintrag im Plan
  c._planOp({ t: 'feed', f: { t: Math.round(c._haNow() / 1000) * 1000, x: 50, k: 0, e: false } });
  assert.equal(c._foods.length, 1);
  assert.equal(c.abbr, abbr, 'noch kein Abbruch: es fällt erst');
  await bis(() => c.ruf.includes('eatFood'), 20000, 'frisst');
  assert.deepEqual(c.ruf.slice(c.ruf.indexOf('cook') + 1), ['roomLeave', 'comeOut', 'eatFood']);
  assert.deepEqual([!!c._roomOn, !!c._roomPk, c._inside], [false, false, false]);
  assert.deepEqual(c.falsch, []);
  assert.deepEqual(fehler(c), []);
});

test('Schlafenszeit im Raum: erst hinaus, dann schläft er im Bau ein (ohne noch einmal hineinzulaufen)', async () => {
  const V = await voll();
  for (let stopp = V.erste; stopp < V.n; stopp++) {
    const wo = `Schlafenszeit an Wartestelle ${stopp}`;
    const c = await mitStopp({}, stopp, (k) => {
      // wie der Takt (_tickCore): Die Uhr sagt Schlafenszeit, die laufende Aktion bricht ab
      k._dbgSleep = true;
      k._tickCore();
    }, (k) => k._asleep);
    const danach = einmal(c.ruf.slice(c.ruf.lastIndexOf('cook') + 1));
    assert.deepEqual(danach, c.stoppBei.roomOn ? ['roomLeave', 'goSleep'] : ['goSleep'], wo);
    assert.equal(c.ruf.filter((a) => a === 'cook').length, 1, wo);
    assert.deepEqual([!!c._roomOn, !!c._roomPk, c._inside, c._poseName, c._x], [false, false, true, 'sleep', c._g.home], wo);
    assert.ok(hat(c._el.pika, 'sleeping') && hat(c._el.pika, 'inside'), wo);
    nichtsVomRaum(c, wo);
    // er schläft: Das Fenster läuft noch, aber es beginnt nichts
    await vor(5000);
    assert.ok(c.ruf.slice(c.ruf.lastIndexOf('goSleep') + 1).every((a) => a === 'dream'), wo);
    assert.deepEqual(c.falsch, [], wo);
    assert.deepEqual(fehler(c), [], wo);
  }
});

test('Schlafenszeit nach der Uhr: Um 21 Uhr bricht der Takt das Kochen ab, er geht hinaus und schläft', async () => {
  // ein Fenster, das zwei Minuten vor 21 Uhr beginnt (so etwas würfelt die Auswahl nicht mehr fürs Bett, aber fürs Kochen)
  let neun = 0;
  let k = 0;
  for (let tag = 18; tag < 400 && !k; tag++) {
    neun = new Date(2026, 10, tag, 21).getTime();
    const j = Math.floor(neun / T.ACT_WIN.big);
    if (T.bigStart(j) > neun - 50000 && T.bigStart(j) < neun - 25000) k = j;
  }
  assert.ok(k, 'ein Fenster, das kurz vor 21 Uhr beginnt');
  const F = fensterVon(k);
  assert.ok(F.end > neun + 5000, 'das Fenster reicht über 21 Uhr');
  const c = karte({ k });
  // der Takt der Karte (alle 20 s), hier von Hand: nur der Teil, der nach der Schlafenszeit sieht
  stellen(() => c._tickCore(), 20000, 20000);
  await bis(() => c._asleep, 300000, 'schläft');
  assert.ok(jetzt >= neun && jetzt < neun + 40000, `eingeschlafen ${jetzt - neun} ms nach 21 Uhr`);
  assert.deepEqual(c.ruf.slice(c.ruf.indexOf('cook')), ['cook', 'roomLeave', 'goSleep']);
  assert.deepEqual([!!c._roomOn, !!c._roomPk, c._inside, c._poseName], [false, false, true, 'sleep']);
  nichtsVomRaum(c, 'schläft');
  assert.deepEqual(c.falsch, []);
  assert.deepEqual(fehler(c), []);
});

test('Frischer Kaffee und Urlaub im Raum: erst hinaus, dann Kaffee bzw. Abreise', async () => {
  const V = await voll();
  for (let stopp = V.erste; stopp < V.n; stopp += 2) {
    const wo = `Wartestelle ${stopp}`;
    // Kaffee: _coffeeDue meldet frischen Kaffee (die Maschine ist fertig)
    let c = await mitStopp({}, stopp, (k) => {
      k._coffeeDue = () => !k.ruf.includes('coffee');
      k._interrupt();
    }, (k) => k.ruf.includes('coffee'));
    let danach = einmal(c.ruf.slice(c.ruf.lastIndexOf('cook') + 1));
    assert.deepEqual(danach, c.stoppBei.roomOn ? ['roomLeave', 'coffee'] : ['coffee'], `Kaffee, ${wo}`);
    assert.deepEqual([!!c._roomOn, !!c._roomPk], [false, false], wo);
    nichtsVomRaum(c, `Kaffee, ${wo}`);
    assert.deepEqual(c.falsch, [], wo);
    assert.deepEqual(fehler(c), [], wo);
    // Urlaub: der Schalter im Tagebuch (echt: _urlaubStart schreibt in den Plan und bricht die Schleife ab)
    c = await mitStopp({}, stopp, (k) => {
      assert.equal(k._urlaubStart(), true, 'Urlaub beginnt');
      assert.ok(k._urlaubNext(), '_urlaubNext liefert etwas');
    }, (k) => k.ruf.includes('urlAbreise'));
    danach = einmal(c.ruf.slice(c.ruf.lastIndexOf('cook') + 1));
    assert.deepEqual(danach, c.stoppBei.roomOn ? ['roomLeave', 'urlAbreise'] : ['urlAbreise'], `Urlaub, ${wo}`);
    assert.equal(c.ruf.filter((a) => a === 'cook').length, 1, wo);
    assert.deepEqual([!!c._roomOn, !!c._roomPk], [false, false], wo);
    if (c.stoppBei.roomOn) assert.deepEqual([c._inside, c._poseName], [true, 'hidden'], `${wo}: reist aus dem Bau ab`);
    nichtsVomRaum(c, `Urlaub, ${wo}`);
    assert.deepEqual(c.falsch, [], wo);
    assert.deepEqual(fehler(c), [], wo);
  }
});

test('Im Raum bleibt er, wenn gleich wieder etwas im Raum drankommt (_roomStay), und nur dann', async () => {
  const c = karte();
  await bis(() => hat(c._el.pika, 'cooking'), 60000, 'am Ofen');
  // das Fenster läuft: Er bliebe
  assert.equal(c._roomStay(), true);
  // als Nächstes eine Station im Raum (Vorschau-Knopf): bleibt; etwas anderes: geht
  // (auch Fernsehen: Wo es den Raum gibt, sieht er dort fern)
  for (const a of [...ROOM_ACTS, 'tv']) {
    c._next = a;
    assert.equal(c._roomStay(), true, a);
  }
  for (const a of ['burrow', 'squeak', 'petReact', 'poop']) {
    c._next = a;
    assert.equal(c._roomStay(), false, a);
  }
  c._next = null;
  // Futter (auch fallendes), Schlafenszeit, frischer Kaffee: geht
  c._foods.push({ landed: false });
  assert.equal(c._roomStay(), false, 'Futter fällt');
  c._foods.length = 0;
  c._dbgSleep = true;
  assert.equal(c._roomStay(), false, 'Schlafenszeit');
  c._dbgSleep = null;
  c._coffeeDue = () => true;
  assert.equal(c._roomStay(), false, 'Kaffee');
  delete c._coffeeDue;
  assert.equal(c._roomStay(), true);
  // Vorschau-Knopf „Basteln“ mitten im Kochen: Er bleibt im Raum, kein Weg hinaus dazwischen
  const x = c._x;
  c._next = 'craft';
  c._interrupt();
  await bis(() => c.ruf.includes('craft'), 1000, 'Basteln');
  assert.deepEqual(c.ruf.slice(c.ruf.indexOf('cook')), ['cook', 'craft']);
  assert.ok(c._roomOn && c._roomPk && c._x === x, 'steht noch im Raum');
  assert.ok(!hat(c._el.pika, 'cooking') && !hat(c._el.raumv, 't-cook'), 'das Kochwerkzeug ist weggeräumt');
  assert.ok(hat(c._el.raum, 'on'));
  // nach dem Fenster: nichts mehr im Raum, er geht
  await bis(() => c.hinaus === 1, 200000, 'hinaus');
  draussen(c, 'am Ende');
  assert.deepEqual(c.falsch, []);
  assert.deepEqual(fehler(c), []);
});

test('Ein Freund klopft, während er im Raum ist: Der Besuch wartet, bis er wieder draußen steht', async () => {
  const c = karte();
  await bis(() => hat(c._el.pika, 'cooking'), 60000, 'am Ofen');
  await vor(4000);
  // (wie _friendUrgent, sobald ein Besuch fällig ist)
  c._friendUrgent = () => (c.ruf.includes('frKommt') ? null : 'frKommt');
  c._interrupt();
  await vor(2000);
  assert.deepEqual(c.ruf.slice(c.ruf.indexOf('cook')), ['cook', 'cook'], 'er kocht weiter');
  assert.ok(c._roomOn && c._roomPk);
  await bis(() => c.ruf.includes('frKommt'), 200000, 'Besuch');
  assert.deepEqual(c.ruf.slice(c.ruf.indexOf('cook')), ['cook', 'cook', 'roomLeave', 'comeOut', 'frKommt']);
  assert.deepEqual([!!c._roomOn, !!c._roomPk, c._inside], [false, false, false]);
  nichtsVomRaum(c, 'beim Besuch');
  assert.deepEqual(c.falsch, []);
  assert.deepEqual(fehler(c), []);
});

// ---------- 5e. Einstieg mitten ins Fenster, Bewegung reduzieren ----------

test('Einstieg mitten ins Fenster (frisch geladen): Die Ansicht steht ohne Übergang, er steht am Ofen', async () => {
  for (const [W, Hs] of [[600, 248], [372, 248], [320, 400]]) {
    const c = karte({ W, Hs, ab: 20000 });
    const wo = `${W} × ${Hs}`;
    const { pika, raum, raumv, scene } = c._el;
    const t0 = jetzt;
    await bis(() => c.ruf.includes('cook'), 100, `${wo}: beginnt sofort`);
    await bis(() => hat(pika, 'cooking'), 10, `${wo}: am Ofen`);
    assert.equal(jetzt, t0, `${wo}: ohne Wartezeit`);
    assert.ok(c._roomOn && c._roomPk, wo);
    for (const el of [raum, raumv]) assert.deepEqual([hat(el, 'on'), hat(el, 'cut')], [true, true], `${wo}: Ansicht steht ohne Übergang`);
    assert.ok(hat(scene, 'stube'), wo);
    assert.ok(Math.abs(c._x - (c._roomG.spots.cook.x * c._H) / RU) < 0.01, `${wo}: am Platz`);
    assert.equal(pika.style.transition, 'none', `${wo}: ohne Weg`);
    assert.deepEqual([c._dir, c._inside, c._poseName, hat(pika, 'inroom'), hat(pika, 'inside'), hat(pika, 'rin'), hat(pika, 'walking')], [-1, false, 'out', true, false, false, false], wo);
    assert.ok(!pika.classList.je.has('rin') && !pika.classList.je.has('walking'), `${wo}: nie gelaufen, nie in der Tür erschienen`);
    assert.equal(pika.style.zIndex, 'var(--z-stp)', wo);
    assert.deepEqual([klassen(raumv).filter((k) => k.startsWith('t-'))], [['t-cook']], wo);
    assert.equal(c.warten, 1, `${wo}: die erste Wartestelle ist schon das Rühren`);
    // am Ende geht er wie sonst hinaus, mit Übergang
    await bis(() => c.hinaus === 1, 200000, `${wo}: hinaus`);
    draussen(c, wo);
    assert.ok(!hat(raum, 'cut') && !hat(raumv, 'cut'), `${wo}: schließt mit Übergang`);
    assert.deepEqual(c.falsch, [], wo);
    assert.deepEqual(fehler(c), [], wo);
  }
});

test('Einstieg zu spät (das Fenster ist fast um) oder gesehen (nicht frisch geladen): kein Sprung in den Raum', async () => {
  const F = fensterVon(K0);
  // 2 s vor dem Ende des Hauptteils geladen: Das Fenster zählt nicht mehr
  let c = karte({ ab: F.end - F.start - 2000 });
  await vor(8000);
  assert.ok(!c.ruf.includes('cook') && !c._roomOn);
  assert.deepEqual(fehler(c), []);
  // 4 s nach Beginn geladen (noch im Anlauf): Er läuft hin wie alle anderen
  c = karte({ ab: 4000 });
  await bis(() => c._roomOn, 30000, 'Ansicht');
  assert.ok(!hat(c._el.raum, 'cut'), 'mit Übergang');
  assert.ok(c._el.pika.classList.je.has('walking'), 'ist gelaufen');
  await bis(() => c.hinaus === 1, 200000, 'hinaus');
  draussen(c, 'am Ende');
  assert.deepEqual(c.falsch, []);
  assert.deepEqual(fehler(c), []);
});

test('Bewegung reduzieren: Die Ansicht blendet über (kürzer), er erscheint und verschwindet ohne Animation, kein Hüpfer am heißen Löffel', async () => {
  ruhe.matches = true;
  try {
    const c = karte();
    const { pika, raum } = c._el;
    await bis(() => c._roomOn, 30000, 'Ansicht');
    const tAuf = jetzt;
    await bis(() => c._roomPk, 5000, 'im Raum');
    assert.equal(jetzt - tAuf, ROOM_T.fade, 'nach dem Überblenden');
    assert.ok(ROOM_T.fade < ROOM_T.open);
    const n = c.warten;
    await bis(() => hat(pika, 'cooking'), 60000, 'am Ofen');
    await bis(() => c.ruf.includes('roomLeave'), 200000, 'Ende');
    assert.ok(c.sagt.includes('heiß!'), 'es war heiß');
    assert.deepEqual(c.spruenge, [], 'kein Hüpfer');
    await bis(() => !c._roomPk, 30000, 'in der Tür');
    const tWeg = jetzt;
    await bis(() => c.hinaus === 1, 5000, 'hinaus');
    assert.equal(jetzt - tWeg, ROOM_T.fade, 'Überblenden statt Kreis');
    draussen(c, 'am Ende');
    assert.ok(!pika.classList.je.has('rin') && !pika.classList.je.has('rout'), 'ohne Erscheinen und Verschwinden');
    assert.ok(!hat(raum, 'cut'));
    assert.ok(n > 0);
    assert.deepEqual(c.falsch, []);
    assert.deepEqual(fehler(c), []);
  } finally {
    ruhe.matches = false;
  }
});

// ---------- 5f. Ebene, Tippen, Wetter ----------

test('_pikaZ: im Raum zwischen den Schichten (auch auf der hinteren Spur gefragt), danach wieder eine Zahl der Bühne', async () => {
  const c = karte();
  const { pika } = c._el;
  await bis(() => c.ruf.includes('cook'), 10000, 'Beginn');
  const draussenZ = pika.style.zIndex;
  assert.equal(draussenZ, String(T.buehneZ(0, 'pika')));
  await bis(() => c._roomOn, 30000, 'Ansicht');
  assert.equal(pika.style.zIndex, String(T.buehneZ(0, 'pikaBau')), 'verborgen im Bau, solange der Kreis sich öffnet');
  await bis(() => hat(pika, 'cooking'), 60000, 'am Ofen');
  for (const lane of [undefined, 0, 1]) {
    c._pikaZ(lane);
    assert.equal(pika.style.zIndex, 'var(--z-stp)', `Spur ${lane}`);
  }
  // der Stil setzt dieselbe Ebene (falls die Zeile im Element fehlt), und sie liegt zwischen den Schichten
  assert.match(T.STYLES, /\.pika\.inroom \{ z-index: var\(--z-stp\); \}/);
  // _setX (jeder Schritt) lässt sie stehen
  c._setX(c._x, true);
  assert.equal(pika.style.zIndex, 'var(--z-stp)');
  await bis(() => c.hinaus === 1, 200000, 'hinaus');
  assert.equal(pika.style.zIndex, String(T.buehneZ(0, 'pikaBau')));
  await bis(() => !c._inside, 10000, 'aus dem Bau');
  assert.equal(pika.style.zIndex, draussenZ);
  for (const lane of [0, 1]) {
    c._pikaZ(lane);
    assert.match(pika.style.zIndex, /^\d+$/, `Spur ${lane}`);
  }
  c._pikaZ();
  assert.deepEqual(c.falsch, []);
});

test('_onLookAt im Raum: Die Welt darunter antwortet nicht, er schaut nicht hin und hoppelt nicht los; draußen wie bisher', async () => {
  const c = karte();
  const { pika } = c._el;
  const zonen = [];
  const tipps = [];
  c._worldZones = function (sky) {
    zonen.push(jetzt);
    // an der getippten Stelle steht eine Blume
    return [{ k: 'flower', el: new El(), l: 0, t: 0, r: 600, b: 248, pad: 0 }];
  };
  c._skyAt = () => null;
  c._worldTap = (z) => tipps.push(z.k);
  c._clingy = () => true;
  const tipp = { clientX: 300, clientY: 230, target: null };
  // draußen (vor dem Fenster): Die Welt antwortet
  await vor(500);
  c._onLookAt(tipp);
  assert.deepEqual([zonen.length, tipps], [1, ['flower']], 'draußen antwortet die Blume');
  await bis(() => hat(pika, 'cooking'), 60000, 'am Ofen');
  await vor(3000);
  const vorher = { kl: klassen(pika).sort().join(' '), next: c._next, abbr: c.abbr, n: zonen.length };
  c._onLookAt(tipp);
  c._onLookAt({ clientX: 40, clientY: 100, target: null });
  assert.equal(zonen.length, vorher.n, 'im Raum wird die Welt nicht gefragt');
  assert.deepEqual(tipps, ['flower'], 'keine Antwort der Welt');
  assert.deepEqual([klassen(pika).sort().join(' '), c._next, c.abbr], [vorher.kl, vorher.next, vorher.abbr], 'kein Blick, kein Herhoppeln, kein Abbruch');
  // auch solange sich die Ansicht noch schließt (er sitzt schon verborgen im Bau)
  await bis(() => c.ruf.includes('roomLeave') && !c._roomPk, 200000, 'in der Tür');
  assert.ok(c._roomOn);
  c._onLookAt(tipp);
  assert.equal(zonen.length, vorher.n);
  // wieder draußen: wie bisher
  await bis(() => c.hinaus === 1 && !c._inside, 20000, 'draußen');
  c._onLookAt(tipp);
  assert.deepEqual([zonen.length, tipps], [vorher.n + 1, ['flower', 'flower']]);
  assert.deepEqual(fehler(c), []);
});

test('Unwetter beginnt, während er im Raum ist: kein Abbruch (er ist ja drinnen); draußen bricht es die Kleinigkeit ab', async () => {
  const wetter = (c, cond) => {
    c._wxRaw = { cond, cover: 100, wind: 10, bearing: null, temp: 9, precip: NaN };
    c._applyWeather();
  };
  const c = karte({ wx: {}, cfg: { weather_entity: 'weather.zuhause' } });
  for (const k of ['_light', '_bowSync', '_cloudWind', '_setPrecip']) c[k] = leer;
  // draußen, vor dem Fenster: Regen bricht nichts ab, Gewitter schon
  await vor(500);
  wetter(c, 'rainy');
  assert.equal(c._wx.wet, true);
  let abbr = c.abbr;
  wetter(c, 'lightning-rainy');
  assert.equal(c._wx.shelter, true);
  assert.equal(c.abbr, abbr + 1, 'draußen: ab in den Bau');
  wetter(c, 'rainy');
  assert.equal(c._wx.shelter, false);
  // im Raum: dasselbe Gewitter bricht das Kochen nicht ab
  await bis(() => hat(c._el.pika, 'cooking'), 60000, 'am Ofen');
  await vor(4000);
  abbr = c.abbr;
  wetter(c, 'lightning-rainy');
  assert.equal(c._wx.shelter, true);
  assert.equal(c.abbr, abbr, 'im Raum: kein Abbruch');
  assert.ok(hat(c._el.pika, 'cooking') && c._roomPk);
  // … auch nicht, solange sich die Ansicht erst öffnet oder schon schließt (dann sitzt er verborgen im Bau)
  wetter(c, 'sunny');
  assert.equal(c.abbr, abbr, 'Regen hört auf: Er kocht weiter');
  assert.equal(c._actOk('cook'), true);
  await bis(() => c.hinaus === 1, 200000, 'hinaus');
  assert.equal(c.ruf.filter((a) => a === 'cook').length, 1);
  draussen(c, 'am Ende');
  assert.deepEqual(c.falsch, []);
  assert.deepEqual(fehler(c), []);
});

// FUND (Gerüst): Die Besucher der Wiese wissen nichts vom Raum. Der Frosch kommt nur bei Regen, also genau dann, wenn
// der Pika im Raum ist. (1) Er misst den Abstand zum Pika mit _liveX (src/karte/besucher.js, Frosch Zeile 667, Maus
// 497, Schnecke 827): Steht der Pika im Raum am Ofen, erschrickt der Frosch auf der Wiese darunter vor ihm und flieht.
// (2) Sein „quak!“ (_croak → _peep) hängt in .fx, und diese Ebene (--z-fx) liegt über beiden Schichten des Raums: Das
// weiße Schildchen erscheint mitten im Raum. Hier läuft der echte Besuch (_frogVisit): Der Frosch kommt, während der
// Pika gerade im Bau verschwindet (die Ansicht ist noch zu), und sitzt auf der Wiese, solange er kocht. Grün wird der
// Test, wenn der Frosch den Pika im Raum nicht mehr bemerkt (oder die Besucher gehen, sobald die Ansicht aufgeht)
// und sein Schildchen bei offener Ansicht nicht mehr zu sehen ist (nicht erzeugt oder per Stil ausgeblendet).
test('Frosch im Regen, während er im Raum kocht: Er erschrickt nicht vor dem Pika im Raum, und kein „quak!“ steht über der Ansicht', async () => {
  const probleme = [];
  // Blendet der Stil die Schildchen der Wiese bei offener Ansicht aus? (dann dürfen sie in .fx hängen)
  const versteckt = /\.stube[^{}]*\.(?:squeak|fx)\b[^{}]*\{[^{}]*(?:display:\s*none|visibility:\s*hidden|opacity:\s*0)/.test(T.STYLES);
  // (Vorschau-Karte: Er hüpft ans linke Ende seiner Wiese; Handy: irgendwohin, die Wiese ist kurz)
  for (const [W, Hs, x] of [[600, 248, 1], [380, 184, 0.5]]) {
    const c = karte({ W, Hs });
    const { fx } = c._el;
    c._critLive = (k) => ({ x: k.x, y: k.y }); // (ohne Browser kein getComputedStyle)
    await bis(() => c._inside && !c._roomOn && c.ruf.includes('cook'), 30000, 'im Bau, die Ansicht ist noch zu');
    assert.equal(c._critterWeather('frog'), true, 'Froschwetter');
    let fertig = false;
    let erschrocken = false;
    let quak = 0;
    let froschX = null;
    c._frogVisit(c._critId, false, { x, stay: 25000, back: false }, 0).then(() => { fertig = true; }, () => { fertig = true; });
    let draussenErschrocken = false;
    await bis(() => {
      const f = c._frog;
      // (zählt nur, solange die Ansicht offen ist und er im Raum steht)
      if (f?.scared && !c._roomPk && !erschrocken) draussenErschrocken = true;
      if (f?.scared && c._roomPk) erschrocken = true;
      if (f?.out) froschX = f.x;
      if (hat(c._el.raum, 'on')) quak = Math.max(quak, fx.children.filter((e) => hat(e, 'squeak') && e.textContent.startsWith('qua')).length);
      return fertig;
    }, 80000, 'der Frosch ist wieder weg');
    assert.equal(draussenErschrocken, false, 'vor dem Raum hat ihn nichts verscheucht');
    assert.ok(c._roomOn && c._roomPk, 'er ist noch im Raum');
    assert.ok(froschX != null, 'der Frosch war auf der Wiese');
    const wo = `${W} × ${Hs}`;
    if (erschrocken) probleme.push(`${wo}: Der Frosch (Wiese, ${froschX.toFixed(0)} px) flieht vor dem Pika im Raum (dort bei ${c._x.toFixed(0)} px)`);
    if (quak && !versteckt) probleme.push(`${wo}: „quak!“ hängt in .fx, über der Ansicht des Raums`);
    assert.deepEqual(fehler(c), [], wo);
  }
  assert.deepEqual(probleme, []);
});

// ---------- 5g. Die Bausteine einzeln ----------

test('_roomTool und _roomMark: Werkzeug an beiden Schichten, Zusätze wechseln, null räumt weg; Zustände des Raums bleiben bis zum Schließen', async () => {
  const c = karte({ start: false });
  const { raum, raumv, pika } = c._el;
  const t = (el) => klassen(el).filter((k) => k.startsWith('t-')).sort();
  c._roomTool('cook');
  assert.deepEqual([t(raum), t(raumv)], [['t-cook'], ['t-cook']]);
  c._roomTool('cook', 'taste');
  assert.deepEqual([t(raum), t(raumv)], [['t-cook', 't-taste'], ['t-cook', 't-taste']]);
  c._roomTool('cook');
  assert.deepEqual([t(raum), t(raumv)], [['t-cook'], ['t-cook']]);
  // eine andere Station: Das alte Werkzeug ist weg
  c._roomTool('craft', 'hit', 'x');
  assert.deepEqual([t(raum), t(raumv)], [['t-craft', 't-hit', 't-x'], ['t-craft', 't-hit', 't-x']]);
  c._roomTool(null);
  assert.deepEqual([t(raum), t(raumv), [...c._roomTools]], [[], [], []]);
  c._roomTool(null);
  // Zustand am Raum: nur an der hinteren Schicht, bleibt über _roomTidy (Abbruch), geht mit dem Schließen
  c._roomMark('w-dach', true);
  c._roomMark('w-x', true);
  c._roomMark('w-x', false);
  assert.deepEqual([klassen(raum), klassen(raumv), [...c._roomMarks]], [['w-dach'], [], ['w-dach']]);
  c._roomTool('cook');
  pika.classList.add('cooking', 'rout');
  c._roomTidy();
  assert.deepEqual([klassen(raum), klassen(raumv), klassen(pika).filter((k) => ['cooking', 'rout'].includes(k))], [['w-dach'], [], []], '_roomTidy: Haltung und Werkzeug weg, das Werkstück bleibt');
  c._roomView(true);
  c._roomTool('craft');
  assert.deepEqual(klassen(raum).sort(), ['on', 't-craft', 'w-dach']);
  // Schließt die Ansicht mit Übergang, bleibt das Werkstück stehen, bis der Kreis zu ist (sonst spränge es sichtbar
  // zurück): Weg ist es erst mit _roomMarksOff (am Ende von _roomLeave) oder beim sofortigen Schließen
  c._roomView(false);
  assert.deepEqual([klassen(raum), klassen(raumv), [...c._roomMarks], [...c._roomTools]], [['w-dach'], [], ['w-dach'], []], 'Werkzeug weg, das Werkstück bleibt bis zum Ende des Übergangs');
  c._roomMarksOff();
  assert.deepEqual([klassen(raum), c._roomMarks], [[], null], 'mit dem Ende des Schließens ist alles weg');
  c._roomMark('w-dach', true);
  c._roomView(false, true);
  assert.deepEqual([klassen(raum).filter((k) => k !== 'cut'), c._roomMarks], [[], null], 'sofort zu: alles weg');
  // ohne Szene (Karte noch nicht aufgebaut): nichts wirft
  const leerK = Object.create(T.PikaPetCard.prototype);
  assert.doesNotThrow(() => leerK._roomTool('cook'));
  assert.doesNotThrow(() => leerK._roomTidy());
  assert.deepEqual(fehler(c), []);
});

test('_cleanup nimmt dem Pika die Haltung des Kochens und das Werkzeug, die Ansicht bleibt', async () => {
  const c = karte({ start: false });
  const { pika, raum, raumv, scene } = c._el;
  c._roomDraw();
  c._roomOn = true;
  c._roomView(true);
  c._roomPkIn(200, -1);
  c._ac = new AbortController();
  pika.classList.add('cooking', 'lick', 'look-up', 'rout');
  c._roomTool('cook', 'taste');
  c._action = 'cook';
  c._cleanup();
  assert.deepEqual(klassen(pika).filter((k) => !['inroom', 'left'].includes(k)), [], 'nur inroom und die Blickrichtung bleiben');
  assert.deepEqual([klassen(raum), klassen(raumv), hat(scene, 'stube')], [['on'], ['on'], true], 'die Ansicht bleibt offen, ohne Werkzeug');
  assert.deepEqual([c._roomOn, c._roomPk, c._action], [true, true, null]);
  assert.deepEqual(stand(c, 'nach _cleanup', true), []);
  c._roomShut();
  assert.deepEqual(stand(c, 'nach _roomShut', true), []);
  nichtsVomRaum(c, 'nach _roomShut');
});

test('_roomDraw zeichnet nur, wenn sich die Maße geändert haben; _roomIn mit offenem Raum und Pika darin tut nichts', async () => {
  const c = karte({ start: false });
  const { raum, raumv } = c._el;
  const G = c._roomDraw();
  assert.deepEqual([raum.gesetzt, raumv.gesetzt], [1, 1]);
  assert.equal(c._roomG.key, G.key);
  const gemerkt = c._roomG;
  assert.equal(c._roomDraw().key, G.key);
  assert.equal(c._roomG, gemerkt, 'dieselben Maße: nicht neu gezeichnet');
  assert.deepEqual([raum.gesetzt, raumv.gesetzt], [1, 1]);
  c._el.scene.clientWidth = 700;
  c._layout();
  const G2 = c._roomDraw();
  assert.notEqual(G2.key, G.key);
  assert.deepEqual([raum.gesetzt, raumv.gesetzt], [2, 2]);
  assert.equal(raum.html, T.roomBack(G2));
  // Südhalbkugel: die Suppe des Monats gegenüber (Mai statt November)
  assert.equal(raum.style['--suppe'], T.roomSoup(10).c);
  c._viewN = () => true;
  c._roomDraw();
  assert.equal(raum.style['--suppe'], T.roomSoup(4).c);
  delete c._viewN;
  // offen, Pika steht drin: _roomIn kehrt gleich zurück (ohne Warten, ohne ihn an die Tür zu stellen)
  c._roomOn = true;
  c._roomView(true);
  c._roomPkIn(300, -1);
  c._ac = new AbortController();
  const n = c.warten;
  await c._roomIn({ k: 1, start: jetzt, end: jetzt + 60000 });
  assert.deepEqual([c.warten, c._x, c._dir], [n, 300, -1]);
  c._roomShut();
});

// ---------- Zutaten fürs Kochen (Blüten pflücken) und Fernsehen im Raum ----------

const blumen = (c, n) => {
  c._flowers = Array.from({ length: n }, (_, i) => ({ xf: 0.45 + i * 0.08, color: ['#f07a95', '#f6c945', '#b58ad6', '#ffffff'][i % 4], el: new El() }));
};

test('Kochen: Zu Beginn pflückt er draußen eine bis drei Blüten, trägt sie im Maul hinein und wirft sie in den Topf', async () => {
  const n = 1 + Math.floor(T.seedRnd('big', K0, 6) * 3);
  const c = karte({ start: false });
  blumen(c, 4);
  let draussen0 = null;
  const pick = c._pickFlower;
  c._pickFlower = function (f) {
    draussen0 = { on: !!this._roomOn, inside: !!this._inside };
    return pick.call(this, f);
  };
  let imRaumGetragen = false;
  const pkIn = c._roomPkIn;
  c._roomPkIn = function (...a) {
    imRaumGetragen = hat(this._el.pika, 'carry');
    return pkIn.apply(this, a);
  };
  c._start();
  await bis(() => hat(c._el.pika, 'cooking'), 90000, 'am Ofen');
  assert.equal(c._flowers.length, 4 - n, `${n} Blüten gepflückt`);
  assert.deepEqual(draussen0, { on: false, inside: false }, 'gepflückt wird draußen, vor dem Raum');
  assert.ok(imRaumGetragen, 'mit der Blüte im Maul in den Raum');
  assert.ok(!hat(c._el.pika, 'carry'), 'am Ofen ist das Maul leer');
  assert.ok(c.sagt.some((t) => ['für die Suppe!', 'Zutaten!', 'mmh, die da!'].includes(t)), String(c.sagt));
  assert.deepEqual(c.falsch, []);
  assert.deepEqual(fehler(c), []);
});

// 0.52.1: Bis 0.52.0 sah man im Maul immer nur die zuletzt gepflückte Blüte, auch wenn er drei holte
test('Kochen: Das Sträußchen im Maul wächst mit jeder Blüte und schrumpft am Topf Blüte um Blüte', async () => {
  const n = 1 + Math.floor(T.seedRnd('big', K0, 6) * 3);
  const c = karte({ start: false });
  blumen(c, 4);
  const stand = () => (hat(c._el.mfood, 'n3') ? 3 : hat(c._el.mfood, 'n2') ? 2 : 1);
  const folge = [];
  const bunch = c._mouthBunch;
  c._mouthBunch = function (farben) {
    const r = bunch.call(this, farben);
    folge.push([farben.length, farben.length ? stand() : 0]);
    return r;
  };
  let hinein = null;
  const pkIn = c._roomPkIn;
  c._roomPkIn = function (...a) {
    hinein = { carry: hat(this._el.pika, 'carry'), n: stand(), mf: [this._el.pika.style['--mf'], this._el.pika.style['--mf2'], this._el.pika.style['--mf3']].slice(0, n) };
    return pkIn.apply(this, a);
  };
  c._start();
  await bis(() => hat(c._el.pika, 'cooking'), 90000, 'am Ofen');
  const auf = Array.from({ length: n }, (_, i) => i + 1);
  // am Topf je Blüte: erst zeigen, was noch da ist, dann ohne die geworfene
  const ab = auf.slice().reverse().flatMap((k) => [k, k - 1]);
  assert.deepEqual(folge.map((e) => e[0]), [...auf, ...ab], 'Zahl der Blüten im Maul');
  assert.deepEqual(folge.map((e) => e[1]), [...auf, ...ab], 'Klassen n2/n3 an .mfood passen zur Zahl');
  const farben = ['#f07a95', '#f6c945', '#b58ad6', '#ffffff'];
  assert.deepEqual(hinein.carry && hinein.n, n, 'mit dem ganzen Sträußchen in den Raum');
  assert.equal(new Set(hinein.mf).size, n, 'jede Blüte in ihrer eigenen Farbe: ' + hinein.mf);
  assert.ok(hinein.mf.every((x) => farben.includes(x)), String(hinein.mf));
  assert.ok(!hat(c._el.mfood, 'n2') && !hat(c._el.mfood, 'n3') && !hat(c._el.pika, 'carry'), 'am Ofen ist das Maul leer');
  assert.deepEqual(fehler(c), []);
});

test('_mouthBunch: eine bis drei Blüten; was das Maul danach hält (_mouth), ist wieder eine einzelne', () => {
  const c = karte({ start: false });
  const m = c._el.mfood;
  const st = c._el.pika.style;
  c._mouthBunch(['#111', '#222', '#333', '#444']);
  assert.ok(hat(m, 'n3') && !hat(m, 'n2'));
  assert.deepEqual([st['--mf'], st['--mf2'], st['--mf3']], ['#111', '#222', '#333'], 'höchstens drei');
  c._mouthBunch(['#aaa', '#bbb']);
  assert.ok(hat(m, 'n2') && !hat(m, 'n3'));
  c._mouthBunch(['#aaa']);
  assert.ok(!hat(m, 'n2') && !hat(m, 'n3'));
  c._mouthBunch(['#aaa', '#bbb', '#ccc']);
  c._mouth('#f6c945'); // Blüte für den Vorrat, Knabbern: keine Reste vom Sträußchen
  assert.ok(!hat(m, 'n2') && !hat(m, 'n3'));
  c._mouthBunch(['#aaa', '#bbb']);
  c._mouthBunch([]);
  assert.ok(!hat(m, 'n2') && !hat(m, 'n3'));
  // Grafik und Stil: zwei weitere Blüten, ohne Sträußchen verborgen
  const g = quell('grafik/pika.js');
  assert.match(g, /class="mf2"[\s\S]*class="mbloom mb2"[\s\S]*class="mf3"[\s\S]*class="mbloom mb3"/);
  const stil = quell('stil/szene.js');
  assert.match(stil, /\.mf2, \.mf3 \{ display: none; \}/);
  assert.match(stil, /\.mfood\.n2 \.mf2, \.mfood\.n3 \.mf2, \.mfood\.n3 \.mf3 \{ display: inline; \}/);
});

// 0.52.1: Die Höhe der Matratze hängt nur an der Klasse inbed (nicht an _lift). Bis 0.52.0 stiegen die Herzchen im
// Bett darum an der Brust auf.
test('Herzchen im Bett: um die Höhe der Matratze höher als am Boden, mit demselben Maß wie der Stil', () => {
  const c = karte({ start: false });
  const hoehe = () => {
    const fx = c._fxEl();
    const vor = fx.children.length;
    T.PikaPetCard.prototype._hearts.call(c, 1);
    assert.equal(fx.children.length, vor + 1);
    return parseFloat(fx.children[vor].style.top);
  };
  const boden = hoehe();
  c._el.pika.classList.add('inbed');
  const bett = hoehe();
  c._el.pika.classList.remove('inbed');
  assert.ok(Math.abs(boden - bett - c._g.pH * T.ROOM_BED_UP) < 1e-6, `${boden} → ${bett}`);
  assert.equal(T.ROOM_BED_UP, 0.14);
  assert.match(quell('stil/stube-bett.js'), /\.pika\.inbed \.depth \{ transform: translateY\(calc\(var\(--ph\) \* -\$\{ROOM_BED_UP\}\)\); \}/);
});

test('Kochen: keine Zutaten bei Schnee, bei Unwetter, ohne Blumen, im Raum und wenn das Fenster schon länger läuft', async () => {
  for (const [wo, vor0] of [
    ['Schnee', (c) => { blumen(c, 3); c._wx.snowcover = true; }],
    ['Unwetter', (c) => { blumen(c, 3); c._wx.shelter = true; }],
    ['keine Blumen', (c) => blumen(c, 0)],
    ['schon im Raum', (c) => { blumen(c, 3); c._roomOn = true; }],
  ]) {
    const c = karte({ start: false });
    vor0(c);
    const S = c._slotFor('cook');
    assert.equal((await c._cookPick(S)).length, 0, wo);
    assert.equal(c._flowers.length, wo === 'keine Blumen' ? 0 : 3, wo);
  }
  // 13 s nach Beginn des Fensters (nach dem Füttern, später dazugekommen): ohne Umweg hinein
  const c = karte({ start: false, ab: 13000 });
  blumen(c, 3);
  assert.equal((await c._cookPick(c._bigAt(c._planNow()))).length, 0);
  assert.equal(c._flowers.length, 3);
});

test('Kochen mit Zutaten: Abbruch an jeder Wartestelle bis zum Ofen lässt nichts im Maul und keinen falschen Stand', async () => {
  const v = karte({ start: false });
  blumen(v, 4);
  v._start();
  await bis(() => hat(v._el.pika, 'cooking'), 90000, 'am Ofen');
  const n0 = v.warten;
  assert.ok(n0 >= 8, `Wartestellen bis zum Ofen: ${n0}`);
  for (let stopp = 1; stopp <= n0; stopp++) {
    const c = karte({ start: false });
    blumen(c, 4);
    let nach = null;
    const cleanup = c._cleanup;
    c._cleanup = function (...a) {
      const r = cleanup.apply(this, a);
      if (nach === 0) nach = { carry: hat(this._el.pika, 'carry'), cooking: hat(this._el.pika, 'cooking'), strauss: hat(this._el.mfood, 'n2') || hat(this._el.mfood, 'n3') };
      return r;
    };
    c.wartet = (n) => {
      if (n !== stopp) return;
      c.wartet = null;
      nach = 0;
      c._interrupt();
    };
    c._start();
    await bis(() => nach && hat(c._el.pika, 'cooking'), 200000, `Wartestelle ${stopp}: wieder am Ofen`);
    assert.deepEqual(nach, { carry: false, cooking: false, strauss: false }, `Wartestelle ${stopp}: nach dem Aufräumen`);
    assert.deepEqual(c.falsch, [], `Wartestelle ${stopp}`);
    assert.deepEqual(fehler(c), [], `Wartestelle ${stopp}`);
  }
});

test('Fernsehen im Raum (Areal mit Raum): Kissen, Bildschirm an, am Ende aus und hinaus; im Felsbau wie bisher im Eingang', async () => {
  ECHT.add('tv');
  try {
    const c = karte({ act: 'tv' });
    await bis(() => hat(c._el.raum, 't-an'), 60000, 'Fernseher an');
    assert.ok(c._roomOn && c._roomPk);
    assert.ok(hat(c._el.pika, 'tvsit') && !hat(c._el.pika, 'tv'), 'er sitzt im Raum, nicht in der Rückansicht');
    assert.ok(hat(c._el.raum, 't-tv') && hat(c._el.raumv, 't-tv') && hat(c._el.raumv, 't-an') && hat(c._el.scene, 'tv-on'));
    assert.equal(c._actOk('tv'), true);
    // zu Ende: aus, hinaus
    await bis(() => c.hinaus >= 1, 400000, 'hinaus');
    assert.ok(!hat(c._el.pika, 'tvsit') && !hat(c._el.raum, 't-tv') && !hat(c._el.raum, 't-an') && !hat(c._el.scene, 'tv-on'));
    draussen(c, 'Fernsehen');
    assert.deepEqual(c.falsch, []);
    assert.deepEqual(fehler(c), []);
    // Abbruch mittendrin (jede Karte hat ihre eigene Uhr: eine nach der anderen): Haltung, Kissen und Bild sind weg
    const d = karte({ act: 'tv' });
    await bis(() => hat(d._el.raum, 't-an'), 60000, 'Fernseher an');
    d._foods = [{ landed: false }];
    d._interrupt();
    await vor(200);
    assert.ok(!hat(d._el.pika, 'tvsit') && !hat(d._el.raum, 't-tv') && !hat(d._el.raum, 't-an') && !hat(d._el.scene, 'tv-on'));
    assert.deepEqual(fehler(d), []);
    // ohne Raum: wie bis 0.50 mit dem Rücken zu uns im Eingang
    const f = karte({ act: 'tv', cfg: { areal: 'fels' } });
    await bis(() => hat(f._el.pika, 'tv'), 60000, 'Rückansicht im Eingang');
    assert.ok(!f._roomOn && !f._roomPk && f._inside && !hat(f._el.pika, 'tvsit'));
    assert.deepEqual(fehler(f), []);
  } finally {
    ECHT.delete('tv');
  }
});
