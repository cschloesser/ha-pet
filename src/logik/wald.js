import { seedRnd } from './hilfen.js';
import { ausflugsBlock, ausflugsFenster, ausflugsGeo } from './ausflugsweg.js';

// Der Specht ist schon morgens zu hören. Auch im Winter ist ein Besuch
// möglich, solange der Weg frei ist. Dafür braucht es keinen Temperatursensor.
export const waldWetter = (licht, wx) => (licht == null || licht >= 5)
  && !(wx.wet || wx.snow || wx.snowcover || wx.hail || wx.windy || wx.storm || wx.shelter || wx.flash || wx.fog);

export const waldZeit = (t) => {
  const h = new Date(t).getHours();
  return h >= 8 && h < 16 && ausflugsFenster(t) && seedRnd('specht', ausflugsBlock(t)) < .28;
};

export const waldGeo = (W, H, pW, Hs = H, jahreszeit = 'summer') => {
  const g = ausflugsGeo(W, H, pW, Hs);
  const stamm = Math.min(g.w * .72, g.w - 100);
  // Das vordere Pfötchen erreicht beim Klopfen x=116 in der 120er Figur.
  // Wie am Bach ist er auf dem leicht erhöhten Weg 90 % groß (_setX).
  const platz = stamm - 56 / 120 * g.pw * .9;
  const halt = Math.min(g.w * .43, platz - g.pw * .78);
  return { ...g, weg: 196, stamm, platz, halt: Math.max(g.links, halt), jahreszeit };
};

// Pausen bis zum nächsten Schlag (ms). Den letzten Schlag lässt Pika ausklingen.
export const WALD_RUF = [340, 640, 480];
export const WALD_ANTWORT = [320, 320, 620, 480];
