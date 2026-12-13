// Nahaufnahme mit Anlass (seit 0.54): wann er zum Wiedersehen an den Kartenrand kommt. Reine Regeln; die Bewegungen
// stehen in src/grafik/schuechtern.js, der Ablauf in src/karte/momente.js.

// So lange muss die Karte auf diesem Gerät nicht zu sehen gewesen sein (Bildschirm aus, App zu, andere Ansicht).
// Gemessen am Verlauf der beiden Tablets vom 3. bis 13.12.2026: ohne Schwelle ginge der Bildschirm im Eingang 20- bis
// 50-mal am Tag an, ab 30 Minuten bleiben etwa drei Wiedersehen am Tag, ab 60 Minuten knapp eins.
const NAH_PAUSE = 30 * 6e4;
// Das große Wiedersehen (_reunite: in die Mitte rennen, springen) gibt es wie bisher ab drei Stunden, und nur, wenn die
// Seite so lange geladen blieb: Der gespeicherte Zeitstempel (seenGap) zählt dafür nicht, sonst gäbe es das auf dem
// Handy bei fast jedem Öffnen der App.
const NAH_GROSS = 3 * 36e5;

// Pause (ms) aus dem gespeicherten Zeitstempel „zuletzt zu sehen“ (localStorage, je Gerät): für eine frisch geladene
// Seite, die ihre eigene Pause nicht kennt. Fehlt er, ist er unlesbar oder liegt er in der Zukunft: keine Pause.
const seenGap = (roh, now) => {
  const t = Number(roh);
  return roh != null && roh !== '' && Number.isFinite(t) && t > 0 && t <= now ? now - t : 0;
};

// Wiedersehen am Kartenrand? pause: wie lange die Karte hier nicht zu sehen war (ms). lage: was dagegen spricht:
// nass (Regen: Er hält das Blatt in der Pfote), sturm, freund (Besuch), raum (Bau von innen), oben (auf dem Stein
// oder in der Hängematte). Dann winkt er wie bisher.
const wiederFaellig = (pause, lage = {}) => pause >= NAH_PAUSE
  && !lage.nass && !lage.sturm && !lage.freund && !lage.raum && !lage.oben;

export { NAH_PAUSE, NAH_GROSS, seenGap, wiederFaellig };
