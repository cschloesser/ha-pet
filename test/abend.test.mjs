// Abende im Raum (0.55): Regeln, Grafik, Stil und die Bausteine für Besuch im Raum, Signale als Denkblase und den
// Napf. node --test. Die Abläufe an der echten Lebensschleife (Besuch von Anfang bis Ende, Abbruch an jeder
// Wartestelle, was ihn mitten im Besuch hinausruft) stehen in test/stube-ablauf.test.mjs, Abschnitt 5h: Sie brauchen
// dessen Testwelt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { friendDrin, FRIEND_DRIN, FRIEND_WIN } from '../src/logik/besucher.js';
import { roomGeo, roomDenk, ROOM_DENK, RU } from '../src/logik/stube.js';
import { roomBack, roomFront, DENK } from '../src/grafik/stube.js';
import { SIG_BIN, SIG_WEAR } from '../src/grafik/signale.js';
import { seedRnd } from '../src/logik/hilfen.js';

const quell = (f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

// ---------- 1. Regeln ----------

test('Besuch im Raum: nur wenn allein Regen oder Dunkelheit dagegen sprechen; bei Regen immer, im Dunkeln jedes zweite Fenster', () => {
  assert.equal(FRIEND_DRIN, 6);
  // (Bits: 1 Schlaf, 2 Regen, 4 nicht Tag, 8 Urlaub)
  assert.equal(friendDrin(0, true, 0), false, 'hell und trocken: draußen');
  for (const u of [0, 0.3, 0.49, 0.5, 0.8, 0.999]) {
    assert.equal(friendDrin(2, true, u), true, `Regen bei Tag, u=${u}`);
    assert.equal(friendDrin(6, true, u), true, `Regen im Dunkeln, u=${u}`);
    assert.equal(friendDrin(4, true, u), u < 0.5, `dunkel und trocken, u=${u}`);
    // ohne Raum (anderes Areal) nie
    for (const bad of [2, 4, 6]) assert.equal(friendDrin(bad, false, u), false, `ohne Raum, ${bad}`);
    // spricht noch etwas dagegen (Schlafenszeit, Urlaub), fällt er aus wie bisher
    for (const bad of [1, 3, 5, 7, 8, 10, 12, 14, 15]) assert.equal(friendDrin(bad, true, u), false, `bad=${bad}`);
  }
  // Über die Besuchsfenster eines Abends (30 Minuten je Fenster, 16 bis 21 Uhr: zehn) etwa die Hälfte, aus der Uhr
  const k0 = Math.floor(new Date(2026, 11, 14, 16).getTime() / FRIEND_WIN.win);
  let n = 0;
  for (let tag = 0; tag < 60; tag++) for (let i = 0; i < 10; i++) if (friendDrin(4, true, seedRnd('friend', k0 + tag * 48 + i, 7))) n++;
  assert.ok(n > 250 && n < 350, `${n} von 600 dunklen Fenstern drinnen`);
});

test('Denkblase der Signale: höchstens einmal je Uhr-Fenster, reihum durch das, was ansteht', () => {
  assert.deepEqual(ROOM_DENK, { alle: 240000, ms: 3800 });
  assert.equal(roomDenk([], 5), null);
  assert.equal(roomDenk(['a'], 5), 'a');
  const L = ['tonne', 'fenster', 'geraet'];
  assert.deepEqual([0, 1, 2, 3, 4].map((w) => roomDenk(L, w)), ['tonne', 'fenster', 'geraet', 'tonne', 'fenster']);
  assert.equal(roomDenk(L, -1), 'geraet');
});

test('Maße: Der Napf steht auf jeder Karte im Raum, rechts neben seinem Platz am Ofen', () => {
  for (const [W, H] of [[372, 248], [500, 248], [760, 248], [380, 184], [320, 400], [900, 248]]) {
    const hh = Math.min(H, W / 1.5);
    const pW = hh * 0.4 * 1.2;
    const G = roomGeo(W, hh, pW);
    const pw = (pW / hh) * RU;
    assert.ok(Number.isFinite(G.napf), `${W} × ${H}`);
    assert.ok(G.napf - 12 > 12 && G.napf + 12 < G.Wu - 12, `${W} × ${H}: Napf bei ${G.napf.toFixed(0)} von ${G.Wu}`);
    assert.ok(G.napf > G.spots.cook.x + pw * 0.3, `${W} × ${H}: neben ihm, nicht unter ihm`);
    // zum Fressen steht er links davon (_approach: 0,36 Pika-Breiten), noch im Raum
    assert.ok(G.napf - pw * 0.36 > pw * 0.45, `${W} × ${H}: Platz zum Fressen`);
  }
});

// ---------- 2. Grafik und Stil ----------

test('Grafik: Napf in der vorderen Schicht, gekippter Flügel am runden Fenster, Bilder für die Denkblase', () => {
  for (const [W, H] of [[372, 248], [760, 248]]) {
    const G = roomGeo(W, H, H * 0.48);
    const v = roomFront(G);
    const h = roomBack(G);
    assert.equal(v.split('class="st-napf"').length - 1, 1, 'ein Napf vorn');
    assert.ok(!h.includes('st-napf'));
    assert.ok(v.includes(`translate(${(Math.round((G.napf - 12) * 10) / 10)} `), 'an seiner Stelle');
    assert.equal(h.split('class="st-kipp"').length - 1, 1, 'ein gekippter Flügel');
    assert.equal(h.split('class="st-sprossen"').length - 1, 1, 'Kreuz und Vorhänge als Gruppe (weichen dem Flügel)');
    // der Flügel sitzt am Fenster und bleibt in dessen Fläche (Radius 18 und Rahmen: höchstens 22,6 Einheiten)
    const m = /class="st-kipp" transform="translate\(([\d.]+) (\d+)\)"/.exec(h);
    assert.deepEqual([Number(m[1]), Number(m[2])], [Math.round(G.fenster[0] * 10) / 10, G.fenster[1]]);
    const kipp = h.slice(h.indexOf('class="st-kipp"'), h.indexOf('</g>', h.indexOf('class="st-kipp"')));
    assert.match(kipp, /<ellipse cx="-7" cy="0" rx="10" ry="17"/);
    // kein Filter auf Gruppen im SVG (Safari)
    for (const s of [v, h]) assert.ok(!/filter=|filter:/.test(s), 'kein Filter in der Raumgrafik');
  }
  for (const k of ['fenster', 'geraet']) assert.match(DENK[k], /^<svg viewBox="0 0 24 24" aria-hidden="true">/);
  assert.match(SIG_BIN('#f2c230'), /^<svg /);
  for (const k of ['boots']) assert.match(SIG_WEAR[k], /^<svg /);
});

let T, jetzt;
const wecker = new Set();
class Uhr extends Date {
  constructor(...a) { super(...(a.length ? a : [jetzt])); }
  static now() { return jetzt; }
}
const vor = (ms) => {
  const ziel = jetzt + ms;
  for (;;) {
    const w = [...wecker].filter((x) => x.t <= ziel).sort((a, b) => a.t - b.t)[0];
    if (!w) break;
    wecker.delete(w);
    jetzt = w.t;
    w.fn();
  }
  jetzt = ziel;
};
class Klassen extends Set {
  add(...l) { for (const k of l) super.add(k); }
  remove(...l) { for (const k of l) this.delete(k); }
  contains(k) { return this.has(k); }
  toggle(k, an = !this.has(k)) { if (an) this.add(k); else this.delete(k); return an; }
}
const element = (name = '') => ({
  name, classList: new Klassen(), style: { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } },
  kinder: [], parent: null, innerHTML: '',
  appendChild(k) { if (k.parent) k.parent.kinder = k.parent.kinder.filter((x) => x !== k); k.parent = this; this.kinder.push(k); return k; },
  remove() { if (this.parent) this.parent.kinder = this.parent.kinder.filter((x) => x !== this); this.parent = null; },
  querySelector() { return null; },
});
const kontext = {
  window: { matchMedia: () => ({ matches: false }), customCards: [] },
  document: { hidden: false, createElement: () => element('neu') },
  HTMLElement: class { attachShadow() {} }, customElements: { get: () => null, define() {} },
  Date: Uhr, Math: Object.assign(Object.create(Math), { random: () => 0.5 }), AbortController,
  setTimeout(fn, ms) { const w = { fn, t: jetzt + ms }; wecker.add(w); return w; },
  clearTimeout: (w) => wecker.delete(w),
  __pikaTest: (x) => (T = x),
};
vm.runInNewContext(fs.readFileSync(process.env.PIKA_BUNDLE || new URL('../pika-pet-card.js', import.meta.url), 'utf8'),
  kontext, { filename: 'pika-pet-card.js' });

test('Stil: Freund und seine Blase bleiben im Raum zu sehen, Futter im Napf zwischen den Schichten, gekippter Flügel an der Szene', () => {
  const S = T.STYLES;
  for (const regel of [
    '.scene.stube .friend.drin, .scene.stube .frsay.drin { visibility: visible; }',
    '.friend.drin .scarf, .friend.drin .brolly { display: none; }',
    '.friend.rin .clipw { animation: st-rin .28s ease-out; }',
    '.friend.rout .clipw { animation: st-rout .26s ease-in forwards; }',
    '.st-kipp { display: none; }',
    '.scene.fen-auf .st-kipp { display: inline; }',
    '.scene.fen-auf .st-sprossen { display: none; }',
  ]) assert.ok(S.includes(regel), regel);
  assert.match(S, /\.food\.napf \{[^}]*left: calc\(var\(--nx\)[^}]*z-index: var\(--z-stp\); visibility: visible;/);
  // die Freunde-Ebene selbst bleibt im Raum verborgen (nur der Besuch drinnen ist ausgenommen)
  assert.match(S, /\.scene\.stube :is\([^)]*\.friends[^)]*\) \{ visibility: hidden;/);
  assert.ok(S.includes('.scene.stube .fx, .scene.stube .frsay { visibility: hidden; }'));
});

// ---------- 3. Bausteine an der Karte ----------

const karte = () => {
  wecker.clear();
  jetzt = new Date(2026, 11, 14, 18).getTime();
  const els = {};
  const c = Object.assign(new T.PikaPetCard(), {
    _el: new Proxy(els, { get: (t, k) => (t[k] ??= element(k)) }),
    _cfg: { name: 'Pika', friend: true }, _W: 372, _H: 248, _Hs: 248,
    _g: { gy: 223.2, pW: 119.04, pH: 99.2, xR: 318.4, fMin: 0.4, fMax: 0.9 },
    _wx: {}, _foods: [], _arealKey: 'huegel', _running: true,
    _haNow: () => jetzt, _sleepTime: () => false, _coffeeDue: () => false, _giftOn: () => true,
    _sigBin: () => null, _sigWearNow: () => [], _bubble(el, on) { el.classList.toggle('on', on); },
    _slotNow: () => null, _interrupt() {}, _cls() {},
  });
  c._roomG = roomGeo(372, 248, 119.04);
  return c;
};
const offen = (c) => Object.assign(c, { _roomOn: true, _roomPk: true, _roomAuf: true });

test('_roomStay und _roomVisitDue: dieselben Gründe rufen ihn hinaus und lassen ihn nicht hinein', () => {
  const c = offen(karte());
  assert.equal(c._roomStay(), false, 'nichts steht an');
  c._fr = { drin: true, leaving: false };
  assert.equal(c._roomStay(), true, 'Besuch drinnen');
  assert.equal(c._roomVisitDue(), false, 'er ist schon drin');
  c._roomPk = false;
  c._roomOn = false;
  assert.equal(c._roomVisitDue(), true, 'der Freund wartet: hinein');
  for (const [name, an, aus] of [
    ['Schlafenszeit', () => { c._sleepTime = () => true; }, () => { c._sleepTime = () => false; }],
    ['Kaffee', () => { c._coffeeDue = () => true; }, () => { c._coffeeDue = () => false; }],
    ['Päckchen', () => { c._gb = { stage: 'ground' }; }, () => { c._gb = null; }],
  ]) {
    an();
    assert.equal(c._roomRaus(), true, name);
    assert.equal(c._roomVisitDue(), false, `${name}: nicht hinein`);
    offen(c);
    assert.equal(c._roomStay(), false, `${name}: nicht bleiben`);
    c._roomPk = false;
    c._roomOn = false;
    aus();
  }
  // liegt Futter auf der Wiese, frisst er erst dort
  c._foods = [{ landed: true, napf: false }];
  assert.equal(c._roomVisitDue(), false, 'Futter draußen: nicht hinein');
  c._foods = [];
  // der Freund geht gerade: nicht mehr hinein; ein Freund draußen zählt nicht; ohne Raum (anderes Areal) nie
  c._fr.leaving = true;
  assert.equal(c._roomVisitDue(), false);
  c._fr = { drin: false };
  assert.equal(c._roomVisitDue(), false);
  assert.equal(c._roomGast(), null);
  c._fr = { drin: true, leaving: false };
  c._arealKey = 'fels';
  assert.equal(c._roomVisitDue(), false);
  c._arealKey = 'huegel';
  // als Nächstes etwas, das nicht im Raum spielt (Häufchen, Vorschau-Knopf): hinaus, auch bei Besuch
  offen(c);
  c._next = 'poop';
  assert.equal(c._roomStay(), false);
  c._next = 'craft';
  assert.equal(c._roomStay(), true);
  c._next = null;
  // Abschied von einem Freund, der eben durch die Tür des Raums ging: so lange bleibt er noch
  c._fr = null;
  c._frBye = { drin: true, done: false, until: jetzt + 15000 };
  assert.equal(c._roomStay(), true);
  c._frBye.done = true;
  assert.equal(c._roomStay(), false);
  c._frBye = { drin: false, done: false, until: jetzt + 15000 };
  assert.equal(c._roomStay(), false, 'ein Abschied von draußen hält ihn nicht im Raum');
  // Streicheln im Raum: Herzchen, aber keine eigene Reaktion (sie liefe über _next und schickte ihn hinaus)
  c._action = null;
  assert.equal(c._petFree(), false);
  c._roomOn = false;
  c._roomPk = false;
  c._inside = false;
  assert.equal(c._petFree(), true, 'draußen wie bisher');
});

test('Was er im Raum tut, wenn keine Station läuft: der Freund geht vor, sonst sieht er sich um', () => {
  const c = offen(karte());
  const ctx = { wx: {}, s: 80, hasFlowers: false };
  assert.equal(c._roomNext(ctx), 'roomIdle', 'niemand da');
  // ein Freund, der draußen zu Besuch ist, zählt im Raum nicht
  c._fr = { drin: false, arrived: true, leaving: false, greeted: false, until: jetzt + 120000 };
  assert.equal(c._roomNext(ctx), 'roomIdle');
  c._fr = { drin: true, arrived: false, leaving: false, until: jetzt + 120000 };
  assert.equal(c._roomNext(ctx), 'roomIdle', 'der Freund ist noch nicht durch die Tür');
  c._fr.arrived = true;
  assert.equal(c._roomNext(ctx), 'greetFriend');
  c._fr.greeted = true;
  const wahl = new Set();
  for (const r of [0.01, 0.3, 0.55, 0.75, 0.99]) {
    kontext.Math.random = () => r;
    wahl.add(c._roomNext(ctx));
  }
  kontext.Math.random = () => 0.5;
  assert.deepEqual([...wahl].sort(), ['roomIdle', 'sitWithFriend', 'squeakDuet']);
  // drinnen kein Fangen, kein Stein, kein eigenes Spiel
  assert.deepEqual(Array.from(c._friendActs(ctx), (a) => a[1]), ['sitWithFriend', 'squeakDuet']);
  // kurz vor dem Ende des Besuchs kein neues Spiel mehr
  c._fr.until = jetzt + 10000;
  assert.equal(c._roomNext(ctx), 'roomIdle');
  // der Freund ist gegangen: verabschieden
  c._fr = null;
  c._frBye = { drin: true, done: false, until: jetzt + 15000 };
  assert.equal(c._roomNext(ctx), 'byeFriend');
});

test('Ebene und Platz des Freunds im Raum: zwischen den Schichten, links am Ofen, auf jeder Karte im Bild', () => {
  const c = offen(karte());
  const el = element('friend');
  c._cfg.depth = true;
  for (const kind of ['pino', 'kirby', 'rufus', 'katzumi']) {
    const fr = { kind, drin: true, lane: 0, lift: 0, el };
    c._frZ(fr);
    assert.equal(el.style.zIndex, 'var(--z-stp)', kind);
    c._frZ({ ...fr, drin: false });
    assert.match(String(el.style.zIndex), /^\d+$/, `${kind} draußen`);
    for (const [W, H] of [[372, 248], [500, 248], [760, 248], [380, 184]]) {
      c._W = W;
      c._H = H;
      c._g.pW = H * 0.48;
      c._roomG = roomGeo(W, H, c._g.pW);
      const x = c._roomGastX(fr);
      const halb = (c._g.pW * c._frSc(fr)) / 2;
      assert.ok(x - halb >= 0 && x + halb <= W, `${kind} ${W} × ${H}: ${x.toFixed(0)}`);
      assert.ok(x + halb * 0.68 < c._roomPx(c._roomG.spots.craft.x) - c._g.pW * 0.34, 'Augen neben der Werkbank frei');
      assert.ok(x < c._roomSitzX() - halb * 0.5, `${kind} ${W} × ${H}: links vom Pika`);
      assert.ok(x <= c._roomPx(c._roomG.stove) + 1 || W < 400, `${kind} ${W} × ${H}: links am Ofen`);
    }
  }
});

test('Napf: Futter fällt hinein, solange er im Raum steht; schließt die Ansicht, liegt es wieder auf der Wiese', () => {
  const c = offen(karte());
  c._action = 'cook';
  c._foodAdd({ t: jetzt, x: 50, k: 0 }, true);
  c._foodAdd({ t: jetzt + 1000, x: 20, k: 1 }, true);
  const [a, b] = c._foods;
  assert.deepEqual([a.napf, b.napf, a.landed], [true, true, false]);
  assert.ok(a.el.classList.contains('napf') && a.el.className === 'food drop', 'es fällt wie draußen, nur in den Napf');
  assert.equal(a.el.parent, c._el.scene, 'zwischen den Schichten des Raums, nicht in der verborgenen Ebene');
  const nx = (f) => parseFloat(f.el.style['--nx']);
  assert.ok(Math.abs(nx(a) - c._roomNapfX()) < 0.11, 'das erste Stück in der Mitte des Napfs');
  assert.ok(nx(b) < nx(a) && nx(a) - nx(b) < c._H * 0.05, 'das zweite daneben');
  vor(800);
  assert.deepEqual([a.landed, b.landed], [true, true]);
  // die Station geht weiter, solange es im Napf liegt, und er bleibt dafür im Raum
  assert.equal(c._actOk('cook'), true);
  assert.equal(c._foodDraussen(), false);
  assert.equal(c._roomStay(), true);
  // ein Platz wird frei (das erste Stück ist gefressen): Das nächste legt sich dorthin, nicht auf das verbliebene
  assert.deepEqual([a.platz, b.platz], [0, 1]);
  c._removeFood(a);
  c._action = 'cook';
  c._foodAdd({ t: jetzt + 1500, x: 30, k: 0 }, true);
  assert.equal(c._foods.at(-1).platz, 0);
  assert.notEqual(nx(c._foods.at(-1)), nx(b));
  // auf dem Weg hinaus fällt es auf die Wiese; liegt etwas draußen, bleibt er nicht und beginnt keine Station
  c._action = 'roomLeave';
  c._foodAdd({ t: jetzt + 2000, x: 70, k: 0 }, true);
  assert.equal(c._foods[2].napf, false);
  assert.equal(c._foods[2].el.parent, c._el.foods);
  assert.equal(c._foodDraussen(), true);
  assert.equal(c._roomStay(), false);
  assert.equal(c._actOk('cook'), false);
  // die Ansicht schließt: alles zurück an seine Stelle auf der Wiese, nichts ist gefressen
  c._roomAus();
  assert.deepEqual(Array.from(c._foods, (f) => [f.napf, f.el.parent === c._el.foods, f.el.classList.contains('napf'), '--nx' in f.el.style]),
    [[false, true, false, false], [false, true, false, false], [false, true, false, false]]);
  assert.equal(c._foods.length, 3);
  // draußen gefüttert: wie immer auf die Wiese
  const d = karte();
  d._foodAdd({ t: jetzt, x: 50, k: 0 }, false);
  assert.deepEqual([d._foods[0].napf, d._foods[0].el.parent === d._el.foods], [false, true]);
});

test('Denkblase: was ansteht, in fester Reihenfolge; einmal je Uhr-Fenster; sie weicht dem, was er sagt, und kommt wieder', () => {
  const c = offen(karte());
  const { think, say } = c._el;
  // nichts steht an: nichts
  c._roomDenk(true);
  assert.equal(think.classList.contains('on'), false);
  // Tonne, offenes Fenster, fertiges Gerät (ein laufendes nicht), Garderobe
  c._sigBin = () => ({ color: '#3f7fc4' });
  c._winL = { open: true };
  c._bote = { list: [{ phase: 'run' }, { phase: 'done' }, { phase: 'empty' }] };
  c._sigWearNow = () => ['boots', 'unbekannt'];
  const L = c._roomDenkListe();
  assert.equal(L.length, 4);
  assert.deepEqual(Array.from(L), [SIG_BIN('#3f7fc4'), DENK.fenster, DENK.geraet, SIG_WEAR.boots]);
  // beim Hereinkommen: sofort, das Bild des Uhr-Fensters
  const w = Math.floor(jetzt / ROOM_DENK.alle);
  c._roomDenk(true);
  assert.equal(think.classList.contains('on'), true);
  assert.equal(think.innerHTML, L[w % 4]);
  // nach ROOM_DENK.ms von selbst zu; im selben Fenster kommt sie mit dem Takt nicht noch einmal
  vor(ROOM_DENK.ms);
  assert.equal(think.classList.contains('on'), false);
  c._roomDenk();
  assert.equal(think.classList.contains('on'), false);
  // im nächsten Fenster das nächste Bild
  vor(ROOM_DENK.alle);
  c._roomDenk();
  assert.equal(think.classList.contains('on'), true);
  assert.equal(think.innerHTML, L[(w + 1) % 4]);
  // _cleanup lässt sie stehen (sie hat ihre eigene Frist), eine fremde Denkblase räumt es wie bisher
  assert.match(quell('karte/lebensschleife.js'), /if \(!this\._denkT\) this\._bubble\(this\._el\.think, false\);/);
  // er sagt etwas, lange nachdem sie aufging: zu, erledigt
  vor(2000);
  c._denkAus(true);
  assert.equal(think.classList.contains('on'), false);
  vor(5000);
  assert.equal(think.classList.contains('on'), false);
  // er sagt etwas, kaum dass sie aufging (er begrüßt beim Hereinkommen den Freund): Sie kommt gleich wieder
  vor(ROOM_DENK.alle);
  c._roomDenk();
  assert.equal(think.classList.contains('on'), true);
  vor(300);
  c._denkAus(true);
  assert.equal(think.classList.contains('on'), false);
  vor(2500);
  assert.equal(think.classList.contains('on'), true, 'nachgeholt');
  vor(ROOM_DENK.ms);
  // solange er spricht, wartet sie ein paar Sekunden statt auf den nächsten Takt
  vor(ROOM_DENK.alle);
  say.classList.add('on');
  c._roomDenk();
  assert.equal(think.classList.contains('on'), false);
  say.classList.remove('on');
  vor(2500);
  assert.equal(think.classList.contains('on'), true);
  vor(ROOM_DENK.ms);
  // nicht bei geschlossener Ansicht, nicht im Schlaf; schließt die Ansicht, ist sie zu und kommt nicht nach
  vor(ROOM_DENK.alle);
  c._roomDenk();
  assert.equal(think.classList.contains('on'), true);
  c._roomAus();
  assert.equal(think.classList.contains('on'), false);
  c._roomOn = false;
  c._roomPk = false;
  vor(10000);
  c._roomDenk(true);
  assert.equal(think.classList.contains('on'), false);
  offen(c);
  c._asleep = true;
  vor(ROOM_DENK.alle);
  c._roomDenk(true);
  assert.equal(think.classList.contains('on'), false);
  // Verdrahtung: beim Hereinkommen, im Takt, und _say schließt sie
  assert.match(quell('karte/lebensschleife.js'), /this\._roomDenk\(\); \/\/ Signale im Raum/);
  assert.match(quell('karte/bausteine.js'), /this\._denkAus\(true\);/);
  assert.equal(quell('karte/stube.js').split('this._roomDenkBald();').length - 1, 3, 'nach jedem Weg hinein');
});

test('Gekipptes Fenster: Die Szene trägt .fen-auf, solange im Haus ein Fenster offen ist', () => {
  const c = karte();
  c._winEl = () => null; // (das Fenster am Bau draußen baut die Karte selbst; hier zählt nur die Klasse)
  c._winShow(true, false);
  assert.equal(c._el.scene.classList.contains('fen-auf'), true);
  c._winShow(false, false);
  assert.equal(c._el.scene.classList.contains('fen-auf'), false);
});

test('Verdrahtung in der Schleife: hinein für den Besuch, eigene Auswahl im Raum, nichts von draußen', () => {
  const L = quell('karte/lebensschleife.js');
  // der Freund drängt im Raum nur, wenn er selbst drinnen ist
  assert.match(L, /\(\(this\._inside \|\| this\._roomOn\) && !\(this\._roomPk && this\._roomGast\(\)\)\) \? null : this\._friendUrgent\(\)/);
  // hinein, bevor er grüßt und bevor er aus dem Bau käme (wird die Karte mitten im Besuch sichtbar, steht die Ansicht
  // sofort); der Freund dafür entsteht schon am Anfang des Schritts
  const d = L.indexOf('if (!this._fr && !next && this._sinceBlind() < 1000 && this._roomOk() && this._friendOn() && this._friendBad()) {');
  const a = L.indexOf("if (!next && !food && this._roomVisitDue()) return this._run('roomVisit');");
  const gr = L.indexOf("if (Date.now() - this._showAt < 30000) return this._run('greet');");
  const b = L.indexOf("if (this._inside && !stayIn) return this._run('comeOut');");
  assert.ok(d > 0 && a > d && gr > a && b > gr);
  // im Raum: erst fressen, dann die eigene Auswahl; das steht vor allem, was draußen spielt (Häufchen, Päckchen,
  // Unterschlupf, Liste), und ein Fenster von draußen beginnt dort nicht
  const r = L.indexOf('if (this._roomOn && this._roomPk) {\n      if (food) return this._run(\'eatFood\', food);\n      return this._run(this._roomNext(');
  const po = L.indexOf('if (this._poopPending) {');
  const g = L.indexOf('const gd = this._giftDue();');
  assert.ok(r > b && po > r && g > po);
  assert.match(L, /const S = S0 && this\._roomPk && !this\._roomAct\(S0\.act\) \? null : S0;/);
  // schließt die Ansicht, endet, was nur im Raum gilt
  const S = quell('karte/stube.js');
  assert.match(S, /async _roomLeave\(\) \{\n\s+this\._roomAus\(\);/);
  assert.match(S, /_roomShut\(\) \{\n\s+if \(!this\._roomOn \|\| !this\._el\) return;\n\s+this\._roomAus\(\);/);
  // … und der Freund ist dann ohne Eintrag im Plan weg (nie _friendLeave)
  const aus = S.slice(S.indexOf('  _roomAus() {'), S.indexOf('  // ---------- Signale im Raum'));
  assert.ok(aus.includes('this._friendGone(fr);') && !aus.includes('_friendLeave'));
});
