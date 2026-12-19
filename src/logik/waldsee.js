// An einem ruhigen Vormittag oder Nachmittag ist das Wasser glatt genug.
// Ohne Wetterquelle gelten die normalen Annahmen der Karte (trocken, windstill).
import { seedRnd } from './hilfen.js';
import { ausflugsBlock, ausflugsFenster, ausflugsGeo } from './ausflugsweg.js';

// Pro Besuch genau eine Überraschung. Beim nächsten Mal haben die vier
// anderen dieselbe Chance, unabhängig von Wetter und Tippentscheidung.
export const SEE_VARIANTEN = ['verkehrt', 'niesen', 'grummeln', 'seerose', 'flaschenpost'];
export const seeVariante = (letzte, r) => {
  const auswahl = SEE_VARIANTEN.filter((k) => k !== letzte);
  return auswahl[Math.floor(r * auswahl.length)];
};

export const waldseeWetter = (licht, wx, temp, wind = 0) => (licht == null || licht >= 8)
  && (temp == null || temp >= 4) && wind <= 5
  && !(wx.wet || wx.snow || wx.snowcover || wx.hail || wx.windy || wx.storm || wx.shelter || wx.flash || wx.fog);

export const waldseeZeit = (t) => {
  const h = new Date(t).getHours();
  return h >= 9 && h < 16 && ausflugsFenster(t) && seedRnd('waldsee', ausflugsBlock(t)) < .28;
};

// Pika steht mit den Vorderpfoten kurz vor der letzten Bohle. Die
// Spiegelung beginnt unter der Stegkante. Rechts davon taucht sie auf.
export const waldseeGeo = (W, H, pW, Hs = H, jahreszeit = 'summer') => {
  const g = ausflugsGeo(W, H, pW, Hs);
  const platz = g.w * .46;
  return { ...g, weg: 140, platz, kante: platz + g.pw * .355, spiegel: 164, jahreszeit };
};
