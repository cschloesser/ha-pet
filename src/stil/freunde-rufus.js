// Rufus' Schlappohren hängen nass tief und schwingen dem Kopf beim
// Schütteln hinterher. Die Drehung des Körpers bleibt an den Füßen verankert.
export const STYLE_RUFUS = `
  .rufus-tropft, .rufus-schild { position: absolute; inset: 0; pointer-events: none; }
  .rufus-tropft svg, .rufus-schild svg { display: block; width: 100%; height: 100%; overflow: visible; }
  .rufus-rinnt { animation: rinnen 1.65s ease-in infinite; }
  .rufus-tropft g:first-of-type .rufus-rinnt { animation-delay: -.72s; }
  @keyframes rinnen {
    0% { opacity: 0; transform: scale(.2); }
    20%, 72% { opacity: 1; transform: none; }
    100% { opacity: 0; transform: translateY(28px) scale(.8, 1.35); }
  }
  button.fr-rufus {
    position: absolute; transform: translate(-50%, -50%) scaleX(var(--seite)); cursor: pointer;
    display: grid; place-items: center; padding: 0; border: 0; background: none; appearance: none;
    width: max(44px, calc(var(--ph) * .52)); height: max(44px, calc(var(--ph) * .52));
    pointer-events: auto; touch-action: manipulation;
  }
  button.fr-rufus::before {
    content: ''; position: absolute; inset: -18%; z-index: -1; pointer-events: none; border-radius: 50%;
    background: radial-gradient(closest-side, #ffffc9 20%, #fff28cac 49%, transparent 98%);
  }
  button.fr-rufus svg { height: max(27px, calc(var(--ph) * .45)); pointer-events: none; animation: blattwinkt 1.5s ease-in-out infinite alternate; }
  @keyframes blattwinkt { from { transform: rotate(27deg); } to { transform: translateY(-7%) rotate(42deg); } }
  .rufus-staunt .hd { transform: rotate(9deg); }
  .fr-rufus.rufus-feucht .hop, .pika.rufus-nass .hop { transform: scale(1.02, .92); }
  .rufus-feucht .ear, .rufus-schuettelt .ear { transform-origin: 50% 12%; }
  .rufus-feucht .ear-l { transform: translateY(2.5px) rotate(17deg) scale(.9, 1.13); }
  .rufus-feucht .ear-r { transform: translateY(2.5px) rotate(-17deg) scale(.9, 1.13); }
  .fr-rufus.rufus-holt-luft .hop { transform: scale(.93, 1.09) rotate(-4deg); }
  .rufus-holt-luft .hd { transform: rotate(-11deg); }
  .rufus-duckt .hop { transform: scale(1.04, .84) rotate(-3deg); }
  .rufus-duckt .eye, .rufus-schuettelt .eye { display: none; }
  .rufus-duckt:not(.happy) .seye, .rufus-schuettelt:not(.happy) .seye { display: inline; }
  .rufus-flauschig .hop { transform: scale(1.06, 1.1); }
  .rufus-nass .ear-l { transform: rotate(-49deg); }
  .rufus-nass .ear-r { transform: rotate(48deg); }
  .rufus-nass .hd { transform: translateY(3px) rotate(8deg); }
  .rufus-schuettelt .hop { animation: rufusfell .24s ease-in-out infinite; }
  .rufus-schuettelt .hd { animation: rufuskopf .24s ease-in-out infinite; }
  .rufus-schuettelt .ear-l, .rufus-schuettelt .ear-r { animation: rufusohr .24s -.14s ease-in-out infinite; }
  .rufus-schuettelt .ear-r { animation-delay: -.18s; }
  @keyframes rufusfell { 25% { transform: rotate(5deg) scale(1.03, .95); } 75% { transform: rotate(-5deg) scale(.98, 1.04); } }
  @keyframes rufuskopf { 25% { transform: translateX(4px) rotate(10deg); } 75% { transform: translateX(-6px) rotate(-12deg); } }
  @keyframes rufusohr { 25% { transform: rotate(58deg); } 75% { transform: rotate(-53deg); } }
  /* Das Blatt in der Pfote sitzt in .br und wendet sich mit der Figur. */
  .pika.rufus-blatt .paws { display: inline; transform: translate(10px, 5px); }
  .rufus-schild { inset: auto; left: 80%; top: -1%; width: 40%; height: 72%; transform-origin: 12% 94%; animation: blattauf .42s ease-out; }
  @keyframes blattauf { from { transform: rotate(65deg) scale(.45); } 80% { transform: rotate(-7deg); } }
  .rufus-spritzer { position: absolute; transform-origin: 0 0; pointer-events: none; }
  .rufus-spritzer i {
    position: absolute; width: max(3px, .054em); height: max(5px, .086em); border-radius: 75% 30% 65% 60%;
    background: radial-gradient(ellipse at 38% 36%, #fff 10%, #91e6ff 32%, #50acda 75%); box-shadow: 0 0 0 .7px #35769b;
    opacity: 0; animation: rufusspritzer linear both;
  }
  @keyframes rufusspritzer {
    0% { transform: scale(.45); opacity: 0; }
    12%, 83% { opacity: 1; }
    25% { transform: translate(calc(var(--x) * .25), calc(var(--y) * .25 - var(--bogen) * .75)) rotate(calc(-51deg * var(--winkel))); }
    50% { transform: translate(calc(var(--x) * .5), calc(var(--y) * .5 - var(--bogen))) rotate(calc(-96deg * var(--winkel))); }
    75% { transform: translate(calc(var(--x) * .75), calc(var(--y) * .75 - var(--bogen) * .75)) rotate(calc(-132deg * var(--winkel))); }
    100% { transform: translate(var(--x), var(--y)) scale(.55); opacity: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .rufus-rinnt, button.fr-rufus svg, .rufus-schild, .rufus-spritzer i, .rufus-schuettelt .hop,
    .rufus-schuettelt .hd, .rufus-schuettelt .ear-l, .rufus-schuettelt .ear-r { animation: none; }
    .fr-rufus .hop, .fr-rufus .hd, .fr-rufus .ear, .pika.rufus-duckt .hop, .pika.rufus-nass .ear,
    .pika.rufus-nass .hop, .pika.rufus-nass .hd, .pika.rufus-staunt .hd { transition: none; }
  }
`;
