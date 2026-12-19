// Die große Landschaft samt Spiegelung steht still. Nur die kleine
// Libelle und ein paar helle Striche auf dem Wasser bewegen sich.
export const STYLE_WALDSEE = `
  .waldsee-bild {
    display: block; position: absolute; inset: 0; width: 100%; height: 100%;
    overflow: hidden; pointer-events: none;
  }
  @media (prefers-reduced-motion: no-preference) {
    .see-funkeln { animation: see-schimmer 3.6s ease-in-out infinite alternate; }
    @keyframes see-schimmer { from { opacity: .48; } to { transform: translateX(4px); } }
    .see-libelle { animation: see-schwimmen 6.4s ease-in-out infinite; }
    .see-fluegel { transform-origin: 4px -2px; animation: see-flattern .16s ease-in-out infinite alternate; }
    @keyframes see-schwimmen {
      24% { transform: translate(-9px, 2px); }
      43%, 54% { transform: translate(-16px, -6px) rotate(6deg); }
      78% { transform: translate(4px, -8px) rotate(-5deg); }
    }
    @keyframes see-flattern { to { transform: scaleY(.5) skewX(-11deg); } }
  }
`;
