// Tests für 0.50.0 (Audit vom Dezember 2026, P16–P20): Zustand-Abgleich zwischen Geräten. Zwei Karten bedienen den Pika
// gleichzeitig (P16), eine abgehängte Karte und der frisch angelegte Helfer (P17), Laden, bevor die Helfer da sind
// (P18), falsche Geräteuhr vor der ersten Zeitprobe (P19), Parser und Format (P20). node --test
//
// Die Tests laufen in der Testwelt (welt.mjs): echte Karten an einem nachgestellten HA, eigene Uhr. Jeder hält einen
// Fehler fest, den es bis 0.49.3 gab. Zum Nachprüfen gegen ein älteres Bündel:
//   git show 95ac78f:pika-pet-card.js > alt.js   (in der Bash, nicht in der PowerShell)
//   PIKA_BUNDLE=/Pfad/zu/alt.js node --test test/zustand-abgleich.test.mjs
// Gegen 0.49.3 sind 22 der 29 Tests rot. Was dabei grün bleibt, ist im Namen des Tests mit „(Absicherung)“
// gekennzeichnet: Es galt schon vorher und soll so bleiben, oder es ist eine bekannte Grenze, die der Test festhält.
// (Dazu zwei Fälle knapp unter der Schwelle des alten Fehlers: lange Leitung mit 400 ms, Helfer nach 5 s da.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { welt, ZUSTAND, PLAN } from './welt.mjs';

const sek = (t) => Math.round(t / 1000) * 1000;
const um = (a, b, d = 0.3) => Math.abs(a - b) <= d;

// Die Karte von 0.49.3 (aus git): ein Gerät, das noch nicht aktualisiert ist. Ohne git werden diese Tests übersprungen.
let ALT = null;
try {
  ALT = execSync('git show 95ac78f:pika-pet-card.js', { cwd: new URL('..', import.meta.url), encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] });
} catch (e) { ALT = null; }

// ---------- P16: zwei Geräte bedienen den Pika gleichzeitig ----------

// Eine Welt mit Zustand s/g von eben und leerem Plan, dazu Karten (namen; alt: diese Namen fahren noch 0.49.3).
// → { W, T, K: { A, B … }, stand(), zeilen() (Schreiben in den Zustand seit dem Anfang) }
const haus = async ({ laufzeit = 30, s = 20, g = 20, namen = ['A', 'B'], alt = [], ...opt } = {}) => {
  const W = welt({ laufzeit, alt: alt.length ? ALT : null, ...opt });
  const { T } = W;
  const t0 = W.jetzt();
  W.ha.setze(PLAN, T.planSer(T.planBlank(t0)), 'anfang', { max: 255 });
  W.ha.setze(ZUSTAND, T.serialize({ ...T.freshStats(t0), s, g }), 'anfang', { max: 100 });
  const K = {};
  for (const n of namen) K[n] = W.karte(n, {}, { alt: alt.includes(n) });
  await W.vor(1000);
  const z0 = W.ha.verlauf.length;
  return { W, T, K, stand: () => T.parseStats(W.ha.wert(ZUSTAND)), zeilen: () => W.ha.verlauf.slice(z0).filter((r) => r.id === ZUSTAND) };
};

// Eingaben [ms, Karte, Feld, Gewinn] der Reihe nach ausführen, danach bis `bis` ms nach dem Anfang warten
const spiele = async (W, K, plan, bis = 60000) => {
  let t = 0;
  for (const [at, n, k, d] of [...plan].sort((a, b) => a[0] - b[0])) {
    await W.vor(at - t);
    t = at;
    K[n].c._add(k, d);
  }
  await W.vor(bis - t);
};

// A füttert dreimal (+10, alle 1,8 s), B streichelt zweimal (+8), das erste Mal x ms nach dem ersten Füttern
const drei = (x) => [[0, 'A', 's', 10], [1800, 'A', 's', 10], [3600, 'A', 's', 10], [x, 'B', 'g', 8], [x + 1800, 'B', 'g', 8]];

test('P16: WLAN (30 ms), A füttert dreimal, B streichelt zweimal – jede Zeitlage ergibt satt 50, glücklich 36', async () => {
  // Bis 0.49.3 falsch, wenn B bis 60 ms nach A drückte (40/44) oder 60 ms vor A's zweitem Füttern (60/28)
  const falsch = [];
  for (const x of [0, 20, 40, 60, 300, 900, 1230, 1260, 1740, 1760, 1780, 1795, 1800, 1830, 1860, 2400]) {
    const { W, K, stand } = await haus({ laufzeit: 30 });
    await spiele(W, K, drei(x));
    const e = stand();
    const [a, b] = [K.A.werte(), K.B.werte()];
    if (!um(e.s, 50) || !um(e.g, 36) || !um(a.s, b.s) || !um(a.g, b.g) || !um(a.s, 50, 0.5)) falsch.push(`${x} ms: ${e.s}/${e.g}`);
  }
  assert.deepEqual(falsch, []);
});

for (const laufzeit of [400, 800]) {
  test(`P16: lange Leitung (${laufzeit} ms je Richtung) – die Karten schaukeln sich nicht hoch, am Ende steht 50/36`, async () => {
    const { W, K, stand, zeilen } = await haus({ laufzeit });
    await spiele(W, K, drei(600), 10 * 6e4);
    const Z = zeilen();
    const e = stand();
    // (bis 0.49.3 bei 800 ms: 641 Schreiben in 10 Min, Ende 100/100)
    assert.ok(Z.length <= 14, `${Z.length} Schreiben in 10 Min`);
    assert.ok(um(e.s, 50 - 5 / 6, 0.5) && um(e.g, 36 - 4 / 6, 0.5) || (um(e.s, 50, 0.3) && um(e.g, 36, 0.3)), `Ende ${e.s}/${e.g}`);
    assert.ok(Z.at(-1).t < W.jetzt() - 9 * 6e4, 'nach einer Minute ist Ruhe');
    const [a, b] = [K.A.werte(), K.B.werte()];
    assert.ok(um(a.s, b.s) && um(a.g, b.g), `A ${JSON.stringify(a)} B ${JSON.stringify(b)}`);
  });
}

test('P16: beide füttern einmal im selben Augenblick – beide Portionen zählen (Absicherung)', async () => {
  const falsch = [];
  for (const laufzeit of [30, 400]) {
    for (const x of [0, 40, 300, 1200, 1230, 1300]) {
      const { W, K, stand } = await haus({ laufzeit });
      await spiele(W, K, [[0, 'A', 's', 10], [x, 'B', 's', 10]]);
      const e = stand();
      if (!um(e.s, 40)) falsch.push(`${laufzeit} ms, Versatz ${x}: ${e.s}`);
    }
  }
  assert.deepEqual(falsch, []);
});

test('P16: ein Gerät fährt noch 0.49.3 – auch an langer Leitung enden die Schreiben', { skip: !ALT }, async () => {
  for (const laufzeit of [400, 800]) {
    const { W, K, zeilen } = await haus({ laufzeit, alt: ['B'] });
    await spiele(W, K, drei(600), 10 * 6e4);
    const Z = zeilen();
    assert.ok(Z.length <= 20, `${laufzeit} ms: ${Z.length} Schreiben in 10 Min`);
    assert.ok(Z.at(-1).t < W.jetzt() - 8 * 6e4, `${laufzeit} ms: nach zwei Minuten ist Ruhe`);
  }
});

// ---------- P16: Zufallstest mit festen Startwerten ----------
const mulberry = (a) => () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Eine Sitzung: zwei oder drei Karten, 6–12 Eingaben in 12 s. getrennt: Jede Karte hat ihr Feld (A füttert, B
// streichelt, C abwechselnd beides nur dann, wenn es sie gibt und gemischt gilt); sonst trifft jede Eingabe irgendein
// Feld. Meldungen kommen je Karte mal einzeln, mal nur der letzte Stand (nurLetzter), die Antwort mal vor, mal nach
// dem Stand. → { soll, ist, n (Schreiben), ruhe (ms seit dem letzten Schreiben), einig }
export const sitzung = async (seed, laufzeit, getrennt, opt = {}) => {
  const R = mulberry(seed);
  const ri = (n) => Math.floor(R() * n);
  const namen = !getrennt && R() < 0.3 ? ['A', 'B', 'C'] : ['A', 'B'];
  const { W, K, stand, zeilen } = await haus({ laufzeit, namen, ...opt });
  for (const n of namen) {
    K[n].nurLetzter = R() < 0.3;
    K[n].antwort = R() < 0.5 ? 'zuerst' : 'danach';
    K[n].laufzeit = Math.round(laufzeit * (0.7 + 0.6 * R()));
  }
  const soll = { s: 20, g: 20 };
  const plan = [];
  for (let i = 0, n = 6 + ri(7); i < n; i++) {
    const wer = namen[ri(namen.length)];
    const k = getrennt ? (wer === 'A' ? 's' : 'g') : (R() < 0.5 ? 's' : 'g');
    const d = k === 's' ? 5 : 3;
    soll[k] += d;
    plan.push([ri(12000), wer, k, d]);
  }
  await spiele(W, K, plan, 3 * 6e4);
  const e = stand();
  const Z = zeilen();
  const w = namen.map((n) => K[n].werte());
  return {
    soll, ist: { s: e.s, g: e.g }, n: Z.length, ruhe: W.jetzt() - (Z.at(-1)?.t ?? 0),
    ok: um(e.s, soll.s, 0.6) && um(e.g, soll.g, 0.6),
    einig: w.every((x) => um(x.s, w[0].s) && um(x.g, w[0].g)) && um(w[0].s, e.s - 5 * (W.jetzt() - e.st) / 3.6e6, 0.5),
    // (die Notbremse hat gegriffen: In einer gewöhnlichen Sitzung darf das nie geschehen, sonst gälte dort wieder
    // „der fremde Stand ganz“)
    bremse: namen.some((n) => K[n].c._heilWarn),
  };
};
const LAUFZEITEN = [30, 100, 400, 800];
const SEEDS = 40;

test('P16: Zufallstest, jedes Gerät hat sein Feld (einer füttert, einer streichelt) – bei jeder Laufzeit stimmt jede Sitzung', async () => {
  const falsch = [];
  for (const L of LAUFZEITEN) {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const r = await sitzung(seed * 7 + L, L, true);
      if (!r.ok || !r.einig || r.n > 40 || r.ruhe < 6e4 || r.bremse) falsch.push(`${L} ms, Seed ${seed}: ${r.ist.s}/${r.ist.g} statt ${r.soll.s}/${r.soll.g}, ${r.n} Schreiben${r.einig ? '' : ', uneins'}`);
    }
  }
  assert.deepEqual(falsch, []);
});

test('P16: Zufallstest, alle Geräte treffen beide Felder – die Schreiben enden, die Karten sind sich einig', async () => {
  const falsch = [];
  const daneben = {};
  for (const L of LAUFZEITEN) {
    daneben[L] = 0;
    for (let seed = 1; seed <= SEEDS; seed++) {
      const r = await sitzung(seed * 11 + L, L, false);
      if (!r.ok) daneben[L]++;
      if (!r.einig || r.n > 60 || r.ruhe < 6e4 || r.bremse) falsch.push(`${L} ms, Seed ${seed}: ${r.n} Schreiben, Ruhe seit ${Math.round(r.ruhe / 1000)} s${r.einig ? '' : ', uneins'}${r.bremse ? ', Notbremse' : ''}`);
    }
  }
  assert.deepEqual(falsch, []);
  // Bekannte Grenze: Treffen zwei Geräte dasselbe Feld mehrmals ineinander verschränkt, kann eine Eingabe fehlen oder
  // doppelt zählen (ohne ein Feld mehr im Helfer lässt sich das nicht entscheiden). Wie oft höchstens, hält der Test fest.
  for (const L of LAUFZEITEN) assert.ok(daneben[L] <= GRENZE[L], `${L} ms: ${daneben[L]} Sitzungen mit falschem Ergebnis (von ${SEEDS}), höchstens ${GRENZE[L]}`);
});
// (gemessen mit 0.50.0, obere Grenze; bis 0.49.3 endeten die Schreiben bei langer Leitung nicht, siehe CHANGELOG)
const GRENZE = { 30: 0, 100: 4, 400: 8, 800: 13 };

// ---------- P16: die Bausteine ----------

test('P16: Paare und Rangfolge (feldKey, feldNeuer, feldZeit)', () => {
  const { T } = welt();
  const now = new Date(2026, 10, 21, 12).getTime();
  const st = (s, st_, g = 50, gt = now) => ({ s, st: st_, g, gt });
  // Das Paar ist das Feld, wie es im Helfer steht: eine Nachkommastelle, ganze Sekunden
  assert.equal(T.feldKey(st(41.26, now + 400), 's'), `41.3@${Math.round((now + 400) / 1000)}`);
  assert.equal(T.feldKey(T.parseStats(T.serialize({ ...T.freshStats(now), s: 41.26, st: now + 400 })), 's'), T.feldKey(st(41.26, now + 400), 's'), 'gelesen wie geschrieben');
  // Neuer ist der spätere Stempel, in derselben Sekunde der höhere Wert
  assert.equal(T.feldNeuer(st(10, now), st(90, now - 1000), 's', now), true);
  assert.equal(T.feldNeuer(st(90, now - 1000), st(10, now), 's', now), false);
  assert.equal(T.feldNeuer(st(50, now + 300), st(45, now), 's', now), true, 'dieselbe Sekunde: der höhere Wert');
  assert.equal(T.feldNeuer(st(45, now), st(45.04, now + 300), 's', now), false, 'dasselbe Paar ist nicht neuer');
  // Ein Stempel weiter als FELD_VORAUS in der Zukunft (falsche Uhr) gilt als der älteste
  assert.equal(T.feldNeuer(st(50, now + T.FELD_VORAUS - 5000), st(50, now), 's', now), true);
  assert.equal(T.feldNeuer(st(50, now + T.FELD_VORAUS + 5000), st(50, now - 864e5), 's', now), false);
  // Die Zeit einer Eingabe: jetzt, aber nie vor dem Stempel, den das Feld schon trägt (außer der ist Unsinn)
  assert.equal(T.feldZeit(now, now - 5000), now);
  assert.equal(T.feldZeit(now, now + 700), now + 700);
  assert.equal(T.feldZeit(now, now + T.FELD_VORAUS + 1), now);
});

test('P16: ein Gerät überschreibt den Großputz mit einem älteren Stand – die Karte behält ihn und stellt ihn im Helfer wieder her', async () => {
  const { W, T, K, stand } = await haus({ namen: ['A'], s: 60, g: 60 });
  const X0 = stand();
  await W.vor(5000);
  // Ein anderes Gerät macht alles sauber …
  const t1 = sek(W.jetzt());
  W.ha.setze(ZUSTAND, T.serialize({ ...X0, c: t1, l: t1, m: 0 }), 'B');
  await W.vor(3000);
  // … und ein drittes, das davon noch nichts weiß, füttert und hat vorher ein Häufchen einzeln weggemacht
  W.ha.setze(ZUSTAND, T.serialize({ ...X0, s: 70, st: W.jetzt(), m: 1, l: sek(W.jetzt()) }), 'C');
  await W.vor(30000);
  const e = stand();
  assert.deepEqual([e.c, e.m], [t1, 0], 'der Großputz steht wieder im Helfer');
  assert.ok(um(e.s, 70), `das Füttern bleibt: ${e.s}`);
  assert.equal(K.A.geschrieben(ZUSTAND).length, 1);
});

test('P16: ein von Hand gesenkter Wert mit dem alten Stempel hält nicht, mit dem Stempel von jetzt gilt er', async () => {
  const { W, T, K, stand } = await haus({ namen: ['A'], s: 60, g: 60 });
  const X0 = stand();
  await W.vor(5000);
  W.ha.setze(ZUSTAND, T.serialize({ ...X0, s: 10 }), 'hand');
  await W.vor(30000);
  assert.ok(um(stand().s, 60), `die Karte hält ihren Stand für den neueren: ${stand().s}`);
  W.ha.setze(ZUSTAND, T.serialize({ ...X0, s: 10, st: W.jetzt() }), 'hand');
  await W.vor(30000);
  assert.ok(um(stand().s, 10, 0.5) && um(K.A.werte().s, 10, 0.5), `${stand().s}`);
  assert.equal(K.A.geschrieben(ZUSTAND).length, 1);
});

// ---------- P16: gleichlautender Stand mit fremder Kennung ----------

// A füttert an langer Leitung. Sein Schreiben kommt an, wird gleich überschrieben und 0,3 s später von einem anderen
// Gerät wortgleich wiederhergestellt. A sieht davon nur den letzten Stand: seinen Wortlaut unter fremder Kennung. Das ist
// nicht „ein anderes Gerät hat im selben Augenblick dasselbe getan“ (dann fehlte A's Portion): HA hat den Stand erst
// nach A's Schreiben ausgeführt, die Portion steckt darin.
for (const antwort of ['zuerst', 'danach']) {
  test(`P16: der eigene Wortlaut kommt unter fremder Kennung zurück, weil ein Gerät ihn wiederhergestellt hat (Antwort ${antwort}) – das Füttern zählt einmal`, async () => {
    const { W, T, K, stand } = await haus({ namen: ['A'], s: 60, g: 60 });
    const A = K.A;
    Object.assign(A, { laufzeit: 400, nurLetzter: true, antwort });
    // (eine Meldung des Helfers stellt A's Uhr: Sie geht danach um die Laufzeit nach, wie an einer echten Leitung)
    await W.vor(6000);
    W.ha.setze(ZUSTAND, T.serialize({ ...stand(), g: 61, gt: W.jetzt() }), 'B');
    await W.vor(2000);
    assert.ok(Math.abs(A.c._clockUse + 400) <= 5, `Uhr von A: ${A.c._clockUse}`);
    const vorher = W.ha.wert(ZUSTAND);
    A.fuettern(10);
    await W.vor(1650); // gesendet nach 1,2 s, in HA nach 1,6 s
    const eigen = W.ha.wert(ZUSTAND);
    assert.ok(um(T.parseStats(eigen).s, 70) && A.geschrieben(ZUSTAND).length === 1);
    W.ha.setze(ZUSTAND, vorher, 'B');
    await W.vor(300);
    W.ha.setze(ZUSTAND, eigen, 'C');
    await W.vor(60000);
    assert.ok(um(stand().s, 70, 0.5), `satt ${stand().s} (60 + 10)`);
    assert.equal(A.geschrieben(ZUSTAND).length, 1, 'A legt die Portion nicht noch einmal obendrauf');
  });
}

// ---------- P16: ein verlorenes Schreiben ----------

test('P16: ein Schreiben geht verloren, der Stand ist mit dem nächsten schon unterwegs – das Füttern bleibt offen und kommt auf einen fremden Stand obendrauf', async () => {
  const { W, T, K, stand } = await haus({ namen: ['A'], s: 20, g: 20 });
  const A = K.A;
  const X0 = stand();
  A.leitung = 'verlieren';
  A.fuettern(10);
  await W.vor(1300); // gesendet nach 1,2 s, kommt nie an
  A.leitung = 'sofort';
  assert.equal(A.c._sent.length, 1);
  // Ein anderes Gerät streichelt: A behält sein satt, nimmt das fremde glücklich und schreibt beides (zweites Schreiben)
  await W.vor(11700);
  W.ha.setze(ZUSTAND, T.serialize({ ...X0, g: 28, gt: W.jetzt() }), 'B');
  await W.vor(100);
  A.laufzeit = 3000; // … an einer Leitung, die jetzt hängt
  await W.vor(1200);
  assert.equal(A.geschrieben(ZUSTAND).length, 2);
  // Das erste Schreiben gilt nach 15 s als verloren, während das zweite unterwegs ist. Vor dem zweiten erreicht HA noch
  // ein Füttern eines dritten Geräts, das A's Füttern nicht kennt.
  await W.vor(2000);
  W.ha.setze(ZUSTAND, T.serialize({ ...X0, s: 25, st: W.jetzt(), g: 28, gt: T.parseStats(A.geschrieben(ZUSTAND)[1]).gt }), 'C');
  await W.vor(1500);
  assert.equal(A.c._sent.length, 1, 'das erste gilt als verloren, das zweite ist unterwegs');
  assert.equal(A.c._sent[0].gain.s, 10, 'das Füttern hängt am zweiten Schreiben');
  await W.vor(60000);
  assert.ok(um(stand().s, 35, 0.5) && um(stand().g, 28, 0.5), `${stand().s}/${stand().g} (20 + 10 + 5 / 28)`);
  assert.ok(um(A.werte().s, 35, 0.5));
});

// ---------- P16: Uhren der Geräte ----------

// Zwei Karten, B's Uhr geht um falsch ms vor und bleibt so (keine Zeitprobe stellt sie nach). Sechs Eingaben in 12 s.
const schief = async (falsch) => {
  const { W, T, K, stand, zeilen } = await haus({ laufzeit: 30 });
  K.B.c._clockSample = () => {};
  K.B.c._clockUse = falsch;
  await spiele(W, K, [[0, 'A', 's', 10], [500, 'B', 'g', 8], [3000, 'B', 's', 10], [6000, 'A', 'g', 8], [9000, 'B', 'g', 8], [12000, 'A', 's', 10]], 6 * 6e4);
  return { W, T, K, e: stand(), Z: zeilen() };
};

test('P16: die Uhr eines Geräts geht drei Minuten vor – es stimmt trotzdem (Absicherung)', async () => {
  const { W, K, e, Z } = await schief(3 * 6e4);
  assert.ok(um(e.s, 50, 0.6) && um(e.g, 44, 0.6), `Ende ${e.s}/${e.g}`);
  assert.ok(Z.length <= 8, `${Z.length} Schreiben`);
  assert.ok(!K.A.c._heilWarn && !K.B.c._heilWarn && W.warnungen.length === 0);
});

test('Notbremse: die Uhr eines Geräts geht dauerhaft 20 Minuten vor – die Karten schreiben nicht ohne Ende gegeneinander, am Ende gilt der Helfer', async () => {
  const { W, T, K, Z } = await schief(20 * 6e4);
  // (ohne Notbremse: 236 Schreiben in 5 Min, ohne Ende)
  assert.ok(Z.length <= 2 * T.HEIL.max + 12, `${Z.length} Schreiben`);
  assert.ok(W.jetzt() - Z.at(-1).t > 3 * 6e4, `Ruhe seit ${Math.round((W.jetzt() - Z.at(-1).t) / 1000)} s`);
  for (const n of ['A', 'B']) assert.equal(T.serialize(K[n].c._stats), W.ha.wert(ZUSTAND), `${n} hat den Stand aus dem Helfer`);
  assert.ok(W.warnungen.some((w) => /immer wieder überschrieben/.test(w)), 'gewarnt');
  assert.ok(W.warnungen.length <= 2, 'je Karte höchstens einmal');
  // Eine Eingabe geht auch danach immer hinaus
  const n0 = K.A.geschrieben(ZUSTAND).length;
  K.A.fuettern(10);
  await W.vor(5000);
  assert.equal(K.A.geschrieben(ZUSTAND).length, n0 + 1);
});

// ---------- P17: abgehängte Karte und frisch angelegter Helfer ----------

test('P17: Helfer frisch angelegt, die Karte wird abgehängt – sie füllt ihn nicht blind mit 80/80', async () => {
  const W = welt({ laufzeit: 20 });
  const { T } = W;
  W.ha.setze(PLAN, T.planSer(T.planBlank(W.jetzt())), 'anfang', { max: 255 });
  W.ha.setze(ZUSTAND, 'unknown', 'anfang', { max: 100 });
  const A = W.karte('A');
  await W.vor(5000);
  A.abhaengen();
  // Ein anderes Gerät hat den Helfer inzwischen gefüllt und es wurde gespielt: 55/40
  const t1 = W.jetzt() + 3000;
  await W.vor(3000);
  const gespielt = T.serialize({ ...T.freshStats(t1), s: 55, g: 40 });
  W.ha.setze(ZUSTAND, gespielt, 'B');
  await W.vor(60000);
  assert.deepEqual(A.geschrieben(ZUSTAND), [], 'abgehängt schreibt A nichts');
  assert.equal(W.ha.wert(ZUSTAND), gespielt);
  // Wieder eingehängt: A übernimmt den Stand
  A.einhaengen();
  await W.vor(30000);
  assert.equal(W.ha.wert(ZUSTAND), gespielt);
  assert.ok(um(A.werte().s, 55, 0.5) && um(A.werte().g, 40, 0.5), JSON.stringify(A.werte()));
});

test('P17: Helfer frisch angelegt, die Karte bleibt eingehängt – nach 20 s füllt sie ihn mit Startwerten (Absicherung)', async () => {
  const W = welt({ laufzeit: 20 });
  const { T } = W;
  W.ha.setze(PLAN, T.planSer(T.planBlank(W.jetzt())), 'anfang', { max: 255 });
  W.ha.setze(ZUSTAND, 'unknown', 'anfang', { max: 100 });
  const A = W.karte('A');
  await W.vor(30000);
  assert.equal(A.geschrieben(ZUSTAND).length, 1);
  assert.ok(um(T.parseStats(W.ha.wert(ZUSTAND)).s, 80));
});

test('P17: abgehängt, bevor der frische Helfer als leer gilt, und wieder eingehängt – dann füllt sie ihn doch', async () => {
  const W = welt({ laufzeit: 20 });
  const { T } = W;
  W.ha.setze(PLAN, T.planSer(T.planBlank(W.jetzt())), 'anfang', { max: 255 });
  W.ha.setze(ZUSTAND, 'unknown', 'anfang', { max: 100 });
  const A = W.karte('A');
  await W.vor(5000);
  A.abhaengen();
  await W.vor(60000);
  assert.deepEqual(A.geschrieben(ZUSTAND), []);
  A.einhaengen();
  await W.vor(40000);
  assert.equal(A.geschrieben(ZUSTAND).length, 1, 'der Helfer ist immer noch leer: jetzt füllen');
  assert.ok(um(T.parseStats(W.ha.wert(ZUSTAND)).s, 80));
});

// ---------- P18: die Seite lädt, bevor die Helfer da sind ----------

// HA startet gerade: Die Helfer fehlen in den Zuständen und kommen nach `nach` ms (Zustand 60/60, heute dreimal
// gestreichelt, drei Päckchen im Vorrat, neun verschenkt und ausgepackt).
const start = (opt) => {
  const W = welt({ laufzeit: 20, ...opt });
  const { T } = W;
  const t0 = W.jetzt();
  let P = T.planBlank(t0);
  for (const op of [
    { t: 'gstart', k: sek(t0 - 5 * 864e5) },
    { t: 'gdbg', f: { n: 3, a: 10, f: 3, p: sek(t0 - 36e5), u: 255, v: 255, z: 9, o: 9, y: 0 } },
    { t: 'pet', d: T.pikaDay(t0), n: 3 },
  ]) P = T.planApply(P, op, t0);
  const kommen = () => {
    W.ha.setze(PLAN, T.planSer(P), 'ha', { max: 255 });
    W.ha.setze(ZUSTAND, T.serialize({ ...T.freshStats(t0), s: 60, g: 60 }), 'ha', { max: 100 });
  };
  return { W, T, P, kommen, plan: () => T.planParse(W.ha.wert(PLAN)), stand: () => T.parseStats(W.ha.wert(ZUSTAND)) };
};

for (const nach of [5000, 40000]) {
  test(`P18: geladen, bevor die Helfer da sind, gestreichelt und gefüttert, die Helfer kommen nach ${nach / 1000} s – beides steht danach im Helfer`, async () => {
    const { W, kommen, plan, stand } = start();
    const A = W.karte('A');
    await W.vor(1000);
    A.streicheln(4);
    A.fuettern(10);
    await W.vor(nach);
    kommen();
    await W.vor(60000);
    assert.ok(um(stand().s, 70, 0.5) && um(stand().g, 64, 0.5), `Zustand ${stand().s}/${stand().g}`);
    // (bis 0.49.3: nach 15 s war das Streicheln aus dem Plan gefallen, der Zustand behielt es)
    assert.equal(plan().cute.n, 4, 'der Streichelzähler im Tagesplan');
  });
}

test('P18: geladen, bevor die Helfer da sind, ein Päckchen aus dem Plan im Browser verschenkt – belohnt wird es nur, wenn es danach auch im Helfer verschenkt ist', async () => {
  const { W, T, P, kommen, plan } = start({ speicher: true });
  // (der Plan liegt noch im Browser: Dort landet er, wenn die Karte ohne Helfer plant)
  W.speicher.set('pika-pet-plan:Pika', T.planSer(P));
  const A = W.karte('A');
  A.c._g ??= {};
  delete A.c._giftCredit;
  const lohn = [];
  const add = A.c._add;
  A.c._add = function (k, d, self) {
    if (self && d === 15) lohn.push(k);
    return add.call(this, k, d, self);
  };
  await W.vor(1000);
  A.c._onGiftBtn();
  const z = A.c._plan.gift?.z;
  assert.equal(z, 10, 'verschenkt (aus dem Plan im Browser)');
  await W.vor(25000);
  A.c._planOp({ t: 'gopen', z });
  await W.vor(15000);
  kommen();
  await W.vor(60000);
  const G = plan().gift;
  // Entweder gilt das Päckchen (verschenkt, aus dem Vorrat, belohnt) oder nicht (im Vorrat, keine Belohnung)
  assert.deepEqual([G.z, G.n, lohn.length > 0], G.z === 10 ? [10, 2, true] : [9, 3, false], `z ${G.z}, Vorrat ${G.n}, Belohnungen ${lohn.length}`);
});

// ---------- P19: Geräteuhr geht falsch, Eingabe vor der ersten Zeitprobe ----------

for (const [wie, versatz] of [['20 Stunden vor', -20 * 36e5], ['9 Stunden nach', 9 * 36e5]]) {
  test(`P19: die Geräteuhr geht ${wie}, gleich nach dem Laden gestreichelt und gefüttert – Zustand und Pika-Tag tragen die Zeit von HA`, async () => {
    const W = welt({ laufzeit: 20, haVersatz: versatz });
    const { T } = W;
    const ha = () => W.jetzt() + versatz; // die Uhr von HA
    const t0 = ha();
    const tag = T.pikaDay(t0);
    W.ha.setze(PLAN, T.planSer(T.planApply(T.planBlank(t0), { t: 'pet', d: tag, n: 3 }, t0)), 'anfang', { max: 255 });
    W.ha.setze(ZUSTAND, T.serialize({ ...T.freshStats(t0), s: 60, g: 60 }), 'anfang', { max: 100 });
    await W.vor(5 * 6e4);
    W.regung(); // irgendein Sensor meldet sich: Sein Stempel ist 40 s alt, wenn die Seite lädt
    await W.vor(40000);
    const A = W.karte('A');
    A.streicheln(4);
    A.fuettern(10);
    await W.vor(60000);
    const e = T.parseStats(W.ha.wert(ZUSTAND));
    const c = T.planParse(W.ha.wert(PLAN)).cute;
    assert.ok(Math.abs(e.st - ha()) < 3 * 6e4 && Math.abs(e.gt - ha()) < 3 * 6e4, `gefüttert um ${new Date(e.st).toISOString()}, HA: ${new Date(ha()).toISOString()}`);
    assert.deepEqual([c.d - tag, c.n], [0, 4], 'der Pika-Tag von HA, einmal mehr gestreichelt');
    assert.ok(um(e.s, 70, 1) && um(e.g, 64, 1), `Zustand ${e.s}/${e.g}`);
  });
}

// ---------- P20: Parser und Format ----------

test('P20: leeres Feld b bei den Päckchen – wird nicht zu „NaN“ und danach zu 1970', () => {
  const { T } = welt();
  const t0 = new Date(2026, 10, 21, 12).getTime();
  let P = T.planBlank(t0);
  for (const op of [{ t: 'gstart', k: sek(t0 - 5 * 864e5) }, { t: 'gdbg', f: { n: 2, a: 4, z: 3, o: 3 } }]) P = T.planApply(P, op, t0);
  const teile = T.planSer(P).split('|');
  const g = teile[5].split('.');
  assert.equal(g[6], '-', 'b steht an siebter Stelle und ist leer');
  g[6] = '';
  teile[5] = g.join('.');
  const Q = T.planParse(teile.join('|'));
  assert.ok(Q, 'der Plan wird gelesen');
  assert.ok(Q.gift && Q.gift.b === null, `b: ${Q.gift?.b}`);
  const wieder = T.planSer(Q);
  assert.doesNotMatch(wieder, /nan/i);
  const R = T.planParse(wieder);
  assert.ok(R.gift && R.gift.b === null, `b nach dem Zurücklesen: ${R.gift?.b}`);
  assert.deepEqual([R.gift.z, R.gift.o, R.gift.n], [3, 3, 2]);
});

test('P20: Tagebuch am ersten Tag nach einer Neueinrichtung – kein erfundenes Päckchen', () => {
  const { T } = welt();
  const t0 = new Date(2026, 10, 21, 12).getTime();
  const P0 = T.planBlank(t0); // noch ohne Päckchen
  const P1 = T.planApply(P0, { t: 'gstart', k: sek(t0 + 6e4) }, t0 + 6e4);
  const P2 = T.planApply(P1, { t: 'pet', d: T.pikaDay(t0), n: 1 }, t0 + 12e4);
  const P3 = T.planApply(P2, { t: 'pet', d: T.pikaDay(t0), n: 2 }, t0 + 18e4);
  const reihe = [P0, P1, P2, P3].map((v, i) => ({ t: t0 + i * 6e4, v: T.planParse(T.planSer(v)) }));
  const S = [{ t: t0, v: T.freshStats(t0) }];
  const { ev } = T.diaryDerive(S, reihe, t0 - 1000, { decayAt: (t, h) => t + h * 3.6e6, until: t0 + 3e5 });
  // (Array.from: Die Liste stammt aus der Welt des Bündels)
  assert.deepEqual(Array.from(ev, (e) => e.k).filter((k) => ['parcel', 'earn', 'earnGold', 'streak'].includes(k)), []);
});

test('P20: im Zustand-Helfer steht das Format einer neueren Karte (ein Feld mehr) – diese Karte überschreibt es nicht', async () => {
  const W = welt({ laufzeit: 20 });
  const { T } = W;
  const t0 = W.jetzt();
  W.ha.setze(PLAN, T.planSer(T.planBlank(t0)), 'anfang', { max: 255 });
  const neuer = `${T.serialize({ ...T.freshStats(t0), s: 70, g: 60 })},5`;
  W.ha.setze(ZUSTAND, neuer, 'anfang', { max: 100 });
  const A = W.karte('A');
  await W.vor(2000);
  A.fuettern(10);
  await W.vor(60000);
  assert.deepEqual(A.geschrieben(ZUSTAND), [], 'nichts geschrieben');
  assert.equal(W.ha.wert(ZUSTAND), neuer);
  assert.equal(W.warnungen.filter((w) => w.includes(ZUSTAND)).length, 1, 'einmal gewarnt');
  // Die ersten sieben Felder liest sie: Die Balken zeigen den Stand der anderen Geräte
  assert.ok(um(A.werte().g, 60, 0.5), JSON.stringify(A.werte()));
});

test('P20: der Helfer hat wieder das eigene Format – was inzwischen gefüttert wurde, geht jetzt hinaus', async () => {
  const W = welt({ laufzeit: 20 });
  const { T } = W;
  const t0 = W.jetzt();
  W.ha.setze(PLAN, T.planSer(T.planBlank(t0)), 'anfang', { max: 255 });
  const X = { ...T.freshStats(t0), s: 70, g: 60 };
  W.ha.setze(ZUSTAND, `${T.serialize(X)},5`, 'anfang', { max: 100 });
  const A = W.karte('A');
  await W.vor(2000);
  A.fuettern(10);
  await W.vor(20000);
  assert.deepEqual(A.geschrieben(ZUSTAND), []);
  assert.ok(um(A.werte().s, 80, 0.5), 'auf dem Gerät zählt das Füttern schon');
  // Ein anderes Gerät (wieder mit dem Format dieser Karte) streichelt
  W.ha.setze(ZUSTAND, T.serialize({ ...X, g: 64, gt: W.jetzt() }), 'B');
  await W.vor(30000);
  const e = T.parseStats(W.ha.wert(ZUSTAND));
  assert.ok(um(e.s, 80, 0.5) && um(e.g, 64, 0.5), `${e.s}/${e.g}`);
  assert.equal(A.geschrieben(ZUSTAND).length, 1);
  assert.equal(T.statsNeuer(W.ha.wert(ZUSTAND)), false);
  // (was als neueres Format gilt: mehr als sieben Felder, alles Zahlen)
  assert.deepEqual(['1,2,3,4,5,6,7,8', '1,2,3,4,5,6,7', '1,2,3,4,5,6,7,x', '1,2,3,4,5,6,7,', '1,2,3,4', 'hallo'].map((x) => T.statsNeuer(x)), [true, false, false, false, false, false]);
  assert.equal(T.parseStats('1,2,3,4,5,6,7,x'), null);
  assert.equal(T.parseStats('1,2,3,4,5,6,7,'), null);
});

test('P20: Unsinn im Zustand-Helfer (kein Format, das eine Karte je schrieb) – wie bisher von vorn (Absicherung)', async () => {
  const W = welt({ laufzeit: 20 });
  const { T } = W;
  W.ha.setze(PLAN, T.planSer(T.planBlank(W.jetzt())), 'anfang', { max: 255 });
  W.ha.setze(ZUSTAND, 'hallo', 'anfang', { max: 100 });
  const A = W.karte('A');
  await W.vor(5000);
  assert.equal(A.geschrieben(ZUSTAND).length, 1);
  assert.ok(um(T.parseStats(W.ha.wert(ZUSTAND)).s, 80));
});

// ---------- bekannte Grenze: Streichelzähler im Tagesplan ----------

test('Grenze: zwei Geräte streicheln im selben Augenblick – das Glück zählt beide, der Streichelzähler im Tagesplan nur eins (Absicherung)', async () => {
  const { W, T, K, stand } = await haus({ laufzeit: 30, g: 40 });
  K.A.streicheln(4);
  K.B.streicheln(5);
  // (B erlebt im selben Augenblick noch etwas: Sein Plan lautet damit anders als der von A. Lauten beide gleich,
  // erkennt die Karte das fremde Schreiben an der Kennung und zählt nach, siehe _planAgain.)
  K.B.c._planOp({ t: 'mem', d: T.pikaDay(W.jetzt()), b: 4 });
  await W.vor(60000);
  assert.ok(um(stand().g, 49), `glücklich ${stand().g}`);
  // (planRebase: Beide Änderungen sind schon unterwegs und tragen denselben Zähler, der höhere gewinnt. Bewusst so
  // gelassen.)
  const c = T.planParse(W.ha.wert(PLAN)).cute;
  assert.deepEqual([c.n, c.m], [1, 4]);
});
