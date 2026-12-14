const STYLE_WINTERLIED = `
  .winterton { position: absolute; pointer-events: none; margin: calc(-.417 * var(--ton)) 0 0 calc(-.5 * var(--ton));
    width: var(--ton); animation: winterton var(--dauer) ease-in-out both; }
  .winterton svg { width: 100%; display: block; }
  @keyframes winterton {
    0% { opacity: 0; transform: scale(.2); }
    19% { opacity: .94; transform: translate(calc(.39 * var(--tx)), calc(.12 * var(--ty))) scale(.48); }
    46% { opacity: 1; }
    79% { opacity: 1; }
    100% { opacity: 0; transform: translate(var(--tx), var(--ty)) scale(1.05); }
  }
  .winterton.akkord { animation-name: winterklang; }
  @keyframes winterklang {
    0% { opacity: 0; transform: scale(.55); }
    16% { opacity: 1; transform: scale(1.07); }
    35%, 75% { opacity: 1; transform: translateY(-4px); }
    100% { opacity: 0; transform: translateY(-12px) scale(.93); }
  }
  .winterton .vor-frost { animation: vorton 1s both; }
  .winterton .eisblume { transform-origin: 21px 17px; animation: kristall 1.36s ease-out both; }
  @keyframes vorton { 0%, 78% { opacity: 1; } 100% { opacity: 0; } }
  @keyframes kristall {
    0%, 57% { opacity: 0; transform: scale(.38) rotate(-17deg); }
    80% { opacity: 1; transform: scale(1.09) rotate(4deg); }
    100% { opacity: 1; transform: none; }
  }
  .bird.zugabe .bb { animation: bhop .38s ease-out; }
  .bird.singt .bh { transform: rotate(-12deg); }
  .bird .bw[aria-disabled="true"] { cursor: default; }
  @media (prefers-reduced-motion: reduce) {
    .winterton, .winterton.akkord, .winterton .eisblume, .bird.zugabe .bb { animation: none; }
    .winterton .vor-frost { display: none; animation: none; }
    .winterton:not(.akkord) { transform: translate(var(--tx), var(--ty)); }
    .bird.singt .bh { transform: none; }
  }
`;

export { STYLE_WINTERLIED };
