export const STYLE_ST_MARMELADE = `
  .st-erdbeeren, .st-konfituere { display: none; }
  .marmelade-kocht .st-erdbeeren, .marmelade-glas:not(.marmelade-kocht) .st-konfituere { display: inline; }
  .marmelade-kocht .st-suppe, .marmelade-kocht .st-ruehr ellipse { fill: #dc3048; }
  .st-konfituere .glas-fuellung { transform-origin: 50px 44px; }
  .raumkreis[data-portions="3"] .st-konfituere .glas-fuellung { transform: scaleY(.75); }
  .raumkreis[data-portions="2"] .st-konfituere .glas-fuellung { transform: scaleY(.5); }
  .raumkreis[data-portions="1"] .st-konfituere .glas-fuellung { transform: scaleY(.25); }
  .raumkreis[data-portions="0"] .st-konfituere .glas-fuellung { display: none; }
  @media (prefers-reduced-motion: no-preference) {
    .marmelade-kocht .st-erdbeeren > g { animation: st-erdbeerwurf .49s ease-in both; }
    .marmelade-kocht .st-erdbeeren > g + g { animation-delay: .27s; }
    @keyframes st-erdbeerwurf {
      0% { translate: 30px -13px; opacity: 0; }
      22% { opacity: 1; }
      42% { translate: 14px -24px; }
      85% { translate: 0 2px; }
      100% { translate: none; }
    }
  }
`;
