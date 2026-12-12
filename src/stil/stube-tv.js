// Stil: Bau von innen, Fernsehen im Raum (seit 0.51). Der Fernseher steht immer auf dem Brett über der Tür; aus ist
// der Bildschirm dunkel. t-tv an .raum/.raumv: Das Kissen liegt da; t-an: Der Bildschirm leuchtet in der Farbe --tvc
// (wechselt _tvOn wie beim Fernsehen im Eingang), sein Schein fällt in den Raum.

const STYLE_STUBE_TV = `
  .st-tvbild { fill: #2b2f38; transition: fill .5s; }
  .st-tvglanz { opacity: .35; }
  .st-kissen { display: none; }
  .raum.t-tv .st-kissen { display: inline; }
  .raum.t-an .st-tvbild { fill: var(--tvc, #9fdcff); animation: st-tvflk 1.3s linear infinite; }
  .st-tvfarbe { stop-color: var(--tvc, #9fdcff); transition: stop-color .5s; }
  .st-tvschein { opacity: 0; transition: opacity .6s; }
  .raumv.t-an .st-tvschein { opacity: 1; animation: st-tvflk 1.3s linear infinite; }
  @keyframes st-tvflk { 0%, 100% { opacity: .8; } 20% { opacity: 1; } 35% { opacity: .7; } 60% { opacity: .95; } 80% { opacity: .75; } }
  /* Er sitzt auf dem Kissen: ein kleines Stück höher, ohne Schatten */
  .pika.tvsit .depth { transform: translateY(calc(var(--ph) * -.045)); }
  .pika.tvsit .shadow { opacity: 0; }
  @media (prefers-reduced-motion: reduce) {
    .raum.t-an .st-tvbild, .raumv.t-an .st-tvschein { animation: none; }
  }
`;

export { STYLE_STUBE_TV };
