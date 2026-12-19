// Die Schachtel hat eine Rückwand auf der Wiese und eine Vorderwand in .fx.
// Für die Katze dazwischen gilt dieselbe Reihenfolge wie bei jedem Besuch.
import { BZ } from '../logik/buehne.js';

export const STYLE_KARTON = `
  .fr-schachtel {
    position: absolute; transform: translate(-50%, -91.5%);
    pointer-events: none;
  }
  .karton-hinten { z-index: ${BZ.requisit}; }
  .fr-schachtel > svg { display: block; width: 100%; overflow: visible; }
  .fr-karton {
    position: absolute; width: max(44px, calc(var(--pw) * .68)); height: max(44px, calc(var(--pw) * .49));
    transform: translate(-50%, -50%); appearance: none; background: transparent; padding: 0; border: 0;
    cursor: pointer; pointer-events: auto; touch-action: manipulation;
  }
  .fr-karton:disabled { pointer-events: none; }
  .karton-hinten.wartet::before {
    content: ''; position: absolute; inset: -10% -15% -25%; z-index: -1;
    background: radial-gradient(closest-side, #fffbbc 15%, #ffef8599 48%, transparent);
  }
  .karton-pappe { transform-origin: 60px 86px; animation: kartonfalten .55s ease-out reverse; }
  .fr-schachtel.gefaltet > svg { transform-origin: 50% 91%; animation: kartonfalten .65s ease-in both; }
  @keyframes kartonfalten {
    28% { transform: scale(1.05, .72); }
    68% { transform: scale(.9, .15); opacity: 1; }
    100% { transform: scale(.08); opacity: 0; }
  }
  .fr-katzumi.karton-lugt .hop, .pika.karton-lauscht .hop { transform: translateX(5%) rotate(9deg) scale(1.04, .91); }
  .fr-katzumi.karton-lugt .eye, .pika.karton-lauscht .eye { transform: translate(1px, 1.8px); }
  .pika.karton-sucht .hd { transform: rotate(-12deg); }
  .pika.karton-sucht .face { transform: translateX(-3px); }
  .pika.karton-lauscht .hd { transform: rotate(7deg); }
  .pika.karton-lauscht .face { transform: translate(2px, 1px); }

  /* Körpermitte x=78 im 120er Bild. 110 % Weg plus 15 % Versatz
     ergeben 1,25 Katzenbreiten. Der Rand liegt bei y=29 im 100er
     Bild. In der Hocke schauen gerade die beiden Ohren darüber. */
  .fr-katzumi.karton-hinein .hop { animation: kartonsatz .8s ease-in-out both; }
  .fr-katzumi.karton-heraus .hop { animation: kartonsatz .8s ease-in-out reverse both; }
  .fr-katzumi.karton-versteckt { pointer-events: none; }
  .fr-katzumi:is(.karton-hinein, .karton-versteckt, .karton-heraus) .shadow { opacity: 0; }
  @keyframes kartonsatz {
    0% { translate: 0; transform: none; }
    19% { translate: 0; transform: scale(1.09, .76); }
    53% { translate: 58% -105%; transform: rotate(7deg); }
    78% { translate: 108% -66%; transform: rotate(3deg); }
    96%, 100% { translate: 110% -3%; transform: none; }
  }
  .fr-katzumi.karton-versteckt .hop { translate: 110% -3%; transition: translate .4s ease-in-out; }
  .fr-katzumi.karton-oben .hop { translate: 110% -40%; transition-timing-function: cubic-bezier(.3, 1.48, .6, 1); }
  .fr-katzumi.karton-schlaf .hop { translate: 110% -35%; }
  .fr-katzumi.karton-schlaf .eye { display: none; }
  .fr-katzumi.karton-schlaf .seye { display: inline; }
  .fr-katzumi.karton-versteckt:not(.karton-oben):not(.karton-schlaf) .ear-l { animation: twitch .5s .55s; }
  .fr-katzumi.karton-versteckt:not(.karton-oben):not(.karton-schlaf) .ear-r { animation: twitch .5s 1.7s reverse; }
  .frsay.karton-stimme .anchor { left: 175%; top: -50%; }
  .frsay.karton-stimme.left .anchor { left: -75%; }
  .karton-pfoetchen, .karton-klopf { opacity: 0; }
  .fr-schachtel.geklopft .karton-klopf { animation: kartonklopf .58s ease-out; }
  @keyframes kartonklopf { 15%, 60% { opacity: 1; } 45%, 100% { opacity: 0; } }
  .fr-schachtel.besetzt:is(.geklopft, .schlummert) .karton-pfoetchen { opacity: 1; transition: opacity .12s .22s; }
  @media (prefers-reduced-motion: reduce) {
    .fr-schachtel .karton-pappe, .fr-schachtel.gefaltet > svg, .fr-schachtel.geklopft .karton-klopf,
    .fr-katzumi.karton-versteckt:not(.karton-oben):not(.karton-schlaf) .ear,
    .fr-katzumi.karton-hinein .hop, .fr-katzumi.karton-heraus .hop { animation: none; }
    .fr-katzumi.karton-versteckt .hop, .fr-schachtel.besetzt:is(.geklopft, .schlummert) .karton-pfoetchen { transition: none; }
    .fr-katzumi.karton-lugt .hop, .pika.karton-lauscht .hop,
    .pika.karton-lauscht .hd, .pika.karton-sucht .hd { transform: none; }
  }
`;
