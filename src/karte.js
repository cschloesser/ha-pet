// Die Karte: constructor, setConfig, set hass, Größe, Ein- und Aushängen, Fehlernetz

import { WAKE_EVENTS, DEFAULTS, cfgHeight, cfgFehler, cfgEnts, CFG_WAIT } from './logik/einstellungen.js';
import { freshStats, parseStats, serialize, statsNeuer } from './logik/zustand.js';
import { AREALE } from './grafik/areale.js';
import { PiRenderer } from './grafik/hybrid.js';
import { Editor } from './karte/editor.js';
import { Aufbau } from './karte/aufbau.js';
import { Schlaf } from './karte/schlaf.js';
import { Lebensschleife } from './karte/lebensschleife.js';
import { Alltag } from './karte/alltag.js';
import { Wiese } from './karte/wiese.js';
import { Garten } from './karte/garten.js';
import { Gartenweg } from './karte/gartenweg.js';
import { GartenSpeicher } from './karte/garten-speicher.js';
import { Fruehstueck } from './karte/fruehstueck.js';
import { Haeufchen } from './karte/haeufchen.js';
import { Besucher } from './karte/besucher.js';
import { Igel } from './karte/igel.js';
import { Ausfluege } from './karte/ausfluege.js';
import { Bach } from './karte/bach.js';
import { Wald } from './karte/wald.js';
import { Waldsee } from './karte/waldsee.js';
import { SeeSeerose } from './karte/see-seerose.js';
import { SeePost } from './karte/see-post.js';
import { Winterlied } from './karte/winterlied.js';
import { Flugzeuge } from './karte/flugzeuge.js';
import { Beschaeftigungen } from './karte/beschaeftigungen.js';
import { BeschaeftigungenGross } from './karte/beschaeftigungen-gross.js';
import { Bausteine } from './karte/bausteine.js';
import { Interaktion } from './karte/interaktion.js';
import { Tagebuch } from './karte/tagebuch.js';
import { Momente } from './karte/momente.js';
import { Feste } from './karte/feste.js';
import { Zustand } from './karte/zustand.js';
import { Pino } from './karte/pino.js';
import { FreundeBeere } from './karte/freunde-beere.js';
import { FreundePost } from './karte/freunde-post.js';
import { FreundeKarton } from './karte/freunde-karton.js';
import { FreundeRufus } from './karte/freunde-rufus.js';
import { Himmel } from './karte/himmel.js';
import { Wetter } from './karte/wetter.js';
import { HausBote } from './karte/haus-bote.js';
import { Kaffee } from './karte/kaffee.js';
import { Paeckchen } from './karte/paeckchen.js';
import { Schaetze } from './karte/schaetze.js';
import { Tagesplan } from './karte/tagesplan.js';
import { BeschaeftigungenKlein } from './karte/beschaeftigungen-klein.js';
import { Chronik } from './karte/chronik.js';
import { Urlaub } from './karte/urlaub.js';
import { Signale } from './karte/signale.js';
import { Fenster } from './karte/fenster.js';
import { Messung } from './karte/messung.js';
import { Album2 } from './karte/album2.js';
import { Album2Feeder } from './karte/album2-feeder.js';
import { Album2Lantern } from './karte/album2-lantern.js';
import { Album2Sled } from './karte/album2-sled.js';
import { Album2Camera } from './karte/album2-camera.js';
import { Album2Radio } from './karte/album2-radio.js';
import { Album2Tramp } from './karte/album2-tramp.js';
import { Album2Picnic } from './karte/album2-picnic.js';
import { Album2Pool } from './karte/album2-pool.js';
import { Stube } from './karte/stube.js';
import { StubeKochen } from './karte/stube-kochen.js';
import { StubeBasteln } from './karte/stube-basteln.js';
import { StubeBett } from './karte/stube-bett.js';
import { StubeTv } from './karte/stube-tv.js';
import { StubeRegen } from './karte/stube-regen.js';

// So viele ms liegen mindestens zwischen zwei Auslegungen der Szene, die der ResizeObserver auslöst (siehe _resized)
const LAYOUT_GAP = 100;

// Schon gemeldete fehlende Entitäten (einmal je Seite, auch bei mehreren Karten), siehe _cfgEntsCheck
const CFG_WARNED = new Set();

class PikaPetCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._runId = 0;
    this._x = 0;
    this._dir = 1;
    this._flowers = [];
    this._foods = [];
    this._asleep = false;
    this._inside = false; // im Bau
    this._lift = 0; // Höhe über dem Boden (auf dem Stein)
    this._poseName = null;
    this._next = null; // nächste Aktion erzwingen (Vorschau)
    this._stats = null;
    this._elev = null;
    this._az = null;
    this._wx = {};
    this._timers = [];
    this._loops = [];
    this._dbgSleep = null;
    this._dbgElev = null;
    this._dbgShift = 0; // Vorschau: Uhr für die Häufchen vorstellen
    this._dbgShiftMs = 0; // Vorschau: Uhr für die Besuche (Vögelchen, Maus, Pino) vorstellen
    this._pileEls = new Map(); // sichtbare Häufchen: Schlüssel "großputz:k" → Element
    this._poopPending = null; // Häufchen, das er gerade live macht
    this._critId = 0; // Besucher: Lauf-Nummer zum Abbrechen
    this._critT = [];
    this._bird = this._mouse = this._frog = this._snail = this._igel = null;
    this._planes = new Map(); // Flug-ID → Flugzeug am Himmel
    this._planeT = null;
    this._sent = [];
    this._feldSeen = { s: [], g: [] };
  }

  // Diagnose für die lokale Messseite und den Kiosk. Keine Meldung an HA.
  rendererStatus() {
    return {
      gewuenscht: this._rendererWunsch ?? 'standard', profil: this._cfg?.renderer ?? 'standard',
      ...(this._pi?.status() ?? { aktiv: [], bytes: 0,
        rueckfaelle: this._rendererWunsch && this._rendererWunsch !== 'standard' ? ['Unbekanntes Profil'] : [] }),
    };
  }

  setConfig(config) {
    const cfg = { ...DEFAULTS, ...(config || {}) };
    // Namen: ein Text ohne Rand, sonst der übliche. `name: null` (leeres Feld im YAML) oder ein im Editor geleertes Feld
    // kämen sonst durch: Schlüssel „…:null“ im Browser, „null ist verreist“, Unterschrift „null“ im Tagebuch.
    const roh = String(cfg.name);
    for (const k of ['name', 'friend_name']) cfg[k] = String(cfg[k] ?? '').trim() || DEFAULTS[k];
    // Grobe Fehler gleich als Fehlerkarte zeigen statt still falsch zu speichern
    for (const k of ['entity', 'plan_entity', 'garden_entity']) {
      if (cfg[k] && !/^input_text\.\w+$/.test(cfg[k])) throw new Error(`pika-pet-card: ${k} muss ein input_text-Helfer sein (ist "${cfg[k]}")`);
    }
    if (cfg.entity && cfg.entity === cfg.plan_entity) throw new Error('pika-pet-card: entity und plan_entity brauchen zwei verschiedene Helfer');
    if (cfg.garden_entity && [cfg.entity, cfg.plan_entity].includes(cfg.garden_entity)) throw new Error('pika-pet-card: garden_entity braucht einen eigenen Text-Helfer');
    if (cfg.chronicle_entity && !/^todo\.\w+$/.test(cfg.chronicle_entity)) throw new Error(`pika-pet-card: chronicle_entity muss eine To-do-Liste sein (ist "${cfg.chronicle_entity}")`);
    // … ebenso eine falsche Form bei den Listen und Objekten (bis 0.50.0 still überlesen: Die Geräte fehlten einfach)
    const fehler = cfgFehler(cfg);
    if (fehler) throw new Error(`pika-pet-card: ${fehler}`);
    if (cfg.areal && !AREALE[cfg.areal]) console.warn(`pika-pet-card: areal "${cfg.areal}" gibt es nicht (${Object.keys(AREALE).join(', ')}), nehme huegel`);
    // Was bis 0.43.0 unter dem rohen Namen im Browser lag („…:null“, „…: Momo “), zieht unter den bereinigten mit (für
    // immer, nicht als Kopie auf Zeit), sonst finge ein Pika ohne Helfer nach dem Update von vorn an
    if (roh !== cfg.name) this._lsRename(roh, cfg.name, true);
    this._lsRename(this._cfg?.name, cfg.name);
    const tiefeAus = this._cfg?.depth && !cfg.depth;
    if (this._cfg && !!this._cfg.depth !== !!cfg.depth && this._sigVac?.hold) this._interrupt();
    this._rendererWunsch = typeof cfg.renderer === 'string' && cfg.renderer ? cfg.renderer : 'ungültig';
    if (cfg.renderer === 'raspberry_pi') this._pi ??= new PiRenderer(this);
    else {
      cfg.renderer = 'standard';
      this._pi?.pause(true);
      this._pi = null;
    }
    this._cfg = cfg;
    if (!this._el) this._build();
    // Ein physisch breiterer Pixel braucht mehr Platz im Layout. Anschließend
    // passt die Szene mit allen Inhalten wieder genau in das Kartenfenster.
    const breite = Number(cfg.pixel_aspect);
    this._pixelBreite = breite >= 0.75 && breite <= 1.5 ? breite : 1;
    const szene = this._el.scene;
    szene.style.width = this._pixelBreite === 1 ? '' : (100 * this._pixelBreite) + '%';
    szene.style.transformOrigin = this._pixelBreite === 1 ? '' : 'left top';
    szene.style.transform = this._pixelBreite === 1 ? '' : 'scaleX(' + 1 / this._pixelBreite + ')';
    this._applyAreal();
    this._el.name.textContent = this._cfg.name;
    this._el.stats.hidden = !this._cfg.show_stats;
    this._diarySync();
    if (this._W) this._btnFit();
    this._el.scene.style.minHeight = `${cfgHeight(this._cfg.height)}px`;
    // Tiefe an/aus (seit 0.44 Standard): ausgeschaltet zurück auf die vordere Spur, Kulisse in die Mitte
    this._el.scene.classList.toggle('tiefe', !!this._cfg.depth);
    this._parallaxe(this._x);
    if (!this._cfg.depth && (tiefeAus || this._lane) && this._g) this._spurenAus();
    // Zustand nur beim ersten Mal und bei anderem Helfer neu laden: Der Editor ruft setConfig bei jeder
    // Änderung, ein noch nicht gespeicherter Stand (1,2 s Wartezeit beim Speichern) ginge sonst verloren
    const ent = this._cfg.entity || '';
    if (ent !== this._entKey) {
      this._entKey = ent;
      clearTimeout(this._saveT);
      this._saveT = this._saveSince = null;
      clearTimeout(this._freshT);
      clearTimeout(this._unavT);
      clearTimeout(this._sentT);
      this._sentT = null;
      this._pendingWrite = this._synced = this._noEntity = this._saveWait = this._saveHeld = false;
      this._lostW = [];
      this._saveFail = 0;
      this._gain = { s: 0, g: 0, c: false };
      this._gainOld = false; // im Ungesendeten steckt ein Gewinn, der vielleicht schon in HA steht (siehe _echoFremd)
      this._sentV = []; // die zuletzt gesendeten Texte (ein zweites Mal derselbe: siehe _echoDup)
      this._sent = []; // gesendet, von HA noch nicht bestätigt: { v, fk, gain, at, ha, n, due, step, ctx, seen, seenLu, ok, haOk, gap, failed, txt }
      this._feldSeen = { s: [], g: [] }; // Paare (Wert@Zeit), die diese Karte im Helfer gesehen oder bestätigt geschrieben hat
      this._heilT = []; // wann zuletzt ohne eigene Eingabe geschrieben wurde (Notbremse, siehe _saveNow)
      this._heilWarn = false;
      this._statsNewer = false; // im Helfer steht das Format einer neueren Karte: nur lesen
      this._lastEntityState = null; // beim nächsten hass neu lesen, auch wenn der Helfer fehlt
      this._stats = null;
      if (!ent) this._loadLocal();
    }
    const pk = `${this._cfg.plan_entity || ''}|${this._cfg.name}`;
    if (pk !== this._planKey) {
      this._planKey = pk;
      this._planReset();
    }
    const beet = cfg.garden === false ? '' : cfg.garden_entity || `lokal:${cfg.name}`;
    if (beet !== this._gardenKey) {
      if (this._gardenKitchen || this._jamSzene) this._interrupt();
      if (this._gardenVisit) {
        this._interrupt();
        this._ausflugEnde();
      }
      this._gardenCancel();
      this._gardenKey = beet;
      this._gardenPauseStand = null;
      this._gardenPause = null; // erst mit gültigem Beet und der Uhr von HA lesen
      this._jamPause = 0;
      this._gardenReset();
      this._gardenRender();
    }
    // Chronik: andere Liste (oder keine mehr), dann gilt nichts mehr von dem, was zur alten gemerkt ist
    const ck = this._cfg.chronicle_entity || '';
    if (ck !== this._chronikKey) {
      this._chronikKey = ck;
      this._chronikReset();
    }
    this._renderStats();
    if (this.isConnected) this._attach();
    this._pi?.sync();
  }

  set hass(hass) {
    const fresh = hass !== this._hass;
    this._hass = hass;
    const c = this._cfg;
    this._guard('Uhr', () => this._clockHass(hass));
    this._guard('Einstellungen', () => this._cfgEntsCheck(hass));
    if (fresh && hass.connected !== false) this._hassN = (this._hassN || 0) + 1;
    if (c.entity) {
      const st = hass.states[c.entity]?.state;
      // Ungesendetes, weil die Verbindung weg war: jetzt hinaus
      if (this._saveWait && hass.connected !== false && st !== 'unavailable') this._save();
      // Zurückgehalten, weil die Karte Vorschau war (Editor, Dashboard in Bearbeitung): Ist das vorbei, jetzt hinaus
      if (this._saveHeld && this.preview !== true && !this._statsNewer) {
        this._saveHeld = false;
        this._save();
      }
      // Unbestätigte Schreiben: Ohne Verbindung kann ihr Echo verloren gehen (_sentSettle). Liefert HA (wieder), wird
      // nach ihnen geschaut, auch wenn die Prüfung inzwischen ruhte (abgehängt, lange kein hass).
      if (this._sent.length) {
        if (hass.connected === false) this._sentGap();
        else if (fresh) this._sentWake();
      }
      if (st !== this._lastEntityState) {
        this._lastEntityState = st;
        const parsed = parseStats(st);
        // Mehr Felder, als diese Karte kennt: das Format einer neueren. Gelesen werden die ersten sieben, geschrieben
        // wird nichts mehr, bis der Helfer wieder das eigene Format hat (_saveNow).
        const newer = statsNeuer(st);
        if (newer && !this._statsNewer) console.warn(`pika-pet-card: ${c.entity} hat das Format einer neueren Karte, dieses Gerät schreibt den Zustand nicht mehr. Bitte neu laden.`);
        // (ist der Helfer gerade nicht lesbar, etwa beim Neustart von HA, bleibt es dabei: Er kommt so wieder)
        if (newer || parsed) this._statsNewer = newer;
        clearTimeout(this._freshT);
        clearTimeout(this._unavT);
        // Helfer gibt es nicht: auf diesem Gerät weiterspielen (localStorage) statt ins Leere zu schreiben
        if (st === undefined && !this._noEntity) {
          console.warn(`pika-pet-card: ${c.entity} gibt es nicht, der Zustand bleibt auf diesem Gerät`);
          if (!this._stats) this._loadLocal();
        }
        this._noEntity = st === undefined;
        // Beim Laden länger als 60 s unavailable: wie ein fehlender Helfer lokal weiterspielen statt gar nicht zu
        // speichern. Kommt er wieder, kommen die Gewinne von hier auf seinen Stand (siehe _save).
        if (st === 'unavailable' && !this._synced) {
          this._unavT = setTimeout(() => {
            if (this._lastEntityState !== 'unavailable' || this._synced) return;
            console.warn(`pika-pet-card: ${c.entity} ist nicht erreichbar, der Zustand bleibt vorerst auf diesem Gerät`);
            this._noEntity = true;
            if (!this._stats) this._loadLocal();
            this._renderStats();
          }, 60000);
        }
        // Kennung des Aufrufs, der diesen Stand erzeugt hat (ohne: ältere HA-Version, dann zählt nur der Wortlaut)
        const ctx = hass.states[c.entity]?.context?.id;
        const own = parsed ? this._echoFind(this._sent, st, ctx) : -1;
        const late = own < 0 && parsed ? this._lostW?.find((e) => e.v === st) : null;
        // Ein anderer Stand als das Echo, während eigene Schreiben noch unbestätigt sind: Für sie zählt ab jetzt nur
        // noch der Wortlaut (ihr Echo kann mit diesem Stand in einer Meldung untergegangen sein)
        if (own < 0) this._echoTxt(this._sent);
        if (own >= 0) {
          // Echo eines eigenen Schreibens: bestätigt (ältere auch, HA arbeitet der Reihe nach). Der eigene Stand
          // ist schon so weit oder weiter, nichts übernehmen.
          const e = this._sent[own];
          for (const x of this._sent.splice(0, own + 1)) this._feldMerkE(x);
          this._lostW = this._lostW?.filter((l) => l.v !== st);
          this._saveFail = 0;
          this._sentArm();
          this._feldMerk(parsed);
          // Der eigene Stand ist inzwischen ein anderer als dieses Schreiben (ein fremder Stand kam dazwischen und ist
          // im Helfer jetzt überschrieben): Was hier gilt, noch einmal schreiben
          if (this._stats && !this._saveT && serialize(this._stats) !== st) this._save();
          // Derselbe Wortlaut, aber laut Kennung das Schreiben eines anderen Geräts, und HA hat es vor dem eigenen
          // ausgeführt (beide haben in derselben Sekunde dasselbe getan, das eigene Schreiben änderte in HA nichts mehr):
          // Der eigene Gewinn fehlt dort, er kommt obendrauf. Steht die Antwort auf das eigene Schreiben noch aus,
          // entscheidet sie (_saveNow); bis dahin merkt sich e, wann HA diesen Stand ausgeführt hat.
          const lu = Date.parse(hass.states[c.entity]?.last_updated);
          if (e.ctx === undefined) e.seenLu = lu;
          if (this._echoFremd(e, ctx, e.at) && this._echoVor(e, lu)) this._sentAgain(e);
        } else if (late) {
          // Spätes Echo eines Schreibens, das schon als verloren galt: Es ist doch angekommen und gilt als eigenes.
          // Sein Gewinn liegt inzwischen wieder im Ungesendeten bzw. im neuen Schreiben: dort heraus, sonst käme er
          // beim nächsten fremden Stand ein zweites Mal obendrauf.
          this._lostW = this._lostW.filter((e) => e !== late);
          this._gainSub(late.gain);
          this._saveFail = 0;
          this._feldMerk(parsed);
        } else if (parsed) {
          const erst = !this._synced;
          this._synced = true;
          // Den eigenen, jetzt veralteten Stand hier nicht mehr bewerten: Wer gepflegt hat, hat das vor seiner Änderung
          // selbst getan (_add, _cleanPile) und schon entwarnt. Eine Warnung von hier käme danach und bliebe stehen,
          // die Serie risse trotz Füttern.
          // Der erste Stand aus dem Helfer gilt, wenn hier noch nichts geschehen ist. Jeder andere wird mit dem eigenen
          // zusammengeführt, je Feld (_statsMerge): Was hier noch offen ist, kommt obendrauf, und ein Feld, das der
          // fremde Stand nur überschrieben hat, bleibt.
          // (Nicht mehr offen ist, was HA ausgeführt hat und was nur ohne Echo blieb, weil diese Karte abgehängt
          // oder getrennt war: Darauf baut der fremde Stand schon auf, siehe _sentSettle.)
          this._sentSettle();
          const gain = this._sentGain();
          if (!this._stats || (erst && !(this._pendingWrite || gain.s || gain.g || gain.c))) {
            this._stats = parsed;
            this._feldMerk(parsed);
          } else this._statsMerge(parsed, erst);
        } else if (!this._synced && st !== undefined && st !== 'unavailable') {
          // Helfer neu angelegt, leer oder mit fremdem Inhalt: mit Startwerten füllen. "unknown" gibt es auch kurz
          // beim Start von HA, darum erst, wenn es so bleibt – sonst wäre der gespeicherte Stand weg. unavailable: abwarten.
          // (Die Vorschau-Karte im Editor füllt nur im Speicher: Geschrieben wird dort nicht, siehe _saveNow.)
          if (st !== '' && st !== 'unknown') console.warn(`pika-pet-card: ${c.entity} enthält "${st}", fange neu an`);
          const fill = () => {
            this._synced = true;
            this._stats ??= freshStats(this._haNow());
            this._save();
            this._renderStats();
          };
          if (st !== 'unknown') fill();
          else this._freshT = setTimeout(() => this._lastEntityState === 'unknown' && !this._synced && fill(), 20000);
        }
        this._renderStats();
      }
    }
    const sun = hass.states[c.sun_entity];
    const elev = Number(sun?.attributes?.elevation);
    const az = Number(sun?.attributes?.azimuth);
    // unavailable/unknown: Sonnenstand unbekannt (null) statt Nacht – der Himmel richtet sich dann nach der Schlafenszeit
    const sunOk = sun && sun.state !== 'unavailable' && sun.state !== 'unknown';
    this._elev = sunOk ? (Number.isFinite(elev) ? elev : sun.state === 'above_horizon' ? 10 : -10) : null;
    this._az = Number.isFinite(az) ? az : null;
    // Erste Sonnenzeiten: Lag die Karte schon ohne hass, sofort richtig schlafen/wach sein statt hinzulaufen
    if (!this._hadHass && this._g) {
      this._hadHass = true;
      if (this._sleepTime() !== this._asleep) {
        this._stop();
        this._sleepNow(!this._asleep);
        this._start();
      }
    }
    const w = hass.states[c.weather_entity];
    const pr = c.precip_entity ? hass.states[c.precip_entity] : undefined;
    if (w !== this._lastWeather || pr !== this._lastPrecip) {
      this._lastWeather = w;
      this._lastPrecip = pr;
      this._guard('Wetter', () => this._readWeather(w, pr));
    }
    // Verbindung wieder da: Was in der Lücke am Wetter geschah, steht im Recorder
    const conn = hass.connected !== false;
    if (conn && this._wxConn === false) this._guard('Wetterverlauf', () => this._wxHistAsk());
    this._wxConn = conn;
    const fl = c.flight_entity ? hass.states[c.flight_entity] : undefined;
    if (fl !== this._lastFlights) {
      this._lastFlights = fl;
      this._guard('Flugzeuge', () => this._readFlights(fl));
    }
    // Ein Fehler in einer Erweiterung (unerwartete Daten) soll die anderen nicht mitreißen
    for (const f of [this._hassSky, this._hassFest, this._hassFriend, this._hassBote, this._hassCoffee, this._hassPlan, this._hassSig, this._hassAct]) {
      this._guard(f.name, () => f.call(this, hass));
    }
    this._guard('Himmel', () => this._updateSky());
    // Verbindung wieder da (jedes Mal, nicht nur nach langer Pause): Der Tagesplan im Helfer kann in der Lücke von
    // anderen Geräten weitergeschrieben worden sein. HA meldet „verbunden“, bevor die Zustände neu da sind; bis dahin
    // gilt der eigene Stand als veraltet, und der Plan wird nicht geschrieben (_planBlind).
    if (conn && this._planConn === false && c.plan_entity) this._planStaleArm();
    this._planConn = conn;
    // Veralteter Plan nach langer Pause: erst frisch, wenn verbunden und sich seitdem etwas geändert hat (ein neues
    // hass-Objekt allein kann nur "verbunden: ja/nein" sein, mit noch altem Stand)
    if (fresh && this._planStale && hass.connected !== false && hass.states !== this._staleStates) this._planFresh();
    this._guard('Tagesplan', () => this._planHass(hass, fresh));
    if (c.garden_entity && this._gardenKey) this._guard('Garten', () => this._gardenSync());
  }

  // Eingetragene Entitäten, die es in HA nicht gibt (Tippfehler): einmal je Seite in der Konsole melden. Bis 0.50.0
  // blieb das still; mit einem Tippfehler in screen_entity ruhte die Karte auf dem Tablet dann nie. Geprüft wird einmal
  // je Konfiguration, CFG_WAIT nach dem ersten verbundenen Stand (beim Start von HA fehlen Entitäten kurz, und nach
  // einer Trennung sind die Zustände erst alt): mit dem ersten hass danach, ohne eigenen Zeitgeber.
  _cfgEntsCheck(hass) {
    const cfg = this._cfg;
    if (!cfg || this._entsDone === cfg) return;
    const now = Date.now();
    if (hass.connected === false || this._entsFor !== cfg) {
      this._entsFor = cfg;
      this._entsAt = hass.connected === false ? null : now;
      return;
    }
    this._entsAt ??= now;
    if (now - this._entsAt < CFG_WAIT) return;
    this._entsDone = cfg;
    for (const [k, id] of cfgEnts(cfg)) {
      if (id in hass.states) continue;
      const m = `pika-pet-card: ${k} "${id}" gibt es in Home Assistant nicht (Tippfehler?)`;
      if (CFG_WARNED.has(m)) continue;
      CFG_WARNED.add(m);
      console.warn(m);
    }
  }

  getCardSize() {
    return 4;
  }

  getGridOptions() {
    // Mindestens 9 von 12 Spalten: Auf dem Handy (ein Abschnitt, etwa 340–400 px) sind das gut 250 px, darunter
    // passen Statusleiste und Szene nicht mehr (6 Spalten wären dort nur rund 170 px).
    return { columns: 12, rows: 4, min_rows: 3, min_columns: 9 };
  }

  connectedCallback() {
    if (this._el) this._attach();
  }

  disconnectedCallback() {
    this._detach();
  }

  _attach() {
    if (this._attached) return;
    this._attached = true;
    // Größe der Szene: Die erste Meldung nach dem Einhängen legt gleich aus, weitere gebündelt (_resized)
    this._layAt = 0;
    this._ro = new ResizeObserver(() => this._resized());
    this._ro.observe(this._el.scene);
    this._onVis = () => this._visSync();
    document.addEventListener('visibilitychange', this._onVis);
    // Seite geht zu oder lädt neu: Ungesendetes noch hinausschicken
    this._onHide = () => this._flush();
    window.addEventListener('pagehide', this._onHide);
    // Bedient jemand das Gerät, obwohl screen_entity „aus“ meldet, ist es nicht dieser Bildschirm (oder er ging eben an
    // und Fully meldet es noch nicht): bis zur nächsten Meldung des Schalters läuft die Karte hier
    this._onWake = () => {
      if (!this._screenDark()) return;
      this._screenWoke = true;
      this._visSync();
    };
    for (const t of WAKE_EVENTS) document.addEventListener(t, this._onWake, { capture: true, passive: true });
    // Karte aus dem Bild gescrollt (Handy, iPad): wie ein versteckter Tab alles anhalten
    this._offscreen = false;
    this._away0 = this._away();
    // Beim Wegsehen angehaltene Effekte (Seifenblasen …) laufen weiter, auch wenn dazwischen abgehängt wurde
    if (!this._away0) this._fxAnims(false);
    this._el.scene.classList.toggle('paused', this._away0);
    this._ioDa = false; // noch hat der Browser nicht gemeldet, ob die Karte im Bild liegt (siehe _sichtArm)
    this._io = new IntersectionObserver((es) => {
      this._ioDa = true;
      this._offscreen = !es[es.length - 1].isIntersecting;
      this._visSync();
    });
    this._io.observe(this._el.scene);
    this._loop(() => this._blink(), 2200, 6000);
    this._loop(() => this._twitch(), 5000, 13000);
    this._loop(() => this._noseWiggle(), 4000, 10000);
    this._loop(() => this._lightning(), 6000, 16000);
    this._timers.push(setInterval(() => this._tick(), 20000));
    this._timers.push(setInterval(() => this._regrow(), 150000));
    this._tickGarden();
    this._layout();
    this._pi?.sync();
    // Wieder eingehängt (Ansicht aus dem Zwischenspeicher von HA): Der Stand ist so alt wie die Trennung, den frischen
    // setzt HA erst gleich nach dem Einhängen. Bis dahin (höchstens 0,6 s) wählt die Schleife keine Beschäftigung,
    // sonst zeigte dieses Gerät gelegentlich eine andere als die übrigen.
    // Wenn ein anderes Gerät gerade frisst oder auspackt, genügen schon wenige
    // Millisekunden Abwesenheit, um den Abschluss zu verpassen.
    const abgleich = Date.now() - this._detachAt > 2000 || !!(this._cfg.plan_entity && (this._foods.length || this._gb));
    if (this._g && this._detachAt) {
      this._blindAt = Date.now();
      this._blindFirst = false;
      // (auch wenn beim Abhängen noch auf einen frischen Stand gewartet wurde: dessen Frist ist mit abgeräumt)
      if (this._hass && (this._planStale || abgleich)) this._planStaleArm(600);
    }
    if (this._detachAt) {
      // Was sich während der Trennung in HA geändert hat, kommt jetzt auf einmal an, mit den Zeitstempeln von damals:
      // Das sind keine Zeitproben für die Uhr von HA (_clockHass). Wie nach dem Wiederverbinden die ersten Sekunden
      // auslassen, sonst ginge die Uhr dieser Karte um Minuten nach, solange ihr gute Proben fehlen, und ihre
      // Änderungen am Tagesplan gälten als längst veraltet.
      this._clkConn = false;
      // Der Tagesplan darf wieder geschrieben werden: nach längerer Trennung erst, wenn HA frisch geliefert hat (die
      // 0,6 s oben reichen dafür nicht: Kam die Karte mit dem Panel aus dem Hintergrund zurück, baut sich die
      // Verbindung gerade erst wieder auf, und ihr letztes hass-Objekt sagt noch „verbunden“)
      this._planWake(abgleich);
      // … und nach unbestätigten Schreiben des Zustands wird wieder geschaut
      this._sentWake();
    }
    // Über die Trennung wurde es Schlafenszeit (abends auf ein anderes Dashboard gewechselt, nachts zurück): Er liegt
    // längst im Bett, wie nach langem Wegsehen (_visSync). Bis 0.49.2 stand er noch, wo er abends war, und ging erst
    // jetzt schlafen. (Wartet frischer Kaffee, bleibt er auf: Die Schleife weckte ihn sonst gleich wieder.) Ist die Karte gerade nicht zu sehen (Tab im Hintergrund, Bildschirm aus), holt _visSync das
    // beim Hinsehen nach: Dafür gilt sie seit dem Abhängen als versteckt (_hidAt setzt sonst nur das Wegsehen selbst).
    if (this._away0 && this._detachAt) this._hidAt ??= this._detachAt;
    if (this._g && this._detachAt && Date.now() - this._detachAt > 30000 && !this._away0 && !this._fort && !this._asleep && this._sleepTime() && !this._coffeeDue()) {
      if (this._next === 'poop') this._next = null;
      this._revealPending();
      this._sleepNow(true);
      this._updateSky();
    }
    this._showReq();
    // Schon beim Einhängen nicht zu sehen (Bildschirm aus, Tab im Hintergrund): Diese Begrüßung sieht niemand, und das
    // Verschwinden meldet _visSync dann nicht mehr (es ist kein Wechsel). Das nächste Hinsehen zählt neu (_seenFort).
    if (this._away0) this._seenFort();
    this._start();
    // Wie beim Sichtbarwerden (_visSync → _tick) gleich den Stand zeigen: Häufchen, die während der Trennung fällig
    // wurden, liegen da, statt erst mit dem nächsten Takt (bis 20 s später) zu erscheinen
    if (this._g && this._detachAt && this._stats) this._renderStats();
    this._startCritters();
    this._readFlights(this._lastFlights); // Flieger, die während der Trennung gemeldet wurden
    this._planeLoop();
    this._attachSky();
    this._attachFest();
    this._attachFriend();
    this._attachBote();
    this._attachGift();
    this._attachSig();
  }

  _detach() {
    if (!this._attached) return;
    this._attached = false;
    this._pi?.pause();
    this._detachAt = Date.now();
    // War sie bis eben zu sehen (Ansicht gewechselt, Dashboard verlassen): Das ist der letzte Blick auf den Pika
    if (this._away0 === false) this._seenFort();
    clearTimeout(this._sichtT);
    // Ab hier kommt kein hass mehr (zwischengespeicherte Ansicht, weggeräumtes Panel): Ungesendetes aus dem Tagesplan
    // noch hinaus, danach schreibt diese Karte ihn nicht, bis sie wieder eingehängt ist
    this._guard('Tagesplan', () => this._planPark());
    this._gardenDetach();
    // Nach unbestätigten Schreiben des Zustands schaut eine abgehängte Karte nicht weiter (kein Zeitgeber ohne Ende)
    this._sentPark();
    // Der Zustand-Helfer ist noch nicht gelesen (frisch angelegt und leer, oder beim Laden nicht erreichbar): Die
    // Fristen dafür (20 s, 60 s) laufen abgehängt nicht weiter. Die Karte sieht nicht mehr, was im Helfer geschieht;
    // bis 0.49.3 füllte sie ihn nach der Frist trotzdem mit Startwerten und überschrieb, was ein anderes Gerät dort
    // inzwischen angelegt hatte. Das nächste hass nach dem Einhängen liest den Helfer neu und setzt die Frist neu an.
    if (!this._synced) {
      clearTimeout(this._freshT);
      clearTimeout(this._unavT);
      this._lastEntityState = null;
    }
    this._stop();
    this._stopCritters();
    this._ro?.disconnect();
    clearTimeout(this._layT);
    this._layT = null;
    this._io?.disconnect();
    clearTimeout(this._staleT);
    this._staleT = null;
    document.removeEventListener('visibilitychange', this._onVis);
    window.removeEventListener('pagehide', this._onHide);
    for (const t of WAKE_EVENTS) document.removeEventListener(t, this._onWake, { capture: true });
    this._timers.forEach((t) => clearInterval(t));
    this._timers = [];
    clearInterval(this._planeT);
    this._planeT = null;
    this._loops.forEach((h) => clearTimeout(h.t));
    this._loops = [];
    this._detachSky();
    this._detachFest();
    this._detachFriend();
    this._detachBote();
    this._detachGift();
    this._detachSig();
    this._chronikStop();
    this._diaryClose();
  }

  // Der ResizeObserver meldet eine neue Größe der Szene. Beim Ziehen am Fenster, während die Seitenleiste von HA
  // ein- oder ausfährt, im Editor und beim Drehen des iPads kommt das mit jedem Bild, und _layout rechnet jedes Mal die
  // ganze Szene neu (Bau, Stein, Blumen, Häufchen, Geräte). Darum: die erste Meldung sofort (noch vor dem Zeichnen, so
  // steht nach dem Einhängen und nach einem einzelnen Sprung nie ein Bild in alter Größe), weitere frühestens
  // LAYOUT_GAP ms nach dem letzten Auslegen, die letzte Größe geht nie verloren (ein Nachlauf steht dann an). _layout
  // selbst tut bei gleicher Größe nichts.
  _resized() {
    if (this._layT) return;
    const since = Date.now() - (this._layAt || 0);
    if (!this._g || since >= LAYOUT_GAP || since < 0) {
      this._layAt = Date.now();
      this._layout();
      return;
    }
    this._layT = setTimeout(() => {
      this._layT = null;
      this._layAt = Date.now();
      this._guard('Größe', () => this._layout());
    }, LAYOUT_GAP - since);
  }

  // Fehler merken (die letzten 10, zu sehen im Fuß des Tagebuchs) und einmal je Stelle und Meldung in die Konsole
  // schreiben: Auf dem Wand-Tablet schaut niemand in die Konsole, und derselbe Fehler käme sonst alle paar Sekunden.
  _err(where, e) {
    const msg = String(e?.message ?? e).slice(0, 140);
    const L = (this._errs ??= []);
    const old = L.find((x) => x.where === where && x.msg === msg);
    if (old) {
      old.n++;
      old.t = Date.now();
      return;
    }
    L.push({ where, msg, t: Date.now(), n: 1 });
    if (L.length > 10) L.shift();
    console.warn(`pika-pet-card: ${where}`, e);
  }

  // Ein Fehler in einem Teil (unerwartete Daten) soll die anderen nicht mitreißen
  _guard(where, fn) {
    try {
      return fn();
    } catch (e) {
      this._err(where, e);
    }
  }
}

// Hier wird die Klasse zusammengesetzt: Jedes Modul unter karte/ liefert einen Teil der Methoden (als Klasse ohne
// eigenen Zustand), sie werden an PikaPetCard gehängt. Für die Karte ist es danach eine einzige Klasse. Dass kein
// Name zweimal vergeben ist (zwei Methoden, oder ein Feld `this._x`, das eine Methode `_x` überdeckt), prüft der
// Bau (dev/build.mjs) und bricht sonst ab.
const TEILE = [
  Editor, Aufbau, Schlaf, Lebensschleife, Alltag, Wiese, Haeufchen, Besucher, Igel, Ausfluege, Bach, Wald, Waldsee, SeeSeerose, SeePost, Winterlied, Flugzeuge, Beschaeftigungen,
  BeschaeftigungenGross, Bausteine, Interaktion, Tagebuch, Momente, Feste, Zustand, Pino, FreundeBeere, FreundePost, FreundeKarton,
  FreundeRufus, Himmel, Wetter, HausBote, Garten, Gartenweg, GartenSpeicher, Fruehstueck,
  Kaffee, Paeckchen, Schaetze, Tagesplan, BeschaeftigungenKlein, Chronik, Urlaub, Signale, Fenster, Messung,
  // Album 2 (seit 0.46): die Schnittstelle und je Schatz ein Teil (leer, solange er nicht gebaut ist)
  Album2, Album2Feeder, Album2Lantern, Album2Sled, Album2Camera, Album2Radio, Album2Tramp, Album2Picnic, Album2Pool,
  // Der Bau von innen (seit 0.51): Raum und Übergang, je Station ein Teil
  Stube, StubeKochen, StubeBasteln, StubeBett, StubeTv, StubeRegen,
];
for (const Teil of TEILE) {
  for (const k of Reflect.ownKeys(Teil.prototype)) {
    if (k !== 'constructor') Object.defineProperty(PikaPetCard.prototype, k, Object.getOwnPropertyDescriptor(Teil.prototype, k));
  }
  for (const k of Reflect.ownKeys(Teil)) {
    if (!['length', 'name', 'prototype'].includes(k)) Object.defineProperty(PikaPetCard, k, Object.getOwnPropertyDescriptor(Teil, k));
  }
}

export { PikaPetCard };
