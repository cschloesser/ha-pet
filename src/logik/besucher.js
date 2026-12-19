// Besucher und Pino: Fenster und Fristen der Besuche (Vögelchen, Maus, Frosch, Schnecke); Pino: Größe, Besuchsplan,
// gemeinsame Spiele, Zustandsklassen

// Besucher: Die Uhr ist in feste Fenster geteilt (win, ms). In jedem Fenster kommt mit Wahrscheinlichkeit p
// höchstens ein Besuch, sein Start liegt in den ersten win − room ms (room: Platz für den Besuch selbst, damit
// er vor dem nächsten Fenster vorbei ist). Mittlerer Abstand win / p wie früher: Vögelchen 3–7 Min Pause +
// ~35 s Besuch ≈ 5,6 Min, Maus 2–5 Min + ~15–25 s ≈ 4,4 Min. Alles aus seedRnd, also auf allen Geräten gleich.
// Frosch und Schnecke kommen nur bei Regen (_critterWeather): der Frosch im Mittel alle 5,7 Min für ~20–35 s,
// die Schnecke alle 10 Min für ~40–70 s.
// Ein milder Abend. Das späteste Freundfenster endet nach 26 Minuten.
// In den letzten knapp vier Minuten bleibt Zeit für den Igel aus dem Bilderbuch.
const IGEL = {
  rascheln: 1150, tapsen: 2750, da: 6650, blatt: 25800, tschuss: 32300, heim: 34400,
  ende: 40200, einstieg: 34000, flug: 4750, nase: 1650, niesen: 2660,
};
const igelAbend = (zeit, sonne, jahreszeit, wx, temperatur) => {
  const h = new Date(zeit).getHours();
  return jahreszeit !== 'winter' && h >= 16 && h < 23
    && (sonne == null ? h >= 18 && h < 21 : sonne <= 20 && sonne >= -7)
    && temperatur >= 12 && temperatur <= 26
    && !(wx.wet || wx.storm || wx.shelter || wx.snow || wx.snowcover || wx.windy || wx.hail);
};

// Ein Rotkehlchen am Stein kann bei Frost mit Pika singen. Der Besuch
// bekommt dafür weder ein neues Zeitfenster noch eine längere Dauer.
const frostTag = (wx, licht) => !!(wx.cold || wx.snowcover) && (licht == null || licht > 3)
  && !(wx.wet || wx.storm || wx.shelter || wx.windy || wx.hail || wx.fog);

const CRIT = {
  bird: { win: 240000, p: 0.72, room: 60000 }, mouse: { win: 180000, p: 0.69, room: 50000 },
  frog: { win: 240000, p: 0.7, room: 70000 }, snail: { win: 420000, p: 0.7, room: 120000 },
  igel: { win: 30 * 60000, p: 0.36, ab: 26 * 60000 + 10000, room: 55000 },
};
const CRIT_KINDS = Object.keys(CRIT);
const CRIT_LATE = 20000; // so lange nach dem Start kommt ein Besuch mindestens noch, danach wird er übersprungen
// Länger, wenn der Besuch selbst länger dauert: Ein Gerät, das mittendrin dazukommt (Bildschirm an, kurz
// weggescrollt), zeigt ihn für den Rest. Höchstens CRIT_BACK zurück wird nach einem laufenden Besuch gesucht.
const CRIT_BACK = 45000;
const critJoin = (kind, pk) => Math.max(CRIT_LATE, kind === 'igel' ? IGEL.einstieg : kind === 'bird' ? pk.stay - 5000 : kind === 'frog' ? pk.stay - 3000
  : kind === 'snail' ? 30000 : 0);

// Pino ist 0,85-mal so groß wie der Pika, ingwerfarben, mit hellem Fleck auf der Stirn und türkisem Halstuch
// (so ist er auch auf dem kleinen Tablet gleich zu erkennen).
const FRIEND_SCALE = 0.85;
// Ab 0.41 kommt nicht immer Pino: In jedem Besuchsfenster kommt einer der Freunde, Pino am häufigsten (w: Anteil).
// Gewählt wird aus der Uhr (seedRnd('friend', fenster, 4), friendKind), also auf allen Geräten derselbe. name: fester
// Name (Pinos kommt aus friend_name), scale: Größe gegenüber dem Pika. Die Schlüssel sind zugleich Bits in MEM_BITS
// (Tagebuch, Chronik).
const FRIENDS = {
  pino: { scale: FRIEND_SCALE, w: 0.4 },
  kirby: { name: 'Kirby', scale: 0.92, w: 0.2 },
  rufus: { name: 'Rufus', scale: 0.7, w: 0.2 },
  katzumi: { name: 'Katzumi', scale: 0.5, w: 0.2 },
};
const FRIEND_KEYS = Object.keys(FRIENDS);
const friendKind = (u) => {
  let a = 0;
  for (const k of FRIEND_KEYS) if (u < (a += FRIENDS[k].w)) return k;
  return 'pino';
};
// Besuchsplan wie bei Vögelchen und Maus aus der Uhr: 30-Minuten-Fenster, in jedem ein Besuch (p 1), Start in den
// ersten 20 Minuten, Dauer 3–6 Minuten (spread + Dauer < Fenster), Seite links/rechts – alles aus
// seedRnd('friend', fenster, n). Bis 0.14 waren es 45-Minuten-Fenster mit 1,5–4 Minuten: kaum je zu sehen.
const FRIEND_WIN = { win: 30 * 6e4, p: 1, spread: 20 * 6e4, stay: [3, 6] };
// Besuch im Raum (seit 0.55, nur wo es den Raum gibt): Ein Besuch, der draußen ausfiele, weil es regnet oder dunkel
// ist, findet im Bau statt. bad: was gegen den Besuch draußen spricht (Bits aus _friendBad: 1 Schlaf, 2 Regen, 4 nicht
// Tag, 8 Urlaub); spricht noch etwas anderes dagegen, fällt er aus wie bisher. Bei Regen immer; im Dunkeln und trocken
// in jedem zweiten Fenster (u: seedRnd('friend', fenster, 7), also auf allen Geräten dasselbe). Gemessen am Verlauf vom
// 3. bis 13.12.2026: Wegen Regen fielen 70 von 266 Fenstern aus, wegen Dunkelheit 83 (jeden Abend zehn bis zwölf).
const FRIEND_DRIN = 2 | 4;
const friendDrin = (bad, raum, u) => !!raum && bad > 0 && !(bad & ~FRIEND_DRIN) && (!!(bad & 2) || u < 0.5);
// So lange vor dem Ende des Besuchs beginnen die beiden kein neues Spiel mehr (ms). Die meisten Spiele sind dann
// vorbei, wenn Pino geht; ein längeres (Zusammensitzen, Fangen auf breiten Karten) bricht der Abschied ab.
const FRIEND_LAST = 25000;
// Die eigenen Spiele sind nur auf der Wiese und nur mit diesem Gast möglich.
const FRIEND_GAMES = {
  pino: ['berryFriend', 'mailFriend'],
  kirby: ['rollFriend'],
  rufus: ['fetchFriend', 'shakeFriend', 'treasureFriend'],
  katzumi: ['pounceFriend', 'boxFriend'],
};
// Auch für den Start aus der Vorschau und den Abbruch beim Abschied gilt
// dieselbe Zuordnung. Ein Spielname kommt in genau einer Liste vor.
const FRIEND_OWNER = new Map(Object.entries(FRIEND_GAMES).flatMap(([kind, games]) => games.map((game) => [game, kind])));
// Bis zum ersten eigenen Spiel des Besuchs wiegen sie zusammen mehr als Fangen (7), danach etwa so viel
// wie ein gemeinsames Spiel. Weitere Spiele teilen sich dieses Gewicht. Das letzte setzt einmal aus.
const FRIEND_GAME_W = { first: 12, again: 4.5 };
const friendGameWeights = (games = [], last, sig, wet) => {
  const n = games.filter((game) => game !== last).length;
  const total = wet ? 1 : sig ? FRIEND_GAME_W.again : FRIEND_GAME_W.first;
  const weight = n ? total / n : 0;
  return games.map((game) => [game === last ? 0 : weight, game]);
};
// Gemeinsame Spiele (Aktionen des Pikas). Solange eine läuft, steuert sie auch Pino.
const FRIEND_ACTS = new Set(['greetFriend', 'chaseFriend', 'sitWithFriend', 'rockWithFriend', 'nibbleWithFriend', 'squeakDuet', 'jamFriend',
  ...FRIEND_OWNER.keys()]);
// Pinos eigener Ablauf gibt die Kontrolle ab (gemeinsames Spiel, Streicheln, Abschied)
const FRIEND_YIELD = { friendYield: true };
// Zustandsklassen an Pino, die beim Übergeben der Kontrolle zurückgesetzt werden
// (ab 0.44 dazu die Haltungen der eigenen Spiele: carry trägt etwas im Maul, fdash rennt mit fliegenden Ohren, kwig
// wackelt vor dem Sprung, kroll kullert, crosseye ist schwindlig, lean schunkelt)
const FRIEND_CLS = [
  'walking', 'groom', 'eating', 'look-f', 'look-b', 'look-up', 'calling', 'crouch', 'happy', 'nuzzle', 'wiggle',
  'carry', 'fdash', 'kwig', 'kroll', 'crosseye', 'lean',
  'beere-teilen', 'beere-rot', 'beere-greift', 'beere-schiebt', 'beere-schaut', 'beere-leckt',
];

export {
  IGEL, igelAbend, frostTag,
  CRIT, CRIT_KINDS, CRIT_BACK, critJoin, FRIEND_SCALE, FRIENDS, FRIEND_KEYS, friendKind, FRIEND_WIN, FRIEND_DRIN, friendDrin, FRIEND_LAST,
  FRIEND_GAMES, FRIEND_OWNER, FRIEND_GAME_W, friendGameWeights, FRIEND_ACTS, FRIEND_YIELD, FRIEND_CLS,
};
