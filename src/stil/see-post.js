// Alles in den 120 × 100 Einheiten der echten Figur. Der Steg endet bei x 107.
// Die Spiegelhülle spiegelt Griff und Blatt mit, auch beim Nachhausehoppeln.
export const STYLE_SEE_POST = `
  .see-post { pointer-events: none; }
  /* Die normale Maske würde alles links und rechts der Figur abschneiden,
     insbesondere die abgelegte Flasche und das schräg gehaltene Papier. */
  .see-spiegel.see-postbild .pk { mask-image: none; }
  .see-spiegel.see-postbild.see-lacht .mth { display: none; }
  .see-spiegel.see-postbild.see-lacht .wmouth { display: inline; }
  .see-spiegel.see-postbild.see-zunge .tongue { transform: scale(2.2, 2.8); }
  .fl-schatten { opacity: 0; }
  .clipw .fl-liest:not(.fl-rollt) .fl-schatten { opacity: .24; }
  .fl-glas { transform: translate(112px, 95px) rotate(16deg); }
  .see-spiegel .see-post:not(.fl-hebt) .fl-glas { visibility: hidden; }
  .fl-hebt .fl-kiel, .fl-blatt, .fl-blatt .pfotensiegel { opacity: 0; }
  .fl-blatt { transform: translate(120px, 50px) rotate(52deg) scale(.14, .7); }
  .fl-greift .ffoot:last-child { transform: translate(6px, -2px) rotate(29deg); }
  .see-spiegel .fl-greift:not(.fl-hebt) .ffoot:last-child { transform: none; }
  .fl-hebt .fl-glas { transform: translate(108px, 56px) rotate(140deg); }
  .fl-hebt .ffoot:nth-child(2) { transform: translate(0, -9px) rotate(26deg); }
  .fl-hebt .ffoot:last-child { transform: translate(12px, -31px) rotate(-23deg); }
  .fl-plopp .fl-korken { transform: translate(-10px, 1px) rotate(22deg); }
  .fl-plopp .ffoot:last-child { transform: translate(18px, -42px) rotate(-42deg); }
  .fl-zieht .fl-korken { transform: translate(26px, -19px) rotate(30deg); }
  .fl-zieht .fl-rolle { transform: translateX(-36px) scale(.82); }
  .fl-zieht .ffoot:last-child { transform: translate(18px, -37px) rotate(-25deg); }
  .fl-liest .fl-glas { transform: translate(10px, 82px) rotate(180deg); }
  .fl-liest .fl-korken { transform: translate(-7px, -7px) rotate(18deg); }
  .fl-liest .fl-rolle { opacity: 0; }
  .fl-liest .fl-blatt { opacity: 1; transform: translate(89px, 74px); }
  .fl-liest .ffoot:nth-child(2) { transform: translate(-15px, -12px) rotate(-33deg); }
  .fl-liest .ffoot:last-child { transform: translate(14px, -11.5px) rotate(28deg); }
  .fl-ratlos .fl-blatt { transform: translate(85px, 70px) rotate(-13deg); }
  .fl-ratlos .ffoot:nth-child(2) { transform: translate(-17px, -12px) rotate(-42deg); }
  .fl-ratlos .ffoot:last-child { transform: translate(12px, -20px) rotate(19deg); }
  .fl-gruss .pfotensiegel { opacity: 1; }
  .fl-zeigt .ffoot:last-child { transform: translate(6px, -22px) rotate(-8deg) scale(1.15); }
  .pika.see-mitlesen > .clipw .hd { transform: rotate(-17deg); }
  .pika.see-schief > .clipw .hd { transform: translate(-3px, 7px) rotate(-34deg); }
  .pika.see-mitlesen > .clipw .eye { transform: translate(-1.9px, 1px); }
  .pika.see-schief > .clipw .eye { transform: translate(-1px, -2px); }
  .fl-lupft .fl-blatt { transform: translate(65px, 62px) rotate(-12deg); }
  .fl-lupft .ffoot:nth-child(2) { transform: translate(-37px, -18px) rotate(-37deg); }
  .fl-lupft .ffoot:last-child { transform: translate(-9px, -27px) rotate(20deg); }
  .fl-hoeher .fl-blatt { transform: translate(59px, 39px) rotate(-18deg); }
  .fl-hoeher .ffoot:nth-child(2) { transform: translate(-40px, -36px) rotate(-32deg); }
  .fl-hoeher .ffoot:last-child { transform: translate(-15px, -46px) rotate(24deg); }
  .fl-wendet .fl-blatt { transform: translate(88px, 59px) scaleX(.04); }
  .fl-wendet .ffoot:nth-child(2) { transform: translate(5px, -20px) rotate(-46deg); }
  .fl-wendet .ffoot:last-child { transform: translate(-8px, -35px) rotate(32deg); }
  .fl-versteckt .fl-blatt { transform: translate(90px, 51px) scale(1.29, 1.36); }
  .fl-versteckt .ffoot:nth-child(2) { transform: translate(-21px, -28px) rotate(-26deg); }
  .fl-versteckt .ffoot:last-child { transform: translate(21px, -28px) rotate(26deg); }
  .fl-auge .fl-blatt { transform: translate(85px, 66px) rotate(21deg) scale(1.17); }
  .fl-auge .ffoot:nth-child(2) { transform: translate(-23px, -28px) rotate(-24deg); }
  .fl-auge .ffoot:last-child { transform: translate(10px, -8px) rotate(40deg); }
  .see-spiegel .fl-auge .fl-blatt { transform: translate(94px, 66px) rotate(-21deg) scale(1.17); }
  .see-spiegel .fl-auge .ffoot:nth-child(2) { transform: translate(-10px, -8px) rotate(-34deg); }
  .see-spiegel .fl-auge .ffoot:last-child { transform: translate(23px, -28px) rotate(32deg); }
  .fl-grimasse .fl-blatt { transform: translate(59px, 75px) rotate(9deg) scale(.9); }
  .fl-grimasse .ffoot:nth-child(2) { transform: translate(-43px, -17px) rotate(-28deg); }
  .fl-grimasse .ffoot:last-child { transform: translate(-19px, -8px) rotate(20deg); }
  .fl-rollt .fl-glas { transform: translate(106px, 56px) rotate(140deg); }
  .fl-rollt .fl-blatt { opacity: 0; transform: translate(102px, 59px) rotate(52deg) scale(.1, .6); }
  .fl-rollt .ffoot:nth-child(2) { transform: translate(0, -10px) rotate(27deg); }
  .fl-rollt .ffoot:last-child { transform: translate(12px, -34px) rotate(-23deg); }
  .fl-zu .fl-rolle { opacity: 1; transform: none; }
  .fl-zu .fl-korken { transform: none; }
  .fl-traegt .fl-glas { transform: translate(89px, 61px) rotate(134deg) scale(.84); }
  .fl-traegt .ffoot:nth-child(2), .fl-traegt .ffoot:last-child { transform: none; }
  @media (prefers-reduced-motion: no-preference) {
    .see-post:not(.fl-hebt) .fl-glas { animation: fl-schaukeln 2.45s ease-in-out; }
    @keyframes fl-schaukeln {
      from { transform: translate(230px, 122px) rotate(-10deg); opacity: 0; }
      16% { opacity: 1; }
      34% { transform: translate(184px, 108px) rotate(8deg); }
      65% { transform: translate(138px, 110px) rotate(-7deg); }
    }
    .fl-glas { transition: transform .79s ease-in-out; }
    /* Erst spiegeln, wenn auch der Boden der Flasche aus dem Wasser ist. */
    .see-spiegel .fl-hebt:not(.fl-plopp) .fl-glas { animation: fl-auftauchen .28s .51s backwards; }
    @keyframes fl-auftauchen { from { opacity: 0; } }
    .fl-schatten { transition: opacity .22s; }
    .fl-liest:not(.fl-rollt) .fl-schatten { transition-delay: .6s; }
    .am-waldsee .pika .fl-hebt .feet > .ffoot { transition-duration: .5s; }
    .am-waldsee .pika .fl-hebt:not(.fl-plopp) .feet > .ffoot { transition-duration: .79s; }
    .fl-korken { transition: transform .44s cubic-bezier(.15, .95, .4, 1.32); }
    .fl-rolle { transition: transform .61s ease-in-out, opacity .33s; }
    .fl-blatt { transition: transform .51s ease-in-out, opacity .36s; }
    .fl-blatt .pfotensiegel { transition: opacity .24s; }
    .fl-wendet .fl-blatt, .am-waldsee .pika .fl-wendet .feet > .ffoot { transition-duration: .34s; }
    .fl-zeigt .ffoot:last-child { animation: fl-antippen 1.24s ease-in-out; }
    @keyframes fl-antippen {
      28%, 77% { transform: translate(-4px, -21px) rotate(24deg); }
      52% { transform: translate(11px, -31px) rotate(-58deg); }
    }
    .fl-rollt .fl-blatt { transition-delay: 0s, .29s; }
  }
  @media (prefers-reduced-motion: reduce) {
    .fl-wendet .fl-blatt { transform: translate(88px, 59px) scaleX(.24); }
  }
`;
