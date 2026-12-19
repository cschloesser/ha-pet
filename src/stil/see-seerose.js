export const STYLE_SEEROSE = `
  /* Das Bild läuft unsichtbar bis zum Steg. Beim ersten Blick sitzt es
     schon geduckt hinter dem Blatt und taucht dort auf. */
  .am-waldsee .see-spiegel.see-fehlt { visibility: hidden; opacity: 0; }
  .see-seerose {
    position: absolute; width: var(--pw); transform: translate(-50%, 50%);
    pointer-events: none;
  }
  .see-seerose svg { display: block; width: 100%; overflow: visible; }
  .see-seerose.versinkt { opacity: 0; }
  @media (prefers-reduced-motion: no-preference) {
    .see-seerose { animation: seerose-kommt .52s ease-out; transition: opacity .65s ease-in; }
    @keyframes seerose-kommt { from { opacity: 0; } }
    .see-seerose.versinkt svg { animation: seerose-treibt .83s ease-in both; }
    @keyframes seerose-treibt { to { transform: translate(22%, 6%); } }
    .see-seerose.bebt .seerosen-blatt { animation: seerose-wiegt 1.15s ease-out; }
    @keyframes seerose-wiegt {
      21% { transform: translateY(-2px) rotate(4deg); }
      47% { transform: translateY(1px) rotate(-3deg); }
      72% { transform: rotate(1.5deg); }
    }
    .see-seerose.bebt .seerosen-wasser { animation: seerose-welle .98s ease-out; }
    @keyframes seerose-welle { from { transform: scale(.82); } 76% { transform: scale(1.1); opacity: .3; } }
  }
`;
