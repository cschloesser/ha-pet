// Die Wasserfläche beginnt unter der letzten Bohle. Pikas Spiegelbild ist
// ein Kind der Figur, seine Haltungen und das Winken sind getrennt steuerbar.
export const STYLE_SPIEGEL = `
  .see-spiegel {
    display: none; position: absolute; inset: 0; pointer-events: none;
  }
  .am-waldsee .see-spiegel {
    display: block; transform-origin: 50% 94.5%;
    transform: translateY(var(--see-abstand)) scaleY(-.88);
    opacity: .79;
  }
  .see-spiegel:not(.see-lugt) .pk {
    mask-image: linear-gradient(transparent, #000c 18%, #000 40%, #000 83%, #0009);
  }
  /* Ein paar schmale, gebrochene Glanzlinien laufen über das gespiegelte Fell. */
  .see-spiegel::after {
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(90deg, transparent 7%, #d2ffff 18%, transparent 42%) 0 29% / 100% 1.4%,
      linear-gradient(90deg, transparent 54%, #d4ffff 72%, transparent 97%) 0 72% / 100% 1.7%,
      linear-gradient(90deg, transparent 12%, #ddffff 28%, transparent 75%) 0 85% / 100% 1.7%;
    background-repeat: no-repeat; opacity: .74;
  }
  .see-spiegel.see-lugt {
    opacity: .94; clip-path: inset(-8% -18% 27% -18%);
    transform: translate(86%, calc(var(--see-abstand) + var(--ph) * .75)) scale(-.95, .95);
  }
  .see-spiegel.see-duckt { opacity: 0; }
  .see-spiegel.see-duckt > .flip { translate: 0 -41%; scale: 1.12 .14; }
  .see-spiegel.see-lugt.see-duckt > .flip { translate: 0 62%; scale: 1; }
  .see-spiegel.see-lugt::after { display: none; }
  /* Verkehrte Welt. Gleiches Koordinatensystem und gleicher Fußpunkt wie
     .pika, aber ein fester Platz im Hintergrund statt auf dem Heimweg. */
  .see-sitz {
    position: absolute; left: 0; top: calc(var(--gy) - var(--ph) * .945);
    width: var(--pw); height: var(--ph); transform-origin: 50% 94.5%;
    pointer-events: none;
  }
  .see-schaut-nach .hd { transform: rotate(10deg); }
  .see-schaut-nach .face { transform: translate(3px, 2px); }
  .see-schaut-nach .eye { transform: translate(1px, 1px); }
  .see-schaut-nach .ear-r { transform: rotate(15deg); }
  /* Das Bild bleibt beim Niesen reglos. Alle Bewegungen gelten nur für
     den oberen Pika, nicht für das zweite SVG unter derselben Hülle. */
  .pika.see-kitzelt > .clipw .eye { transform: scaleY(.48); }
  .pika.see-kitzelt > .clipw .hd { transform: rotate(-13deg) translateY(-2px); }
  .pika.see-niest > .clipw .omouth { display: inline; }
  .pika.see-niest > .clipw :is(.mth, .wmouth) { display: none; }
  .see-spiegel.see-grummelt .ear-l { transform: rotate(-21deg); }
  .see-spiegel.see-grummelt .ear-r { transform: rotate(19deg); }
  .see-spiegel.see-grummelt .eye { transform: scaleY(.8); }
  .see-spiegel.see-grummelt .brow { stroke-width: 2.35; }
  .pika.see-lacht > .clipw .mth { display: none; }
  .pika.see-lacht > .clipw .wmouth { display: inline; }
  .pika.see-duckt > .clipw .hop { transform: scale(1.03, .82) rotate(7deg); }
  .pika.see-duckt > .clipw .eye, .see-spiegel.see-zwinkert .eye-r,
  :is(.pika.see-zu > .clipw, .see-spiegel.see-zu, .pika.see-lacht > .clipw, .see-spiegel.see-lacht) .eye { display: none; }
  .pika.see-duckt > .clipw .seye, .see-spiegel.see-zwinkert .seye-r,
  :is(.pika.see-zu > .clipw, .see-spiegel.see-zu) .seye,
  :is(.pika.see-lacht > .clipw, .see-spiegel.see-lacht) .heye { display: inline; }
  :is(.pika.see-schaut > .clipw, .see-spiegel.see-schaut) .face { transform: translate(1px, 3.2px); }
  :is(.pika.see-schaut > .clipw, .see-spiegel.see-schaut) .hd { transform: rotate(9deg); }
  :is(.pika.see-kopf > .clipw, .see-spiegel.see-kopf) .hd { transform: rotate(-12deg); }
  :is(.pika.see-zunge > .clipw, .see-spiegel.see-zunge) .tongue { display: inline; transform: scale(1.6, 2.3); }
  .pika.see-staunt > .clipw .eye { transform: scale(1.22); }
  .pika.see-staunt > .clipw .mth { display: none; }
  .pika.see-staunt > .clipw .omouth { display: inline; }
  /* Genau die beiden Vorderpfoten, auf denen er eben noch stand. Das
     Spiegelbild hängt am Pika, daher oben nur die Figur in .clipw bewegen. */
  :is(.pika.see-winkt > .clipw, .see-spiegel.see-winkt) .feet > .ffoot:last-child {
    transform: translate(11px, -27px) rotate(-57deg) scale(1.05, 1.15);
  }
  /* Beim Verstecken kneift er die Augen zu und kuschelt sich in die Pfoten. */
  .pika.see-duckt > .clipw .feet > .ffoot:nth-child(2) { transform: translate(1px, -26px) rotate(-52deg) scale(1.08, 1.15); }
  .pika.see-duckt > .clipw .feet > .ffoot:last-child { transform: translate(1px, -24px) rotate(52deg) scale(1.08, 1.15); }

  .see-wasser {
    position: absolute; width: max(44px, var(--pw)); height: max(44px, calc(var(--ph) * .78));
    transform: translate(-50%, 50%); appearance: none; background: transparent;
    border: 0; border-radius: 50%; padding: 0; cursor: pointer; touch-action: manipulation;
  }
  .see-wasser.ktap:focus-visible { border-radius: 50%; outline: 2px dashed #174550; box-shadow: 0 0 0 4px #fffac9; }
  .see-wasser::before, .see-wasser::after {
    content: ''; position: absolute; inset: 14% -4% 5%;
    border: 2px solid #fff9c6; border-right-color: transparent; border-left-color: transparent;
    border-radius: 50%; opacity: .8;
  }
  .see-wasser::after { inset: 22% -11% -4%; opacity: .55; }
  .see-ruf {
    position: absolute; transform: translateY(50%) rotate(-5deg); font-weight: 800;
    font-size: clamp(11px, calc(var(--ph) * .146), 24px);
    color: #174755; background: #e4fffc; border: 1.4px solid #40868b; text-align: center;
    padding: .16em .5em; border-radius: 1em; box-shadow: 0 2px 3px #14586630;
  }
  .see-ruf:empty { display: none; }
  .see-ruf::before, .see-ruf::after {
    content: ''; position: absolute; width: .32em; height: .32em; top: 74%; left: -.62em;
    background: #e4fffc; border-radius: 50%; border: 1px solid #40868b;
  }
  .see-ruf::after { width: .14em; height: .14em; left: -.9em; top: 100%; }
  .see-ruf.neben-steg { translate: 0 calc(var(--ph) * -.65); }
  .see-ruf.neben-steg::before { left: 40%; top: 108%; }
  .see-ruf.neben-steg::after { left: 32%; top: 147%; }
  .see-kreise { position: absolute; width: var(--pw); height: calc(var(--ph) * .38); transform: translate(-50%, 50%); }
  .see-kreise svg { display: none; position: absolute; width: 100%; top: 50%; transform: translateY(-50%); }
  .see-kreise.see-seitlich svg { display: block; }
  .see-kreise i { position: absolute; inset: 0; opacity: 0; border-radius: 50%; border: 2px solid #dcfffe; }
  .see-kreise.wellenschlag i:first-child { opacity: .86; border-top-color: transparent; }
  @media (prefers-reduced-motion: no-preference) {
    .pika.see-kitzelt > .clipw .nose { animation: nwig .11s ease-in-out infinite alternate; }
    .pika.see-niest > .clipw .hop { animation: sneeze .45s ease-out; }
    .pika.see-niest > .clipw .ear-l { animation: twitch .5s; }
    .pika.see-niest > .clipw .ear-r { animation: twitch .5s reverse; }
    .am-waldsee .see-spiegel { transition: opacity .42s ease-in-out; }
    .see-spiegel > .flip { transition: translate .55s ease-in-out, scale .55s ease-in-out; }
    .see-kreise.see-seitlich svg { animation: see-saum 1.35s ease-in-out infinite alternate; }
    @keyframes see-saum { from { translate: -1.5% 0; } to { translate: 1.5% 2%; } }
    .see-spiegel::after { animation: see-wasserlicht 2.8s ease-in-out infinite alternate; }
    @keyframes see-wasserlicht { to { translate: 7% 3%; opacity: .46; } }
    .am-waldsee .pika .feet > .ffoot { transition: transform .28s ease-in-out; }
    :is(.pika.see-winkt > .clipw, .see-spiegel.see-winkt) .feet > .ffoot:last-child {
      animation: see-gruss 1.28s ease-in-out;
    }
    @keyframes see-gruss {
      from { transform: none; }
      20%, 61% { transform: translate(12px, -24px) rotate(-28deg) scale(1.05, 1.15); }
      39%, 80% { transform: translate(11px, -31px) rotate(-78deg) scale(1.05, 1.15); }
      to { transform: translate(11px, -27px) rotate(-57deg) scale(1.05, 1.15); }
    }
    .see-wasser::after { animation: see-locken 1.6s ease-out infinite; }
    @keyframes see-locken { from { transform: scale(.85); opacity: .9; } to { transform: scale(1.12); opacity: 0; } }
    .see-kreise.wellenschlag i { animation: see-kreis 1.42s ease-out both; }
    .see-kreise.wellenschlag i:nth-child(2) { animation-delay: .24s; }
    .see-kreise.wellenschlag i:nth-child(3) { animation-delay: .49s; }
    @keyframes see-kreis { from { transform: scale(.15); opacity: 1; } to { transform: scale(1.64); opacity: 0; } }
  }
  @media (prefers-reduced-motion: reduce) {
    .am-waldsee :is(.pika, .see-sitz) :is(.hop, .hd, .face, .ear, .eye) { transition: none; }
  }
`;
