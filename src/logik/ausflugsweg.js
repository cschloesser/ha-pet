// Gemeinsame Zeit und Maße für die Wege zu Fuß. Das späteste Freundestreffen
// endet nach 26 Minuten. Eine Minute vor dem nächsten Fenster ist Aufbruchsschluss.
import { FRIEND_WIN } from './besucher.js';

export const ausflugsBlock = (t) => Math.floor(t / FRIEND_WIN.win);
export const ausflugsFenster = (t) => {
  const seit = t % FRIEND_WIN.win;
  const ende = FRIEND_WIN.spread + FRIEND_WIN.stay[1] * 60000;
  return seit >= ende + 30000 && seit < FRIEND_WIN.win - 60000;
};

// 248 Einheiten Höhe wie im Zimmer. Auf hohen Karten ist oben mehr Himmel,
// die Wegpunkte links und rechts halten immer eine halbe Figur Abstand.
export const ausflugsGeo = (W, H, pW, Hs) => {
  const u = H / 248;
  const w = W / u;
  const pw = pW / u;
  return { u, w, pw, oben: (Hs - H) / u, links: pw * .46, rechts: w - pw * .46 };
};
