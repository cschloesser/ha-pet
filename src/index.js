/*
 * Pika Pet Card – ein kleiner Pika (Pfeifhase) wohnt im Home-Assistant-Dashboard.
 *
 *   Pika antippen      → streicheln (Herzchen, Glück steigt); lang drücken = kraulen, das lohnt am meisten
 *   Szene antippen     → die Welt antwortet: Blume staubt, Wolke tröpfelt, Stern fällt, an der Tür klopft es
 *   Löwenzahn-Knopf    → füttern (Futter fällt herunter, er hoppelt hin und frisst)
 *   Nachts             → schläft er mit Zipfelmütze im Bau (Standard: Sonnenuntergang bis -aufgang)
 *   Ab und zu, Gewitter → verschwindet er in seinem Bau und schaut heraus
 *   Über den Tag        → macht er kleine Häufchen (erst in die Klo-Ecke am Stein); antippen = wegmachen
 *   Ab und zu Besuch    → Vögelchen landet auf Bau, Laterne oder Stein; Maus schaut hinter dem Stein hervor
 *   Bei Regen           → hüpft ein Frosch auf die Wiese und quakt, eine Schnecke kriecht ein Stück heraus
 *   Echte Flugzeuge     → ziehen über den Himmel, mit Flugnummer und Ziel (Flightradar24-Integration)
 *   Beschäftigungen     → liest, spielt Gameboy, liegt mit dem Tablet in der Wiese, lässt bei Wind einen
 *                         Drachen steigen, guckt bei Regen im Bau Fernsehen (höchstens alle 12–20 Minuten)
 *   Sonst              → schaut sich um, hoppelt, knabbert Blumen, sammelt Heu, putzt sich
 *   Haus-Bote           → zeigt Waschmaschine, Trockner und Spülmaschine (läuft mit Fortschritt, fertig,
 *                         ausgeräumt) als Requisiten am Bau und erinnert, solange nichts ausgeräumt ist
 *   Festtage            → Kürbis, Laterne, Adventskranz, Stiefel, Tannenbaum, Feuerwerk, Konfetti, Ostereier,
 *                         Maibaum, Wimpel, Geburtstagskuchen; dazu passende Hüte
 *   Freund-Pika Pino    → kommt zu Besuch, spielt Fangen, sitzt mit ihm, piepst im Duett
 *   Himmel              → Sternschnuppen in klaren Nächten, Glühwürmchen in Sommernächten
 *   Päckchen            → wer sich gut kümmert (nichts lange unter 50 %), verdient Päckchen: Sie schweben am Ballon
 *                         herein, der Pika schießt sie mit der Zwille vom Himmel. Leckerli oder Schätze fürs Album,
 *                         ist es voll, Tricks und Gold für die Schätze.
 *   Tagebuch            → Tipp auf die Statusleiste: was er heute und gestern erlebt hat (aus dem Verlauf der Helfer
 *                         in HA abgeleitet), dazu seine Schätze und die Entdeckungen (was man alles tun kann)
 *                         und mit chronicle_entity der Rückblick
 *   Besuche (Vögelchen, Maus, Frosch, Schnecke, Pino) werden aus der Uhrzeit berechnet und sind auf allen Geräten gleich.
 *
 * Konfiguration:
 *   type: custom:pika-pet-card
 *   name: Pika                       # Name in der Statusanzeige
 *   entity: input_text.pika_status   # optional: Zustand geräteübergreifend speichern
 *   plan_entity: input_text.pika_plan       # optional: Tagesplan (Vorrat, Päckchen, Verlauf) für alle Geräte gemeinsam
 *   garden: true                            # Pika besucht seinen Garten und kocht Erdbeermarmelade
 *   garden_entity: input_text.pika_garten   # optional: eigener Text-Helfer für ein gemeinsames Beet
 *   chronicle_entity: todo.pikas_chronik    # optional: To-do-Liste als Langzeitgedächtnis, je Pika-Tag ein Eintrag
 *                                           # mit der Tagesbilanz (nur mit entity und plan_entity)
 *   sleep_start: sunset              # Schlafenszeit: "21:00", "sunset" oder z. B. "sunset+01:00"
 *   sleep_end: sunrise               # Aufwachzeit: "07:00", "sunrise" oder z. B. "sunrise-30" (Minuten)
 *   sun_entity: sun.sun              # Sonnenstand (Höhe + Azimut) für Himmel und Sonne
 *   weather_entity: weather.forecast_home   # Wolken, Regen, Schnee, Nebel, Gewitter, Wind
 *   precip_entity: sensor.niederschlag      # optional: Niederschlag in mm/h, darunter bleibt "rainy" trocken
 *   rain_min: 0.3                    # ab so viel mm/h regnet es bei "rainy" (nur mit precip_entity)
 *   areal: huegel                    # Bau: huegel (Erdhügel), fels, stumpf, alpin
 *   flight_entity: sensor.flightradar24_current_in_area   # Flüge im Umkreis (leer = keine Flugzeuge)
 *   flight_radius: 15                # Radius der Integration in km: so weit weg liegt der Bildrand
 *   max_flights: 2                   # höchstens so viele Flugzeuge gleichzeitig (die nächsten)
 *   show_stats: true                 # Satt-/Glück-/Sauber-Balken anzeigen
 *   height: 180                      # Mindesthöhe in px
 *   appliances: [...]                # Haus-Bote: Geräte (siehe README)
 *   coffee: { active, counter, selected }   # Kaffee: Pika trinkt nach jedem Bezug mit (siehe README)
 *   festive: true / birthdays: []    # Festtage und Geburtstage
 *   friend: true / friend_name: Pino # Freund-Pika
 *   shooting_stars: true / fireflies: true   # Himmel-Extras
 *   gifts: true                      # Päckchen für gute Pflege (false = keine)
 *   diary: true / diary_house: true  # Tagebuch (Leiste antippen); Kaffee und Haushaltsgeräte darin
 *   screen_entity: switch.tablet_bildschirm  # optional: Bildschirm-Schalter (Fully Kiosk); an = Begrüßung wie beim Sichtbarwerden
 *
 * Der Blick geht nach Süden: Osten (Sonnenaufgang) links, Westen rechts; auf der Südhalbkugel nach Norden
 * (Osten rechts, Westen links: Sonne, Mond, Flugzeuge, Wind). Mondphase und Mondstand
 * werden aus Datum und Standort (hass.config) berechnet.
 */

import { VERSION } from './version.js';
import { cfgFehler, cfgEnts, cfgHeight } from './logik/einstellungen.js';
import { hasKey, seedRnd, weightedR, sceneUnit, clearSpot } from './logik/hilfen.js';
import { GAIN, POOP, freshStats, serialize, parseStats, mergeStats, statsNeuer, feldKey, feldNeuer, feldZeit, FELD_VORAUS, HEIL } from './logik/zustand.js';
import { sunTimes, skyPos } from './logik/himmel.js';
import {
  FLOWER_COLORS, numAttr, WEATHER, WX_HOLD, twilight, wxCover, starOp, hexRgb, seasonPos, seasonKey, seasonPal,
  FLOWER_SEASON, landColors, wxTemp, wxLogAdd, wxRows, wxLogMerge, SNOW, snowHours, snowDepth, wxProgThen, BOW,
  rainbow,
} from './logik/wetter.js';
import { flightAloft, flightGhost, planeLag, PLANE_OLD, planeStale, planeClock } from './logik/flugzeuge.js';
import {
  HAY_MAX, PLAN_MIN, MEM_BITS, MEM_GUT, MEM_TONNE, MEM_TONNE2, planBlank, pikaDay, planSer, planParse, hayNow, planApply, planKeep, planOld,
} from './logik/tagesplan.js';
import { festDay, festEaster, festAdvent1, FEST_AHEAD, festMoments, festBirthdate } from './logik/feste.js';
import { FRIEND_LAST, FRIENDS, FRIEND_KEYS, friendKind } from './logik/besucher.js';
import { boteRow, boteEmptyOn, boteMap, boteLabel, boteLabelMode, boteSmell } from './logik/haus-bote.js';
import { PET_CALM, petGain, KRAUL, kraulGain, MIMIK, worldPick, worldFront } from './logik/interaktion.js';
import {
  ACT_WIN, ACT_GAP, ACT_WALK, ACT_LEN, ACT_NOJOIN, bigStart, miniStart, miniHas, ACT_SMALL, poopClean, poopWhen,
  WALK_MAX, WALK_LATE, WALK_REJOIN, walkSpeed, HOP_MS, KITE_LEAN, kitePaw, hopRound, JUMPS, EAR_SWING, jumpBusy,
  JUMP_IN, jumpInOk, chaseFar, ACT_PX, WX_STOP, sportPlan, PROP_SEL, KRAM, ACT_BIG, ACT_CLS, ACT_RECENT,
} from './logik/beschaeftigungen.js';
import {
  MINI_W, MINI_ACTS, MINI_PROG, MINI_REST, miniProg, miniOk, miniBase, miniSwap, miniChain, BOAT_T, boatPuffs, bezAt,
  boatPos, GLIDER_STEP, gliderThrows, groundSpot,
} from './logik/beschaeftigungen-klein.js';
import { GIFT, giftLv, giftLvs, giftTre, giftMile, giftAllGold, giftKind, giftCode } from './logik/paeckchen.js';
import { A2_KEYS, A2_N, A2_FULL, giftLv2, giftLvs2, a2Begun, a2AllGold, giftPickTre } from './logik/album2.js';
import { coffeeBrews, coffeeLabel, coffeeQueue, COFFEE_NEXT_GAP } from './logik/kaffee.js';
import { SIG, sigTime, binKind, binPlan, binDone, wardrobePick, vacMode, vacRuns } from './logik/signale.js';
import { WIN, winIds, winName, winLage, winSeit, winText } from './logik/fenster.js';
import { URLAUB, urlaubAt, urlaubCut } from './logik/urlaub.js';
import { REIHE, RANG, RANG_N, buehneZ, BUEHNE_MAX, BUEHNE, BZ } from './logik/buehne.js';
import { STYLE } from './stil/szene.js';
import { STYLE_SKY } from './stil/himmel.js';
import { STYLE_FEST } from './stil/feste.js';
import { STYLE_FRIEND } from './stil/pino.js';
import { STYLE_BOTE } from './stil/haus-bote.js';
import { STYLE_COFFEE } from './stil/kaffee.js';
import { STYLE_ACT } from './stil/beschaeftigungen.js';
import { STYLE_GIFT } from './stil/paeckchen.js';
import { STYLE_DIARY_BTN } from './stil/tagebuch.js';
import { STYLE_URLAUB } from './stil/urlaub.js';
import { STYLE_SIG } from './stil/signale.js';
import { STYLE_FEN } from './stil/fenster.js';
import { STYLE_A2 } from './stil/album2.js';
import { STYLE_AUSFLUEGE } from './stil/ausfluege.js';
import { STYLE_WINTERLIED } from './stil/winterlied.js';
import { STYLE_STUBE } from './stil/stube.js';
import { STYLE_STUBE_BASTELN } from './stil/stube-basteln.js';
import { STYLE_STUBE_BETT } from './stil/stube-bett.js';
import { STYLE_STUBE_TV } from './stil/stube-tv.js';
import { STYLE_IGEL } from './stil/igel.js';
import { STYLE_BEET } from './stil/beet.js';
import { STYLE_REGENSCHEIBE } from './stil/regenscheibe.js';
import { ROOM_ACTS, ROOM_SET, ROOM_AREALE, RU, ROOM_GY, ROOM_W, ROOM_PAD, ROOM_BED_UP, ROOM_PAW, roomGeo, ROOM_T, ROOM_BED_MIN, ROOM_OUT_MIN, roomWeights, ROOM_SOUP, roomSoup, ROOM_PIC, roomPic, ROOM_JAR, roomJars, ROOM_SHELF, ROOM_SHELF_W, roomShelf, roomMem } from './logik/stube.js';
import { roomBack, roomBackFx, roomFront, roomMemSvg } from './grafik/stube.js';
import { DREAM } from './grafik/momente.js';

// Das Stylesheet der Karte in der Reihenfolge von _build (src/karte/aufbau.js), für die Tests der Bühne
const STYLES = [STYLE, STYLE_SKY, STYLE_FEST, STYLE_FRIEND, STYLE_IGEL, STYLE_BOTE, STYLE_COFFEE, STYLE_ACT, STYLE_GIFT, STYLE_DIARY_BTN, STYLE_URLAUB, STYLE_SIG, STYLE_FEN, STYLE_A2, STYLE_STUBE, STYLE_STUBE_TV, STYLE_REGENSCHEIBE, STYLE_STUBE_BASTELN, STYLE_AUSFLUEGE, STYLE_WINTERLIED, STYLE_STUBE_BETT, STYLE_BEET].join('');
import { FIND_GROUPS, FINDS, findsParse, findsSer, diaryDerive } from './logik/tagebuch.js';
import {
  CHRONIK, chronikDatum, chronikTag, chronikStart, chronikVersatz, chronikZoneOk, chronikKod, chronikLies, chronikMisch, chronikBilanz,
  chronikTage, chronikFehlt, chronikPlan, chronikUrlaub,
} from './logik/chronik.js';
import {
  RUECK, RUECK_TXT, rueckDatum, rueckTage, rueckMonat, rueckJm, rueckJmPlus, rueckJmVgl, rueckSerien, rueckSummen, rueckGast, rueckSatz, rueckFazit,
} from './logik/rueckblick.js';
import { AREALE, randStil } from './grafik/areale.js';
import { LOOKOUT_SVG, LOOKOUT_RAND, pooRoll, pooSwirl } from './grafik/szene.js';
import { KIRBY_SVG, RUFUS_SVG, KATZUMI_SVG, FRIEND_ICON } from './grafik/freunde.js';
import { FRIEND_SVG } from './grafik/besucher.js';
import { PikaPetCard } from './karte.js';
import { SEE_VARIANTEN, seeVariante } from './logik/waldsee.js';
import { gardenSer, gardenParse, gardenStage, gardenDue, gardenMayEat, gardenPortions } from './logik/garten.js';

if (!customElements.get('pika-pet-card')) {
  customElements.define('pika-pet-card', PikaPetCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: 'pika-pet-card',
    name: 'Pika Pet Card',
    description: 'Ein kleiner Pika wohnt im Dashboard – füttern, streicheln, beim Schlafen zuschauen.',
    preview: true,
    documentationURL: 'https://github.com/cschloesser/ha-pet#readme',
  });
  console.info(`%c PIKA-PET-CARD %c ${VERSION} `, 'background:#ad8664;color:#fff;border-radius:3px 0 0 3px', 'background:#f0e2cf;color:#5a4030;border-radius:0 3px 3px 0');
}
// Für die Tests (test/, node --test): reine Funktionen und die Klasse herausgeben. Im Browser setzt niemand
// __pikaTest, dort passiert nichts.
if (typeof globalThis !== 'undefined' && typeof globalThis.__pikaTest === 'function') {
  globalThis.__pikaTest({
    SEE_VARIANTEN, seeVariante, gardenSer, gardenParse, gardenStage, gardenDue, gardenMayEat, gardenPortions,
    VERSION, PikaPetCard, STYLES, REIHE, RANG, RANG_N, buehneZ, BUEHNE_MAX, BUEHNE, BZ, PLAN_MIN, HAY_MAX, GIFT, ACT_LEN, hasKey, boteRow, clearSpot, sceneUnit,
    planBlank, planSer, planParse, planApply, hayNow, giftLv, pikaDay, MEM_GUT, giftTre, giftMile, giftAllGold, giftKind, giftCode,
    A2_KEYS, A2_N, A2_FULL, giftLv2, giftLvs2, a2Begun, a2AllGold, giftPickTre, planKeep, planOld,
    URLAUB, urlaubAt, urlaubCut, chronikUrlaub, coffeeBrews, coffeeLabel, coffeeQueue, COFFEE_NEXT_GAP, boteEmptyOn, boteMap, boteLabel, boteLabelMode, boteSmell,
    SIG, sigTime, binKind, binPlan, binDone, wardrobePick, vacMode, vacRuns, MEM_TONNE, MEM_TONNE2,
    WIN, winIds, winName, winLage, winSeit, winText,
    cfgFehler, cfgEnts, cfgHeight,
    freshStats, serialize, parseStats, mergeStats, statsNeuer, feldKey, feldNeuer, feldZeit, FELD_VORAUS, HEIL, seedRnd, weightedR,
    sunTimes, festDay, festEaster, festAdvent1, festBirthdate,
    GAIN, PET_CALM, KRAUL, petGain, kraulGain, worldPick, worldFront, MIMIK, FINDS, FIND_GROUPS, findsParse, findsSer,
    WEATHER, twilight, wxCover, starOp, hexRgb, seasonPos, seasonKey, seasonPal, landColors, FLOWER_COLORS, FLOWER_SEASON,
    wxLogAdd, wxLogMerge, wxRows, wxTemp, numAttr, WX_HOLD, snowDepth, snowHours, SNOW, rainbow, BOW, skyPos, flightAloft, flightGhost, planeLag,
    planeClock, planeStale, PLANE_OLD,
    POOP, poopWhen, ACT_SMALL, ACT_WALK, WALK_MAX, walkSpeed, HOP_MS, hopRound, JUMPS, jumpBusy, JUMP_IN, jumpInOk, chaseFar,
    festMoments, FEST_AHEAD, FRIEND_LAST, KRAM, PROP_SEL, WALK_LATE, WALK_REJOIN, KITE_LEAN, kitePaw, EAR_SWING, poopClean, sportPlan,
    MINI_W, MINI_ACTS, MINI_REST, MINI_PROG, miniProg, miniOk, miniBase, miniSwap, miniChain, groundSpot, ACT_NOJOIN, WX_STOP, miniHas,
    miniStart, bigStart, ACT_WIN, ACT_GAP, BOAT_T, boatPos, boatPuffs, bezAt, gliderThrows, GLIDER_STEP, ACT_PX, wxProgThen,
    CHRONIK, chronikDatum, chronikTag, chronikStart, chronikVersatz, chronikZoneOk, chronikKod, chronikLies, chronikMisch, chronikBilanz,
    chronikTage, chronikFehlt, chronikPlan, diaryDerive,
    RUECK, RUECK_TXT, rueckDatum, rueckTage, rueckMonat, rueckJm, rueckJmPlus, rueckJmVgl, rueckSerien, rueckSummen, rueckGast, rueckSatz, rueckFazit,
    AREALE, randStil, LOOKOUT_SVG, LOOKOUT_RAND, pooRoll, pooSwirl,
    FRIENDS, FRIEND_KEYS, friendKind, FRIEND_SVG, KIRBY_SVG, RUFUS_SVG, KATZUMI_SVG, FRIEND_ICON, MEM_BITS,
    ROOM_ACTS, ROOM_SET, ROOM_AREALE, RU, ROOM_GY, ROOM_W, ROOM_PAD, ROOM_BED_UP, ROOM_PAW, roomGeo, ROOM_T, ROOM_BED_MIN, ROOM_OUT_MIN, roomWeights, ROOM_SOUP, roomSoup,
    ROOM_PIC, roomPic, ROOM_JAR, roomJars, ROOM_SHELF, ROOM_SHELF_W, roomShelf, roomMem, roomMemSvg, DREAM, giftLvs,
    roomBack, roomBackFx, roomFront, ACT_BIG, ACT_CLS, ACT_RECENT,
  });
}
