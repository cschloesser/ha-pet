import { BZ, LICHT, LICHT_P } from '../logik/buehne.js';
import { STYLE_GARTEN } from './garten.js';

export const STYLE_BEET = `
  /* Himmel, Wetter und Pika bleiben. Zaun und Gartenweg ersetzen alles am Boden. */
  .scene.im-garten :is(.land, .lights, .tvl, .birds, .mice, .kites, .flowers, .foods, .friends, .gifts, .props,
    .acts, .actsf, .held, .fore, .fest-b, .fest-f, .grass, .poops, .ff) { visibility: hidden; }
  .scene.im-garten .garten-h { z-index: ${BZ.bau}; pointer-events: none; }
  .garten-h > svg { display: block; width: 100%; height: 100%; }
  .shade .garten-h { filter: ${LICHT}; }
  .scene:not(.im-garten) .garden { display: none; }
  .garden {
    position: absolute; bottom: calc(var(--gb) - var(--H) * .014); z-index: ${BZ.beet};
    pointer-events: none; transition: filter 2.5s;
  }
  .garden svg { display: block; width: 100%; height: auto; overflow: visible; }
  .shade .garden { filter: ${LICHT_P}; }
  .jam-tuch { position: absolute; pointer-events: none; }
  .jam-tuch svg { display: block; width: 100%; height: auto; overflow: visible; }
  .jam-tuch .jam-inhalt { transform-origin: 50px 44px; }
  .jam-brot { position: absolute; top: 66%; width: 23%; transform: translate(-50%, -68%) rotate(-12deg); }
  .jam-brot.gross { width: 29%; transform: translate(-50%, -68%) rotate(9deg); }
  .shade .fx .jam-tuch { filter: ${LICHT_P}; }
  .pika.beet-arbeit .paws { display: inline; transform: translate(11px, 11px); }
  @media (prefers-reduced-motion: no-preference) {
    .jam-tuch .jam-inhalt { transition: transform .75s ease-in-out; }
    .jam-tuch { animation: jam-decke .45s ease-out; }
    .jam-brot svg { animation: jam-brot .55s ease-out; }
    @keyframes jam-decke { from { opacity: 0; transform: translateY(6px); } }
    @keyframes jam-brot { from { opacity: 0; transform: translateY(-45%) scale(.6); } }
    .pika.beet-arbeit .hop { animation: beet-beugen 1.2s ease-in-out 2; }
    .pika.beet-arbeit .paws ellipse:last-child { animation: beet-pfote .6s ease-in-out 4; }
    @keyframes beet-beugen {
      40%, 65% { transform: scale(1.04, .91) rotate(4deg); }
    }
    @keyframes beet-pfote {
      50% { transform: translate(8px, -4px); }
    }
  }
  ${STYLE_GARTEN}
`;
