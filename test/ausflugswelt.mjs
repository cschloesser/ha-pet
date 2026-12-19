// Ausflug mit der echten Aktionsschleife. Die Attrappen zeichnen nichts, halten aber
// Klassen, Ebenen, Klickziele und gestartete Animationen bis zum Aufräumen fest.
import assert from 'node:assert/strict';
import { welt, PLAN, ZUSTAND } from './welt.mjs';
import { ausflugsZiel } from '../src/logik/ausfluege.js';
import { gardenSer } from '../src/logik/garten.js';

// Auch die Tests starten über die normale Auswahl, ohne Aktion aus der Vorschau.
export const termin = (ort) => {
  const t0 = Math.floor(+new Date(2026, 8, 7, 10) / 1800000) * 1800000 + 27 * 60000;
  for (let t = t0; t < t0 + 7 * 86400000; t += 1800000) {
    if (ausflugsZiel(t, 28, {}, 18) === ort) return t;
  }
  assert.fail('Kein Zeitfenster für ' + ort);
};

class Teil {
  constructor(tag = 'div') {
    this.tagName = tag.toUpperCase();
    this.parentElement = null;
    this.gezeigt = new Set();
    const k = new Set();
    const add = (...xs) => xs.forEach((x) => { k.add(x); this.gezeigt.add(x); });
    this.classList = {
      contains: (x) => k.has(x), add,
      remove: (...xs) => xs.forEach((x) => k.delete(x)), toggle: (x, an) => an ? add(x) : k.delete(x),
    };
    this.style = { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } };
    this.teile = [];
    this.events = {};
  }
  set className(v) { this.classList.add(...v.split(/\s+/)); }
  addEventListener(k, f) { this.events[k] = f; }
  removeEventListener(k, f) { if (this.events[k] === f) delete this.events[k]; }
  setAttribute(k, v) { this[k] = v; }
  appendChild(el) {
    if (el.parentElement) el.remove();
    el.parentElement = this;
    el.weg = false;
    this.teile.push(el);
    return el;
  }
  append(...els) { els.forEach((el) => this.appendChild(el)); }
  get nextSibling() {
    const kinder = this.parentElement?.teile;
    return kinder?.[kinder.indexOf(this) + 1] ?? null;
  }
  insertBefore(el, nachbar) {
    if (!nachbar) return this.appendChild(el);
    el.remove();
    assert.ok(this.teile.includes(nachbar));
    this.teile.splice(this.teile.indexOf(nachbar), 0, el);
    el.parentElement = this;
    el.weg = false;
    return el;
  }
  remove() {
    const geschwister = this.parentElement?.teile;
    if (geschwister) geschwister.splice(geschwister.indexOf(this), 1);
    this.parentElement = null;
    this.weg = true;
  }
  querySelector(k) {
    if (k === '.jam-inhalt') return this.inhalt ??= new Teil();
    if (k !== '.feet') return null;
    if (!this.fuesse) {
      this.figur = new Teil('g');
      this.fuesse = new Teil('g');
      this.figur.append(new Teil('g'), this.fuesse, new Teil('g'));
    }
    return this.fuesse;
  }
  querySelectorAll() { return []; }
  get firstElementChild() { return this.erstes ??= new Teil(); }
  animate(bilder, zeit) { return { bilder, zeit, cancel() { this.aus = true; } }; }
  getBoundingClientRect() { return { left: 0, bottom: 248, width: 600, height: 248 }; }
}

export const ausflugswelt = async (ort, ruhig = false, start = ort === 'garten' ? +new Date(2026, 8, 7, 12) : termin(ort), variante, { lokal = false, speicher = lokal } = {}) => {
  const W = welt({ start, bilder: true, ruhig, speicher, stil: () => ({ pointerEvents: 'auto', transform: 'none' }) });
  W.ha.setze(ZUSTAND, W.T.serialize(W.T.freshStats(W.jetzt())));
  W.ha.setze(PLAN, W.T.planSer(W.T.planBlank(W.jetzt())), 'anfang', { max: 255 });
  const garten = ort === 'garten' || ort === 'fruehstueck';
  if (garten && lokal) W.speicher.set('pika-pet-garden:Pika', gardenSer(variante));
  else if (garten) W.ha.setze('input_text.beet', gardenSer(variante), 'anfang', { max: 64 });
  W.dok.createElement = (tag) => new Teil(tag);
  W.dok.createElementNS = (ns, tag) => new Teil(tag);
  const geraet = (name, w, h, areal) => {
    const K = W.karte(name, { friend: false, garden_entity: garten && !lokal ? 'input_text.beet' : null });
    const c = K.c;
    for (const f of ['_start', '_stop', '_interrupt', '_foodFromPlan']) delete c[f];
    const lauf = c._run;
    Object.assign(c, {
      isConnected: true, _arealKey: areal, _W: w, _H: h, _Hs: h,
      _x: w * .4, _dir: 1, _lift: 0, _lane: 0,
      _g: { home: h * .38, pW: h * .48, pH: h * .4, gy: h * .9, xR: w - h * .216, fMin: .39, fMax: .71 },
      _wx: {}, _wxRaw: { temp: 18, wind: 0 }, _wind: 0, _dbgElev: 28,
      _slotArm() { this._slotNext = W.jetzt() + 180000; }, _slotNow: () => null,
      _pressFx() {}, _cls() {}, _bubbleRefit() {}, _bubble() {}, _twitch() {}, _puff() {}, _giftBell() {},
      _pose(p) { this._poseName = p; }, _hopTo(x) { this._setX(x, true); return this._wait(500); },
      _bachKiel() { return { x: this._x + this._g.pW * .27, y: 160, mass: .9 }; },
      _say(s) { this.worte.push(s); }, worte: [], aktionen: [],
      _run(a, ...args) {
        this.aktionen.push(a);
        if (['bachAusflug', 'waldAusflug', 'waldseeAusflug', 'gardenTrip', 'jamBreakfast', 'roomLeave', 'eatFood', 'comeOut'].includes(a)) return lauf.call(this, a, ...args);
        this._action = a;
        return this._wait(90000);
      },
      _approach: () => c._wait(name === 'A' ? 100 : 2000), _eat: () => c._wait(700),
    });
    for (const k of ['pika', 'scene', 'mfood', 'foods', 'fx', 'gifts', 'props', 'mice', 'poops', 'friends']) c._el[k] = new Teil();
    const item = new Teil();
    c._el.mfood.querySelector = () => item;
    K.verstecken();
    if (garten) {
      for (const k of ['raumkreis', 'raum', 'raumv', 'rauminhalt', 'wetter', 'fxr']) c._el[k] = new Teil();
      c._g.hole = { cx: c._g.home, top: h * .55, lip: h * .9 };
      c._roomDenkBald = () => {};
      c._roomMemSync = () => {};
      c._mimik = () => {};
      c._gardenUi = { beet: Object.assign(new Teil(), { dataset: {}, hidden: true }) };
      c._gardenLayout();
      assert.equal(c._gardenUi.beet.hidden, true, 'kein Beet auf der Wiese');
      c._sicht = true; // die Testwelt simuliert eine bereits sichtbare Karte
    }
    if (variante && ort === 'waldsee') c._dbgSee = variante;
    K.zeigen();
    return K;
  };
  const A = geraet('A', 600, 248, 'huegel');
  const B = geraet('B', 380, 184, 'alpin');
  await W.vor(40);
  for (const c of [A.c, B.c]) {
    if (ort === 'fruehstueck') {
      assert.equal(c._action, 'jamBreakfast');
      assert.ok(!c._ausflug && !c._forced);
      continue;
    }
    assert.equal(c._action, ort === 'garten' ? 'gardenTrip' : ort + 'Ausflug');
    assert.equal(c._ausflug?.ort, ort);
  }
  return { W, A, B, geraet };
};

export const zuhause = (c, s) => {
  assert.ok(!c._ausflug);
  for (const k of ['auf-ausflug', 'am-bach', 'im-wald', 'am-waldsee', 'im-garten']) assert.ok(!c._el.scene.classList.contains(k), k);
  assert.equal(c._el.scene.teile.length, 0, 'Kulissen und Requisiten abgebaut');
  if (s.variante === 'flaschenpost') {
    assert.ok(!s.brief && !s.spiegelbrief);
    assert.ok(!c._el.pika.classList.contains('shup'));
    for (const figur of [c._el.pika, s.bild]) {
      if (!figur?.fuesse) continue;
      assert.equal(figur.figur.teile.length, 3);
      assert.equal(figur.figur.teile[1], figur.fuesse, 'Pfoten an der ursprünglichen Stelle im SVG');
    }
  }
  for (const k of ['see-spiegel', 'see-pfote']) {
    assert.ok(!c._el.pika.teile.some((t) => !t.weg && t.classList.contains(k)), k);
  }
  assert.equal(c._lift, 0);
  assert.ok(!c.aktionen.includes('hopDown'));
  assert.ok(!c._el.mfood.querySelector('.mf-item')._svg);
  for (const k of ['pika', 'props', 'gifts', 'poops', 'mice', 'birds', 'phits', 'ptags', 'festF', 'festB', 'fx']) assert.ok(!c._el[k].inert, k);
  for (const k of ['carry', 'bach-blick', 'bach-neigt', 'bach-auf',
    'see-schaut', 'see-kopf', 'see-zu', 'see-staunt', 'see-winkt', 'see-duckt', 'see-zunge', 'see-lacht',
    'see-kitzelt', 'see-niest', 'see-grummelt', 'see-fehlt', 'see-schaut-nach', 'see-mitlesen', 'see-schief', 'see-traegt',
    'wald-horcht', 'wald-kopf', 'wald-pfote', 'wald-klopft', 'wald-freut']) assert.ok(!c._el.pika.classList.contains(k), k);
  assert.ok(s.animationen.every((a) => a.aus));
};
