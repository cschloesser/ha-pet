// Ein ruhiger Zwischenakt in der Stube, ohne zusätzlichen Eintrag im Tagesplan.
// Pro 90 Minuten gehört ein Halbstundenfenster den Regentropfen. Es kann nur
// drankommen, wenn der Raum ohnehin offen ist.
import { clamp, seedRnd } from './hilfen.js';

const regenFenster = (zeit) => {
  const k = Math.floor(zeit / 1800000);
  return k % 3 === Math.floor(3 * seedRnd('scheibe', Math.floor(k / 3))) ? k : null;
};

const GLAS = { frei: 10400, zusammen: 12400, ablauf: 14400, ende: 16900 };
const weich = (t, a, b) => {
  const f = clamp((t - a) / (b - a), 0, 1);
  return f * f * (3 - 2 * f);
};
const vonBis = (a, b, t) => a + t * (b - a);

// Die innere Scheibe misst 36 × 36 Einheiten. Ein Tropfen klebt zwischendurch
// am Glas. Auf Klopfen löst sich der langsamere und schlägt eine neue Bahn ein.
// Die Zeitpunkte des Zusammenlaufens und des Endes sind für beide Wege gleich.
const tropfenBild = (ms, tipp = null, ruhig = false) => {
  const t = ruhig ? (ms < GLAS.zusammen ? 3200 : GLAS.ablauf) : ms;
  const klopf = tipp != null;
  const ab = klopf ? tipp : GLAS.frei;
  const weg = Math.min(ab, t);
  const links = weich(weg, 450, 3200) * 0.66 + weich(weg, 5100, 8700) * 0.34;
  const rechts = weich(weg, 900, 4100) * 0.32 + weich(weg, 6200, GLAS.frei) * 0.68;
  const zum = weich(t, ab, GLAS.zusammen);
  const bogen = klopf ? Math.sin(Math.PI * zum) : 0;
  const da = t >= GLAS.zusammen;
  const x = klopf ? 19 : 14;
  const y = klopf ? Math.max(20, 10 + 16 * links) : 26;
  const fall = weich(t, GLAS.ablauf, GLAS.ende - 150);
  return {
    a: [vonBis(11 + 2 * links, x, zum) - bogen * 3, vonBis(8 + 16 * links, y, zum)],
    b: [vonBis(24 - 1.5 * rechts, x, zum) + bogen * 2, vonBis(7 + 8.5 * rechts, y, zum) - bogen * 1.4],
    gross: [x + 3 * fall, vonBis(y, 43, fall)],
    da, herz: da && klopf,
    ein: ruhig ? 1 : weich(t, 0, 800),
    puls: ruhig ? 1 : 1 + 0.12 * Math.sin(Math.PI * weich(t, GLAS.zusammen, GLAS.zusammen + 650)),
  };
};

export { GLAS, regenFenster, tropfenBild };
