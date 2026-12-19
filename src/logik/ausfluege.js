import { seedRnd } from './hilfen.js';
import { localDay } from './beschaeftigungen.js';
import { ausflugsBlock, ausflugsFenster } from './ausflugsweg.js';
import { bachZeit, bachWetter, bachGeo } from './bach.js';
import { waldZeit, waldWetter, waldGeo } from './wald.js';
import { waldseeZeit, waldseeWetter, waldseeGeo } from './waldsee.js';

export { ausflugsFenster };

// Die Dauer schließt beide Wege und einen Puffer für breite Wiesen ein.
export const AUSFLUEGE = {
  bach: { aktion: 'bachAusflug', klasse: 'am-bach', zeit: bachZeit, wetter: bachWetter, geo: bachGeo, reserve: 60000 },
  wald: { aktion: 'waldAusflug', klasse: 'im-wald', zeit: waldZeit, wetter: waldWetter, geo: waldGeo, reserve: 60000 },
  waldsee: { aktion: 'waldseeAusflug', klasse: 'am-waldsee', zeit: waldseeZeit, wetter: waldseeWetter, geo: waldseeGeo, reserve: 60000 },
};

// Alle passenden Ziele bekommen die gleiche Chance. Bei gleichem Tagesverlauf
// nehmen beide Karten denselben Weg, unabhängig von der Häufigkeit der Aufrufe.
export const ausflugsZiel = (t, licht, wx, temp, tage = {}, frei = Infinity, wind = 0) => {
  if (!ausflugsFenster(t)) return null;
  const tag = localDay(t);
  const ziele = Object.keys(AUSFLUEGE).filter((ort) => {
    const ziel = AUSFLUEGE[ort];
    return tage[ort] !== tag && frei > ziel.reserve && ziel.zeit(t) && ziel.wetter(licht, wx, temp, wind);
  });
  if (ziele.length < 2) return ziele[0] ?? null;
  return ziele[Math.floor(seedRnd('ausflugsziel', ausflugsBlock(t)) * ziele.length)];
};
