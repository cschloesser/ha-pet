// Der Bau von innen (seit 0.51): Bei Regen und im Dunkeln geht der Pika für eine große Beschäftigung in seinen Bau,
// und die ganze Karte zeigt den Raum darin: Tür, Haken, Ofen, Werkbank, rundes Fenster, Bett. Hier stehen die Maße
// des Raums, die Plätze der Stationen und die Regeln, wann er hineingeht. Grafik: src/grafik/stube.js, Stil:
// src/stil/stube.js, Ablauf (hinein, heraus, Übergang): src/karte/stube.js, je Station ein Teil src/karte/stube-*.js.

import { clamp, seedRnd } from './hilfen.js';

// Die Beschäftigungen im Raum (Schlüssel im Tagesplan wie die anderen großen; kurz, der Plan-Helfer ist knapp).
const ROOM_ACTS = ['cook', 'craft', 'bedread'];
const ROOM_SET = new Set(ROOM_ACTS);
// Areale mit Raum (Stufe 1: nur der Erdhügel)
const ROOM_AREALE = new Set(['huegel']);

// Der Raum ist in festen Einheiten gezeichnet: RU Einheiten je Größeneinheit H (wie eine 248 px hohe Karte), die
// Breite folgt aus der Karte (W / H · RU, mindestens 1,5 H: siehe sceneUnit). GY: Bodenlinie, auf der der Pika steht
// (wie draußen 0,9 H); die Möbel stehen ein paar Einheiten dahinter.
const RU = 248;
const ROOM_GY = 0.9 * RU;
// Breiten der Möbel (Einheiten) und wie sich der freie Platz auf die Lücken verteilt: Wand–Tür, Tür–Ofen,
// Ofen–Werkbank (dort steht er beim Kochen), Werkbank–Bett, Bett–Wand
const ROOM_W = { door: 52, stove: 58, bench: 88, benchS: 76, bed: 132 };
const ROOM_GAPS = [0.05, 0.19, 0.5, 0.2, 0.06];
const ROOM_PAD = 12; // Erde links und rechts der Höhle
// Im Bett sitzt er auf der Matratze: so viel höher als am Boden (Anteil der Höhe der Pika-Grafik). Gilt für den Stil
// (.pika.inbed .depth) und für alles, was das Skript an ihm ausrichtet (Herzchen).
const ROOM_BED_UP = 0.14;
// Pfoten des Pikas in seiner Grafik (120 × 100): die vordere 98/61, die hintere 84/61. Als Anteil seiner Breite ab
// der Mitte (in Blickrichtung) und seiner Höhe ab der Oberkante.
const ROOM_PAW = { vorn: (98 - 60) / 120, hinten: (84 - 60) / 120, y: 0.61 };

// Maße des Raums für eine Karte der Breite W mit Größeneinheit H und Pika-Breite pW (alles px) → Einheiten.
// Alle x sind Mitten bzw. linke Kanten in Einheiten; spots: wo der Pika an einer Station steht (x = seine Mitte,
// dir = Blickrichtung), hand: wo dann seine vordere Pfote ist.
const roomGeo = (W, H, pW) => {
  const Wu = Math.round((W / H) * RU);
  const pw = (pW / H) * RU;
  const ph = pw / 1.2;
  const top = ROOM_GY - ph * 0.945; // Oberkante der Pika-Grafik
  const bench = Wu >= 480 ? ROOM_W.bench : ROOM_W.benchS;
  const free = Math.max(0, Wu - 2 * ROOM_PAD - ROOM_W.door - ROOM_W.stove - bench - ROOM_W.bed);
  const g = ROOM_GAPS.map((f) => f * free);
  const doorL = ROOM_PAD + g[0];
  const stove = doorL + ROOM_W.door + g[1];
  const benchX = stove + ROOM_W.stove + g[2];
  const bed = benchX + bench + g[3];
  const handY = top + ph * ROOM_PAW.y;
  // Kochen: rechts vom Ofen, Blick nach links; die vordere Pfote hält den Löffel 26 Einheiten rechts vom Topf
  const pot = stove + 43;
  const cookX = pot + 26 + pw * ROOM_PAW.vorn;
  // Von der Pfote am Topf bis zur Laffe. Auf hohen Karten ist die Figur bei 170 px
  // gedeckelt, der Raum wächst weiter. Fürs Probieren die Strecke in Raum-Einheiten
  // neu bestimmen: Pfote von (98|61) nach (110|77), Löffelspitze an den Mund (91|57).
  const laffe = [pot + 2, 170 + Math.round(ROOM_GY - 218)];
  const vx = laffe[0] - (pot + 26);
  const vy = laffe[1] - handY;
  const loeffel = {
    laffe, dx: -12 * ph / 100, dy: 16 * ph / 100,
    grad: (Math.atan2(-20, 19) - Math.atan2(vy, vx)) * 180 / Math.PI,
    s: Math.hypot(19, 20) * ph / 100 / Math.hypot(vx, vy),
  };
  // Basteln: links an der Werkbank, Blick nach rechts; die vordere Pfote liegt über ihrem linken Ende
  const craftX = benchX + 12 - pw * ROOM_PAW.vorn;
  // Lesen im Bett: mit dem Rücken am Kopfende (rechts), Blick nach links
  const bedX = bed + ROOM_W.bed - 8 - pw / 2;
  // Bei gedeckelter Pika-Größe reicht die proportionale Sitzhöhe nicht mehr:
  // Auch das beim Einnicken sinkende Buch (y = 78,2) soll über der Decke bleiben.
  const bettExtra = Math.max(0, top + (0.782 - ROOM_BED_UP) * ph - (190 + Math.round(ROOM_GY - 218) - 1));
  const haken = g[1] >= 44 ? doorL + ROOM_W.door + (g[1] - 40) / 2 : null;
  const tuerFrei = stove + 6 - (doorL + ROOM_W.door + 5); // Außenkante des Türrahmens bis zur Manschette des Ofenrohrs
  const brettN = Math.floor((benchX - 10 - (stove + 72) - 4) / ROOM_SHELF_W);
  return {
    key: `${Wu}:${Math.round(pw)}`,
    Wu, pw, ph, top, free,
    door: doorL + ROOM_W.door / 2,
    stove, pot, loeffel,
    potY: 167 + Math.round(ROOM_GY - 218), // Rand des Topfs (Einheiten ab der Oberkante des Raums): dorthin fallen die Zutaten
    bench: benchX, benchW: bench,
    bed, bedW: ROOM_W.bed, bettExtra,
    fenster: [benchX + bench * 0.6, 108],
    // Fernseher auf einem Brett über der Tür (Mitte, in Möbel-Koordinaten): Dort ist auf jeder Karte Platz
    tv: [doorL + ROOM_W.door / 2, 131],
    // Leiste mit zwei Haken neben der Tür, wo zwischen Tür und Ofen Platz ist. Sonst ein einzelner Haken (peg): neben
    // der Tür, wenn zwischen Türrahmen und Ofenrohr noch 16 Einheiten frei sind, sonst oben links vom Fenster (y: um so
    // viel höher als die Leiste; dort hängt er über dem Kopf des Pikas, wenn der am Ofen steht).
    haken,
    peg: haken != null ? null : tuerFrei >= 16 ? { x: doorL + ROOM_W.door + 5 + tuerFrei / 2, y: 0 }
      : { x: (stove + 64 + benchX + bench * 0.6 - 22.5) / 2, y: -58 },
    // Bild des Tages (Rahmen 34 × 27, linke obere Ecke): über dem Gläserbrett, auf jeder Karte an derselben Stelle
    bild: [stove + 25, 71],
    // Schatzbrett zwischen Ofen und Werkbank (linkes Ende, Zahl der Plätze): nur, wo mindestens drei Schätze Platz haben
    brett: { x: stove + 72, n: brettN >= 3 ? Math.min(brettN, ROOM_SHELF.length) : 0 },
    // Plüsch-Pino (21 × 21, linke obere Ecke): auf dem Kissen (pl) und, solange der Pika im Bett sitzt, am Fußende (plv)
    pl: [bed + ROOM_W.bed - 47, 170],
    plv: [bed + 2, 172],
    schnur: [stove + 70, bed - 6],
    // Napf (seit 0.55, Mitte): vorn auf dem Boden, rechts neben seinem Platz am Ofen (dort sitzt er auch beim Besuch:
    // Der Napf steht dann neben ihm, nicht unter ihm). Zum Fressen tritt er von links heran.
    napf: cookX + pw * 0.46,
    spots: {
      // An der Tür steht er so weit rechts, wie _walkTo ihn links gehen lässt (0,45 Pika-Breiten vom Rand): Auf
      // schmalen Karten ist das ein Stück rechts der Türmitte, aber noch in der Öffnung. Sonst käme er zu Fuß nicht
      // wieder an die Stelle, an der er hereinkam.
      door: { x: Math.max(doorL + ROOM_W.door / 2, pw * 0.45), dir: 1 },
      cook: { x: cookX, dir: -1, hand: [cookX - pw * ROOM_PAW.vorn, handY] },
      craft: { x: craftX, dir: 1, hand: [craftX + pw * ROOM_PAW.vorn, handY] },
      bedread: { x: bedX, dir: -1 },
      // Fernsehen: auf dem Kissen rechts vom Ofen, Blick nach links hinauf zum Fernseher über der Tür
      tv: { x: cookX + 12, dir: -1 },
    },
  };
};

// ---------- Erinnerungen im Raum (seit 0.53) ----------
// Der Raum zeigt, was der Pika gesammelt und heute erlebt hat. Nichts davon wird neu gespeichert: Alles folgt aus dem
// Tagesplan (Erlebnisse des Tages cute.m, Blütenvorrat hay.c, Stufen der Schätze) und aus dem Wetter. So zeigen alle
// Geräte dasselbe, und ältere Karten stört es nicht.

// Bild des Tages: ein Erlebnis von heute (Schlüssel wie MEM_BITS, Bilder wie die Träume: DREAM). Besuch, Vogel,
// Schmetterling, Flugzeug und Musik haben Vorrang, und zwar jeden Tag in anderer Reihenfolge: fest gewürfelt aus dem
// Pika-Tag d, also auf allen Geräten gleich. Streicheln und Kaffee gibt es fast täglich, sie sind nur das Bild, solange
// sonst nichts war. (Mit einer festen Reihenfolge hätte nach dem Verlauf vom 3. bis 13.12.2026 fast jeden Abend Kirby
// an der Wand gehangen, weil die Freunde täglich kommen.) → Schlüssel oder null (dann hängt das Blumenbild).
const ROOM_PIC = { selten: ['kirby', 'rufus', 'katzumi', 'pino', 'bird', 'bfly', 'plane', 'note'], alltag: ['heart', 'coffee'] };
const roomPic = (d, mem) => [
  ...ROOM_PIC.selten.map((k, i) => [seedRnd('bild', d, i), k]).sort((a, b) => a[0] - b[0]).map((e) => e[1]),
  ...ROOM_PIC.alltag,
].find((k) => mem.includes(k)) || null;
// Blütenvorrat in den drei Gläsern über dem Ofen: je Glas bis ROOM_JAR Blüten als Schichten, die älteste zuunterst im
// ersten Glas. farben: die Farben des Vorrats, älteste zuerst (höchstens zwölf, HAY_MAX).
const ROOM_JAR = 4;
const roomJars = (farben) => [0, 1, 2].map((k) => farben.slice(k * ROOM_JAR, (k + 1) * ROOM_JAR));
// Schatzbrett: was er trägt oder aus dem Bau holt, [Album, Nummer] in der Reihenfolge der Plätze: Fernrohr,
// Sonnenbrille, Kamera, Radio, Laterne, Picknickkorb. Was draußen steht (Windrad, Vogelhäuschen, Gießkanne …), bleibt
// draußen. ROOM_SHELF_W: Breite eines Platzes. lv1, lv2: Stufen der Schätze, wie sie ausgepackt sind (giftLvs,
// giftLvs2); slots: Plätze auf dieser Karte (roomGeo.brett.n). Golden (Stufe 3) glänzt.
const ROOM_SHELF = [[1, 4], [1, 3], [2, 3], [2, 4], [2, 1], [2, 6]];
const ROOM_SHELF_W = 23;
const roomShelf = (lv1, lv2, slots) => (slots < 3 ? [] : ROOM_SHELF.map(([a, t]) => ({ a, t, lv: (a === 1 ? lv1 : lv2)?.[t] || 0 }))
  .filter((e) => e.lv > 0).slice(0, slots).map(({ a, t, lv }) => ({ a, t, gold: lv >= 3 })));
// Alles zusammen. d: Pika-Tag, mem: Erlebnisse von heute (Schlüssel aus MEM_BITS), farben: Blütenvorrat.
// → pic: Motiv des Bilds oder null, jars: Farben je Glas, plush: Stufe des Plüsch-Pinos (0: nicht da), shelf: Schatzbrett
const roomMem = ({ d, mem, farben, lv1, lv2, slots }) => ({
  pic: roomPic(d, mem),
  jars: roomJars(farben.slice(0, 3 * ROOM_JAR)),
  plush: lv1?.[2] || 0,
  shelf: roomShelf(lv1, lv2, slots),
});

// Zeiten des Übergangs (ms): der Kreis öffnet sich von der Tür aus und schließt sich wieder; mit „Bewegung
// reduzieren“ blendet die Ansicht nur über (fade). pk: der Pika erscheint in der Tür des Raums bzw. verschwindet.
const ROOM_T = { open: 950, close: 700, fade: 450, pk: 280 };

// Gewichte der drei für die Auswahl der großen Beschäftigung (_bigW). drin: Regen, Starkregen, Gewitter;
// dunkel: Sonne tiefer als 4° (wie beim Fernsehen); bett: genug Wachzeit bis zum Schlafengehen (er soll fürs
// Abendritual wieder draußen sein); abend: ab 16 Uhr (im Winter ist es auch nach dem Aufwachen noch dunkel, dann
// liest er nicht im Bett). Bei Tag und trocken bleibt er draußen.
// ok: Diese Karte hat den Raum (Areal). Ohne ihn wählt sie wie bis 0.50, also bei Regen Fernsehen und abends aus dem
// alten Programm. Haben die Geräte eines Haushalts verschiedene Areale (oder verschiedene Schlafenszeiten: wachMs),
// können sie für ein Fenster Verschiedenes wählen; es gilt dann wie immer, wer zuerst in den Plan schreibt. Steht dort
// eine Station, zeigt ein Gerät ohne Raum ersatzweise Fernsehen (_bigAt), statt in dem Fenster nichts zu zeigen.
const ROOM_BED_MIN = 20 * 6e4;
// Auch Kochen und Basteln beginnen nicht mehr kurz vor der Schlafenszeit: Mit Weg hinein, Hauptteil, Schluss und Weg
// hinaus dauern sie gut zwei Minuten, und käme er erst zur Schlafenszeit aus dem Bau, entfiele das Abendritual.
const ROOM_OUT_MIN = 4 * 6e4;
const roomWeights = ({ ok, drin, dunkel, wachMs, abend = true }) => {
  const an = ok && (drin || dunkel) && wachMs >= ROOM_OUT_MIN;
  return {
    cook: an ? (drin ? 3 : 1.3) : 0,
    craft: an ? (drin ? 3 : 1.3) : 0,
    bedread: an && dunkel && abend && wachMs >= ROOM_BED_MIN ? (drin ? 3 : 1.3) : 0,
  };
};

// Abende im Raum (seit 0.55). Signale: Ist die Ansicht offen und steht im Haus etwas an (Tonne, offenes Fenster,
// fertiges Gerät, Garderobe), denkt er daran: eine Denkblase mit dem Bild, beim Hereinkommen und danach höchstens
// einmal je Uhr-Fenster von alle ms (so auf allen Geräten im selben Fenster), ms lang zu sehen.
const ROOM_DENK = { alle: 4 * 6e4, ms: 3800 };
// Welches Signal im Uhr-Fenster w drankommt (liste: die Bilder, in fester Reihenfolge) → Bild oder null
const roomDenk = (liste, w) => (liste.length ? liste[((w % liste.length) + liste.length) % liste.length] : null);

// Suppe nach dem Monat (0–11, Südhalbkugel schon versetzt): Name und Farbe im Topf
const ROOM_SOUP = [
  { mo: [2, 3, 4, 5, 6, 7], name: 'Löwenzahnsuppe', c: '#8fbf5a' },
  { mo: [8, 9, 10], name: 'Kürbissuppe', c: '#e89a3c' },
  { mo: [11, 0, 1], name: 'Möhrensuppe', c: '#ee8a4a' },
];
const roomSoup = (mo) => ROOM_SOUP.find((s) => s.mo.includes(clamp(mo, 0, 11))) || ROOM_SOUP[0];

export {
  ROOM_DENK, roomDenk, ROOM_ACTS, ROOM_SET, ROOM_AREALE, RU, ROOM_GY, ROOM_W, ROOM_PAD, ROOM_BED_UP, ROOM_PAW, roomGeo, ROOM_T, ROOM_BED_MIN, ROOM_OUT_MIN, roomWeights,
  ROOM_SOUP, roomSoup, ROOM_PIC, roomPic, ROOM_JAR, roomJars, ROOM_SHELF, ROOM_SHELF_W, roomShelf, roomMem,
};
