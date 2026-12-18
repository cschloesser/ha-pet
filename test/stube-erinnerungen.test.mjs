// Erinnerungen im Raum (seit 0.53): Bild des Tages, Haken, Blütenvorrat in den Gläsern, Plüsch-Pino, Schatzbrett.
// Regeln (roomPic, roomJars, roomShelf, roomMem), Maße für jede Kartenbreite (nichts stößt an, nichts verdeckt etwas),
// Grafik (leere Plätze im Raum, Inhalt aus roomMemSvg, kein Filter) und Stil (Haken und Plüsch-Pino hängen allein an
// den Klassen des Pikas). Das Füllen an der Karte (_roomMemSync) steht in stube-ablauf.test.mjs. node --test
//
// Die Funktionen kommen aus dem gebauten Bündel (globalThis.__pikaTest), wie in stube.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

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
const { RU, ROOM_GY, ROOM_W, ROOM_PIC, ROOM_SHELF, ROOM_SHELF_W, roomPic, roomJars, roomShelf, roomMem, roomMemSvg, roomBack, roomFront } = T;
const plain = (v) => JSON.parse(JSON.stringify(v));
const quell = (f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const DY = Math.round(ROOM_GY - 218);

// Jede Kartenbreite von der schmalsten (Raum 1,5 H breit) bis sehr breit, dazu die niedrige und die hohe Karte
const masse = (W, Hs) => {
  const H = T.sceneUnit(W, Hs);
  const pH = Math.min(170, Math.max(48, H * 0.4));
  return T.roomGeo(W, H, pH * 1.2);
};
const BREITEN = [];
for (let W = 372; W <= 1200; W += 1) BREITEN.push([W, 248]);
for (let W = 280; W <= 900; W += 7) BREITEN.push([W, 184]);
BREITEN.push([380, 184], [320, 400], [400, 600], [300, 100], [2000, 248]);

// ---------- Regeln ----------

test('Bild des Tages: ohne Erlebnis keins; Alltägliches (Streicheln, Kaffee) nur, solange sonst nichts war', () => {
  assert.equal(roomPic(100, []), null);
  assert.equal(roomPic(100, ['lz', 'klee', 'gut', 'tonne', 'tonne2']), null, 'Futter, guter Tag und Tonne sind kein Bild');
  assert.equal(roomPic(100, ['coffee']), 'coffee');
  assert.equal(roomPic(100, ['coffee', 'heart']), 'heart', 'Streicheln vor Kaffee');
  for (const d of [1, 100, 20650, 20651, 20700]) {
    for (const k of ROOM_PIC.selten) assert.equal(roomPic(d, ['coffee', 'heart', k, 'lz']), k, `Tag ${d}: ${k} schlägt das Alltägliche`);
  }
});

test('Bild des Tages: Der Vorrang wechselt mit dem Tag und hängt nur am Tag (auf allen Geräten gleich)', () => {
  const alle = [...ROOM_PIC.selten, ...ROOM_PIC.alltag];
  const erste = new Map();
  for (let d = 20600; d < 20700; d++) {
    const k = roomPic(d, alle);
    assert.ok(ROOM_PIC.selten.includes(k), `Tag ${d}: ${k}`);
    assert.equal(roomPic(d, [...alle].reverse()), k, 'die Reihenfolge der Erlebnisse ist gleichgültig');
    erste.set(k, (erste.get(k) || 0) + 1);
  }
  // In hundert Tagen kommt jedes der acht dran, und keins an mehr als einem Drittel der Tage
  assert.equal(erste.size, ROOM_PIC.selten.length, String([...erste]));
  assert.ok(Math.max(...erste.values()) <= 33, String([...erste]));
  // Wie am 3. bis 13.12.2026: Kommen an jedem Tag dieselben drei Freunde und ein Vogel, hängt nicht jeden Abend dasselbe
  const taeglich = ['coffee', 'heart', 'plane', 'bird', 'pino', 'kirby', 'katzumi', 'note'];
  const abends = new Set(Array.from({ length: 11 }, (_, i) => roomPic(20790 + i, taeglich)));
  assert.ok(abends.size >= 4, `elf Tage, ${abends.size} verschiedene Bilder: ${[...abends]}`);
});

test('Blütenvorrat: je Glas vier Blüten, die älteste zuerst; mehr als zwölf zeigt er nicht', () => {
  const f = Array.from({ length: 14 }, (_, i) => `#${i}`);
  assert.deepEqual(plain(roomJars([])), [[], [], []]);
  assert.deepEqual(plain(roomJars(f.slice(0, 1))), [['#0'], [], []]);
  assert.deepEqual(plain(roomJars(f.slice(0, 6))), [['#0', '#1', '#2', '#3'], ['#4', '#5'], []]);
  const M = roomMem({ d: 1, mem: [], farben: f, lv1: [], lv2: [], slots: 0 });
  assert.deepEqual(plain(M.jars), [f.slice(0, 4), f.slice(4, 8), f.slice(8, 12)]);
});

test('Schatzbrett: nur, was ausgepackt ist, in fester Reihenfolge, höchstens so viele wie Plätze; unter drei Plätzen keins', () => {
  const lv1 = [1, 1, 3, 2, 3, 1, 1, 1];
  const lv2 = [1, 0, 1, 3, 1, 1, 2, 1];
  assert.deepEqual(plain(roomShelf(lv1, lv2, 6)), [
    { a: 1, t: 4, gold: true }, { a: 1, t: 3, gold: false }, { a: 2, t: 3, gold: true }, { a: 2, t: 4, gold: false }, { a: 2, t: 6, gold: false },
  ], 'die Laterne (Album 2, Nummer 1) fehlt noch');
  assert.deepEqual(plain(roomShelf(lv1, lv2, 3)).map((e) => `${e.a}/${e.t}`), ['1/4', '1/3', '2/3']);
  assert.deepEqual(plain(roomShelf(lv1, lv2, 2)), [], 'zwei Plätze: kein Brett');
  assert.deepEqual(plain(roomShelf([], [], 6)), []);
  assert.deepEqual(plain(roomShelf(undefined, undefined, 6)), [], 'ohne Päckchen im Plan');
  // Nur, was er trägt oder aus dem Bau holt: kein Schatz, der draußen steht
  const draussen = [[1, 0], [1, 1], [1, 5], [1, 6], [1, 7], [2, 0], [2, 5], [2, 7]];
  for (const [a, t] of draussen) assert.ok(!ROOM_SHELF.some((e) => e[0] === a && e[1] === t), `${a}/${t} steht draußen`);
  assert.ok(!ROOM_SHELF.some((e) => e[0] === 1 && e[1] === 2), 'der Plüsch-Pino liegt auf dem Kissen, nicht auf dem Brett');
});

test('roomMem: alles zusammen, und der Plüsch-Pino mit seiner Stufe', () => {
  const M = roomMem({ d: 20790, mem: ['coffee'], farben: ['#a', '#b'], lv1: [0, 0, 3, 0, 1, 0, 0, 0], lv2: [0, 0, 0, 1, 1, 0, 0, 0], slots: 4 });
  assert.deepEqual(plain(M), { pic: 'coffee', jars: [['#a', '#b'], [], []], plush: 3, shelf: [{ a: 1, t: 4, gold: false }, { a: 2, t: 3, gold: false }, { a: 2, t: 4, gold: false }] });
  assert.equal(roomMem({ d: 1, mem: [], farben: [], lv1: undefined, lv2: undefined, slots: 6 }).plush, 0);
});

// ---------- Maße ----------

test('Maße: Bild, Haken, Brett und Plüsch-Pino stoßen auf keiner Karte an Möbel, Wand oder aneinander', () => {
  for (const [W, Hs] of BREITEN) {
    const G = masse(W, Hs);
    const wo = `${W} × ${Hs} (Raum ${G.Wu})`;
    const rohrR = G.stove + 20; // Manschette des Ofenrohrs
    const glaeserR = G.stove + 64; // Gläserbrett
    const fenL = G.fenster[0] - 23.5;
    // Auf sehr niedrigen Karten (unter 120 px) ist der Pika im Verhältnis größer als sonst (er wird nie kleiner als
    // 48 px): Dort darf sein Kopf vor Haken und Brett stehen
    const normal = G.ph <= RU * 0.4 + 0.5;
    // Bild: über dem Gläserbrett (dessen Deckel bei 109), rechts vom Ofenrohr, unter der Decke (54), links vom Fenster
    const [bx, by] = G.bild;
    assert.ok(bx - 1.5 >= rohrR - 1e-9, `${wo}: Bild ${bx} rechts vom Rohr ${rohrR}`);
    assert.ok(by - 6.2 > 54 + 2 && by + 27 + 1.5 < 109, `${wo}: Bild ${by} zwischen Decke und Gläsern`);
    assert.ok(bx + 34 + 1.5 <= fenL, `${wo}: Bild links vom Fenster`);
    // Haken: die Leiste (stube.test.mjs) oder der einzelne
    assert.equal(G.peg != null, G.haken == null, wo);
    if (G.peg) {
      const { x, y } = G.peg;
      if (y === 0) {
        // neben der Tür: zwischen Türrahmen (Außenkante 31 neben der Mitte) und Ofenrohr, Schal und Blatt hängen bis 166
        assert.ok(x - 7 >= G.door + 31 - 1e-9 && x + 7 <= G.stove + 6 + 1e-9, `${wo}: Haken ${x} zwischen Tür ${G.door + 31} und Rohr ${G.stove + 6}`);
      } else {
        // oben links vom Fenster: rechts von Bild und Gläsern, links vom Fensterrahmen, unter der Decke, und was daran
        // hängt (bis 166 + y), endet über dem Kopf des Pikas am Ofen (Oberkante seiner Grafik)
        assert.ok(x - 7 >= Math.max(glaeserR, bx + 35.5) && x + 7 <= fenL, `${wo}: Haken ${x} zwischen ${Math.max(glaeserR, bx + 35.5)} und Fenster ${fenL}`);
        assert.ok(126 + y - 1 > 54 + 2, `${wo}: Haken unter der Decke`);
        if (normal) assert.ok(166 + y + DY < G.top, `${wo}: Blatt ${166 + y + DY} über seinem Kopf ${G.top}`);
      }
    }
    // Schatzbrett: rechts vom Bild und den Gläsern, links von der Werkbank und dem Fenster; die Schätze unter der Decke
    assert.ok(G.brett.n === 0 || (G.brett.n >= 3 && G.brett.n <= ROOM_SHELF.length), wo);
    if (G.brett.n) {
      const r = G.brett.x + G.brett.n * ROOM_SHELF_W + 4;
      assert.ok(G.brett.x >= Math.max(glaeserR, bx + 35.5) + 2, `${wo}: Brett ${G.brett.x} rechts vom Bild`);
      assert.ok(r <= G.bench && r <= fenL, `${wo}: Brett bis ${r}, Werkbank ${G.bench}, Fenster ${fenL}`);
      assert.ok(G.peg == null || G.peg.y === 0, `${wo}: Brett und hoher Haken teilen sich die Wand nicht`);
      // unter dem Brett steht er beim Kochen: Es hängt über seinem Kopf
      if (normal) assert.ok(108 + DY < G.top, `${wo}: Brett über dem Kopf`);
    }
    // Plüsch-Pino: auf dem Kissen (im Bett, links vom Kopfende) und am Fußende (über dem Fußende, noch im Bett)
    assert.ok(G.pl[0] > G.bed + G.bedW / 2 && G.pl[0] + 21 <= G.bed + G.bedW - 13, `${wo}: Kissen`);
    assert.ok(G.plv[0] >= G.bed && G.plv[0] + 21 < G.bed + G.bedW / 3, `${wo}: Fußende`);
  }
  // Ab wann es das Brett gibt (und wie viele Plätze), ist für die Geräte festgehalten
  assert.equal(masse(372, 248).brett.n, 0, 'Handy');
  assert.equal(masse(500, 248).brett.n, 0, 'Tablet Eingang');
  assert.equal(masse(600, 248).brett.n, 4);
  assert.equal(masse(760, 248).brett.n, 6, 'Tablet Küche');
  assert.equal(masse(372, 248).peg.y, -58, 'Handy: Haken oben links vom Fenster');
  assert.equal(masse(500, 248).peg.y, 0, 'Tablet Eingang: Haken neben der Tür');
});

// ---------- Grafik ----------

const zaehl = (s, t) => s.split(t).length - 1;

test('Grafik: Der Raum hat für jede Erinnerung genau einen leeren Platz; Schal und Blatt hängen am Haken, verborgen bis zum Stil', () => {
  for (const [W, Hs] of [[372, 248], [500, 248], [760, 248]]) {
    const G = masse(W, Hs);
    const h = roomBack(G);
    const v = roomFront(G);
    for (const p of ['bild', 'glas', 'brett', 'pl']) assert.equal(zaehl(h, `class="st-m-${p}"`), 1, `${W}: Platz ${p} hinten`);
    assert.equal(zaehl(v, 'class="st-m-plv"'), 1, `${W}: Plüsch-Pino vorn`);
    assert.equal(zaehl(h, 'class="st-m-plv"') + zaehl(v, 'class="st-m-pl"'), 0);
    for (const p of ['glas', 'brett', 'pl']) assert.ok(h.includes(`<g class="st-m-${p}"></g>`), `${W}: ${p} ist leer gezeichnet`);
    assert.equal(zaehl(h, 'class="st-schal"'), 1, `${W}: ein Schal`);
    assert.equal(zaehl(h, 'class="st-blatt"'), 1, `${W}: ein Blatt`);
    // Die Plätze liegen vor der Dunkelheit des Raums (sie liegt abends über allem) und nicht in der maskierten Gruppe
    assert.ok(h.indexOf('class="st-m-glas"') < h.lastIndexOf('class="st-dunkel"'), `${W}: unter der Dunkelheit`);
    assert.ok(h.indexOf('class="st-m-glas"') > h.indexOf('</g>\n  <g>'), `${W}: außerhalb der Maske`);
    // Die Gläser sind leer (bis 0.52 standen dort drei feste Farben), das Blumenbild hängt im Rahmen, bis etwas war
    assert.ok(!/fill="#f07a95"\/>\s*<rect x="2[0-9.]+" y="109"/.test(h), `${W}: keine feste Füllung`);
    assert.ok(/<g class="st-m-bild">[\s\S]*#9fd07a/.test(h), `${W}: Blumenbild als Anfang`);
    // Nirgends ein Filter: In Safari wirkt er auf Gruppen im SVG womöglich nicht, und der Raum malt ständig neu
    assert.ok(!/filter/i.test(h) && !/filter/i.test(v), `${W}: kein Filter`);
  }
});

test('Grafik: Hinter dem Bild des Tages hängt keine Wurzel von der Decke (sie stünde dicht neben dem Nagel)', () => {
  const wurzeln = (h) => [...h.matchAll(/<path d="M([\d.]+) 54 q-?5 8 /g)].map((m) => Number(m[1]));
  for (const [W, n] of [[372, 2], [500, 2], [760, 3], [1000, 3]]) {
    const G = masse(W, 248);
    const xs = wurzeln(roomBack(G));
    assert.equal(xs.length, n, `${W}: ${xs}`);
    for (const x of xs) assert.ok(x < G.bild[0] - 6 || x > G.bild[0] + 40, `${W}: Wurzel ${x}, Bild ${G.bild[0]}`);
  }
});

test('Grafik: Inhalt der Plätze – Motiv im Rahmen, Schichten in den Gläsern, Schätze auf dem Brett, Gold ohne Filter', () => {
  const G = masse(760, 248);
  const M = roomMem({ d: 20790, mem: ['kirby'], farben: ['#f6c945', '#f28fb1', '#ffffff', '#b99cf0', '#ff9f5a'], lv1: [1, 1, 3, 2, 3, 2, 1, 1], lv2: [1, 2, 1, 3, 1, 1, 2, 1], slots: G.brett.n });
  const S = roomMemSvg(G, M);
  assert.deepEqual(Object.keys(S).sort(), ['bild', 'brett', 'glas', 'pl', 'plv']);
  // Bild: das Traumbild des Motivs, ins Bild gesetzt
  assert.ok(S.bild.includes('<svg x="7.5" y="4" width="19" height="19" style="width:19px;height:19px" viewBox="0 0 24 24"'), S.bild.slice(0, 200));
  assert.ok(S.bild.includes('#d9a55a'), 'Kirbys Fell');
  for (const k of [...ROOM_PIC.selten, ...ROOM_PIC.alltag]) {
    assert.ok(T.DREAM[k], `${k}: Bild vorhanden`);
    const b = roomMemSvg(G, { ...M, pic: k }).bild;
    assert.equal(zaehl(b, '<svg x="7.5"'), 1, `${k}: einmal eingesetzt`);
    assert.ok(!b.includes('#9fd07a'), `${k}: nicht das Blumenbild`);
  }
  assert.ok(roomMemSvg(G, { ...M, pic: null }).bild.includes('#9fd07a'), 'ohne Erlebnis: das Blumenbild');
  assert.ok(roomMemSvg(G, { ...M, pic: 'gibtesnicht' }).bild.includes('#9fd07a'), 'unbekanntes Motiv: das Blumenbild');
  // Gläser: fünf Schichten, vier im ersten Glas, eine im zweiten, in den Farben des Vorrats
  assert.equal(zaehl(S.glas, '<rect'), 5);
  const xs = [...S.glas.matchAll(/<rect x="([\d.]+)"/g)].map((m) => Number(m[1]));
  assert.deepEqual(xs, [1, 1, 1, 1, 2].map((k) => Math.round((G.stove + 23 + (k - 1) * 14 + 1.2) * 10) / 10));
  for (const f of M.jars.flat()) assert.ok(S.glas.includes(`fill="${f}"`), f);
  // Die oberste Schicht bleibt unter dem Deckel (109 bis 112,4)
  assert.ok(Math.min(...[...S.glas.matchAll(/y="([\d.]+)"/g)].map((m) => Number(m[1]))) >= 112.4);
  // Brett: sechs Schätze, zwei davon golden (Fernrohr, Kamera): Untersetzer und Lichtstern
  assert.equal(zaehl(S.brett, '<svg x='), 6);
  assert.equal(zaehl(S.brett, 'fill="#f2c230"'), 2, 'goldene Untersetzer');
  assert.equal(zaehl(S.brett, 'fill="#fff7d6"'), 2, 'Lichtsterne');
  assert.equal(roomMemSvg(G, { ...M, shelf: [] }).brett, '', 'nichts ausgepackt: kein Brett');
  // Plüsch-Pino: golden mit Lichtstern; vorn mit der Dunkelheit des Raums in seiner Form
  assert.ok(S.pl.includes('<svg x=') && S.pl.includes('#fff7d6') && !S.pl.includes('st-dunkel'));
  assert.ok(S.plv.includes('<svg x=') && S.plv.includes('class="st-dunkel"'));
  assert.equal(roomMemSvg(G, { ...M, plush: 0 }).pl + roomMemSvg(G, { ...M, plush: 0 }).plv, '', 'nicht ausgepackt: kein Plüsch-Pino');
  assert.ok(!roomMemSvg(G, { ...M, plush: 1 }).pl.includes('#fff7d6'), 'Stufe 1 glänzt nicht');
  // Der Lichtstern des goldenen Plüsch-Pinos: auf dem Kissen rechts oben, am Fußende links (rechts hält der Pika sein Buch)
  const stern = (s) => Number(s.match(/<path d="M([\d.]+) [\d.]+ l1\.1 2\.9/)[1]);
  assert.ok(stern(S.pl) > G.pl[0] + 15, 'Kissen: Stern rechts');
  assert.ok(stern(S.plv) < G.plv[0] + 4, 'Fußende: Stern links');
  // Jedes eingesetzte Bild trägt seine Größe auch im Stil (die Regel „.st svg“ der Statusleiste träfe es sonst)
  for (const s of [S.bild, S.brett, S.pl, S.plv]) {
    const alle = [...s.matchAll(/<svg x="[\d.]+" y="[\d.]+" width="(\d+)" height="(\d+)"( style="width:(\d+)px;height:(\d+)px")?/g)];
    assert.ok(alle.length >= 1 && alle.every((m) => m[3] && m[1] === m[4] && m[2] === m[5]), s.slice(0, 160));
  }
  assert.match(T.STYLES, /\.st svg \{ width: 14px; height: 14px; \}/, 'die Regel, gegen die der Stil am Bild steht');
  // Auf dem Brett steht jede Zeichnung auf: Die Sonnenbrille (zweiter Platz) sitzt 6 tiefer als das Radio (vierter)
  const ys = [...S.brett.matchAll(/<svg x="[\d.]+" y="([\d.]+)"/g)].map((m) => Number(m[1]));
  assert.deepEqual(ys, [81.8, 85.6, 81.8, 79.6, 79.6, 79.6]);
  for (const [k, s] of Object.entries(S)) {
    assert.ok(!/filter/i.test(s), `${k}: kein Filter`);
    assert.ok(!/NaN|undefined|<!--/.test(s), `${k}: keine kaputten Zahlen`);
    assert.ok(!/\bid="/.test(s), `${k}: keine ids (die Bilder stehen mehrfach in der Karte)`);
  }
});

// ---------- Stil ----------

test('Stil: Haken und Plüsch-Pino hängen allein an den Klassen des Pikas (kein Skript, nichts bleibt nach einem Abbruch)', () => {
  const css = T.STYLES;
  assert.match(css, /\.st-schal, \.st-blatt \{ display: none; \}/);
  assert.match(css, /\.pika\.cold ~ \.raumkreis \.st-schal, \.pika\.wet ~ \.raumkreis \.st-blatt \{ display: inline; \}/);
  assert.match(css, /\.pika\.cold\.wet ~ \.raumkreis \.st-hk1 \.st-blatt \{ display: none; \}/);
  assert.match(css, /\.st-m-plv \{ visibility: hidden; \}/);
  assert.match(css, /\.pika\.inbed:not\(\.bedhop\) ~ \.raumkreis \.st-m-plv \{ visibility: visible; \}/);
  assert.match(css, /\.pika\.inbed:not\(\.bedhop\) ~ \.raumkreis \.st-m-pl \{ visibility: hidden; \}/);
  // Im Raum trägt er weder Schal noch Blatt: Was am Haken hängt, hat er nicht an
  assert.match(css, /\.pika\.inroom \.brolly, \.pika\.inroom \.scarf \{ display: none; \}/);
  // Die Hülle folgt im DOM auf den Pika (sonst griffen die Regeln mit ~ nicht).
  const dom = quell('karte/aufbau.js');
  assert.ok(dom.indexOf('class="pika"') < dom.indexOf('class="raumkreis"'));
  assert.match(dom, /<div class="raumkreis">\s*<div class="rauminhalt">\s*<div class="raum"><\/div>\s*<div class="raumv"><\/div>\s*<\/div>\s*<\/div>/);
});
