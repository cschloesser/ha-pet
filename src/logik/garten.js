// Ein Beet. Nur die Entscheidungen bleiben im Speicher. Wie weit die Pflanze gewachsen ist,
// hängt allein vom Abstand zur Aussaat ab, auch an der 4-Uhr-Grenze und im Urlaub.
import { hasKey } from './hilfen.js';
import { pikaDay } from './tagesplan.js';

const H = 36e5;
const SORTEN = {
  erdbeere: { keim: 6 * H, bluete: 24 * H, reif: 48 * H },
};
const SCHRITTE = ['saat', 'ernte', 'glas'];
const PORTIONEN = 4;

export const gardenRipeAt = (beet) => beet ? beet.saat + SORTEN[beet.sorte].reif : null;

export const gardenStage = (beet, jetzt) => {
  if (!beet) return 'leer';
  if (beet.schritt !== 'saat') return beet.schritt;
  const alter = jetzt - beet.saat;
  const { keim, bluete, reif } = SORTEN[beet.sorte];
  return alter >= reif ? 'reif' : alter >= bluete ? 'bluete' : alter >= keim ? 'keim' : 'saat';
};

// Bei alten Ständen gab es nur direkt nach dem Kochen ein (volles) Glas.
// Inzwischen behält Pika seinen Vorrat auch während der nächsten Aussaat.
export const gardenPortions = (beet) => beet?.portionen ?? (beet?.schritt === 'glas' ? PORTIONEN : 0);

// Pro Pika-Tag ein Frühstück und einmal teilen, auch nach einem Neuladen. Wann
// Zeit für ein Frühstück oder ein Besuch ist, entscheidet die Lebensschleife.
export const gardenMayEat = (beet, aktion, jetzt) => gardenPortions(beet) > 0
  && (aktion === 'fruehstueck' || aktion === 'teilen') && pikaDay(jetzt) > (beet[aktion] ?? -Infinity);

// Für die nächste freie Pause. Frische Saat wurde schon angegossen. Nach dem
// Kochen ist das Beet ab der 72. Stunde frei, unabhängig vom Vorrat im Glas.
export const gardenDue = (beet, jetzt) => {
  const stufe = gardenStage(beet, jetzt);
  if (stufe === 'glas') return jetzt >= gardenRipeAt(beet) + 24 * H;
  if (stufe === 'saat') return jetzt >= beet.saat + H;
  return true;
};

// Nach einem Abbruch führt der gespeicherte Schritt wieder ins Rezept.
// Ist der Korb schon voll, beginnt der nächste Besuch direkt am Topf.
export const gardenWork = (stufe) => {
  if (stufe === 'leer' || stufe === 'glas') return ['saeen', 'giessen'];
  if (stufe === 'reif') return ['ernten', 'kochen'];
  if (stufe === 'ernte') return ['kochen'];
  return ['giessen'];
};

// 1|laufende Nummer der Aussaat|Sorte|Saatzeit (ms)|letzter Schritt
// 2|Nummer|Sorte|Saatzeit|glas|Rest|Frühstückstag|Tag des Teilens
// 3|Nummer|Sorte|Saatzeit|saat oder ernte|Rest|Frühstückstag|Tag des Teilens
// Nummer und Saatzeit ab v2 zur Basis 36. So bleiben auch 16-stellige Werte
// samt beiden Tagen unter 64 Zeichen. Alte Karten lassen v3 unangetastet.
export const gardenSer = (beet) => {
  if (!beet) return '';
  const { id, sorte, saat, schritt, portionen, fruehstueck, teilen } = beet;
  if (portionen == null) return `1|${id}|${sorte}|${saat}|${schritt}`;
  const version = schritt === 'glas' ? 2 : 3;
  return `${version}|${id.toString(36)}|${sorte}|${saat.toString(36)}|${schritt}|${portionen}|${fruehstueck ?? ''}|${teilen ?? ''}`;
};

// Leerer Text ist ein leeres Beet (null). Alles Unbekannte bleibt unangetastet (undefined).
export const gardenParse = (text) => {
  if (text === '') return null;
  if (typeof text !== 'string' || text.length > 64) return undefined;
  const [version, nr, sorte, zeit, schritt, rest, frueh, gast] = text.split('|');
  const mitVorrat = version === '2' || version === '3';
  const zahl = (v) => mitVorrat ? parseInt(v, 36) : Number(v);
  const beet = { id: zahl(nr), sorte, saat: zahl(zeit), schritt };
  if (mitVorrat) {
    if (!/^[0-4]$/.test(rest)) return undefined;
    beet.portionen = Number(rest);
    for (const [k, tag] of [['fruehstueck', frueh], ['teilen', gast]]) {
      if (tag === '') continue;
      if (!Number.isInteger(Number(tag)) || Number(tag) < -1 || Number(tag) > 100000000) return undefined;
      beet[k] = Number(tag);
    }
  }
  if (!Number.isSafeInteger(beet.id) || beet.id < 1 || !Number.isSafeInteger(beet.saat) || beet.saat < 0
    || !hasKey(SORTEN, sorte) || !SCHRITTE.includes(schritt) || gardenSer(beet) !== text) return undefined;
  return beet;
};

// Beim Aufbruch merken, zu welcher Aussaat die Arbeit gehört. Zwei Geräte, die gleichzeitig pflücken,
// schreiben genau denselben Text. Dieselbe Ernte ergibt immer genau ein Glas.
export const gardenApply = (beet, aktion, id, jetzt, vorherigePortionen, vorherigerSchritt) => {
  if (beet === undefined || id !== (beet?.id ?? null) || !Number.isSafeInteger(Math.floor(jetzt)) || jetzt < 0) return beet;
  const stufe = gardenStage(beet, jetzt);
  if (aktion === 'saeen' && (stufe === 'leer' || stufe === 'glas') && gardenDue(beet, jetzt) && id !== Number.MAX_SAFE_INTEGER) {
    const neu = { ...beet, id: (id ?? 0) + 1, sorte: 'erdbeere', saat: Math.floor(jetzt), schritt: 'saat' };
    if (beet) neu.portionen = gardenPortions(beet);
    return neu;
  }
  if (aktion === 'ernten' && stufe === 'reif') return { ...beet, schritt: 'ernte' };
  if (aktion === 'kochen' && stufe === 'ernte') return { ...beet, schritt: 'glas', portionen: PORTIONEN };
  // Saat und Ernte nutzen dasselbe Glas. Beim Kochen kann ein volles Glas
  // durch ein volles ersetzt werden. Dann reicht der Füllstand allein nicht.
  const gleichesGlas = vorherigerSchritt == null || (vorherigerSchritt === 'glas') === (stufe === 'glas');
  if (gleichesGlas && vorherigePortionen === gardenPortions(beet) && gardenMayEat(beet, aktion, jetzt)) {
    return { ...beet, portionen: vorherigePortionen - 1, [aktion]: pikaDay(jetzt) };
  }
  return beet;
};

// Erst zählt die Nummer, dann der abgeschlossene Schritt. Bei zwei gleichzeitigen Aussaaten
// derselben Nummer und desselben Schritts behalten beide Geräte den früheren Saatzeitpunkt.
export const gardenAhead = (a, b) => {
  if (!a || !b || a.id !== b.id) return (a?.id ?? 0) > (b?.id ?? 0);
  if (a.schritt !== b.schritt) return SCHRITTE.indexOf(a.schritt) > SCHRITTE.indexOf(b.schritt);
  if (a.portionen != null || b.portionen != null) {
    if (a.schritt !== 'glas' && (a.portionen == null || b.portionen == null)) return a.portionen != null;
    // Ein spätes Echo darf das Glas nicht wieder auffüllen. Zwei Geräte, die
    // über dieselbe Portion entscheiden, behalten beide dieselbe Entnahme.
    if (gardenPortions(a) !== gardenPortions(b)) return gardenPortions(a) < gardenPortions(b);
    if (a.portionen !== b.portionen) return a.portionen != null;
    for (const k of ['fruehstueck', 'teilen']) {
      if (a[k] !== b[k]) return (a[k] ?? -Infinity) > (b[k] ?? -Infinity);
    }
  }
  return a.saat < b.saat;
};

// Bei zwei gleichzeitigen Aktionen kann ein Gerät weiter mit dem Beet sein,
// das andere mit dem Frühstück. Bis zum Kochen gehört der Vorrat zur vorigen
// Aussaat. Danach gelten die Tage weiter, die alte Menge aber nicht mehr.
const jahrgang = (beet) => beet.schritt === 'glas' ? beet.id : beet.id - 1;
export const gardenMerge = (a, b) => {
  const [neu, alt] = gardenAhead(a, b) ? [a, b] : [b, a];
  if (!alt || (alt.portionen == null && alt.schritt !== 'glas')) return neu;
  const gleich = jahrgang(neu) === jahrgang(alt);
  if (!gleich && neu.id !== alt.id) return neu;
  const stand = { ...neu };
  if (gleich && (gardenPortions(alt) < gardenPortions(neu) || (neu.portionen == null && neu.schritt !== 'glas'))) {
    stand.portionen = gardenPortions(alt);
  }
  for (const k of ['fruehstueck', 'teilen']) {
    if (alt[k] > (neu[k] ?? -Infinity)) {
      stand[k] = alt[k];
      stand.portionen ??= gardenPortions(neu);
    }
  }
  return stand;
};
