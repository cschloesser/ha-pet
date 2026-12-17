// Zwei vorübergehende Ebenen anstelle der Zimmerwände. Nur die Kartenleiste,
// die Sprechblase und die Gesten des Pikas gehören an beide Orte.
const STYLE_BACH = `
  .bach-h, .bach-v, .bach-busch { position: absolute; inset: 0; overflow: hidden; }
  .bach-h { z-index: var(--z-st); background: linear-gradient(#91cef3, #e1f4ff 56%); }
  .bach-v { z-index: var(--z-stv); pointer-events: none; }
  .bach-bild { display: block; position: absolute; left: 0; bottom: 0; width: 100%; height: 100%; }
  .bach-v :is(.bach-mitte, .bach-bucht, .bach-nah) { pointer-events: visiblePainted; }
  .bach-busch { left: -9%; right: -9%; z-index: var(--z-talk); }
  .bach-busch svg { display: block; width: 100%; height: 100%; }
  .scene.am-bach :is(.phits, .ptags, .hb-t, .fen-t, .fx, .frsay) { visibility: hidden; }
  /* Der eigene Himmel des Bachs verdeckt auch die Wolken und Flieger. Die Wiese
     ruht wie hinter der offenen Zimmerwand (siehe stube.js). */
  .scene.am-bach :is(.cloud, .stars b, .precip .pl, .precip .pw, .fog i, .plane .bcn, .plane .strobe,
    .plane .rotor, .plane .prop, .plane .trotor) { animation-play-state: paused !important; }
  .bach-holz :is(.st-ab1, .st-ab2, .st-dach1) { display: inline; }
  .wendet .bach-holz :is(.st-ab2, .st-dach1 > :last-child) { transform-origin: 11px 0; scale: var(--segel, 1) 1; }
  .bach-boot, .bach-welle {
    position: absolute; left: 0; top: calc(100% - var(--H)); transform-origin: 0 0; pointer-events: none;
  }
  /* Das Schilf steht vor dem Wanderer, aber am anderen Ufer hinter dem Boot. */
  .bach-boot { z-index: 1; }
  .bach-boot svg { position: absolute; width: 34px; height: 66px; left: -17px; top: -38px; overflow: visible; }
  .bach-linie, .bach-pfote { opacity: 0; }
  .treibt .bach-linie { opacity: 1; }
  .greift .bach-pfote { animation: bach-pfote .64s ease-in-out; }
  @keyframes bach-pfote { 18%, 84% { opacity: 1; } }
  .bach-spiegel { opacity: 0; transition: opacity .32s; }
  .treibt .bach-spiegel { opacity: .46; }
  .treibt .bach-wiegt { transform-origin: 11px -5px; animation: bach-bob 2.8s ease-in-out infinite alternate; }
  .bach-glanz { animation: bach-fluss 4.7s ease-in-out alternate infinite; }
  .bach-welle i { position: absolute; left: -30px; top: -8px; width: 60px; height: 16px;
    box-sizing: border-box; border: 2px solid #fffef4; border-radius: 50%; }
  .bach-welle i + i { left: -21px; width: 42px; top: -4px; height: 10px; opacity: .68; }
  .bach-wasser { position: absolute; left: 0; bottom: 0; width: 100%; height: calc(var(--H) * .28);
    cursor: pointer; touch-action: manipulation; }
  .bach-wasser:focus-visible { outline: 2px dashed #215683; outline-offset: -5px; border-radius: 11px; }
  .pika.bach-blick .face { transform: translate(2px, 3.5px) rotate(3deg); transform-origin: 90px 50px; }
  .pika.bach-neigt .hop { transform: scale(1.025, .88) rotate(7deg); }
  .pika.bach-neigt .hop, .pika.bach-auf .hop { transition: transform .36s ease-in-out; }
  @keyframes bach-bob { from { transform: rotate(3deg); } to { transform: translateY(1px) rotate(-4deg); } }
  @keyframes bach-fluss { from { transform: translateX(-6px); opacity: .56; } to { transform: translateX(13px); opacity: .94; } }
  @media (prefers-reduced-motion: reduce) {
    .treibt .bach-wiegt, .bach-glanz { animation: none; }
    .pika.bach-neigt .hop { transform: none; }
    .pika.bach-auf .hop, .pika.bach-neigt .hop, .bach-spiegel { transition: none; }
  }
`;

export { STYLE_BACH };
