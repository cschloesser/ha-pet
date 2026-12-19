// Der Mittelpunkt zwischen den beiden sitzt auf der Bodenlinie.
// Die Bühne spiegelt den ganzen Brief samt Griffen, die Taste bleibt aufrecht.
export const STYLE_POST = `
  .fr-post { position: absolute; pointer-events: none; }
  .fr-post svg {
    position: absolute; top: calc(-1.2 * var(--ph)); left: calc(-1.2 * var(--ph));
    width: calc(2.4 * var(--ph)); height: calc(1.4 * var(--ph)); overflow: visible;
  }
  .fr-briefkasten {
    position: absolute; transform: translate(-50%, -50%); appearance: none; padding: 0; border: 0;
    width: max(44px, calc(var(--ph) * .42)); height: max(44px, calc(var(--ph) * .46));
    cursor: pointer; pointer-events: auto; touch-action: manipulation; background: transparent;
  }
  .fr-briefkasten:disabled { pointer-events: none; }
  .post-blick .eye { transform: translate(1.5px, 1px); }
  .post-blick .hop { transition: transform .42s ease-in-out; }
  .post-blick .face { transform: translateX(2px); }
  .post-reicht .hop { transform: translateX(10%) rotate(9deg) scale(1.03, .94); }
  .fr-pino.post-reicht .hop { transform: translateX(14%) rotate(8deg) scale(1.07, .95); }
  .post-spaeht .hd { transform: rotate(-12deg); }
  .post-spaeht .eye { transform: translate(1px, -1.6px); }
  .post-staunt .hop { transform: rotate(-6deg) scale(.98, 1.03); }
  .post-staunt .eye { transform: translate(1.4px, -.5px) scale(1.16); }
  .post-staunt .omouth { display: inline; }
  .post-lugt .face { transform: translate(5px, 1px); }
  .fr-pino.post-lugt .face { transform: translate(5px, -2px); }
  .post-lugt .hop { transform: rotate(4deg) scale(1, .95); }
  .post-lugt .eye { transform: translate(1.6px, 0); }
  .post-liest .eye { transform: translate(.6px, 2px); }
  .post-liest .hd { transform: rotate(9deg); }
  .post-laechelt .eye { display: none; }
  .post-laechelt .heye { display: inline; }
  .post-laechelt .chk { opacity: .92; }
  @media (prefers-reduced-motion: no-preference) {
    .post-herz .post-stempelherz {
      transform-box: fill-box; transform-origin: center; animation: post-puls .96s ease-in-out;
    }
    @keyframes post-puls { 20%, 55% { transform: scale(1.38); } 36%, 76% { transform: scale(1); } }
  }

  .post-kasten { animation: post-bringen .68s ease-out; transition: transform .54s ease-in-out; }
  @keyframes post-bringen { from { transform: translate(42px, -9px) rotate(12deg) scale(.7); opacity: 0; } }
  .post-fahne { transform-origin: 21px -28px; transform: rotate(174deg) scale(.52); transition: transform .38s; }
  .post-bereit .post-fahne { transform: none; animation: post-wackeln 1.45s .39s ease-in-out infinite; }
  @keyframes post-wackeln { 20% { transform: rotate(11deg); } 36% { transform: rotate(-9deg); } 53% { transform: rotate(6deg); } 70% { transform: none; } }
  .post-umschlag, .post-pika, .post-pino { transition: transform .55s ease-in-out, opacity .28s; }
  .post-umschlag { transform: translate(41px, -22px) rotate(-17deg); }
  .post-pino { transform: translate(47px, -16px) rotate(28deg) scale(.9, 1.1); }
  .post-pika { transform: translate(-46px, -4px); }
  .post-schickt .post-umschlag { transform: translate(-3px, -44px); }
  .post-schickt .post-pino { transform: translate(14px, -41px) rotate(25deg); }
  .post-einwurf .post-umschlag { transform: translate(-3px, -35px) scale(1, .01); }
  .post-einwurf .post-pino { transform: translate(23px, -28px) rotate(28deg); }
  .post-bereit .post-pino { transform: translate(51px, -4px) scale(.85); }

  /* Die schmal gefaltete Seite kommt zuerst aus dem Schlitz. Die Schrägen
     schließen an den Knicken bei -18 und +18 bündig aneinander an. */
  .post-papier {
    opacity: 0; transform: translate(-3px, -35px) scale(.2, .06);
    transition: transform .55s ease-in-out, opacity .22s;
  }
  .post-falte { transition: transform .72s ease-in-out; }
  .post-links { transform: translateY(9px) skewY(14deg); }
  .post-mitte { transform: skewY(-14deg); }
  .post-rechts { transform: translateY(-9px) skewY(14deg); }
  .post-kritzelei { opacity: 0; transition: opacity .52s .5s; }
  .post-zieht .post-pino { transform: translate(43px, -12px) rotate(12deg); }
  .post-zieht .post-pika { transform: translate(-22px, -29px) rotate(-25deg); }
  .post-zieht .post-papier { opacity: 1; transform: translate(-8px, -30px) scale(.26, .34); }
  .post-stockt .post-pika { transform: translate(-35px, -25px) rotate(-38deg); }
  .post-stockt .post-papier { transform: translate(-14px, -31px) rotate(-12deg) scale(.42, .62); }
  .post-offen .post-kasten { transform: translate(5px, 3px) scale(.81); }
  .post-offen .post-papier { transform: translate(-7px, -36px) rotate(6deg) scale(1.14, 1.1); }
  .post-offen .post-pika { transform: translate(-64px, -32px) rotate(-32deg) scale(1, 1.24); }
  .post-offen .post-pino { transform: translate(53px, -21px) rotate(35deg) scale(.91, 1.2); }
  .post-fangen .post-papier { transform: translate(0, -22px) scale(.89, .86); }
  .post-fangen .post-pika { transform: translate(-47px, -17px) rotate(-22deg) scale(1, 1.3); }
  .post-fangen .post-pino { transform: translate(47px, -17px) rotate(22deg) scale(.88, 1.18); }
  .post-glatt .post-kasten { transform: translate(5px, 0) scale(.51); }
  .post-glatt .post-papier { transform: translate(0, -17px) rotate(2deg) scale(1, .86); }
  .post-glatt .post-falte { transform: none; }
  .post-glatt .post-falte path + path { opacity: 0; }
  .post-glatt .post-mitte path:first-child { fill: #fff3cc; }
  .post-glatt .post-kritzelei { opacity: 1; }
  .post-glatt .post-pika { transform: translate(-54px, -15px) rotate(-40deg) scale(1, 1.35); }
  .post-glatt .post-pino { transform: translate(56px, -11px) rotate(40deg) scale(.88, 1.2); }

  .post-ecke .post-kasten { transform: translate(85px, 0) scale(.62); }
  .post-ecke .post-papier { transform: translate(-3px, -47px) rotate(-11deg) scale(1.1, 1); }
  .post-ecke .post-pika { transform: translate(-58px, -30px) rotate(-27deg); }
  .post-ecke .post-pino { transform: translate(51px, -43px) rotate(41deg) scale(.95, 1.2); }
  .post-dach .post-papier { transform: translate(0, -78px) rotate(4deg); }
  .post-dach .post-pika { transform: translate(-29px, -56px) rotate(-36deg); }
  .post-dach .post-pino { transform: translate(26px, -59px) rotate(29deg) scale(.94, 1.16); }
  @media (prefers-reduced-motion: no-preference) {
    .post-halt { transition: transform .48s ease-in-out; }
    .post-offen:not(.post-ecke, .post-fangen) :is(.post-papier, .post-pika, .post-pino) {
      transition-timing-function: cubic-bezier(.25,.9,.42,1.19);
    }
  }
  .post-ende .post-papier, .post-ende .post-kasten { transition: opacity .48s; opacity: 0; }
  .post-ende .post-pika { transform: translate(-46px, -4px); }
  .post-ende .post-pino { transform: translate(51px, -4px) scale(.85); }
  .post-dach.post-ende .post-pika { transform: translate(-13px, -4px); }
  .post-dach.post-ende .post-pino { transform: translate(18px, -4px) scale(.85); }
  @media (prefers-reduced-motion: reduce) {
    .fr-post .post-kasten, .fr-post .post-fahne { animation: none; }
    .fr-post.fr-post *, .post-blick .hop, .post-blick .face, .post-blick .hd, .post-blick .eye { transition: none; }
  }
`;
