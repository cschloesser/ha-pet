// Ein schmaler Streifen vor den Blumen, aber hinter den Geräten. Das Blatt
// fliegt nur während dieses Besuchs. Die kleine Grasgruppe wächst am rechten Rand.
import { buehneZ, LICHT } from '../logik/buehne.js';

const STYLE_IGEL = `
  .igel { position: absolute; z-index: ${buehneZ(0.02, 'mausVorn')}; pointer-events: none; }
  .igel svg { display: block; width: 100%; height: auto; }
  .ig-weg, .ig-bild { position: absolute; inset: 0; transform-origin: 50% 89%; }
  .ig-gras { position: absolute; right: var(--ig-rand); width: 74%; bottom: 10%; transform-origin: 50% 100%; transition: opacity .55s; }
  .igel.fort .ig-gras { opacity: 0; }
  .ig-blatt { position: absolute; left: 45.54%; top: -3%; width: 36%; transform-origin: 50% 50%; }
  .igel .ig-weg.bereit { pointer-events: auto; cursor: pointer; }
  .ig-weg:not(.bereit) .ig-bild svg > * { pointer-events: visiblePainted; }
  .ig-weg.bereit:focus-visible { outline: 2px solid #fff; outline-offset: 3px; border-radius: 48%; }
  .shade .ig-bild svg, .shade .ig-blatt svg { filter: ${LICHT}; }
  .ig-kopf, .ig-nase, .ig-augen, .ig-ruecken, .ig-pfote-a, .ig-pfote-b {
    transform-box: fill-box; transform-origin: 50% 100%;
  }
  .ig-kopf { transform-origin: 80% 75%; transition: transform .45s ease-out; }
  .ig-blick { transition: transform .24s; }
  .igel.raschelt:not(.heim) .ig-kopf, .igel.blickhoch .ig-kopf { transform: rotate(12deg) translateY(-1px); }
  .igel.blickhoch .ig-blick { transform: translate(-1px, -1.6px); }
  .igel.blickrunter .ig-kopf { transform: rotate(-8deg); }
  .igel.blickrunter .ig-blick { transform: translate(-1px, 1.4px); }
  .ig-froh, .igel.freut .ig-augen { display: none; }
  .igel.freut .ig-froh { display: inline; }
  .igel.heim .ig-bild { transform: scaleX(-1); }
  .pika.ig-blick .face { transform: translate(2px, 3.2px); }
  .pika.ig-blick .hd { transform: rotate(6deg); }
  @media (prefers-reduced-motion: no-preference) {
    .igel.raschelt .ig-gras { animation: ig-raschel .75s ease-out 3; }
    @keyframes ig-raschel { 24% { transform: skewX(-14deg); } 54% { transform: skewX(9deg); } 81% { transform: skewX(-5deg); } }
    .igel .ig-ruecken { animation: ig-atmen 3.1s ease-in-out infinite alternate; }
    @keyframes ig-atmen { to { transform: scale(1.015, .973); } }
    .igel .ig-augen { transform-origin: 50% 50%; animation: ig-blinzeln 5.3s infinite; }
    @keyframes ig-blinzeln { 0%, 46%, 50%, 100% { transform: none; } 48% { transform: scaleY(.1); } }
    .igel.tapst .ig-ruecken { animation: ig-schritt .42s ease-in-out infinite; }
    .igel.tapst .ig-pfote-a { animation: ig-fuss .42s linear infinite; }
    .igel.tapst .ig-pfote-b { animation: ig-fuss .42s -.21s linear infinite; }
    .igel.tapst .ig-blatt svg { animation: ig-wiege .42s ease-in-out infinite; }
    @keyframes ig-schritt { 25%, 75% { transform: translateY(-1.6px); } 50% { transform: rotate(-1.8deg); } }
    @keyframes ig-fuss { 0%, 100% { transform: translate(-4px,0); } 50% { transform: translate(4px,0); } 75% { transform: translate(0,-3px); } }
    @keyframes ig-wiege { 40% { transform: translateY(-1.6px) rotate(6deg); } }
    .igel.kitzelt .ig-ruecken { animation: ig-schuetteln .85s ease-in-out; }
    .igel.kitzelt .ig-blatt svg { animation: ig-zittern 1.15s ease-out; }
    @keyframes ig-schuetteln {
      18% { transform: scale(1.04,.91); }
      38%, 66% { transform: rotate(4deg); }
      51%, 77% { transform: rotate(-4deg); }
    }
    @keyframes ig-zittern {
      18% { transform: translateY(3px); }
      40% { transform: translateY(-10px) rotate(-23deg); }
      70% { transform: rotate(11deg); }
    }
    .igel .ig-nase, .pika.ig-freund .nose { transform-origin: center; animation: ig-schnuppern 3.8s var(--ig-t) infinite; }
    @keyframes ig-schnuppern {
      0%, 6%, 13%, 20%, 100% { transform: none; }
      3%, 10%, 16% { transform: translateY(-1.2px) scale(1.18); }
    }
    .igel.winkt .ig-pfote-a { animation: ig-winke .45s ease-in-out 2; }
    @keyframes ig-winke { 50% { transform: translateY(-2px) rotate(13deg); } }
    .igel.heim .ig-bild { animation: ig-kehre .36s ease-in-out; }
    @keyframes ig-kehre { from { transform: none; } 49.9% { transform: scale(.88,.9); } 50% { transform: scale(-.88,.9); } }
  }
  @media (prefers-reduced-motion: reduce) {
    .ig-kopf, .ig-blick { transition: none; }
  }
`;

export { STYLE_IGEL };
