// Stil für Pino

import { BZ } from '../logik/buehne.js';
import { LANE_S } from '../logik/einstellungen.js';
import { PK_DIM } from '../grafik/pika.js';
import { PINO_FILL } from '../grafik/besucher.js';
import { STYLE_KARTON } from './freunde-karton.js';
import { STYLE_RUFUS } from './freunde-rufus.js';
import { STYLE_POST } from './freunde-post.js';
import { STYLE_SCHATZ } from './freunde-schatz.js';

// Die Zustandsklassen (walking, blink, twitch-l, happy, groom, calling, look-f, left …) wirken über allgemeine
// Regeln aus STYLE, die nicht an .pika hängen; Pino trägt sie an seinem eigenen .friend-Element. --ph/--pw
// setzt das Skript an .friends auf Pinos Größe, damit Sprechblase, Schatten usw. mitskalieren.
const STYLE_FRIEND = `
  .friends { position: absolute; inset: 0; pointer-events: none; }
  .friend {
    position: absolute; left: 0; top: calc(var(--gy) - var(--ph) * .945); width: var(--pw); height: var(--ph);
    z-index: ${BZ.pino}; cursor: pointer; pointer-events: auto; will-change: transform;
    transform-origin: 50% 94.5%; /* Füße: auf der hinteren Spur (depth) kleiner, er bleibt auf ihr stehen */
  }
  /* Pinos Sprechblase: gleiche Lage wie .friend, aber in der Sprech-Ebene über dem Wetter. Gleicher Ursprung, damit
     sie beim Verkleinern auf der hinteren Spur über seinem Kopf bleibt. */
  .frsay {
    position: absolute; left: 0; top: calc(var(--gy) - var(--ph) * .945); width: var(--pw); height: var(--ph);
    z-index: var(--z-talk); pointer-events: none; transform-origin: 50% 94.5%;
  }
  /* Schrift der Blase: --ph ist an .friends die Größe des Freunds (Katzumi 0,5 vom Pika), ohne Untergrenze spräche
     sie bei Standardhöhe in 5,4 px und Rufus in 7,6 px. Der Innenabstand ist in em und wächst mit, die Spitze
     (.say::after) ist in px und hängt nicht an der Schrift. Die Blase des Pikas (.bubble in STYLE) bleibt, wie sie ist. */
  .frsay .bubble { font-size: max(10px, calc(var(--ph) * .15)); }
  /* Auf der hinteren Spur (depth) ist .frsay samt Blase um LANE_S verkleinert (_frSetX setzt dort .lane1 auch an
     die Hülle der Blase): Die Untergrenze wächst um so viel, damit auch dort 10 px auf dem Bildschirm stehen. */
  .frsay.lane1 .bubble { font-size: max(${+(10 / LANE_S).toFixed(2)}px, calc(var(--ph) * .15)); }
  /* Kirbys Stummelärmchen (.karm, grafik/freunde.js) sind sonst immer zu sehen. Beim Putzen kommen die Pfoten ans
     Gesicht (.groom .paws in STYLE). Pinos Pfoten beim Teilen bleiben auf .fr-pino beschränkt. */
  .friend.groom .karm { display: none; }
  /* Hintere Spur: wie beim Pika Schatten etwas blasser, tagsüber ein Hauch Dunst. Die Ebene setzt _frZ (Bühne). */
  .friend.lane1 .shadow { opacity: .75; }
  /* Pino nutzt wie Pika vorberechnete Fellfarben statt filter (spart Filter-Passes beim Laufen/Fangen). */
  .night .friend.fr-pino .pk { ${PK_DIM(0.8, 0.85, PINO_FILL)} }
  .day:not(.overcast) .friend.fr-pino.lane1 .pk { ${PK_DIM(1.05, 0.85, PINO_FILL)} }
  .friend:not(.fr-pino) .br { transition: filter 1s; }
  .day:not(.overcast) .friend:not(.fr-pino).lane1 .br { filter: saturate(.85) brightness(1.05); }
  /* Nasenstupsen und Heranrücken: kurz nach vorn zum anderen lehnen (Pika und Pino) */
  .pika.nuzzle .hop, .friend.nuzzle .hop { animation: nuzzle .8s ease-in-out; }
  @keyframes nuzzle { 35%, 60% { transform: translateX(2.4%) rotate(2.4deg) scale(1.015, .98); } }
  /* Ohrenwackeln beim Zusammensitzen */
  .pika.wiggle .ear-l, .friend.wiggle .ear-l { animation: fwiggle .3s ease-in-out 4 alternate; }
  .pika.wiggle .ear-r, .friend.wiggle .ear-r { animation: fwiggle .3s .12s ease-in-out 4 alternate-reverse; }
  @keyframes fwiggle { from { transform: rotate(-13deg); } to { transform: rotate(9deg); } }

  /* ---------- Eigene Spiele der Freunde (ab 0.44): Stöckchen, Jagd, Kullern ---------- */
  /* Spielzeug als eigenes Element in .fx (das Stöckchen im Flug und am Boden): Mitte bei left/top 0, Größe und Lage
     setzt das Skript (_frToy, _frToyAt). Was jemand im Maul trägt, steckt in .mf-item, .carry zeigt es (STYLE). */
  .ftoy { position: absolute; left: 0; top: 0; pointer-events: none; transition: opacity .4s; }
  .ftoy svg { display: block; width: 100%; height: 100%; overflow: visible; }
  .ftoy.off { opacity: 0; }
  /* Die letzte Erdbeere. Das Blatt liegt in der Effektebene. Einzig die
     ganze Frucht ist bedienbar, auch vor der Nase der beiden. */
  .fr-beerenteller {
    --beere: max(23px, calc(var(--ph) * .38));
    position: absolute; width: var(--beere); height: var(--beere); transform: translate(-50%, -50%);
  }
  .fr-beerenteller > svg { position: absolute; top: 62%; left: -40%; width: 180%; }
  .fr-erdbeere {
    position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
    width: max(44px, var(--beere)); height: max(44px, var(--beere)); padding: 0; border: 0; border-radius: 50%;
    background: transparent; appearance: none; display: grid; place-items: center;
    cursor: pointer; pointer-events: auto; touch-action: manipulation;
  }
  .fr-erdbeere svg { width: var(--beere); height: var(--beere); pointer-events: none; transform-origin: 50% 88%; }
  .fr-erdbeere:enabled::before {
    content: ''; position: absolute; width: 142%; height: 142%; border-radius: 50%; pointer-events: none;
    background: radial-gradient(closest-side, #fffbbc 15%, #ffef8599 46%, transparent 100%); z-index: -1;
  }
  .fr-erdbeere:enabled svg { animation: beerenwink 1.65s ease-in-out infinite; }
  .fr-erdbeere:disabled { cursor: default; opacity: 1; }
  .fr-erdbeere:disabled svg { transform: scale(1.09, .88); }
  @keyframes beerenwink { 38% { transform: rotate(-9deg); } 55% { transform: rotate(7deg); } 70% { transform: rotate(-4deg); } }
  /* --hin zeigt vom Teilenden zum anderen, egal auf welcher Seite er sitzt.
     Beim Zurückschieben wandert das größere Stück vorn am kleinen vorbei. */
  .fr-beerenteller.geteilt { --weg: 29%; }
  .fr-beerenteller.angebot { --weg: 52%; }
  .fr-beerenteller.zurueck { --weg: -46%; }
  .fr-beerenteller > span { position: absolute; inset: 0; transition: transform .68s ease-in-out; }
  .fr-beerenteller > span svg { display: block; width: 100%; height: 100%; animation: beerenstueck .4s ease-out; }
  .fr-gross { z-index: 1; transform: translate(calc(var(--hin) * var(--weg)), 8%) rotate(16deg) scale(.93); }
  .fr-klein { transform: translate(calc(-1 * var(--hin) * var(--weg)), 10%) rotate(-22deg) scale(-.71, .71); }
  @keyframes beerenstueck { from { transform: scale(.6); } 60% { transform: translateY(-11%); } }
  .beere-teilen .eye { transform: translate(1.1px, 1.3px); transition: transform .25s; }
  .beere-teilen.beere-schaut .eye { transform: translate(1.4px, -.5px); }
  .beere-schaut .hd { transform: rotate(-9deg); }
  .beere-greift .hop, .beere-schiebt .hop { transform: translateX(4%) rotate(6deg) scale(1.03, .93); }
  .beere-schiebt .hop { transform: translateX(8%) rotate(8deg) scale(1.04, .91); }
  .pika.beere-greift .paws, .pika.beere-schiebt .paws, .fr-pino.beere-greift .paws, .fr-pino.beere-schiebt .paws {
    display: inline; transform: translate(15px, 9px);
  }
  .beere-rot .chk { fill: #ff7461; opacity: .9; transform: scale(1.32); }
  .beere-rot .nsm { display: inline; --nsm: #e63143; transform-box: fill-box; transform-origin: center; transform: scale(1.85); }
  .beere-leckt .tongue { display: inline; animation: beerenschleck .72s ease-in-out both; }
  @keyframes beerenschleck { 0%, 100% { transform: scale(0); } 40%, 65% { transform: translateY(-4px) scale(1.5, 1.9); } }
  @media (prefers-reduced-motion: reduce) {
    .fr-erdbeere:enabled svg, .fr-beerenteller > span svg, .beere-leckt .tongue { animation: none; }
    .fr-beerenteller > span, .beere-teilen .hop, .beere-teilen .hd, .beere-teilen .eye { transition: none; }
    .beere-greift .hop, .beere-schiebt .hop, .beere-schaut .hd { transform: none; }
  }
  /* Die Feder (das Blatt) pendelt am Faden, aufgehängt an der Spitze des Halms im Maul des Pikas */
  .carry .fdangle { transform-box: fill-box; transform-origin: 50% 0%; animation: fdangle 1.3s ease-in-out infinite alternate; }
  @keyframes fdangle { from { transform: rotate(-11deg); } to { transform: rotate(11deg); } }
  /* Rufus rennt dem Stöckchen nach, die Schlappohren fliegen nach hinten (Angelpunkt oben, nicht unten wie bei
     Stehohren). In .flip gespiegelt zeigen sie auch nach links nach hinten. */
  .friend.fdash .ear { transform-origin: 50% 12%; }
  .friend.fdash .ear-l { animation: fflap .2s ease-in-out infinite alternate; }
  .friend.fdash .ear-r { animation: fflap .2s .1s ease-in-out infinite alternate; }
  @keyframes fflap { from { transform: rotate(14deg); } to { transform: rotate(46deg); } }
  /* Katzumi duckt sich und wackelt mit dem Hinterteil, bevor sie springt */
  .friend.kwig .hop { animation: kwig .17s ease-in-out infinite alternate; }
  @keyframes kwig { from { transform: scale(1.12, .82) rotate(-3.5deg); } to { transform: scale(1.12, .82) rotate(3.5deg); } }
  /* Kirby kullert: eingerollt (Füße und Ärmchen weg) dreht er sich um die Mitte seiner Kugel, um --kra (ganze
     Umdrehungen, auf die Länge des Wegs gerundet, mindestens eine: Er kommt aufrecht an) in --krd (so lange wie die
     Überblendung des Wegs, _frSetX). In .flip gespiegelt dreht er nach links andersherum, also immer vorwärts. */
  .friend.kroll .hop { transform-origin: 64.2% 56%; animation: kroll var(--krd, 1.6s) linear both; }
  @keyframes kroll { from { transform: rotate(0deg); } to { transform: rotate(var(--kra, 360deg)); } }
  .friend.kroll .feet, .friend.kroll .karm { display: none; }
  /* „Bewegung reduzieren“: Das Skript spielt dann die ruhigen Fassungen (calmMotion), hier ruht zur Sicherheit auch,
     was sich von selbst bewegt */
  @media (prefers-reduced-motion: reduce) {
    .carry .fdangle, .friend.fdash .ear-l, .friend.fdash .ear-r, .friend.kwig .hop, .friend.kroll .hop { animation: none; }
  }
  ${STYLE_KARTON}
  ${STYLE_RUFUS}
  ${STYLE_POST}
  ${STYLE_SCHATZ}
  `;

export { STYLE_FRIEND };
