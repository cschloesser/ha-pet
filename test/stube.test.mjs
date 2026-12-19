// Der Bau von innen (seit 0.51), Gerüst: Maße des Raums (roomGeo), Grafik (roomBack, roomFront), Auswahl der drei
// Beschäftigungen im Raum (roomWeights, _bigW, _actOk, _bigAct), Länge des Tagesplans und die Ebenen im Stil.
// Der Ablauf an der Karte (hinein, heraus, Abbruch) steht in stube-ablauf.test.mjs. node --test
//
// Die reinen Funktionen kommen aus dem gebauten Bündel (globalThis.__pikaTest). Für den Vergleich der Auswahl kommt das
// Bündel von 0.50.1 aus git dazu (ohne git werden diese Tests übersprungen): Bei trockenem, hellem Wetter müssen alte
// und neue Geräte für dasselbe Fenster dasselbe wählen.
//
// Drei Tests hier sind rot und zeigen Fehler im Gerüst (jeweils mit „FUND“ überschrieben): der Platz an der Tür liegt
// außerhalb dessen, was _walkTo erreicht; „cut“ wirkt mit „Bewegung reduzieren“ beim Öffnen nicht; die Fähnchen der
// Geräte und des Fensters bleiben über dem Raum stehen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { execSync } from 'node:child_process';
import { welt, ZUSTAND, PLAN } from './welt.mjs';

const laden = (src) => {
  let T = null;
  vm.runInNewContext(src, {
    window: { matchMedia: () => ({ matches: false }), customCards: [] }, document: { addEventListener() {}, removeEventListener() {} },
    HTMLElement: class {}, customElements: { get: () => null, define() {} }, console: { info() {}, log() {}, warn() {}, debug() {} },
    setTimeout, clearTimeout, setInterval, clearInterval, queueMicrotask, Date, Math, JSON, Promise, Intl, AbortController, performance,
    __pikaTest: (x) => (T = x),
  });
  return T;
};
const T = laden(fs.readFileSync(process.env.PIKA_BUNDLE || new URL('../pika-pet-card.js', import.meta.url), 'utf8'));
// Die Karte von 0.50.1 (aus git): ein Gerät, das noch nicht aktualisiert ist
let ALT = null;
let TA = null;
try {
  ALT = execSync('git show ae52b74:pika-pet-card.js', { cwd: new URL('..', import.meta.url), encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] });
  TA = laden(ALT);
} catch (e) { ALT = TA = null; }
const OHNE_GIT = !TA && 'ohne git keine Karte von 0.50.1';

const plain = (v) => JSON.parse(JSON.stringify(v));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const { RU, ROOM_GY, ROOM_W, ROOM_PAD, ROOM_PAW } = T;
// (als Liste dieser Welt: Was im Bündel entsteht, hat dessen Array-Prototyp und fiele bei deepEqual durch)
const ROOM_ACTS = [...T.ROOM_ACTS];

// ---------- 1. Maße ----------

// Kartengrößen: das schmalste Verhältnis (1,5), das Handy, die Vorschau, breit, und hohe Karten (H < Kartenhöhe)
const GROESSEN = [[372, 248], [380, 184], [600, 248], [900, 248], [320, 400], [400, 600]];
// Größeneinheit und Pika wie in _layout (src/karte/aufbau.js); stube-ablauf.test.mjs prüft das am echten _layout nach
const masse = (W, Hs) => {
  const H = T.sceneUnit(W, Hs);
  const pH = clamp(H * 0.4, 48, 170);
  const pW = pH * 1.2;
  return { W, Hs, H, pW, G: T.roomGeo(W, H, pW), px: (u) => (u * H) / RU };
};
// Die Möbel sind auf eine Bodenlinie von 218 gezeichnet und stehen um DY tiefer (src/grafik/stube.js)
const DY = Math.round(ROOM_GY - 218);
const FENSTER_R = 23.5; // Rahmen des runden Fensters
const HAKEN_W = 40;

test('Maße: Tür, Ofen, Werkbank, Bett stehen in dieser Reihenfolge nebeneinander in der Höhle, auf jeder Kartengröße', () => {
  for (const [W, Hs] of GROESSEN) {
    const { G, H } = masse(W, Hs);
    const wo = `${W} × ${Hs}`;
    assert.equal(G.Wu, Math.round((W / H) * RU), wo);
    assert.ok(G.Wu >= Math.round(1.5 * RU), `${wo}: Raum mindestens 1,5 H breit`);
    for (const [k, v] of Object.entries(G)) {
      if (typeof v === 'number') assert.ok(Number.isFinite(v), `${wo}: ${k} = ${v}`);
    }
    const tuerL = G.door - ROOM_W.door / 2;
    const kanten = [ROOM_PAD, tuerL, tuerL + ROOM_W.door, G.stove, G.stove + ROOM_W.stove, G.bench, G.bench + G.benchW, G.bed, G.bed + G.bedW, G.Wu - ROOM_PAD];
    for (let i = 1; i < kanten.length; i++) assert.ok(kanten[i] >= kanten[i - 1] - 1e-9, `${wo}: Kante ${i} (${kanten[i]}) links von Kante ${i - 1} (${kanten[i - 1]})`);
    assert.equal(G.bedW, ROOM_W.bed);
    assert.ok(G.benchW > 0 && G.benchW <= ROOM_W.bench, wo);
    // Der freie Platz ist ganz auf die fünf Lücken verteilt: Das Bett endet an der rechten Wand, höchstens die letzte Lücke davor
    assert.ok(G.Wu - ROOM_PAD - (G.bed + G.bedW) <= 0.06 * G.free + 1e-6, wo);
    // Topf auf dem Ofen, das Fenster ganz zwischen Ofen und Bett an der Wand
    assert.ok(G.pot > G.stove && G.pot < G.stove + ROOM_W.stove, wo);
    assert.ok(G.fenster[0] - FENSTER_R >= G.stove + ROOM_W.stove && G.fenster[0] + FENSTER_R <= G.bed, `${wo}: Fenster zwischen Ofen und Bett`);
    assert.ok(G.fenster[1] + DY - FENSTER_R > 54 + DY && G.fenster[1] + DY + FENSTER_R < G.top + 80, `${wo}: Fenster an der Wand`);
    // Der Pika: 0,4 H hoch wie draußen, die Füße auf der Bodenlinie
    assert.ok(Math.abs(G.pw / G.ph - 1.2) < 1e-9, wo);
    assert.ok(Math.abs(G.top + G.ph * 0.945 - ROOM_GY) < 1e-9, wo);
  }
});

test('Maße: gleicher Schlüssel für gleiche Größe, anderer für andere; hohe Karten haben den Raum der schmalsten', () => {
  const keys = new Map();
  for (const [W, Hs] of GROESSEN) {
    const a = masse(W, Hs).G;
    const b = masse(W, Hs).G;
    assert.equal(a.key, b.key);
    assert.deepEqual(plain(a), plain(b));
    assert.match(a.key, /^\d+:\d+$/);
    keys.set(`${W}x${Hs}`, a.key);
  }
  assert.equal(new Set([keys.get('372x248'), keys.get('380x184'), keys.get('600x248'), keys.get('900x248')]).size, 4);
  // Verhältnis 1,5 (auch jede hohe Karte): derselbe Raum, nur in anderer Größe gezeigt
  assert.equal(keys.get('320x400'), keys.get('372x248'));
  assert.equal(keys.get('400x600'), keys.get('372x248'));
  assert.deepEqual(plain(masse(320, 400).G), plain(masse(372, 248).G));
});

test('Maße: die Plätze der Stationen liegen im Raum, der Pika erreicht Ofen, Werkbank und Bett zu Fuß (_walkTo)', () => {
  for (const [W, Hs] of GROESSEN) {
    const { G, pW, px } = masse(W, Hs);
    const wo = `${W} × ${Hs}`;
    for (const name of ['door', ...ROOM_ACTS]) assert.ok(G.spots[name], `${wo}: Platz ${name}`);
    for (const [name, sp] of Object.entries(G.spots)) {
      assert.ok(sp.x >= ROOM_PAD && sp.x <= G.Wu - ROOM_PAD, `${wo}: ${name} bei ${sp.x} liegt in der Höhle`);
      assert.ok([1, -1].includes(sp.dir), `${wo}: ${name} Blickrichtung`);
    }
    // _walkTo klemmt das Ziel auf [0,45 pW, W − 0,45 pW] (px): Was außerhalb liegt, erreicht er nicht
    for (const name of ROOM_ACTS) {
      const x = px(G.spots[name].x);
      assert.ok(x >= pW * 0.45 - 0.01 && x <= W - pW * 0.45 + 0.01, `${wo}: ${name} bei ${x.toFixed(1)} px, erreichbar ${(pW * 0.45).toFixed(1)} … ${(W - pW * 0.45).toFixed(1)}`);
    }
    // Die Tür: in der Türöffnung, Blick in den Raum
    assert.ok(Math.abs(G.spots.door.x - G.door) <= ROOM_W.door / 2, `${wo}: Platz an der Tür bei ${G.spots.door.x}, Tür bei ${G.door}`);
    assert.equal(G.spots.door.dir, 1);
    // Kochen: rechts von der Tür, Blick nach links zum Ofen (Basteln und Bett prüfen deren eigene Tests)
    assert.ok(G.spots.door.x < G.spots.cook.x, wo);
    assert.equal(G.spots.cook.dir, -1, wo);
  }
});

// FUND (Gerüst): Der Platz an der Tür liegt auf allen Karten bis etwa 640 px Breite links von der Stelle, bis zu der
// _walkTo überhaupt geht (0,45 Pika-Breiten vom Rand: „ganz im Bild“). Hinein stellt ihn _roomPkIn mit _setX dorthin
// (er ragt dann links über den Kartenrand), hinaus (_roomLeave → _walkTo) kommt er nur bis zur Klemme und verschwindet
// neben der Tür statt in ihr.
test('Maße: auch der Platz an der Tür ist zu Fuß erreichbar, der Pika steht dort ganz im Bild', () => {
  for (const [W, Hs] of GROESSEN) {
    const { G, pW, px } = masse(W, Hs);
    const x = px(G.spots.door.x);
    assert.ok(x >= pW * 0.45 - 0.01 && x <= W - pW * 0.45 + 0.01,
      `${W} × ${Hs}: Tür bei ${x.toFixed(1)} px, _walkTo geht nur bis ${(pW * 0.45).toFixed(1)} px`);
  }
});

test('Maße: die Pfote liegt beim Kochen rechts vom Topf, beim Basteln über dem linken Ende der Werkbank', () => {
  for (const [W, Hs] of GROESSEN) {
    const { G } = masse(W, Hs);
    const wo = `${W} × ${Hs}`;
    const { cook, craft } = G.spots;
    // Kochen: Blick nach links, die vordere Pfote ist links von seiner Mitte, rechts vom Topf und nah genug für den Löffel
    assert.ok(Math.abs(cook.hand[0] - (cook.x - G.pw * ROOM_PAW.vorn)) < 1e-9, wo);
    assert.ok(cook.hand[0] > G.pot + 13 && cook.hand[0] < G.pot + 45, `${wo}: Pfote ${cook.hand[0]} rechts vom Topf ${G.pot}`);
    // … und er steht rechts vom Ofen, nicht davor
    assert.ok(cook.x - G.pw * ROOM_PAW.vorn > G.stove + ROOM_W.stove, `${wo}: steht neben dem Ofen`);
    // Basteln: Blick nach rechts, die Pfote über dem linken Viertel der Werkbank, auf Höhe der Platte (186 + DY)
    assert.ok(Math.abs(craft.hand[0] - (craft.x + G.pw * ROOM_PAW.vorn)) < 1e-9, wo);
    assert.ok(craft.hand[0] >= G.bench && craft.hand[0] <= G.bench + G.benchW / 4, `${wo}: Pfote ${craft.hand[0]} über dem linken Ende ${G.bench}`);
    assert.ok(craft.hand[1] <= 186 + DY + 0.5 && craft.hand[1] > 186 + DY - 12, `${wo}: Pfote ${craft.hand[1]} über der Platte ${186 + DY}`);
    // Höhe der Pfoten: an seinem Körper (61 % seiner Höhe unter der Oberkante), über dem Boden
    for (const h of [cook.hand, craft.hand]) {
      assert.ok(Math.abs(h[1] - (G.top + G.ph * ROOM_PAW.y)) < 1e-9, wo);
      assert.ok(h[1] > G.top && h[1] < ROOM_GY, wo);
    }
    // Der Löffel reicht von der Pfote in den Topf: Die Pfote liegt nicht tiefer als der Ofen hoch ist
    assert.ok(cook.hand[1] > 167 + DY && cook.hand[1] < 212 + DY, `${wo}: Pfote ${cook.hand[1]} auf Höhe von Topf und Ofen`);
  }
});

// (Seit 0.53 hängt das Bild auf jeder Karte über dem Gläserbrett, und wo die Leiste keinen Platz hat, gibt es einen
// einzelnen Haken: Maße und Abstände dazu stehen in stube-erinnerungen.test.mjs.)
test('Maße: Die Leiste mit zwei Haken gibt es nur, wo zwischen Tür und Ofen Platz ist, sonst einen einzelnen Haken', () => {
  const hat = {};
  for (const [W, Hs] of [...GROESSEN, [1500, 500], [300, 100], [2000, 248]]) {
    const { G } = masse(W, Hs);
    const wo = `${W} × ${Hs}`;
    const tuerR = G.door + ROOM_W.door / 2;
    hat[`${W}x${Hs}`] = [G.haken != null, G.peg != null];
    if (G.haken != null) {
      assert.ok(G.haken >= tuerR + 2 - 1e-9 && G.haken + HAKEN_W <= G.stove - 2 + 1e-9, `${wo}: Haken ${G.haken} zwischen Tür ${tuerR} und Ofen ${G.stove}`);
    } else assert.ok(G.stove - tuerR < HAKEN_W + 4, `${wo}: kein Haken, obwohl ${G.stove - tuerR} Einheiten frei sind`);
    assert.equal(G.peg != null, G.haken == null, `${wo}: entweder die Leiste oder der einzelne Haken`);
  }
  assert.deepEqual(hat['372x248'], [false, true], 'schmalste Karte: ein Haken');
  assert.deepEqual(hat['380x184'], [false, true]);
  assert.deepEqual(hat['600x248'], [true, false]);
  assert.deepEqual(hat['900x248'], [true, false]);
});

test('Maße: Suppe für jeden Monat, Zeiten des Übergangs, Längen der drei Beschäftigungen', () => {
  const namen = new Set();
  for (let mo = 0; mo < 12; mo++) {
    const s = T.roomSoup(mo);
    assert.match(s.name, /suppe$/);
    assert.match(s.c, /^#[0-9a-f]{6}$/);
    namen.add(s.name);
  }
  assert.equal(namen.size, 3);
  assert.equal(T.roomSoup(9).name, 'Kürbissuppe');
  assert.equal(T.roomSoup(0).name, 'Möhrensuppe');
  assert.equal(T.roomSoup(4).name, 'Löwenzahnsuppe');
  // daneben (NaN, 12, −1) fällt nichts durch
  for (const mo of [-1, 12, NaN, undefined]) assert.ok(T.roomSoup(mo)?.name, `Monat ${mo}`);
  const Z = T.ROOM_T;
  assert.ok(Z.open > 0 && Z.close > 0 && Z.fade > 0 && Z.pk > 0);
  // Die Wartezeiten in der Karte decken den Übergang im Stil: Kreis auf .95 s, zu .7 s, Überblenden .45 s
  assert.match(T.STYLES, /\.raumkreis\.on \{[^}]*transition: clip-path \.95s/);
  assert.ok(Z.open >= 950 && Z.close >= 700 && Z.fade >= 450);
  assert.deepEqual(plain(ROOM_ACTS), ['cook', 'craft', 'bedread']);
  assert.deepEqual([...T.ROOM_SET].sort(), [...ROOM_ACTS].sort());
  for (const a of ROOM_ACTS) {
    for (const u of [0, 0.5, 0.999]) {
      const len = T.ACT_LEN[a](() => u);
      assert.ok(Number.isFinite(len) && len > 0, `${a}: ${len} ms`);
      if (a === 'cook') assert.ok(len >= 55000 && len <= 95000, `${a}: ${len} ms`);
    }
    // nur aus dem Tagesplan, groß: nicht unter den kleinen und nicht in der Tagesform
    assert.ok(T.ACT_BIG.includes(a));
    assert.equal(T.hasKey(T.MINI_W, a), false);
  }
  // Neues steht hinten: Die Reihenfolge von ACT_BIG ist Teil der Wahl, davor ändert sich nichts
  assert.deepEqual(plain(T.ACT_BIG), ['read', 'game', 'tablet', 'kite', 'tv', 'music', 'paint', 'bubbles', 'sport', ...ROOM_ACTS]);
  if (TA) assert.deepEqual(plain(T.ACT_BIG.slice(0, 9)), ['read', 'game', 'tablet', 'kite', 'tv', 'music', 'paint', 'bubbles', 'sport']);
});

// ---------- 2. Grafik ----------

// Wohlgeformt: jedes Element schließt das zuletzt geöffnete → [{ tag, attr }] aller Elemente
const elemente = (svg, wo) => {
  const offen = [];
  const alle = [];
  let rest = svg;
  for (const m of svg.matchAll(/<(\/?)([\w-]+)((?:"[^"]*"|[^>"])*?)(\/?)>/g)) {
    const [ganz, zu, tag, a, selbst] = m;
    rest = rest.replace(ganz, '');
    if (zu) {
      assert.equal(offen.pop(), tag, `${wo}: </${tag}> schließt das falsche Element`);
      continue;
    }
    // Attribute: nur name="wert", nichts dazwischen
    assert.equal(a.replace(/\s+[\w:-]+="[^"]*"/g, '').trim(), '', `${wo}: <${tag}${a}>`);
    const attr = Object.fromEntries([...a.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, k, v]) => [k, v]));
    assert.equal(Object.keys(attr).length, [...a.matchAll(/([\w:-]+)="/g)].length, `${wo}: doppeltes Attribut in <${tag}>`);
    alle.push({ tag, attr });
    if (!selbst) offen.push(tag);
  }
  assert.deepEqual(offen, [], `${wo}: nicht geschlossen`);
  // außerhalb der Elemente steht nur Leerraum (kein loses „<“, kein Text)
  assert.equal(rest.trim(), '', `${wo}: Text zwischen den Elementen`);
  return alle;
};
const ZAHL = /^-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?$/;

test('Grafik: roomBack und roomFront sind wohlgeformtes SVG ohne kaputte Zahlen und ohne Kommentare, auf jeder Kartengröße', () => {
  for (const [W, Hs] of [...GROESSEN, [1500, 500], [300, 100]]) {
    const { G } = masse(W, Hs);
    for (const [name, svg] of [['roomBack', T.roomBack(G)], ['roomFront', T.roomFront(G)]]) {
      const wo = `${name} ${W} × ${Hs}`;
      assert.equal(typeof svg, 'string');
      // keine HTML-Kommentare (wie im Pika-SVG), nichts Unausgefülltes
      assert.doesNotMatch(svg, /NaN|undefined|Infinity|null|<!--|\$\{|\[object/, wo);
      assert.match(svg, new RegExp(`^<svg class="st st-${name === 'roomBack' ? 'h' : 'v'}" viewBox="0 0 ${G.Wu} ${RU}" aria-hidden="true">`), wo);
      assert.match(svg, /<\/svg>$/, wo);
      const E = elemente(svg, wo);
      assert.equal(E.filter((e) => e.tag === 'svg').length, 1, wo);
      for (const { tag, attr } of E) {
        // Zahlen sind Zahlen, Breiten, Höhen und Radien nicht negativ
        for (const k of ['x', 'y', 'cx', 'cy', 'x1', 'y1', 'x2', 'y2', 'offset', 'stroke-width', 'opacity', 'stop-opacity', 'stroke-opacity']) {
          if (attr[k] != null) assert.match(attr[k], ZAHL, `${wo}: <${tag} ${k}="${attr[k]}">`);
        }
        for (const k of ['width', 'height', 'r', 'rx', 'ry']) {
          if (attr[k] == null || (tag === 'svg')) continue;
          assert.match(attr[k], ZAHL, `${wo}: <${tag} ${k}="${attr[k]}">`);
          assert.ok(Number(attr[k]) >= 0, `${wo}: <${tag} ${k}="${attr[k]}">`);
        }
        if (attr.d != null) {
          assert.match(attr.d, /^[Mm][-\d.\sMmLlHhVvQqAaZzCcSsTt,e]*$/, `${wo}: Pfad ${attr.d}`);
          assert.doesNotMatch(attr.d, /\d-?\.\d+\.\d|--/, `${wo}: Pfad ${attr.d}`);
        }
        if (attr.transform != null) assert.match(attr.transform, /^(?:(?:translate|rotate|scale|skewX|skewY|matrix)\((?:-?[\d.]+[ ,]*)+\)\s*)+$/, `${wo}: ${attr.transform}`);
        if (attr.style != null) assert.match(attr.style, /^(?:[\w-]+:[^;:]+;?\s*)+$/, `${wo}: ${attr.style}`);
      }
    }
  }
});

test('Grafik: ids tragen das Präfix st-, sind in beiden Schichten zusammen eindeutig, und jeder Verweis findet sein Ziel', () => {
  for (const [W, Hs] of GROESSEN) {
    const { G } = masse(W, Hs);
    const ids = {};
    for (const [name, svg] of [['roomBack', T.roomBack(G)], ['roomFront', T.roomFront(G)]]) {
      const wo = `${name} ${W} × ${Hs}`;
      ids[name] = [...svg.matchAll(/\bid="([^"]*)"/g)].map((m) => m[1]);
      assert.ok(ids[name].length > 0, wo);
      for (const id of ids[name]) assert.match(id, /^st-[\w-]+$/, `${wo}: id ${id}`);
      assert.equal(new Set(ids[name]).size, ids[name].length, `${wo}: doppelte id`);
      // url(#…) zeigt auf eine id in derselben Grafik (clip-path, mask, fill)
      const ziele = [...svg.matchAll(/url\(#([^)]*)\)/g)].map((m) => m[1]);
      for (const z of ziele) assert.ok(ids[name].includes(z), `${wo}: url(#${z}) ohne Ziel`);
      assert.ok(ziele.length > 0, wo);
      assert.doesNotMatch(svg, /href=/, wo);
    }
    // Beide Schichten liegen in derselben Schattenwurzel: keine id zweimal
    for (const id of ids.roomBack) assert.ok(!ids.roomFront.includes(id), `id ${id} in beiden Schichten`);
  }
  // … und sonst trägt in der Karte keine Grafik eine id mit diesem Präfix (Pika, Freunde, Bau, Szene)
  const quelle = fs.readFileSync(new URL('../pika-pet-card.js', import.meta.url), 'utf8');
  const fremd = [...quelle.matchAll(/\bid="(st-[^"]*)"/g)].map((m) => m[1]);
  const { G } = masse(900, 248);
  const eigene = new Set([...`${T.roomBack(G)}${T.roomFront(G)}`.matchAll(/\bid="([^"]*)"/g)].map((m) => m[1]));
  assert.ok(fremd.length >= eigene.size && eigene.size >= 2);
  for (const id of fremd) assert.ok(eigene.has(id), `id ${id} außerhalb des Raums`);
});

test('Grafik: was Stil und Ablauf ansprechen, ist gezeichnet – Fenster als Loch, Topf, Löffel, Lampe, Dunkelheit', () => {
  for (const [W, Hs] of GROESSEN) {
    const { G } = masse(W, Hs);
    const wo = `${W} × ${Hs}`;
    const h = T.roomBack(G);
    const fx = T.roomBackFx(G);
    const v = T.roomFront(G);
    // (Raum und Kochen; was Basteln und Bett brauchen, prüfen deren eigene Tests)
    for (const c of ['st-suppe', 'st-dunkel']) assert.ok(h.includes(`class="${c}"`), `${wo}: ${c} fehlt hinten`);
    // Flamme und Dampf liegen als eigene kleine Overlays in roomBackFx (damit das große Raum-SVG statisch bleibt)
    for (const c of ['st-flamme', 'st-dampf']) assert.ok(fx.includes(`class="${c}"`) && !h.includes(`class="${c}"`), `${wo}: ${c} in roomBackFx`);
    for (const c of ['st-loeffel', 'st-lampe']) assert.ok(v.includes(`class="${c}"`), `${wo}: ${c} fehlt vorn`);
    // Das Fenster ist ein Loch im evenodd-clipPath, an der Stelle aus den Maßen
    const loch = h.match(/<clipPath id="st-loch"[^>]*><path clip-rule="evenodd" d="M0 0 H[\d.]+ V[\d.]+ H0 Z M([\d.]+) ([\d.]+) a([\d.]+) [\d.]+ 0 1 0 ([\d.]+) 0/);
    assert.ok(loch, `${wo}: Loch im clipPath`);
    const r = Number(loch[3]);
    assert.ok(Math.abs((Number(loch[1]) + r) - G.fenster[0]) < 0.15 && Number(loch[2]) === G.fenster[1] + DY, wo);
    assert.ok(r < FENSTER_R, `${wo}: Loch kleiner als der Rahmen`);
    // Der Löffel dreht sich um die Pfote beim Kochen
    const ur = (cls) => v.match(new RegExp(`class="${cls}" style="transform-origin:(-?[\\d.]+)px (-?[\\d.]+)px"`)).slice(1).map(Number);
    for (const [cls, hand] of [['st-loeffel', G.spots.cook.hand]]) {
      const [x, y] = ur(cls);
      assert.ok(Math.abs(x - hand[0]) < 0.06 && Math.abs(y - hand[1]) < 0.06, `${wo}: ${cls} um ${x}/${y}, Pfote ${hand}`);
    }
    // Die Leiste mit zwei Haken nur mit Platz, sonst der einzelne Haken (die Maße sagen es, die Grafik folgt); der
    // Rahmen des Bilds hängt überall
    assert.equal(h.includes('width="40" height="6"'), G.haken != null, `${wo}: Brett mit den Haken`);
    assert.equal(h.includes('class="st-hk1"'), G.haken == null, `${wo}: einzelner Haken`);
    assert.ok(h.includes('stroke="#8a5a3b"'), `${wo}: Rahmen`);
  }
});

test('Hohe Karten: Pfote und Löffel treffen den Mund, im Bett bleibt das Buch über der Decke', () => {
  for (const [w, h] of [[250, 120], [380, 184], [372, 248], [600, 248], [1500, 500], [1200, 800]]) {
    const G = T.roomGeo(w, h, Math.min(170, Math.max(48, h * 0.4)) * 1.2);
    const { hand, x } = G.spots.cook;
    const { dx, dy, grad, s, laffe } = G.loeffel;
    const rad = grad / 180 * Math.PI;
    const [u, v] = [laffe[0] - hand[0], laffe[1] - hand[1]];
    const greift = [hand[0] + dx, hand[1] + dy];
    const l = [greift[0] + (u * Math.cos(rad) - v * Math.sin(rad)) * s, greift[1] + (u * Math.sin(rad) + v * Math.cos(rad)) * s];
    const an = (punkt, a, b) => assert.ok(Math.hypot(punkt[0] - (x - (a - 60) * G.ph / 100), punkt[1] - (G.top + b * G.ph / 100)) < 0.01, w + ' × ' + h);
    an(greift, 110, 77);
    an(l, 91, 57);
    const decke = 190 + Math.round(T.ROOM_GY - 218);
    const y = (v) => G.top + (v - 0.14) * G.ph - G.bettExtra;
    assert.ok(y(0.782) < decke && y(0.87) > decke, 'Buch sichtbar, Füße unter der Decke');
  }
});

// ---------- 3. Auswahl ----------

const MIN = 6e4;
test('Auswahl: roomWeights – trocken und hell nichts, bei Regen alle drei außer dem Bett, im Dunkeln alle; das Bett nur mit genug Wachzeit', () => {
  const B = T.ROOM_BED_MIN;
  assert.equal(B, 20 * MIN);
  assert.equal(T.ROOM_OUT_MIN, 4 * MIN);
  const w = (ok, drin, dunkel, wachMs) => plain(T.roomWeights({ ok, drin, dunkel, wachMs }));
  const NIX = { cook: 0, craft: 0, bedread: 0 };
  const tabelle = [
    // ok, drin, dunkel, wachMs → cook, craft, bedread
    [true, false, false, 5 * 36e5, 0, 0, 0],
    [true, false, false, Infinity, 0, 0, 0],
    [true, true, false, 5 * 36e5, 3, 3, 0],
    // (keine vier Minuten Wachzeit mehr: auch Kochen und Basteln beginnen nicht, er soll fürs Abendritual draußen sein)
    [true, true, false, 0, 0, 0, 0],
    [true, true, false, T.ROOM_OUT_MIN - 1, 0, 0, 0],
    [true, true, false, T.ROOM_OUT_MIN, 3, 3, 0],
    [true, false, true, 5 * 36e5, 1.3, 1.3, 1.3],
    [true, false, true, B, 1.3, 1.3, 1.3],
    [true, false, true, B - 1, 1.3, 1.3, 0],
    [true, false, true, 0, 0, 0, 0],
    [true, false, true, T.ROOM_OUT_MIN, 1.3, 1.3, 0],
    [true, true, true, 5 * 36e5, 3, 3, 3],
    [true, true, true, B - 1, 3, 3, 0],
    [true, true, true, Infinity, 3, 3, 3],
  ];
  for (const [ok, drin, dunkel, wach, cook, craft, bedread] of tabelle) {
    assert.deepEqual(w(ok, drin, dunkel, wach), { cook, craft, bedread }, JSON.stringify([ok, drin, dunkel, wach]));
    // ohne Raum: immer nichts
    assert.deepEqual(w(false, drin, dunkel, wach), NIX);
    assert.deepEqual(w(undefined, drin, dunkel, wach), NIX);
  }
  // Das Bett nur am Abend (abend fehlt: gilt als Abend)
  assert.equal(T.roomWeights({ ok: true, drin: true, dunkel: true, wachMs: 1e9, abend: false }).bedread, 0);
  assert.equal(T.roomWeights({ ok: true, drin: false, dunkel: true, wachMs: 1e9, abend: true }).bedread, 1.3);
  // genau die drei Schlüssel, nichts sonst (das Ergebnis wird in die Gewichte von _bigW gespreizt)
  assert.deepEqual(Object.keys(T.roomWeights({ ok: true, drin: true, dunkel: true, wachMs: 1e9 })), [...ROOM_ACTS]);
  // fehlende oder kaputte Wachzeit: keine Station (wie kurz vor der Schlafenszeit), kein NaN
  for (const wach of [undefined, NaN, null]) assert.deepEqual(w(true, true, true, wach), NIX);
});

// Karte ohne Szene, nur für die Auswahl (_bigW, _bigAct, _actOk). zeit: Planzeit der Karte
const TAG = new Date(2026, 10, 18).getTime(); // ein Mittwoch im November, Mitternacht Ortszeit
const TROCKEN = { wet: false, rain: 0, storm: false, shelter: false, snowcover: false };
const wahl = (Tx, felder = {}) => {
  const c = Object.create(Tx.PikaPetCard.prototype);
  Object.assign(c, {
    _cfg: { sleep_start: '21:00', sleep_end: '07:00' }, _hass: null, _wx: { ...TROCKEN }, _elev: 30, _wind: 5, _asleep: false,
    _g: {}, _arealKey: 'huegel', _foods: [], _fest: {}, _hay: 0, _seasonK: 'autumn', _plan: { rec: [], sport: null },
    zeit: TAG + 12 * 36e5, ...felder,
  });
  c._haNow = function () { return this.zeit; };
  return c;
};
const drei = (w) => ROOM_ACTS.map((a) => w[a]);

test('Auswahl: _bigW an der Karte – bei Regen und im Dunkeln stehen die drei in den Gewichten, sonst sind sie 0', () => {
  const um = (h, m = 0) => TAG + h * 36e5 + m * MIN;
  const c = wahl(T);
  // trocken, hell: nichts (auch ohne Sonnenstand und bei trockenem Sturm)
  assert.deepEqual(drei(c._bigW(12, um(12))), [0, 0, 0]);
  for (const elev of [null, 4, 4.01, 90]) assert.deepEqual(drei(wahl(T, { _elev: elev })._bigW(12, um(12))), [0, 0, 0], `Sonne ${elev}`);
  assert.deepEqual(drei(wahl(T, { _wx: { ...TROCKEN, storm: true } })._bigW(12, um(12))), [0, 0, 0]);
  // Regen am Tag: Kochen und Basteln, das Bett erst im Dunkeln
  const regen = wahl(T, { _wx: { ...TROCKEN, wet: true, rain: 40 } });
  assert.deepEqual(drei(regen._bigW(12, um(12))), [3, 3, 0]);
  assert.deepEqual(drei(wahl(T, { _wx: { ...TROCKEN, wet: true, rain: 40 }, _elev: null })._bigW(12, um(12))), [3, 3, 0], 'ohne Sonnenstand');
  // Gewitter (er bleibt im Bau): ebenso
  assert.deepEqual(drei(wahl(T, { _wx: { ...TROCKEN, storm: true, shelter: true } })._bigW(12, um(12))), [3, 3, 0]);
  // dunkel (Sonne unter 4°) und trocken: alle drei, schwächer
  const dunkel = wahl(T, { _elev: 3.9 });
  assert.deepEqual(drei(dunkel._bigW(18, um(18))), [1.3, 1.3, 1.3]);
  // … Regen im Dunkeln: alle drei mit vollem Gewicht
  assert.deepEqual(drei(wahl(T, { _elev: -8, _wx: { ...TROCKEN, wet: true } })._bigW(18, um(18))), [3, 3, 3]);
  // Das Bett nur, wenn ab Fensterbeginn noch 20 Minuten Wachzeit bleiben (Schlafenszeit 21:00)
  assert.deepEqual(drei(dunkel._bigW(20, um(20, 40))), [1.3, 1.3, 1.3], '20:40: genau 20 Minuten');
  assert.deepEqual(drei(dunkel._bigW(20, um(20, 41))), [1.3, 1.3, 0], '20:41');
  assert.deepEqual(drei(dunkel._bigW(20, um(20, 56))), [1.3, 1.3, 0], '20:56: genau vier Minuten');
  assert.deepEqual(drei(dunkel._bigW(20, um(20, 57))), [0, 0, 0], '20:57: keine vier Minuten mehr');
  assert.deepEqual(drei(dunkel._bigW(22, um(22))), [0, 0, 0], 'Schlafenszeit');
  assert.deepEqual(drei(dunkel._bigW(6, um(6, 59))), [0, 0, 0], 'vor dem Aufwachen');
  // (im Winter ist es nach dem Aufwachen noch dunkel: gekocht und gebastelt wird, im Bett gelesen erst ab 16 Uhr)
  assert.deepEqual(drei(dunkel._bigW(7, um(7))), [1.3, 1.3, 0], 'gleich nach dem Aufwachen');
  assert.deepEqual(drei(dunkel._bigW(15, um(15, 59))), [1.3, 1.3, 0], '15:59');
  assert.deepEqual(drei(dunkel._bigW(16, um(16))), [1.3, 1.3, 1.3], '16:00');
  // ohne start zählt die Planzeit von jetzt
  dunkel.zeit = um(20, 50);
  assert.deepEqual(drei(dunkel._bigW(20)), [1.3, 1.3, 0]);
  dunkel.zeit = um(19);
  assert.deepEqual(drei(dunkel._bigW(19)), [1.3, 1.3, 1.3]);
  // Vorschau (Schlafen erzwungen bzw. verboten): keine bzw. endlose Wachzeit
  assert.equal(wahl(T, { _dbgSleep: true })._wakeLeft(um(12)), 0);
  assert.equal(wahl(T, { _dbgSleep: false })._wakeLeft(um(23)), Infinity);
  assert.equal(wahl(T)._wakeLeft(um(20)), 36e5);
  assert.equal(wahl(T)._wakeLeft(um(21)), 0);
  // ohne Raum (anderes Areal, Szene noch nicht ausgelegt): nichts, bei jedem Wetter. Steht doch eine Station im Plan
  // (ein anderes Gerät hat den Raum), zeigt so eine Karte ersatzweise Fernsehen (_bigAt, test/stube-ablauf.test.mjs)
  for (const felder of [{ _arealKey: 'fels' }, { _arealKey: undefined }, { _g: null }]) {
    const o = wahl(T, { _elev: -8, _wx: { ...TROCKEN, wet: true, shelter: true }, ...felder });
    assert.equal(o._roomOk(), false);
    assert.deepEqual(drei(o._bigW(18, um(18))), [0, 0, 0], JSON.stringify(felder));
  }
  assert.equal(c._roomOk(), true);
  assert.deepEqual([...T.ROOM_AREALE], ['huegel']);
  // Die übrigen Gewichte bleiben, wie sie in 0.50.1 waren
  if (TA) {
    for (const felder of [{}, { _elev: -8 }, { _wx: { ...TROCKEN, wet: true } }, { _elev: null, _asleep: true }, { _wind: 30 }, { _wx: { ...TROCKEN, snowcover: true } }]) {
      for (const h of [8, 12, 15, 18, 22]) {
        const neu = wahl(T, felder)._bigW(h, um(h));
        const alt = wahl(TA, felder)._bigW(h);
        for (const a of Object.keys(alt)) assert.equal(neu[a], alt[a], `${a} um ${h} Uhr bei ${JSON.stringify(felder)}`);
        assert.deepEqual(Object.keys(neu), [...Object.keys(alt), ...ROOM_ACTS]);
      }
    }
  }
});

test('Auswahl: _actOk – im Raum geht es bei jedem Wetter; nicht in einem anderen Areal, nicht solange Futter fällt oder liegt', () => {
  for (const a of ROOM_ACTS) {
    for (const wx of [TROCKEN, { ...TROCKEN, wet: true, rain: 40 }, { ...TROCKEN, storm: true, shelter: true, wet: true }, { ...TROCKEN, snowcover: true }]) {
      assert.equal(wahl(T, { _wx: wx })._actOk(a), true, `${a} bei ${JSON.stringify(wx)}`);
    }
    assert.equal(wahl(T, { _arealKey: 'fels' })._actOk(a), false, `${a}: falsches Areal`);
    assert.equal(wahl(T, { _g: null })._actOk(a), false, `${a}: ohne Szene`);
    assert.equal(wahl(T, { _foods: [{ landed: true }] })._actOk(a), false, `${a}: Futter liegt`);
    assert.equal(wahl(T, { _foods: [{ landed: false }] })._actOk(a), false, `${a}: Futter fällt`);
    assert.equal(wahl(T, { _foods: [{ landed: false }], _wx: { ...TROCKEN, wet: true, shelter: true } })._actOk(a), false, `${a}: Futter bei Gewitter`);
  }
  // die anderen großen bleiben, wie sie waren
  // Fernsehen: ohne Raum wie bisher bei jedem Wetter und auch mit Futter; wo es den Raum gibt, sieht er im Raum fern,
  // dann gilt dasselbe wie für die Stationen
  assert.equal(wahl(T, { _foods: [{ landed: true }], _arealKey: 'fels' })._actOk('tv'), true);
  assert.equal(wahl(T, { _foods: [{ landed: true }] })._actOk('tv'), false);
  assert.equal(wahl(T, { _foods: [] })._actOk('tv'), true);
  assert.equal(wahl(T, { _foods: [{ landed: true }] })._actOk('read'), true);
  assert.equal(wahl(T, { _wx: { ...TROCKEN, wet: true } })._actOk('read'), false);
});

// Die Wahl für n Fenster ab dem Fenster von TAG → Liste der Beschäftigungen. verlauf(k): was im Plan steht
const fenster = (Tx, felder, n = 420, verlauf = () => []) => {
  const c = wahl(Tx, felder);
  const k0 = Math.floor(TAG / Tx.ACT_WIN.big);
  const out = [];
  for (let k = k0; k < k0 + n; k++) {
    c._plan = { rec: verlauf(k), sport: null };
    c.zeit = Tx.bigStart(k);
    out.push(c._bigAct(k, Tx.bigStart(k)));
  }
  return out;
};

test('Auswahl: _bigAct wählt bei trockenem, hellem Wetter für jedes Fenster dasselbe wie 0.50.1', { skip: OHNE_GIT }, () => {
  // 420 Fenster sind gut vier Tage, mit allen Stunden (auch nachts: Die Wahl selbst fragt nicht nach dem Schlaf)
  const lagen = [
    {}, { _elev: 4 }, { _elev: 60, _wind: 35 }, { _elev: null }, { _elev: null, _asleep: true }, { _wx: { ...TROCKEN, snowcover: true } },
    { _wx: { ...TROCKEN, storm: true }, _wind: 70 }, { _elev: 12, _wind: 25 },
  ];
  // Verlauf im Plan: leer; die letzten drei aus der alten Liste; die letzten drei aus dem Raum (ein Regentag davor)
  const verlaeufe = [
    () => [],
    (k) => [[k - 1, 'read', ''], [k - 2, 'music', ''], [k - 3, 'tv', '']],
    (k) => [[k - 1, 'cook', ''], [k - 2, 'bedread', ''], [k - 3, 'craft', '']],
    (k) => [[k - 1, 'paint', 'katzumi'], [k - 2, 'craft', ''], [k - 3, 'game', ''], [k - 4, 'cook', '']],
  ];
  for (const felder of lagen) {
    for (const [i, verlauf] of verlaeufe.entries()) {
      const neu = fenster(T, felder, 420, verlauf);
      const alt = fenster(TA, felder, 420, verlauf);
      assert.deepEqual(neu, alt, `${JSON.stringify(felder)}, Verlauf ${i}`);
      assert.ok(!neu.some((a) => T.ROOM_SET.has(a)), 'nichts aus dem Raum');
      // (bei trockenem Sturm gibt es draußen nichts: dort wählen beide in keinem Fenster etwas)
      assert.ok(felder._wx?.storm ? neu.every((a) => a === null) : new Set(neu).size >= 3, 'die Wahl ist nicht leer');
    }
  }
  // In einem Areal ohne Raum bleibt die Wahl auch bei Regen und im Dunkeln die von 0.50.1
  for (const felder of [{ _wx: { ...TROCKEN, wet: true, rain: 40 } }, { _elev: -8 }, { _elev: -8, _wx: { ...TROCKEN, wet: true, shelter: true, storm: true } }]) {
    assert.deepEqual(fenster(T, { ...felder, _arealKey: 'fels' }), fenster(TA, { ...felder, _arealKey: 'fels' }), JSON.stringify(felder));
  }
  // Gegenprobe (der Vergleich sieht den Raum): am Erdhügel kommen bei Regen und im Dunkeln die drei dazu
  const regen = fenster(T, { _wx: { ...TROCKEN, wet: true, rain: 40 } });
  assert.ok(regen.includes('cook') && regen.includes('craft') && !regen.includes('bedread'), 'Regen am Tag: Kochen und Basteln');
  assert.notDeepEqual(regen, fenster(TA, { _wx: { ...TROCKEN, wet: true, rain: 40 } }));
  const nacht = fenster(T, { _elev: -8 });
  for (const a of ROOM_ACTS) assert.ok(nacht.includes(a), `im Dunkeln: ${a}`);
  // Das Bett nie in einem Fenster, nach dessen Beginn keine 20 Minuten Wachzeit mehr bleiben
  const k0 = Math.floor(TAG / T.ACT_WIN.big);
  const c = wahl(T);
  nacht.forEach((a, i) => {
    if (a === 'bedread') assert.ok(c._wakeLeft(T.bigStart(k0 + i)) >= T.ROOM_BED_MIN, `Fenster ${k0 + i}`);
  });
});

test('Auswahl: steht eine Beschäftigung aus dem Raum im Plan, übernimmt sie jedes neue Gerät, auch bei Sonne', () => {
  const k = Math.floor(TAG / T.ACT_WIN.big) + 50;
  for (const a of ROOM_ACTS) {
    const c = wahl(T, { _plan: { rec: [[k, a, '']], sport: null }, zeit: T.bigStart(k) + 8000 });
    assert.equal(c._bigAct(k, T.bigStart(k)), a);
    const S = c._bigAt(T.bigStart(k) + 8000);
    assert.deepEqual([S.act, S.kind, S.id, S.start], [a, 'big', `b${k}`, T.bigStart(k)]);
    assert.equal(S.end, S.start + T.ACT_WALK + T.ACT_LEN[a](S.r));
  }
});

test('Auswahl: eine Karte von 0.50.1 mit „cook“ im Plan stürzt nicht ab, zeigt in dem Fenster keine große und lässt den Eintrag stehen', { skip: OHNE_GIT }, async () => {
  // Uhr: 10 s nach Beginn eines Fensters am Mittag
  const k = Math.floor(new Date(2026, 10, 21, 12).getTime() / T.ACT_WIN.big);
  const start = T.bigStart(k);
  const W = welt({ start: start + 10000, alt: ALT });
  const t0 = W.jetzt();
  let P = T.planBlank(t0);
  for (const op of [{ t: 'rec', k: k - 1, a: 'craft' }, { t: 'rec', k, a: 'cook' }]) P = T.planApply(P, op, t0);
  const text = T.planSer(P);
  W.ha.setze(PLAN, text, 'anfang', { max: 255 });
  W.ha.setze(ZUSTAND, T.serialize({ ...T.freshStats(t0), s: 60, g: 60 }), 'anfang', { max: 100 });
  const A = W.karte('alt', {}, { alt: true });
  const N = W.karte('neu');
  await W.vor(2000);
  for (const K of [A, N]) {
    assert.equal(K.c._planOk, true, K.name);
    assert.deepEqual(plain(K.c._plan.rec), [[k, 'cook', ''], [k - 1, 'craft', '']], K.name);
  }
  // die alte Karte: in diesem Fenster keine große (sie kennt „cook“ nicht), nichts wirft
  assert.equal(A.c._bigAct(k, start), null);
  assert.equal(A.c._bigAt(W.jetzt()), null);
  assert.doesNotThrow(() => A.c._slotNow());
  assert.notEqual(A.c._slotNow()?.kind, 'big');
  assert.doesNotThrow(() => A.c._planPeek(6));
  assert.ok(!A.c._planPeek(6).some((S) => S.k === k && S.kind === 'big'));
  // … im nächsten Fenster wählt sie wieder, und was sie wählt, kennt sie
  const naechste = A.c._bigAct(k + 1, T.bigStart(k + 1));
  assert.ok(naechste === null || T.hasKey(TA.ACT_LEN, naechste), `nächstes Fenster: ${naechste}`);
  // die neue Karte übernimmt „cook“ aus dem Plan
  assert.equal(N.c._bigAt(W.jetzt()).rec, 'cook'); // (gezeigt: im Raum, ohne Raum ersatzweise Fernsehen)
  // Die alte hält den Plan nicht für kaputt oder neuer und schreibt ihn nicht um
  assert.equal(A.c._planNewer, false);
  assert.deepEqual(W.warnungen, []);
  assert.deepEqual(W.ha.zeilen(PLAN), [`anfang: ${text}`]);
  // Schreibt sie etwas anderes (Streicheln), bleibt der Eintrag aus dem Raum stehen
  A.streicheln();
  await W.vor(3000);
  const danach = T.planParse(W.ha.wert(PLAN));
  assert.equal(danach.cute.n, 1);
  assert.deepEqual(plain(danach.rec), [[k, 'cook', ''], [k - 1, 'craft', '']]);
  assert.equal(N.c._bigAt(W.jetzt()).rec, 'cook'); // (gezeigt: im Raum, ohne Raum ersatzweise Fernsehen)
  assert.deepEqual(W.warnungen, []);
  W.pruefe();
  // Ihr Tagebuch liest den Namen aus dem Verlauf durch (diaryDerive) und überspringt beim Schreiben, was es nicht kennt
  const davor = TA.planParse(T.planSer(T.planBlank(t0)));
  const R = TA.diaryDerive([], [{ t: t0 - 60000, v: davor }, { t: t0, v: TA.planParse(text) }], t0 - 36e5, { decayAt: () => Infinity, until: t0 + 1000 });
  assert.deepEqual(plain(R.ev.filter((e) => e.k === 'act').map((e) => e.a)).sort(), ['cook', 'craft']);
  const tagebuch = execSync('git show ae52b74:src/karte/tagebuch.js', { cwd: new URL('..', import.meta.url), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  assert.match(tagebuch, /if \(!hasKey\(T\.act, e\.a\)\) continue;/);
  assert.equal(TA.hasKey(TA.ACT_LEN, 'cook'), false);
});

// ---------- 4. Speicher ----------

test('Speicher: der längste denkbare Tagesplan bleibt mit den neuen Namen im Verlauf bei höchstens 255 Zeichen', () => {
  const NOW = Date.UTC(2026, 10, 22, 12);
  const sek = (t) => Math.round(t / 1000) * 1000;
  // Ein Plan, in dem alles belegt ist, auch Album 2 (wie in album2-format.test.mjs: so lang, wie er im Alltag höchstens wird)
  const voll = (rec = [], gift = {}, ur = { t: sek(NOW - 9 * 864e5), d: 30 * 864e5 }) => ({
    hay: { n: 12, t: sek(NOW), c: '012340123401', m: Math.floor(NOW / 240000) },
    fl: { t: sek(NOW - 6e5), c: 3, x: 77, k: true },
    sport: { d: Math.floor(NOW / 864e5), k: Math.floor(NOW / 840000) },
    fd: [{ t: sek(NOW - 3000), x: 12, k: 0, e: false }, { t: sek(NOW - 2000), x: 55, k: 1, e: true }, { t: sek(NOW - 1000), x: 99, k: 1, e: false }],
    rec,
    cute: { d: Math.floor(NOW / 864e5), n: 99, m: (1 << T.MEM_BITS.length) - 1 },
    fu: sek(NOW + 6e5),
    gift: { k: sek(NOW - 30 * 864e5), a: 999, p: sek(NOW - 36e5), n: 3, u: 255, v: 0xffff, z: 999, o: 999, b: sek(NOW - 6e5), x: sek(NOW - 9e5), y: 2, d: 99, i: 55, f: 1500, r: 35, w: 0xffffff, ...gift },
    ur,
  });
  const k0 = Math.floor(NOW / 840000);
  const rec = (...namen) => namen.map(([a, v = ''], i) => [k0 - i, a, v]);
  const lang = (R) => T.planSer(voll(R)).length;
  // der schlimmste Fall von bisher …
  const bisher = lang(rec(['paint', 'katzumi'], ['bubbles'], ['tablet'], ['music']));
  assert.ok(bisher <= 255, `bisher ${bisher} Zeichen`);
  // … mit „bedread“ an der Stelle des längsten Namens: nicht länger („bedread“ ist so lang wie „bubbles“)
  assert.equal(lang(rec(['paint', 'katzumi'], ['bedread'], ['tablet'], ['music'])), bisher);
  // … und ein verregneter Abend: gemalt mit Katzumi, danach dreimal im Bett gelesen (der längste der drei Namen)
  const regen = rec(['paint', 'katzumi'], ['bedread'], ['bedread'], ['bedread']);
  assert.ok(lang(regen) <= 255, `mit dreimal bedread ${lang(regen)} Zeichen`);
  assert.equal(lang(regen), bisher + 3);
  for (const a of ROOM_ACTS) {
    assert.ok(a.length <= 'bedread'.length, a);
    assert.ok(lang(rec([a], [a], [a], [a])) <= 255, a);
    // hin und zurück Zeichen für Zeichen
    const s = T.planSer(voll(rec([a], ['paint', 'katzumi'], [a], ['tv'])));
    assert.equal(T.planSer(T.planParse(s)), s);
    assert.deepEqual(plain(T.planParse(s).rec.map((e) => e[1])), [a, 'paint', a, 'tv']);
    // … auch auf einer Karte von 0.50.1 (sie reicht den Namen durch)
    if (TA) assert.equal(TA.planSer(TA.planParse(s)), s);
  }
  // _planFit kürzt nur den Verlauf und nur, wenn es sein muss: Mit den neuen Namen bleiben alle vier Einträge
  const c = Object.create(T.PikaPetCard.prototype);
  c._cfg = { plan_entity: 'input_text.p' };
  c._hass = { states: { 'input_text.p': { state: '', attributes: { max: 255 } } } };
  const F = c._planFit(voll(regen));
  assert.equal(F.rec.length, 4);
  assert.equal(T.planSer(F), T.planSer(voll(regen)));
});

// ---------- 6. Stil ----------

test('Stil: die Ebenen des Raums liegen zwischen Wetter und Sprechblasen, in aufsteigender Reihenfolge', () => {
  const z = Object.fromEntries([...T.STYLES.matchAll(/--z-([a-z]+):\s*(\d+);/g)].map((m) => [m[1], Number(m[2])]));
  // (stn seit 0.54: der Pika in der Nahaufnahme im Raum, vor der vorderen Schicht)
  assert.deepEqual(Object.keys(z), ['wx', 'st', 'stp', 'stv', 'stn', 'talk', 'ui', 'fx', 'tag']);
  const reihe = ['wx', 'st', 'stp', 'stv', 'stn', 'talk', 'ui', 'fx', 'tag'].map((k) => z[k]);
  for (let i = 1; i < reihe.length; i++) assert.ok(reihe[i] > reihe[i - 1], `--z-${Object.keys(z)[i]}`);
  // jede Variable genau einmal gesetzt, alle über der Bühne
  for (const k of Object.keys(z)) assert.equal([...T.STYLES.matchAll(new RegExp(`--z-${k}:`, 'g'))].length, 1, k);
  assert.ok(z.wx > T.BUEHNE_MAX && z.st > T.BUEHNE_MAX);
  // … und die Schichten nehmen sie: .raum hinter dem Pika, .raumv vor ihm, er selbst dazwischen
  assert.match(T.STYLES, /\.raum \{ z-index: var\(--z-st\); \}/);
  assert.match(T.STYLES, /\.raumv \{ z-index: var\(--z-stv\); \}/);
  assert.match(T.STYLES, /\.pika\.inroom \{ z-index: var\(--z-stp\); \}/);
  // Unsichtbar fängt der Raum keine Tipps, offen nur die hintere Schicht (die vordere läge über dem Pika)
  assert.match(T.STYLES, /\.raumkreis \{[^}]*pointer-events: none;[^}]*visibility: hidden;/);
  assert.match(T.STYLES, /\.raum, \.raumv \{[^}]*pointer-events: none;/);
  assert.match(T.STYLES, /\.raum\.on \{ pointer-events: auto; \}/);
  assert.doesNotMatch(T.STYLES, /\.raumv[^{]*\{[^}]*pointer-events: auto/);
});

// Das Stylesheet in Regeln zerlegt, in der Reihenfolge der Quelle: { sel, body, i, media }. media: die Bedingung des
// @media-Blocks, in dem die Regel steht (sonst null); @keyframes bleiben draußen.
const cssRegeln = (css) => {
  const out = [];
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const lies = (von, bis, media) => {
    let i = von;
    while (i < bis) {
      const auf = text.indexOf('{', i);
      if (auf < 0 || auf >= bis) break;
      // passende Klammer suchen
      let tiefe = 1;
      let zu = auf + 1;
      for (; zu < bis && tiefe > 0; zu++) tiefe += text[zu] === '{' ? 1 : text[zu] === '}' ? -1 : 0;
      const kopf = text.slice(i, auf).trim();
      if (kopf.startsWith('@media')) lies(auf + 1, zu - 1, kopf.slice(6).trim());
      else if (!kopf.startsWith('@')) out.push({ sel: kopf, body: text.slice(auf + 1, zu - 1), i: out.length, media });
      i = zu;
    }
  };
  lies(0, text.length, null);
  return out;
};
// Welche Regel gewinnt für ein Element mit genau diesen Klassen? Gezählt werden nur einfache Selektoren aus Klassen an
// einem Element (.raum.on, .raumv.cut …): Gewicht = Zahl der Klassen, bei Gleichstand gewinnt die spätere Regel.
const gewinnt = (R, klassen, eigenschaft) => {
  let best = null;
  for (const r of R) {
    const m = r.body.match(new RegExp(`(?:^|[;\\s])${eigenschaft}\\s*:\\s*([^;]+)`));
    if (!m) continue;
    for (const s of r.sel.split(',').map((x) => x.trim())) {
      if (!/^(\.[\w-]+)+$/.test(s)) continue;
      const k = s.slice(1).split('.');
      if (!k.every((x) => klassen.includes(x))) continue;
      if (!best || k.length > best.n || (k.length === best.n && r.i > best.i)) best = { n: k.length, i: r.i, sel: s, media: r.media, wert: m[1].trim() };
    }
  }
  return best;
};
const REGELN = cssRegeln(T.STYLES);
const RUHE = /prefers-reduced-motion:\s*reduce/;
// ohne: was ohne „Bewegung reduzieren“ gilt; mit: dazu die Regeln aus den Blöcken dafür (gleiches Gewicht, später gewinnt)
const OHNE = REGELN.filter((r) => !r.media);
const MIT = REGELN.filter((r) => !r.media || RUHE.test(r.media));

test('Stil: ein gemeinsamer Kreis, offen ohne Stapelkontext, bei „cut“ ohne Übergang', () => {
  assert.ok(REGELN.length > 500 && MIT.length > OHNE.length, 'Stylesheet gelesen');
  for (const schicht of ['raum', 'raumv']) {
    assert.equal(gewinnt(OHNE, [schicht], 'clip-path'), null, schicht);
    assert.equal(gewinnt(OHNE, [schicht, 'on'], 'clip-path'), null, schicht);
  }
  const zu = ['raumkreis'], auf = ['raumkreis', 'on'];
  assert.equal(gewinnt(OHNE, [...auf, 'cut'], 'transition').wert, 'none');
  assert.equal(gewinnt(OHNE, [...zu, 'cut'], 'transition').wert, 'none');
  assert.match(gewinnt(OHNE, auf, 'transition').wert, /^clip-path \.95s/);
  assert.match(gewinnt(OHNE, zu, 'transition').wert, /^clip-path \.7s/);
  assert.equal(gewinnt(OHNE, zu, 'visibility').wert, 'hidden');
  assert.equal(gewinnt(OHNE, auf, 'visibility').wert, 'visible');
  assert.match(gewinnt(OHNE, zu, 'clip-path').wert, /^circle\(0% at var\(--rx, [\d.]+%\) var\(--ry, [\d.]+%\)\)$/);
  assert.match(gewinnt(OHNE, auf, 'clip-path').wert, /^circle\(150% at var\(--rx, [\d.]+%\) var\(--ry, [\d.]+%\)\)$/);
  assert.equal(gewinnt(OHNE, auf, 'z-index').wert, 'var(--z-st)');
  assert.match(T.STYLES, /\.raum-offen \.raumkreis \{ clip-path: none; z-index: auto; transition: none; \}/);
  // Kein eigener Stapelkontext auf .raumkreis/.rauminhalt im offenen Zustand (contain: layout/paint/strict bräche z-index: auto).
  for (const k of [['raumkreis'], ['raumkreis', 'on'], ['rauminhalt']]) {
    const c = gewinnt(OHNE, k, 'contain')?.wert ?? '';
    assert.doesNotMatch(c, /\b(layout|paint|strict|content)\b/, `${k.join('.')}: contain ${c}`);
    assert.equal(gewinnt(OHNE, k, 'isolation'), null, k.join('.'));
  }
});

// FUND (Gerüst, Stil): Mit „Bewegung reduzieren“ steht die Regel .raum.on { transition: opacity .45s … } im Media-Block
// am Ende von STYLE_STUBE, also nach .raum.cut { transition: none } und mit demselben Gewicht (zwei Klassen): Sie
// gewinnt. Beim Einstieg mitten ins Fenster (_roomView(true, true)) blendet die Ansicht dann 0,45 s lang ein, während
// der Pika schon in voller Größe im Raum steht (über der halb durchsichtigen Wiese).
test('Stil: „cut“ gilt auch mit „Bewegung reduzieren“ (Einstieg mitten ins Fenster: die Ansicht steht sofort)', () => {
  for (const schicht of ['raum', 'raumv']) {
    const zu = gewinnt(MIT, [schicht, 'cut'], 'transition');
    assert.equal(zu.wert, 'none', `${schicht}: zu, ohne Übergang`);
    const auf = gewinnt(MIT, [schicht, 'on', 'cut'], 'transition');
    assert.equal(auf.wert, 'none', `${schicht}.on.cut: es gewinnt „${auf.sel} { transition: ${auf.wert} }“${auf.media ? ` aus @media ${auf.media}` : ''}`);
  }
});

test('Stil: mit „Bewegung reduzieren“ kein Kreis und nichts, was sich im Raum bewegt', () => {
  for (const k of [['raumkreis'], ['raumkreis', 'on']]) {
    assert.equal(gewinnt(MIT, k, 'clip-path').wert, 'none');
    assert.equal(gewinnt(MIT, k, 'z-index').wert, 'auto');
    assert.equal(gewinnt(MIT, k, 'transition').wert, 'none');
  }
  for (const schicht of ['raum', 'raumv']) {
    assert.equal(gewinnt(MIT, [schicht, 'on'], 'visibility').wert, 'visible');
    assert.equal(gewinnt(MIT, [schicht], 'visibility').wert, 'hidden');
    assert.equal(gewinnt(MIT, [schicht, 'on'], 'opacity').wert, '1');
    assert.equal(gewinnt(MIT, [schicht], 'opacity').wert, '0');
    // die Wartezeit der Karte (ROOM_T.fade) deckt das Überblenden
    const wert = gewinnt(MIT, [schicht, 'on'], 'transition').wert;
    const t = wert.match(/^opacity \.(\d+)s/);
    assert.ok(t && Number(`0.${t[1]}`) * 1000 <= T.ROOM_T.fade, `${schicht}: ${wert}`);
  }
  const block = REGELN.filter((r) => r.media && RUHE.test(r.media));
  const aus = (sel) => block.find((r) => r.sel.split(',').map((x) => x.trim()).includes(sel))?.body.trim();
  for (const sel of ['.raum.on .st-flamme', '.raum.on .st-dampf path', '.raumv.t-cook .st-loeffel', '.pika.rin .clipw']) assert.equal(aus(sel), 'animation: none;', sel);
});

test('Stil: die Klassen des Raums stoßen an keine Regel der übrigen Karte', () => {
  // Die Schichten heißen wie die Zeilen der Statusleiste (.st): Deren Regeln treffen auch das <svg class="st"> des Raums.
  // Es darf davon nichts ankommen, was die Schicht verschiebt oder verkleinert: Der Raum setzt Lage und Größe selbst,
  // mit mehr Gewicht (.raum .st).
  const eigen = REGELN.find((r) => r.sel === '.raum .st, .raumv .st');
  assert.ok(eigen, 'Regel für die Grafik der Schichten');
  for (const p of ['position: absolute', 'inset: 0', 'width: 100%', 'height: 100%', 'display: block']) assert.ok(eigen.body.includes(p), p);
  const fremd = REGELN.filter((r) => r !== eigen && r.sel.split(',').some((s) => /^\.st$/.test(s.trim())));
  for (const r of fremd) {
    for (const [, p] of r.body.matchAll(/([\w-]+)\s*:/g)) {
      assert.ok(['flex', 'display', 'align-items', 'gap'].includes(p), `„${r.sel} { ${p} }“ träfe auch die Grafik des Raums`);
    }
  }
  // Keine Klasse in der Grafik ist eine Zeile der Statusleiste (st-s, st-g, st-c)
  const { G } = masse(600, 248);
  const klassen = new Set([...`${T.roomBack(G)}${T.roomFront(G)}`.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)));
  assert.ok(klassen.has('st') && klassen.size > 5);
  for (const k of ['st-s', 'st-g', 'st-c']) assert.ok(!klassen.has(k), k);
});

// Ebenen, die über dem Raum liegen und nicht zu ihm gehören: Tippflächen (.phits) und alle Fähnchen (--z-tag)
const UEBER_DEM_RAUM = () => {
  const aus = new Set(REGELN.filter((r) => /display:\s*none/.test(r.body)).flatMap((r) => r.sel.split(',').map((s) => s.trim()))
    .filter((s) => /^\.scene\.stube \.[\w-]+$/.test(s)).map((s) => s.split(' ')[1]));
  const faehnchen = REGELN.filter((r) => /z-index:\s*var\(--z-tag\)/.test(r.body)).flatMap((r) => r.sel.split(',').map((s) => s.trim()));
  return { aus, faehnchen };
};

test('Stil: Tippflächen und Fähnchen der Flugzeuge sind bei offener Ansicht ausgeblendet', () => {
  const { aus, faehnchen } = UEBER_DEM_RAUM();
  assert.ok(aus.has('.phits') && aus.has('.ptags'), [...aus].join(' '));
  assert.ok(faehnchen.includes('.ptags'));
});

// FUND (Gerüst, Stil): „Was über dem Raum läge: Tippflächen und Fähnchen von Flugzeugen und Geräten“ (src/stil/stube.js)
// blendet nur .phits und .ptags aus. Die Fähnchen der Geräte (.hb-t, Haus-Bote) und des offenen Fensters (.fen-t)
// liegen auf derselben Ebene (--z-tag) in eigenen Schichten: Ein eben angetipptes Fähnchen (9 s offen) steht weiter
// über dem Raum, wenn die Ansicht sich öffnet.
test('Stil: jedes Fähnchen über der Bühne (--z-tag) ist bei offener Ansicht ausgeblendet, auch die der Geräte und des Fensters', () => {
  const { aus, faehnchen } = UEBER_DEM_RAUM();
  assert.deepEqual([...faehnchen].sort(), ['.fen-t', '.hb-t', '.ptags'], 'die Schichten auf --z-tag');
  assert.deepEqual(faehnchen.filter((s) => !aus.has(s)).sort(), [], 'ohne .scene.stube … { display: none }');
});

// ---------- Funde aus dem Review von 0.51 ----------

test('Stil: Bei Regen fehlt im Raum keine Pfote (draußen hält die vordere das Blatt, im Raum Löffel und Hammer)', () => {
  assert.match(T.STYLES, /\.pika\.wet:not\(\.inside\):not\(\.inroom\) \.paws ellipse \+ ellipse \{ display: none; \}/);
  assert.doesNotMatch(T.STYLES, /\.pika\.wet:not\(\.inside\) \.paws ellipse \+ ellipse/);
  assert.match(T.STYLES, /\.pika\.inroom \.brolly, \.pika\.inroom \.scarf \{ display: none; \}/);
});

test('Stil: Was draußen steht oder aufsteigt, ist bei offener Ansicht verborgen; die Effekte des Raums haben eine eigene Ebene', () => {
  assert.match(T.STYLES, /\.scene\.stube \.fx, \.scene\.stube \.frsay \{ visibility: hidden; \}/);
  const m = /\.scene\.stube :is\(([^)]*)\) \{ visibility: hidden; transition: visibility 0s \.95s; \}/.exec(T.STYLES);
  assert.ok(m, 'Regel für die Behälter unter dem Raum');
  for (const k of ['.poops', '.mice', '.props', '.friends', '.gifts', '.foods', '.flowers', '.birds', '.grass', '.fore']) assert.ok(m[1].includes(k), k);
  // Himmel und Wetter bleiben: Man sieht sie durch das Fenster
  for (const k of ['.precip', '.clouds', '.sky', '.stars', '.fog', '.sun', '.moon']) assert.ok(!m[1].includes(k), k);
  assert.match(T.STYLES, /\.fxr \{[^}]*z-index: var\(--z-fx\)/);
});

test('Nur verdeckte Daueranimationen ruhen, Wetter und Wolken bleiben am Fenster in Bewegung', () => {
  const pausiert = (anfang) => REGELN.find((r) =>
    r.sel.startsWith(anfang) && r.body.includes('animation-play-state: paused !important'))?.sel ?? '';
  const wiese = pausiert('.scene:is(.raum-offen, .auf-ausflug)');
  for (const k of ['.flower:not(.grow, .picked)', '.hb-i *', '.gwhl', '.ff .fl', '.smoke circle']) assert.ok(wiese.includes(k), k);
  for (const k of ['.friend', '.pika', '.food', '.fxr', '.st-flamme', '.cloud', '.precip', '.fog']) assert.ok(!wiese.includes(k), k);
  const ausflug = pausiert('.scene.auf-ausflug');
  for (const k of ['.cloud', '.precip .pl', '.plane .rotor', '.fog i']) assert.ok(ausflug.includes(k), k);
  for (const k of ['.bach-boot', '.bach-glanz', '.wald-h', '.wald-v', '.pika']) assert.ok(!ausflug.includes(k), k);
});

test('Grafik: Flamme und Dampf stehen nicht im großen Raum-SVG (nur Erde, Wand und Boden tragen das clipPath-Loch)', () => {
  const G = T.roomGeo(600, 248, 119);
  const html = T.roomBack(G);
  const fx = T.roomBackFx(G);
  const auf = html.indexOf('<g clip-path="url(#st-loch)">');
  const zu = html.indexOf('</g>\n  </g>\n  <g>', auf);
  assert.ok(auf > 0 && zu > auf, 'geclippte Gruppe gefunden');
  assert.ok(!html.includes('<mask'), 'keine teure Luminanz-Maske mehr');
  for (const k of ['st-flamme', 'st-dampf']) assert.ok(!html.includes(k) && fx.includes(k), k);
  assert.ok(html.indexOf('st-wand') < zu);
});

// Der Rahmen des Fensters steht (wie alle Möbel) außerhalb der maskierten Gruppe: Wäre er gefüllt, malte er die
// Scheibe zu, und man sähe den Himmel draußen nicht mehr (so geschehen beim Umbau nach dem Review).
test('Grafik: Die Scheibe des runden Fensters bleibt ein Loch – nichts Gefülltes liegt über ihr', () => {
  for (const [W, H] of [[372, 248], [600, 248], [900, 248]]) {
    const G = T.roomGeo(W, H, H * 0.48);
    const html = T.roomBack(G);
    const ohneDefs = html.replace(/<defs>[\s\S]*?<\/defs>/, '');
    const kreise = [...ohneDefs.matchAll(/<circle\b[^>]*>/g)].map((m) => m[0]).filter((k) => {
      const r = Number(/\br="([\d.]+)"/.exec(k)?.[1]);
      const cx = Number(/\bcx="([\d.]+)"/.exec(k)?.[1]);
      return r >= 15 && r <= 30 && Math.abs(cx - G.fenster[0]) < 1;
    });
    assert.ok(kreise.length >= 2, `${W} × ${H}: Rahmen gefunden`);
    for (const k of kreise) assert.match(k, /fill="none"/, `${W} × ${H}: ${k}`);
  }
});

// ---------- Fernseher im Raum, Zutaten fürs Kochen ----------

test('Maße und Grafik: Der Fernseher steht auf jeder Karte über der Tür, frei von Wand, Ofenrohr und Haken; Kissen und Schein gehören dazu', () => {
  for (const [W, H] of [[372, 248], [380, 184], [600, 248], [900, 248], [320, 400]]) {
    const u = T.sceneUnit(W, H);
    const G = T.roomGeo(W, u, u * 0.48);
    const wo = `${W} × ${H}`;
    const [x, y] = G.tv;
    assert.equal(x, G.door, `${wo}: über der Türmitte`);
    assert.ok(x - 27 >= T.ROOM_PAD, `${wo}: links frei von der Wand (${x - 27})`);
    assert.ok(x + 27 <= G.stove + 8, `${wo}: rechts frei vom Ofenrohr`);
    if (G.haken != null) assert.ok(G.haken >= x + 27, `${wo}: Haken daneben`);
    assert.ok(y + 19 < 182 - 27 - 4, `${wo}: das Brett liegt über dem Türbogen`);
    // sein Platz davor: zu Fuß erreichbar, rechts vom Ofen
    const px = (G.spots.tv.x * u) / T.RU;
    assert.ok(px >= u * 0.48 * 0.45 && px <= W - u * 0.48 * 0.45, `${wo}: Platz erreichbar`);
    assert.ok(G.spots.tv.x > G.stove + T.ROOM_W.stove && G.spots.tv.dir === -1, wo);
    const h = T.roomBack(G);
    const v = T.roomFront(G);
    for (const k of ['st-tvbild', 'st-kissen']) assert.ok(h.includes(`class="${k}"`), `${wo}: ${k}`);
    assert.ok(v.includes('class="st-tvschein"') && v.includes('id="st-tvg"'), wo);
    // der Rand des Topfs, auf den die Zutaten fallen, liegt über dem Ofen
    assert.ok(G.potY > 150 && G.potY < T.ROOM_GY - 30 && G.pot > G.stove && G.pot < G.stove + T.ROOM_W.stove, wo);
  }
});

test('Stil: Der Fernseher ist aus dunkel, an leuchtet er in --tvc; mit „Bewegung reduzieren“ flackert nichts', () => {
  assert.match(T.STYLES, /\.st-tvbild \{ fill: #2b2f38;/);
  assert.match(T.STYLES, /\.raum\.t-an \.st-tvbild \{ fill: var\(--tvc, #9fdcff\); animation: st-tvflk/);
  assert.match(T.STYLES, /\.st-kissen \{ display: none; \}\s+\.raum\.t-tv \.st-kissen \{ display: inline; \}/);
  assert.match(T.STYLES, /\.raum\.t-an \.st-tvbild, \.raumv\.t-an \.st-tvschein \{ animation: none; \}/);
});
