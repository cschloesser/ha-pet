// Die Lichtung bleibt ruhig. Der Specht und Pikas Pfote klopfen im Takt.
export const STYLE_WALD = `
  .wald-bild {
    display: block; position: absolute; inset: 0; width: 100%; height: 100%;
    overflow: hidden; pointer-events: none;
  }
  .wald-stamm {
    position: absolute; min-width: 44px; min-height: 44px; appearance: none;
    background: transparent; padding: 0; border: 0; cursor: pointer; touch-action: manipulation;
  }
  .wald-stamm.ktap:focus-visible { outline: 2px dashed #613b1d; box-shadow: 0 0 0 4px #fff3bb; }
  .wald-laut {
    position: absolute; transform: translate(-50%, 50%) rotate(-9deg);
    color: #fff5c3; font-size: clamp(12px, calc(var(--H) * .073), 32px); font-weight: 900;
    text-shadow: -1px -1px 0 #5c371e, 1px -1px 0 #5c371e, -1px 1px 0 #5c371e, 1px 1px 0 #5c371e;
    opacity: 0; transition: opacity .16s ease-out;
  }
  .wald-laut.klang { opacity: 1; transition: none; }
  .pika.wald-horcht .face { transform: translate(1px, -2.5px); }
  .pika.wald-horcht .ear-r { transform: rotate(12deg); }
  .pika.wald-kopf .hd { transform: rotate(-12deg); }
  .pika.wald-pfote .paws { display: inline; }
  .pika.wald-pfote .paws ellipse:first-child { transform: translate(1px, 9px); }
  .pika.wald-pfote .paws ellipse:last-child { transform: translate(7px, 4px); }
  .pika.wald-klopft .paws ellipse:last-child { transform: translate(15px, 4px); }
  .pika.wald-freut .eye { display: none; }
  .pika.wald-freut .heye { display: inline; }
  .ws-kopf { transform-origin: -24px 6px; }
  .ws-fluegel { transform-origin: -32px 5px; }
  .ws-auge { transform-origin: -18px -5px; }
  .ws-lacht, .ws-spaene, .ws-echo { opacity: 0; }
  .wald-h.specht-horcht .ws-kopf { transform: translate(-4px, .7px) rotate(21deg); }
  .wald-h.specht-freut .ws-kopf { transform: translate(-1px, -1px) rotate(-8deg); }
  .wald-h.specht-freut .ws-auge { opacity: 0; }
  .wald-h.specht-freut .ws-lacht { opacity: 1; }
  .wald-h.wald-bereit .ws-ringe { stroke: #ffe599; stroke-width: 3; }
  .wald-h:is(.stamm-klopft, .stamm-antwort) .ws-ringe { stroke: #fff6c4; stroke-width: 3.4; }
  @media (prefers-reduced-motion: no-preference) {
    .pika.wald-pfote .paws ellipse:last-child { transition: transform .085s ease-out; }
    .pika.wald-pfote .hop { transition: transform .09s ease-out; }
    .pika.wald-klopft .hop { transform: rotate(2deg); }
    .wald-laut.klang { animation: waldtok .15s ease-out; }
    @keyframes waldtok { from { transform: translate(-50%, 50%) scale(.6); } }
    .ws-auge { animation: ws-blinzeln 4.3s infinite; }
    @keyframes ws-blinzeln { 0%, 62%, 67%, 100% { transform: none; } 64% { transform: scaleY(.1); } }
    .wald-h.specht-klopft .ws-kopf { animation: ws-klopfen .15s ease-out; }
    .wald-h.specht-klopft .ws-spaene { animation: ws-holz .15s ease-out; }
    @keyframes ws-klopfen {
      15% { transform: translate(-3px, -.5px) rotate(-6deg); }
      44%, 55% { transform: translateX(3px); }
      83% { transform: translateX(-1px); }
    }
    @keyframes ws-holz {
      0%, 36% { opacity: 0; }
      45% { opacity: 1; }
      100% { opacity: 0; transform: translate(-4px, 2px); }
    }
    .wald-h.specht-freut .ws-fluegel { animation: ws-winken .36s ease-in-out 3; }
    @keyframes ws-winken { 54% { transform: rotate(38deg); } }
    .wald-h.wald-bereit .ws-ringe { animation: ws-locken 1.65s ease-in-out alternate infinite; }
    @keyframes ws-locken { from { opacity: .63; } to { opacity: 1; } }
    .wald-h.stamm-klopft .ws-echo { animation: ws-antwort .15s ease-out; }
    .wald-h.stamm-antwort .ws-echo { animation: ws-antwort .52s ease-out; }
    .ws-echo { transform-origin: 29px 150px; }
    @keyframes ws-antwort {
      from { transform: scale(.85); opacity: 0; }
      26% { opacity: 1; }
      to { transform: scale(1.34); opacity: 0; }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pika.wald-pfote .paws ellipse:last-child { transform: translate(15px, 4px); }
    .pika.wald-kopf .hd { transform: none; }
    .wald-laut { transition: none; }
    .wald-h.specht-klopft .ws-spaene, .wald-h:is(.stamm-klopft, .stamm-antwort) .ws-echo { opacity: 1; }
  }
`;
