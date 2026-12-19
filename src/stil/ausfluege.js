// Die Kulisse liegt vor der Wiese, der Pika zwischen den beiden Bildern.
import { STYLE_BACH } from './bach.js';
import { STYLE_WALD } from './wald.js';
import { STYLE_WALDSEE } from './waldsee.js';
import { STYLE_SPIEGEL } from './spiegel.js';
import { STYLE_SEEROSE } from './see-seerose.js';
import { STYLE_SEE_POST } from './see-post.js';

export const STYLE_AUSFLUEGE = `
  .ausflug-h, .ausflug-v, .ausflug-busch { position: absolute; inset: 0; overflow: hidden; }
  .ausflug-h { z-index: var(--z-st); }
  .ausflug-v { z-index: var(--z-stv); pointer-events: none; }
  .ausflug-busch { left: -9%; right: -9%; z-index: var(--z-talk); }
  .ausflug-busch svg { display: block; width: 100%; height: 100%; }
  .scene.auf-ausflug :is(.phits, .ptags, .hb-t, .fen-t, .fx, .frsay) { visibility: hidden; }
  /* Hinter den Ausflugszielen ruhen auch die Wolken und Flieger. In der
     Stube sieht man sie durch das Fenster, dort ruht nur die Wiese. */
  .scene.auf-ausflug:not(.im-garten) :is(.cloud, .stars b, .precip .pl, .precip .pw, .fog i, .plane .bcn, .plane .strobe,
    .plane .rotor, .plane .prop, .plane .trotor) { animation-play-state: paused !important; }
  ${STYLE_BACH}
  ${STYLE_WALD}
  ${STYLE_WALDSEE}
  ${STYLE_SPIEGEL}
  ${STYLE_SEEROSE}
  ${STYLE_SEE_POST}
`;
