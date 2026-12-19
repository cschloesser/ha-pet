// Ein Ausflug in der freien Zeit zwischen Besuchen. Die Uhr gilt auf beiden Karten,
// erinnert wird nur der zuletzt angetretene Tag in der laufenden Ansicht.
import { seedRnd } from './hilfen.js';
import { ausflugsBlock, ausflugsFenster, ausflugsGeo } from './ausflugsweg.js';

const bachWetter = (licht, wx, temperatur) => (licht == null || licht >= 15)
  && temperatur >= 12 && temperatur <= 26
  && !(wx.wet || wx.snow || wx.snowcover || wx.hail || wx.windy || wx.storm || wx.shelter || wx.flash || wx.fog);

// Vor dem Abendfenster des Igels. Die bisherigen Bootstermine bleiben erhalten.
const bachZeit = (t) => {
  const h = new Date(t).getHours();
  return h >= 10 && h < 16 && ausflugsFenster(t) && seedRnd('holzboot', ausflugsBlock(t)) < 0.28;
};

// 248 Einheiten Höhe wie im Zimmer. Die Bucht ist von der Wiese aus zu Fuß
// erreichbar. Der Mast kommt vor der Nase zum Stehen, auch bei maximaler Figurgröße.
const bachGeo = (W, H, pW, Hs = H) => {
  const g = ausflugsGeo(W, H, pW, Hs);
  const { w, pw } = g;
  const ab = Math.max(0.22 * w, 0.63 * pw);
  const an = w * 0.835 - pw * 0.27;
  const mast = pw * 0.27;
  return { ...g, ab, an, mast, weg: 162 };
};

// Erst ein Stück vom Ufer weg. In der Bucht wird die Strömung langsamer.
// f ist die Zeit seit dem Ablegen als Anteil der gesamten Fahrt.
const BACH_FAHRZEIT = 13200;
const bachKurs = (g, f) => {
  const a = (x, y) => ({
    x: (g.ab + g.mast + (g.an - g.ab) * x) * g.u,
    y: y * g.u,
  });
  const x = f + 0.055 * Math.sin((f - 0.5) * 2 * Math.PI) + 0.12 * f * (1 - f);
  return a(x, 183 + 23 * Math.sin(f * Math.PI) + 3 * Math.sin(f * 3 * Math.PI));
};

export { bachWetter, bachZeit, bachGeo, bachKurs, BACH_FAHRZEIT };
