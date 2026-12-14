// Lokale Modellrechnung: node dev/igel-abende.mjs nach dem Build. Keine echten Verläufe.
// Zehn Wochen Sommer bis Herbst. Ein Blick zählt ab vier Sekunden sichtbarem Besuch.
// Die Sonne ist zwischen dem berechneten Auf- und Untergang vereinfacht ein Sinusbogen.
// Alle Zeiten, das Wetter und die Einschaltdauern sind reproduzierbare Annahmen.
import assert from 'node:assert/strict';
import { welt } from '../test/welt.mjs';
import { seedRnd } from '../src/logik/hilfen.js';
import { sunTimes } from '../src/logik/himmel.js';
import { IGEL, critJoin } from '../src/logik/besucher.js';

process.env.TZ = 'Europe/Berlin';
const W = welt();
const ort = { latitude: 50.06, longitude: 8.69 };
let jetzt;
const karte = () => {
  const c = new W.T.PikaPetCard();
  c._hass = { config: ort };
  c._cfg = { sleep_start: 'sunset', sleep_end: 'sunrise' };
  c._haNow = () => jetzt;
  c._urlaubOn = () => false;
  return c;
};
const [A, B] = [karte(), karte()];
const zaehler = { tage: 70, trockenUndMild: 0, abende: 0, termine: 0, gesehenA: 0, gesehenB: 0, gesehen: 0, spaet: 0, aufBeiden: 0 };
const laeufe = 100;
const verteilung = Array(laeufe).fill(0);
const blicke = (tag, profil, lauf, von, bis) => {
  const r = (i) => seedRnd('Sichtzeit', tag, profil, lauf, i);
  const anzahl = (profil ? 10 : 20) + Math.floor(r(0) * 31);
  const abend = Math.max(von, new Date(von).setHours(17, 0, 0, 0));
  return Array.from({ length: anzahl }, (_, n) => {
    // Ein Drittel der Einschaltungen ab 17 Uhr, der Rest verteilt auf die ganze Wachzeit.
    const anfang = r(n * 3 + 1) < 1 / 3 ? abend : von;
    const an = anfang + r(n * 3 + 2) * (bis - anfang);
    return [an, Math.min(bis, an + 20000 + r(n * 3 + 3) * 80000)];
  }).sort((a, b) => a[0] - b[0]);
};
const gesehen = (fenster, at) => fenster.find(([an, aus]) => an - at <= critJoin('igel', {})
  && Math.min(aus, at + IGEL.ende) - Math.max(an, at + IGEL.rascheln) >= 4000);

for (let d = 0; d < zaehler.tage; d++) {
  const tag = new Date(2026, 6, 27 + d, 12);
  const [auf, bett] = A._wakeDay(tag);
  const { rise, set } = sunTimes(tag, ort.latitude, ort.longitude);
  const r = (n) => seedRnd('Abendwetter', d, n);
  const wet = r(1) < 0.26;
  const windy = r(2) < 0.09;
  const temp = Math.round(14 + r(3) * 13 - d * 0.09);
  if (!wet && !windy && temp >= 12 && temp <= 26) zaehler.trockenUndMild++;
  let n = 0;
  let nach = auf - 1;
  for (;;) {
    const { at, pick } = A._critNext('igel', auf, nach);
    if (at >= bett) break;
    nach = at;
    jetzt = at;
    A._wx = { wet, windy };
    A._wxRaw = { temp };
    A._elev = (60 - d * 0.32) * Math.sin(Math.PI * (at - rise) / (set - rise));
    if (!A._igelZeit()) continue;
    assert.ok(A._friendSchedule().nextInMs > IGEL.ende, 'kein Überlappen mit Freunden');
    const quer = B._critNext('igel', at + 17000);
    assert.deepEqual(quer.pick, pick, 'zwei Geräte und Einstieg 17 s später');
    assert.equal(quer.at, at);
    n++;
    zaehler.termine++;
    for (let lauf = 0; lauf < laeufe; lauf++) {
      const [a, b] = [0, 1].map((p) => gesehen(blicke(d, p, lauf, auf, bett), at));
      if (a) zaehler.gesehenA++;
      if (b) zaehler.gesehenB++;
      if (!a && !b) continue;
      zaehler.gesehen++;
      verteilung[lauf]++;
      if (a && b) zaehler.aufBeiden++; // derselbe Besuch, die Einschaltzeiten müssen sich nicht überschneiden
      if (Math.min(a?.[0] ?? Infinity, b?.[0] ?? Infinity) > at) zaehler.spaet++;
    }
  }
  if (n) zaehler.abende++;
}
verteilung.sort((a, b) => a - b);
console.log('27.07. bis 04.10.2026, Sonnenaufgang bis Sonnenuntergang, 100 simulierte Nutzungsprofile');
console.log(JSON.stringify({ ...zaehler, laeufe, imMittelProWoche: zaehler.gesehen / laeufe / 10,
  sichtbareBesucheInZehnWochen: { p10: verteilung[10], median: verteilung[50], p90: verteilung[90] } }, null, 2));
console.log('Sichtbarkeit ist eine Obergrenze. Eine offene Raumansicht und tatsächlich hingesehene Sekunden sind nicht modelliert.');
