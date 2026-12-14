// Ein Ausflug in der freien Zeit zwischen Besuchen. Die Uhr gilt auf beiden Karten,
// erinnert wird nur der zuletzt angetretene Tag in der laufenden Ansicht.
import { seedRnd } from './hilfen.js';

const bachWetter = (licht, wx, temperatur) => (licht == null || licht >= 15)
  && temperatur >= 12 && temperatur <= 26
  && !(wx.wet || wx.snow || wx.snowcover || wx.hail || wx.windy || wx.storm || wx.shelter || wx.flash || wx.fog);

// Nur vor dem Abendfenster des Igels. Die letzten 3½ Minuten jeder halben Stunde
// gehören keinem Freund mehr. Mindestens eine Minute bis zum nächsten Besuch lassen.
const bachZeit = (t) => {
  const block = 30 * 60000;
  const h = new Date(t).getHours();
  return h >= 10 && h < 16 && t % block >= 26.5 * 60000 && t % block < 29 * 60000
    && seedRnd('holzboot', Math.floor(t / block)) < 0.28;
};

// 248 Einheiten Höhe wie im Zimmer. Die Bucht ist von der Wiese aus zu Fuß
// erreichbar. Der Mast kommt vor der Nase zum Stehen, auch bei maximaler Figurgröße.
const bachGeo = (W, H, pW, Hs = H) => {
  const u = H / 248;
  const w = W / u;
  const pw = pW / u;
  const ab = Math.max(0.22 * w, 0.63 * pw);
  const an = w * 0.835 - pw * 0.27;
  const mast = pw * 0.27;
  return { u, w, oben: (Hs - H) / u, pw, ab, an, mast, links: pw * 0.46, rechts: w - pw * 0.46, weg: 162 };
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
