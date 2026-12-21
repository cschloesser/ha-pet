// Einstellungen: Vorgaben der Konfiguration, Texte des Editors, Bildschirm-Erkennung, Spur der Tiefe

// screen_entity gehört zu einem Gerät (dem Kiosk-Tablet), dasselbe Dashboard öffnen aber auch andere. Ein Rechner mit
// Maus ist sicher nicht dieser Bildschirm, Fully Kiosk mit JS-Schnittstelle dagegen schon.
const screenElsewhere = () => typeof window.fully === 'undefined'
  && !!window.matchMedia?.('(pointer: fine) and (hover: hover)').matches;
const WAKE_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart'];

// Tiefe (depth, seit 0.44 Standard): hintere Spur liegt LANE_DY × Kartenhöhe über der Bodenlinie, Pika dort um LANE_S kleiner
const LANE_DY = 0.075;
const LANE_S = 0.8;

const DEFAULTS = {
  name: 'Pika',
  entity: null,
  // Tagesplan (Vorrat, Frühsport, Verlauf der Beschäftigungen) für alle Geräte gemeinsam; ohne: je Gerät
  plan_entity: null,
  // Das Beet wächst unabhängig vom Tagesplan. Ohne eigenen Helfer bleibt es im Browser.
  garden: true,
  garden_entity: null,
  // Chronik: To-do-Liste von HA als Langzeitgedächtnis, je Pika-Tag ein Eintrag mit der Tagesbilanz (siehe
  // src/logik/chronik.js). Nur mit beiden Helfern; ohne: keine Chronik, kein Aufruf an HA
  chronicle_entity: null,
  sleep_start: 'sunset',
  sleep_end: 'sunrise',
  sun_entity: 'sun.sun',
  weather_entity: 'weather.forecast_home',
  // Niederschlag in mm/h: Meldet das Wetter "rainy" bei weniger als rain_min, ist es nur bewölkt
  precip_entity: null,
  rain_min: 0.3,
  areal: 'huegel',
  flight_entity: 'sensor.flightradar24_current_in_area',
  flight_radius: 15,
  max_flights: 2,
  show_stats: true,
  large_controls: false,
  pixel_aspect: 1,
  renderer: 'standard',
  height: 180,
  // Haus-Bote: Geräte, deren Fortschritt und Fertig-Zustand der Pika zeigt (siehe src/karte/haus-bote.js)
  appliances: null,
  // Kaffee: Kaffeevollautomat, nach jedem Bezug trinkt der Pika mit (siehe src/karte/kaffee.js)
  coffee: null,
  // Festtage: Deko im Jahreslauf und Geburtstage [{ name, date: 'MM-DD' }]
  festive: true,
  birthdays: [],
  // Freund-Pika, der zu Besuch kommt
  friend: true,
  friend_name: 'Pino',
  // Himmel: Sternschnuppen nachts, Glühwürmchen in Sommernächten
  shooting_stars: true,
  fireflies: true,
  // Päckchen: für gute Pflege verdient, am Ballon verschenkt (siehe src/karte/paeckchen.js)
  gifts: true,
  // Tiefe: Kulisse mit Parallax, hintere Spur zum Herumhoppeln für Pika, Freunde und Besuch. Seit 0.44 Standard und
  // im Editor (bis 0.43 nur im YAML und aus); depth: false stellt die eine Spur von vorher wieder her.
  depth: true,
  // Tagebuch: Antippen der Statusleiste zeigt, was er heute und gestern erlebt hat, und seine Schätze.
  // diary_house: false lässt Kaffee und Haushaltsgeräte darin weg.
  diary: true,
  diary_house: true,
  // Urlaub bei Pino: Schalter im Tagebuch (false = kein Schalter; einen laufenden Urlaub zeigt die Karte trotzdem)
  vacation: true,
  // Haus-Bote: über jedem Gerät all = Fortschritt (Balken, Restzeit) und „fertig“, done = nur „fertig“, none = nichts
  appliance_labels: 'all',
  // Haus-Signale (siehe src/karte/signale.js): { waste: calendar.*, wardrobe: true, vacuum: vacuum.*, door: binary_sensor.*,
  // window: binary_sensor.* oder Liste, seit 0.40, src/karte/fenster.js }
  signals: null,
};

// ---------- Konfiguration prüfen ----------
// Mindesthöhe: was der Editor zulässt. Eine negative oder unlesbare Angabe ergab bis 0.50.0 eine leere Karte.
const HEIGHT = { min: 120, max: 800 };
const cfgHeight = (v) => {
  const h = Number(v);
  return h > 0 ? Math.min(HEIGHT.max, Math.max(HEIGHT.min, h)) : DEFAULTS.height;
};

// Leer heißt überall „aus“: fehlt, null (leere Zeile im YAML), '' (im Editor geleert), false, eine leere Liste, ein
// leeres Objekt (auch vom „falschen“ Typ: Der Editor liefert für ein geleertes YAML-Feld {})
const cfgObj = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const cfgLeer = (v) => v == null || v === '' || v === false || (Array.isArray(v) ? v.length === 0 : cfgObj(v) && Object.keys(v).length === 0);
const cfgZeig = (v) => {
  let s;
  try {
    s = JSON.stringify(v);
  } catch (e) { /* nicht darstellbar (im Kreis verwiesen) */ }
  s ??= String(v);
  return s.length > 60 ? `${s.slice(0, 57)}…` : s;
};
// Ein Fensterkontakt, wie winIds (logik/fenster.js) ihn liest: eine Entität oder { entity, name }
const cfgKontakt = (x) => (typeof x === 'string' ? x.trim() !== '' : cfgObj(x) && typeof x.entity === 'string' && x.entity.trim() !== '');
// Die Optionen mit Liste oder Objekt (appliances, coffee, birthdays, signals): Stimmt die Form nicht, tat die Karte bis
// 0.50.0 so, als stünde nichts da, ohne ein Wort (ein Objekt statt einer Liste ist im YAML schnell getippt). → der
// Fehlertext für die Fehlerkarte, oder null. Ein Fehler ist nur, was bisher ganz wirkungslos war: Wo ein Teil stimmt
// (ein Gerät von zweien, ein Kontakt in der Liste), läuft die Karte damit weiter wie bisher. Ein Gerät ohne state, ein
// unbekannter Gerätetyp oder ein unlesbares Datum melden die Teile selbst in der Konsole.
const cfgFehler = (cfg) => {
  const a = cfg?.appliances;
  if (!cfgLeer(a)) {
    if (!Array.isArray(a)) return `appliances muss eine Liste sein, je Gerät „- type: washer“ und „state: sensor.…“ (ist ${cfgZeig(a)})`;
    const i = a.findIndex((x) => !cfgLeer(x) && !cfgObj(x));
    if (i >= 0 && !a.some(cfgObj)) return `appliances: Gerät ${i + 1} braucht type und state (ist ${cfgZeig(a[i])})`;
  }
  const c = cfg?.coffee;
  if (!cfgLeer(c)) {
    if (!cfgObj(c)) return `coffee muss ein Objekt sein: „active: select.…“, dazu counter und selected (ist ${cfgZeig(c)})`;
    if (!cfgLeer(c.active) && typeof c.active !== 'string') return `coffee.active muss eine Entität sein (ist ${cfgZeig(c.active)})`;
    if (cfgLeer(c.active) && Object.values(c).some((v) => !cfgLeer(v))) return 'coffee braucht active (das laufende Programm des Kaffeevollautomaten, select.…)';
  }
  const b = cfg?.birthdays;
  if (!cfgLeer(b) && !Array.isArray(b)) return `birthdays muss eine Liste sein, je Geburtstag „- name: Mia“ und „date: "03-14"“ (ist ${cfgZeig(b)})`;
  const s = cfg?.signals;
  if (!cfgLeer(s)) {
    if (!cfgObj(s)) return `signals muss ein Objekt sein: waste, wardrobe, vacuum, door, window (ist ${cfgZeig(s)})`;
    for (const k of ['waste', 'vacuum', 'door']) {
      if (!cfgLeer(s[k]) && typeof s[k] !== 'string') return `signals.${k} muss eine Entität sein (ist ${cfgZeig(s[k])})`;
    }
    const w = s.window;
    if (!cfgLeer(w) && !(Array.isArray(w) ? w : [w]).some(cfgKontakt)) return `signals.window muss ein Kontakt oder eine Liste von Kontakten sein (ist ${cfgZeig(w)})`;
  }
  return null;
};

// Die Entitäten, die in der Konfiguration eingetragen sind und in HA fehlen dürfen, ohne dass ein Teil der Karte es
// meldet: [Option, Entität]. Die Vorgaben (sun.sun, weather.forecast_home, der Flightradar-Sensor) zählen nicht: Wer
// sie nicht hat und nichts eingetragen hat, will keine Meldung. Die Helfer und die Geräte des Haus-Boten melden sich
// selbst.
const cfgEnts = (cfg) => {
  const out = [];
  // (so, wie es dasteht: Ein Leerzeichen am Rand findet die Karte in HA auch nicht)
  const add = (k, v) => typeof v === 'string' && v.trim() && out.push([k, v]);
  for (const k of ['weather_entity', 'sun_entity', 'precip_entity', 'screen_entity', 'flight_entity', 'garden_entity']) if (cfg?.[k] !== DEFAULTS[k]) add(k, cfg?.[k]);
  const c = cfgObj(cfg?.coffee) ? cfg.coffee : {};
  for (const k of ['active', 'counter', 'selected']) add(`coffee.${k}`, c[k]);
  const s = cfgObj(cfg?.signals) ? cfg.signals : {};
  for (const k of ['waste', 'vacuum', 'door']) add(`signals.${k}`, s[k]);
  for (const x of Array.isArray(s.window) ? s.window : [s.window]) add('signals.window', cfgObj(x) ? x.entity : x);
  return out;
};
// So lange nach dem ersten verbundenen Stand wird gewartet, bevor eine fehlende Entität gemeldet wird: Lädt die Seite,
// während HA startet, fehlen Entitäten kurz
const CFG_WAIT = 60000;

// Karten-Editor (getConfigForm): Beschriftungen und Hilfetexte der Felder
const EDITOR_LABEL = {
  renderer: 'Darstellung',
  large_controls: 'Große Bedienelemente', pixel_aspect: 'Pixelbreite geteilt durch Pixelhöhe',
  name: 'Name', areal: 'Bau', entity: 'Zustand (Text-Helfer, max. 100)', plan_entity: 'Tagesplan (Text-Helfer, max. 255)',
  chronicle_entity: 'Chronik (To-do-Liste)',
  garden: 'Pika besucht seinen Garten', garden_entity: 'Garten (eigener Text-Helfer, max. 64)',
  show_stats: 'Balken anzeigen', gifts: 'Päckchen', friend: 'Pino und Freunde kommen zu Besuch', festive: 'Festtage-Deko',
  sleep_start: 'Schlafenszeit', sleep_end: 'Aufwachzeit', sun_entity: 'Sonne', weather_entity: 'Wetter',
  precip_entity: 'Niederschlag (mm/h)', rain_min: 'Regen ab', shooting_stars: 'Sternschnuppen', fireflies: 'Glühwürmchen',
  flight_entity: 'Flüge (Flightradar24)', flight_radius: 'Radius', max_flights: 'Höchstens gleichzeitig',
  friend_name: 'Name des Freunds', screen_entity: 'Bildschirm-Schalter', height: 'Mindesthöhe',
  birthdays: 'Geburtstage', appliances: 'Haushaltsgeräte (Haus-Bote)', coffee: 'Kaffeevollautomat',
  diary: 'Tagebuch', diary_house: 'Haushalt im Tagebuch', vacation: 'Urlaubsschalter', appliance_labels: 'Anzeige an den Geräten',
  waste: 'Müllabfuhr (Kalender)', wardrobe: 'Garderobe aus der Vorhersage', vacuum: 'Saugroboter', door: 'Haustür (Kontakt)',
  window: 'Fenster und Türen (Kontakte)', depth: 'Tiefe (Pika und Besuch laufen auch auf einer hinteren Spur)',
};
const EDITOR_HELP = {
  renderer: 'Raspberry Pi nutzt Canvas für einzelne Teile dieser Karte. Bei Problemen bleibt die normale Grafik sichtbar.',
  large_controls: 'Vergrößert die Statusleiste und die Knöpfe für Futter und Päckchen, wenn genug Platz ist.',
  pixel_aspect: 'Für quadratische Pixel bei 1 lassen. Wirkt ein Kreis zu breit, seine gemessene Breite durch seine Höhe teilen.',
  entity: 'Damit alle Geräte denselben Pika sehen. Leer: nur in diesem Browser.',
  plan_entity: 'Vorrat, Abwechslung, Päckchen und Träume für alle Geräte. Muss ein anderer Helfer sein als der Zustand.',
  garden_entity: 'Für ein gemeinsames Beet auf allen Geräten. Ohne Helfer wächst es nur in diesem Browser.',
  garden: 'Pika sät selbst Erdbeeren, schaut nach dem Beet und kocht aus der Ernte Marmelade.',
  chronicle_entity: 'Sein Langzeitgedächtnis: je Tag ein Eintrag mit der Tagesbilanz. Am besten eine eigene Liste; braucht beide Helfer. Leer: keine Chronik.',
  diary: 'Antippen der Leiste öffnet sein Tagebuch.',
  diary_house: 'Kaffee, Wäsche und Geschirr stehen mit Uhrzeit drin.',
  appliance_labels: 'Alles: Fortschrittsbalken, Restzeit („0:42“) und „fertig“. Nur fertig: wenn das Dashboard Fortschritt und Restzeit schon zeigt.',
  waste: 'Am Vortag der Abholung steht eine Tonne am Rand, bis man sie antippt („steht draußen“).',
  wardrobe: 'Von 6 bis 10 Uhr hängt an der Tür, was man heute braucht: Gummistiefel, Schirm, Mütze, Sonnenhut.',
  vacuum: 'Läuft der Sauger, fährt ein kleiner Roboter über die Wiese, und er fährt manchmal mit.',
  door: 'Geht die Haustür auf, spitzt er die Ohren.',
  window: 'Ist eins mindestens 30 s offen, öffnet er das runde Fenster am Erdhügel (nur Bau „Erdhügel“). Antippen zeigt, welche offen sind.',
  depth: 'Die Hügel stehen in Ebenen und wandern ein wenig mit. Aus: alles auf einer Spur wie bis 0.43.',
  vacation: 'Im Tagebuch: „Ferien bei Pino“. Solange er verreist ist, ruhen Hunger, Glück, Häufchen und Päckchen-Serie.',
  sleep_start: 'z. B. sunset, sunset+01:00 oder 21:00',
  sleep_end: 'z. B. sunrise, sunrise-30 oder 07:00',
  rain_min: 'Meldet das Wetter „rainy“ bei weniger, bleibt es trocken (nur mit Niederschlags-Sensor).',
  flight_radius: 'So groß wie der Radius der Flightradar24-Integration.',
  screen_entity: 'z. B. der Bildschirm-Schalter von Fully Kiosk: Bei „aus“ ruht die Karte auf dem Tablet (nicht auf Rechnern mit Maus), beim Einschalten winkt er.',
  birthdays: '- name: Mia\n  date: "03-14"',
  appliances: '- type: washer\n  state: sensor.waschmaschine_betriebszustand\n  progress: sensor.…_fortschritt\n  end: sensor.…_endzeit',
  coffee: 'active: select.…_aktives_programm\ncounter: sensor.…_tassen\nselected: select.…_ausgewahltes_programm',
};

export { screenElsewhere, WAKE_EVENTS, LANE_DY, LANE_S, DEFAULTS, EDITOR_LABEL, EDITOR_HELP, HEIGHT, cfgHeight, cfgFehler, cfgEnts, CFG_WAIT };
