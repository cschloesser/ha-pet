export const STYLE_SCHATZ = `
  .fr-fund { position: absolute; pointer-events: none; }
  .fr-fund svg {
    position: absolute; width: calc(1.8 * var(--ph)); height: var(--ph); overflow: visible;
    left: calc(-.9 * var(--ph)); top: calc(-.85 * var(--ph));
  }
  .fr-schatz {
    position: absolute; transform: translate(-50%, -50%); appearance: none;
    width: max(44px, calc(var(--ph) * .55)); height: max(44px, calc(var(--ph) * .5));
    background: transparent; padding: 0; border: 0; cursor: pointer; pointer-events: auto; touch-action: manipulation;
  }
  .fr-schatz:disabled { pointer-events: none; }
  .fund-boden, .fund-erde { transform: scale(.58); }
  .fund-graben :is(.fund-boden, .fund-erde) { transform: none; }
  .fund-krumen, .fund-glanz { opacity: 0; }
  .fund-dose { opacity: 0; transform: translateY(3px) rotate(12deg) scale(.71, .1); }
  .fund-da .fund-dose { opacity: 1; transform: none; }
  .fund-da:not(.fund-auf) .fund-glanz { opacity: 1; }
  .fund-deckel { transform-origin: 0 -45px; }
  .fund-auf .fund-deckel { transform: scaleY(-.16); }
  .fund-auf .fund-deckel > :not(:first-child) { opacity: 0; }
  .fr-fund:not(.fund-auf) .fund-foto { visibility: hidden; }
  .fund-auf .fund-dose { transform: rotate(6deg) scale(1.08); }
  .fund-seite .fund-dose { transform: translate(-64px, 0) rotate(-8deg) scale(.66); }
  .fund-seite.fund-tipp .fund-dose { transform: translate(77px, 1px) rotate(6deg) scale(.61); }
  .fund-stock { opacity: 0; transform: translate(4px, -2px) rotate(24deg) scale(.7); }
  .fund-seite .fund-stock { opacity: 1; transform: translate(2px, -5px) rotate(29deg) scale(1.29); }
  .fund-seite:not(.fund-tipp) .fund-stock { scale: -1 1; }
  .fund-entdeckt .fund-stock { transform: translate(-4px, -13px) rotate(25deg) scale(1.29); }
  .fund-entdeckt.fund-tipp .fund-stock { transform: translate(-4px, -13px) rotate(25deg) scale(1.29); }
  .fund-hebt .fund-stock { transform: translate(-42.5px, -24px) scale(1.29); }
  .fund-hebt.fund-tipp .fund-stock { transform: translate(-46px, -37px) scale(1.29); }
  .fund-wurf.fund-tipp .fund-stock { transform: translate(42.5px, -24px) scale(-1.29, 1.29); }
  .fund-im-maul .fund-stock { visibility: hidden; }
  .fund-ende { opacity: 0; }

  .fund-blick .eye, .fund-nase .eye, .fund-greift .eye { transform: translate(1.35px, 1.8px); }
  .fund-nase .hd { transform: translate(1px, 3px) rotate(13deg); }
  .fund-greift .hop { transform: translateX(5%) rotate(5deg) scale(1.02, .94); }
  .fund-nase .hop { transform: translateX(12%) rotate(9deg) scale(1.03, .91); }
  .fund-greift .ffoot:last-child { transform: translate(13px, -21px) rotate(-22deg); }
  .fund-schaut .hd { transform: rotate(-15deg); }
  .fund-schaut .eye { transform: translate(1.65px, -.5px); }
  .fund-faengt .hd { transform: rotate(-10deg); }
  .fund-stolz .hd { transform: rotate(-5deg); }
  .fund-stolz .eye { display: none; }
  .fund-stolz .heye { display: inline; }
  @media (prefers-reduced-motion: no-preference) {
    .fund-boden, .fund-erde { transition: transform 1.12s ease; }
    .fund-dose { transition: transform .62s cubic-bezier(.27,.98,.46,1.14), opacity .24s; }
    .fund-deckel { transition: transform .5s ease-in-out; }
    .fund-auf .fund-deckel > :not(:first-child) { transition: opacity .08s .24s; }
    .fund-da:not(.fund-auf) .fund-dose { animation: dosenklappern 1.65s .7s ease-in-out infinite; }
    @keyframes dosenklappern { 21% { rotate: -7deg; } 36% { rotate: 5deg; } 48% { rotate: -3deg; } 61% { rotate: none; } }
    .fund-da:not(.fund-auf) .fund-glanz { animation: dosenglanz 1.65s alternate infinite; }
    @keyframes dosenglanz { 0%, 40% { opacity: .14; } 75% { opacity: 1; } }
    .fund-graben .fund-krumen { animation: krume .45s .08s 3 ease-out; }
    @keyframes krume {
      0% { opacity: 0; transform: translate(-9px, 5px); }
      16% { opacity: 1; }
      50% { transform: translate(-18px, -19px); }
      100% { opacity: 0; transform: translate(-37px, 8px); }
    }
    .fund-stock { transition: transform .61s ease-in-out, opacity .28s .31s; }
    .fund-wurf .fund-stock { animation: dosenwurf .76s linear; }
    @keyframes dosenwurf {
      from { transform: translate(-46px, -37px) rotate(0) scale(1.29); }
      25% { transform: translate(-24px, -61px) rotate(48deg) scale(1.29); }
      50% { transform: translate(-2px, -66px) rotate(96deg) scale(1.29); }
      75% { transform: translate(20px, -53px) rotate(144deg) scale(1.29); }
      to { transform: translate(42.5px, -24px) rotate(196deg) scale(1.29); }
    }
    .fund-blick .hop, .fr-rufus:is(.fund-nase, .fund-greift) .hop,
    .fund-blick .ffoot, .fund-greift .ffoot { transition: transform .36s; }
    .fund-buddelt .ffoot { animation: buddeln .45s ease-in-out 3; }
    .fund-buddelt .ffoot:last-child { animation-delay: .13s; }
    @keyframes buddeln { 35% { transform: translate(16px, -28px) rotate(-27deg); } 62% { transform: translate(12px, 2px); } }
    .fund-buddelt .ear, .fund-stolz .ear { animation: suchhund .45s ease-in-out 3; }
    @keyframes suchhund { 40% { transform: translate(-1px, -2px) rotate(16deg); } }
    .fund-ende { transition: opacity .48s; }
  }
  @media (prefers-reduced-motion: reduce) {
    :is(.fund-blick, .fund-nase, .fund-schaut, .fund-faengt, .fund-stolz) .hd { transition: none; }
  }
`;
