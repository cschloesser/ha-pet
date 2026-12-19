// Die kurzen Abläufe im Beet bleiben auch als Standbilder lesbar.
export const STYLE_GARTEN = `
  .beet-regen { stroke-dasharray: 4 6; }
  .beet-topf { transform-origin: 49px 26px; }
  .beet-bedeckt, .beet-guss, .beet-kochen .beet-glanz { opacity: 0; }
  .beet-kochen .beet-glas { transform-origin: 50px 5px; transform: translate(22px, 12px) scale(.74); }

  @media (prefers-reduced-motion: no-preference) {
    .beet-tuete { transform-origin: 49px 35px; animation: beet-schuetten 2.4s ease-in-out both; }
    @keyframes beet-schuetten {
      24%, 46%, 68% { transform: translate(6px, -18px) rotate(-60deg); }
      35%, 57% { transform: translate(6px, -19px) rotate(-48deg); }
      72% { opacity: 1; }
      90%, 100% { opacity: 0; transform: translate(16px, -16px) rotate(-22deg); }
    }
    .beet-korn { animation: beet-fallen .72s ease-in both; }
    @keyframes beet-fallen {
      from { transform: translate(var(--weg), -21px); opacity: 0; }
      12%, 86% { opacity: 1; }
      to { opacity: 0; }
    }
    .beet-bedeckt { animation: beet-zudecken 2.4s both; }
    @keyframes beet-zudecken { 0%, 74% { opacity: 0; transform: translateY(5px); } 94%, 100% { opacity: 1; transform: none; } }
    .beet-kanne { transform-origin: 53px 17px; animation: beet-giessen 2.4s ease-in-out both; }
    @keyframes beet-giessen {
      0%, 100% { transform: translate(10px, 2px) rotate(24deg); opacity: 0; }
      20%, 80% { transform: none; opacity: 1; }
      50% { transform: rotate(-3deg); }
    }
    .beet-regen { animation: beet-rieseln 2.4s linear both; }
    @keyframes beet-rieseln {
      0%, 15%, 90%, 100% { opacity: 0; }
      23%, 79% { opacity: 1; }
      to { stroke-dashoffset: -120; }
    }

    .beet-laub { animation: beet-abraeumen 2.4s both; }
    @keyframes beet-abraeumen { 20% { opacity: 1; } 64%, 100% { opacity: 0; } }
    .beet-korb { animation: beet-hinstellen 2.4s both; }
    @keyframes beet-hinstellen { 0%, 14% { opacity: 0; transform: translateY(9px); } 40% { opacity: 1; transform: none; } }
    .beet-pfluecken { animation: beet-flug .93s ease-in-out both; }
    @keyframes beet-flug {
      42% { transform: translate(calc(var(--weg) * .5), -13px) rotate(-18deg) scale(.92); }
      81% { transform: translate(var(--weg), calc(var(--hoch) + 2px)) rotate(4deg) scale(.76); }
      to { transform: translate(var(--weg), var(--hoch)) scale(calc(.88 / 1.15)); }
    }

    .beet-dampf { animation: beet-dampfen .52s ease-out 2 both; }
    @keyframes beet-dampfen {
      from { transform: translateY(5px); opacity: 0; }
      32% { opacity: .94; }
      to { transform: translateY(-4px); opacity: 0; }
    }
    .beet-topf { animation: beet-kippen 2.4s ease-in-out both; }
    @keyframes beet-kippen {
      38% { transform: none; }
      52%, 72% { transform: translate(18px, -8px) rotate(21deg); opacity: 1; }
      85%, 100% { transform: translate(-4px, 0); opacity: 0; }
    }
    .beet-guss { animation: beet-giessstrahl 2.4s linear both; }
    @keyframes beet-giessstrahl { 0%, 51%, 73%, 100% { opacity: 0; } 54%, 70% { opacity: 1; } }
    .beet-kochen .beet-mus { transform-origin: 50px 44px; animation: beet-fuellen 2.4s linear both; }
    @keyframes beet-fuellen { 0%, 54% { transform: scaleY(0); } 74% { transform: none; } }
    .beet-kochen .beet-glas { animation: beet-zeigen 2.4s ease-in-out both; }
    @keyframes beet-zeigen { 78% { transform: translate(22px, 12px) scale(.74); } 94%, 100% { transform: none; } }
    .beet-kochen .beet-deckel, .beet-kochen .beet-glanz { animation: beet-deckeln 2.4s ease-out both; }
    @keyframes beet-deckeln {
      0%, 85% { transform: translateY(-7px); opacity: 0; }
      95%, 100% { transform: none; opacity: 1; }
    }
  }
`;
