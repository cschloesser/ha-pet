// Das Fenster bleibt ein Durchblick auf die Wiese. Nur während des Regenspiels
// tritt das Sprossenkreuz zurück, die beiden Reflexe ziehen über das Glas.
const STYLE_REGENSCHEIBE = `
  .st-sprossen { transition: opacity .65s; }
  .raum.t-scheibe .st-sprossen { opacity: .38; }
  .regenscheibe {
    position: absolute; transform: translate(-50%, -50%); width: max(44px, calc(var(--glas) * 1.27));
    height: max(44px, calc(var(--glas) * 1.27)); display: grid; place-items: center;
    cursor: pointer; border-radius: 50%; pointer-events: auto; touch-action: manipulation;
  }
  .regenscheibe.fertig { pointer-events: none; }
  .regenscheibe:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
  .regenscheibe svg { width: var(--glas); height: var(--glas); border-radius: 50%; overflow: hidden; }
  .rg-welle { opacity: 0; transform-box: fill-box; transform-origin: center; }
  .pika.glasblick .hd { transform: rotate(-13deg); }
  .pika.glasblick .face { transform: translate(2px,-3px); }
  .pika.glasblick.rg-folgt .hd { transform: rotate(-6deg); }
  .pika.glasblick.rg-folgt .face { transform: translate(2.6px,0); }
  .pika.glasblick.rg-sinkt .hd { transform: rotate(2deg); }
  .pika.glasblick.rg-sinkt .face { transform: translate(2px,2.2px); }
  .pika.glasblick ~ .psay .anchor { left: 18%; top: 16%; }
  @media (prefers-reduced-motion: reduce) {
    .regenscheibe.klopf .rg-welle { opacity: .6; }
    .pika.glasblick .hd, .pika.glasblick .face, .st-sprossen { transition: none; }
  }
  @media (prefers-reduced-motion: no-preference) {
    .regenscheibe.klopf .rg-welle { animation: rg-kreis .83s ease-out; }
    @keyframes rg-kreis { 0% { opacity: .9; transform: scale(.15); } 100% { opacity: 0; transform: scale(1.3); } }
    .pika.glasblick .hd, .pika.glasblick .face { transition: transform 1.4s ease-in-out; }
    .pika.glasblick:not(.pressed) .eye { animation: rg-blick 12.4s ease-in-out forwards; }
    @keyframes rg-blick {
      0%, 36% { translate: 1.35px -1.6px; }
      68% { translate: 1.15px -.4px; }
      100% { translate: .4px .6px; }
    }
  }
`;

export { STYLE_REGENSCHEIBE };
