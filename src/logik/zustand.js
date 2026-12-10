// Zustand: Abbau und Gewinne, Takt der Uhr von HA, Häufchen-Takt, Text im Helfer lesen, schreiben, zusammenführen

import { clamp } from './hilfen.js';

const RATE = { s: 5, g: 4 }; // Abnahme pro Stunde (satt, glücklich)
// Im Schlaf sinken satt und glücklich nur halb so schnell (Schlafenszeit wie überall aus sleep_start/sleep_end)
const SLEEP_DECAY = 0.5;
// Uhr von HA (_clockSample): so viele Meldungen zählen, ab so viel ms Unterschied wird nachgestellt
const CLOCK_KEEP = 12;
const CLOCK_STEP = 250;
// Beim ersten hass, vor der ersten Zeitprobe: Der jüngste Stempel aller Zustände ist höchstens so alt, wie HA zuletzt
// irgendetwas gemeldet hat. Liegt er hinter der Geräteuhr um mehr als das zurück, geht die Geräteuhr grob vor.
const CLOCK_COARSE = 10 * 6e4;
const GAIN = { feed: 25, pet: 8, clean: 10 };
// Ein Stand mit dem Wortlaut des eigenen Schreibens, der laut Kennung (context.id) von einem anderen Aufruf stammt, gilt
// nur so lange nach dem Senden als fremd (siehe _echoFremd in karte/zustand.js): Später kann die Kennung auch deshalb eine
// andere sein, weil HA neu gestartet ist und den Helfer mit dem alten Wert unter neuer Kennung wiederhergestellt hat.
const ECHO_JUDGE = 15000;
// So lange gilt ein Zweifel am eigenen Stand (Tagesplan und Zustand, siehe _planBlind) höchstens weiter, nachdem HA
// wieder verbunden liefert, ohne dass ein neuer Stand kam (dann hat sich dort nichts geändert)
const PLAN_DOUBT = 10000;
// Selbst gefressen (Wiesenblume, Heu): wenig und nur bis SELF_MAX. Jedes Gerät knabbert für sich und Blumen
// wachsen alle 2,5 Min nach, ohne Grenze wäre er immer satt. Bis 0.34 lag die Grenze bei 50: Solange ein Gerät
// zusah, kam er nie unter 30 (Hunger). Jetzt hat er Hunger, wenn niemand füttert, und das Knabbern hält ihn nur über
// 15 % (hängende Ohren). Für die Pflege-Serie zählt Selbstgefressenes ohnehin nicht.
const SELF = { flower: 3, hay: 2 };
const SELF_MAX = 25;
// Häufchen: alle 80–140 Minuten Wachzeit eins, das erste 10–30 Minuten nach dem Aufwachen. Höchstens 8
// seit dem letzten Großputz (einzeln weggemachte zählen mit), die ersten 3 in der Klo-Ecke am Stein. idx:
// so viele Fälligkeiten rechnet die Karte höchstens (Bits der Maske für einzeln weggemachte Häufchen).
// live: so viele Minuten nach der Fälligkeit macht er es noch selbst vor den Augen, danach liegt es einfach da
const POOP = { every: 80, spread: 60, morning: [10, 20], max: 8, latrine: 3, idx: 24, fly: 4, live: 3 };

// Zustand im Text-Helfer: satt,zeit,glück,zeit,großputz,maske,teilputz (Zeiten in Sekunden).
// großputz = seitdem werden Häufchen gezählt, maske = einzeln weggemachte (Bit k = Häufchen k),
// teilputz = wann seit dem Großputz zum ersten Mal einzeln geputzt wurde (wird nur noch mitgeführt). Alte Werte mit 4 Feldern gelten ab dem letzten Kontakt als sauber.
const sec = (ms) => Math.floor(ms / 1000) * 1000;
const freshStats = (t = Date.now()) => {
  const now = sec(t);
  return { s: 80, st: now, g: 80, gt: now, c: now, m: 0, l: now };
};
const serialize = (st) =>
  [st.s.toFixed(1), Math.round(st.st / 1000), st.g.toFixed(1), Math.round(st.gt / 1000),
    Math.round(st.c / 1000), st.m, Math.round(st.l / 1000)].join(',');
// Mehr als sieben Zahlenfelder: das Format einer neueren Karte (sie hängt Felder an). Gelesen werden die ersten sieben,
// geschrieben wird dann nichts (siehe statsNeuer und _saveNow): Diese Karte kennte die neuen Felder nicht und schriebe
// sie weg. (Bis 0.49.3 galt so ein Text als Unsinn und wurde mit Startwerten überschrieben.)
const statsFelder = (str) => String(str ?? '').split(',').map(Number);
// (ein leeres Feld ist keine Zahl: „…,7,“ mit einem Komma am Ende ist Unsinn, kein neueres Format)
const statsNeuer = (str) => {
  const p = String(str ?? '').split(',');
  return p.length > 7 && p.every((x) => x.trim() !== '' && Number.isFinite(Number(x)));
};
const parseStats = (str) => {
  let p = statsFelder(str);
  if (p.length > 7) p = statsNeuer(str) ? p.slice(0, 7) : [];
  if ((p.length !== 4 && p.length !== 7) || p.some((n) => !Number.isFinite(n))) return null;
  const st = { s: p[0], st: p[1] * 1000, g: p[2], gt: p[3] * 1000 };
  if (p.length === 7) return { ...st, c: p[4] * 1000, m: p[5] >>> 0, l: p[6] * 1000 };
  const c = sec(Math.max(st.st, st.gt));
  return { ...st, c, m: 0, l: c };
};
// Fremden Stand (anderes Gerät) mit dem eigenen, noch nicht gesendeten zusammenführen. Grundlage ist der fremde,
// er ist der frischere. Satt/glücklich: die eigenen ungesendeten Gewinne (gain.s/g) kommen obendrauf – so geht
// weder fremdes noch eigenes Füttern/Streicheln verloren. Hat dieses Gerät geputzt (gain.c): der neuere Großputz
// gilt, beim selben zählen die Einzelputze beider Geräte (Maske ODER, Teilputz der spätere).
// decayH(t1, t2): Abbau-Stunden dazwischen (im Schlaf halb), ohne: gleichmäßig
const mergeStats = (own, other, gain, now, decayH = (t1, t2) => (t2 - t1) / 3.6e6) => {
  const out = { ...other };
  for (const k of ['s', 'g']) {
    if (!gain[k]) continue;
    const v = clamp(other[k] - decayH(other[k + 't'], now) * RATE[k], 0, 100);
    out[k] = clamp(v + gain[k], 0, 100);
    out[k + 't'] = now;
  }
  if (!gain.c) return out;
  if (own.c > other.c) Object.assign(out, { c: own.c, m: own.m, l: own.l });
  else if (own.c === other.c) Object.assign(out, { m: (own.m | other.m) >>> 0, l: Math.max(own.l, other.l) });
  return out;
};

// ---------- Abgleich zwischen Geräten, je Feld (satt, glücklich) ----------
// Ein Feld steht im Helfer als Paar: Wert mit einer Nachkommastelle, Zeit in Sekunden. Jede Eingabe gibt dem Feld ein
// neues Paar; sonst reichen die Geräte es unverändert weiter. Am Paar erkennt eine Karte darum, ob ein fremder Stand
// einen Stand dieses Felds enthält, den sie schon kennt (siehe _statsMerge in karte/zustand.js).
const feldKey = (st, k) => `${st[k].toFixed(1)}@${Math.round(st[k + 't'] / 1000)}`;
// Ein Stempel, der weiter als so in der Zukunft liegt, stammt von einer falsch gehenden Uhr: Er gilt als der älteste.
// (Mehr als CLOCK_COARSE: Um so viel kann eine Geräteuhr vor der ersten Zeitprobe unbemerkt vorgehen.)
const FELD_VORAUS = 15 * 6e4;
const feldRang = (st, k, now) => {
  const t = Math.round(st[k + 't'] / 1000);
  return t > Math.round((now + FELD_VORAUS) / 1000) ? -1 : t;
};
// Ist Feld k in a neuer als in b? Das später gestempelte, in derselben Sekunde das mit dem höheren Wert (Eingaben
// erhöhen ihn). Alle Geräte ordnen so gleich: Kennen alle dieselben Paare, behalten alle dasselbe.
const feldNeuer = (a, b, k, now) => {
  const ta = feldRang(a, k, now);
  const tb = feldRang(b, k, now);
  return ta > tb || (ta === tb && Number(a[k].toFixed(1)) > Number(b[k].toFixed(1)));
};
// Die Zeit für ein Feld, das dieses Gerät jetzt ändert: jetzt, aber nie vor der Zeit t, die es schon trägt (die Uhren
// der Geräte weichen um Bruchteile von Sekunden ab; das neue Paar soll nicht als das ältere gelten. Bleibt der Stempel,
// entscheidet der Wert, und eine Eingabe erhöht ihn.)
const feldZeit = (now, t) => (t > now && t - now <= FELD_VORAUS ? t : now);
// Notbremse: höchstens so viele Schreiben ohne eigene Eingabe (Wiederherstellen eines überschriebenen Stands) in so
// vielen ms. Danach gilt, was im Helfer steht (siehe _saveNow).
const HEIL = { max: 20, ms: 5 * 6e4 };
// Ein gleichlautender Stand mit fremder Kennung ist nur dann die gleiche Eingabe eines anderen Geräts, wenn HA ihn vor
// dem eigenen Schreiben ausgeführt hat. So viel Spiel bekommt der Vergleich der Zeiten (die Uhr von HA ist auf
// CLOCK_STEP genau geschätzt), siehe _echoVor.
const ECHO_SPIEL = 300;

export {
  statsNeuer, feldKey, feldNeuer, feldZeit, FELD_VORAUS, HEIL, ECHO_SPIEL,
  RATE, SLEEP_DECAY, CLOCK_KEEP, CLOCK_STEP, CLOCK_COARSE, GAIN, SELF, SELF_MAX, POOP, sec, freshStats, serialize, parseStats,
  mergeStats, ECHO_JUDGE, PLAN_DOUBT,
};
