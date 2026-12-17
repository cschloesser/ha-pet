// Stil: Bau von innen, Station Lesen im Bett (seit 0.51). inbed: Er sitzt auf der Matratze (ein Stück höher, ohne
// Schatten), die Decke (ihre zweite Fassung in .raumv) liegt über seinen Beinen. Die Zipfelmütze ist die vom Abendritual (rcap), das Buch
// das von draußen (reading, doze). Am Raum: t-bedread = Leselicht an, t-buch = sein Buch fehlt im Brett,
// t-flacker = die Lampe flackert (_roomTool).

import { ROOM_BED_UP } from '../logik/stube.js';

const STYLE_STUBE_BETT = `
  .pika.inbed .depth { transform: translateY(calc(var(--ph) * -${ROOM_BED_UP})); }
  /* (visibility statt opacity: Hüpft er im Bett, weil man ihn streichelt, blendet der Sprung den Schatten sonst ein) */
  .pika.inbed .shadow { visibility: hidden; }
  /* Blasen, zzz und Zeichen über dem Kopf rücken mit hoch: Die Sprech-Ebene kennt nur die Lage des Pikas, nicht die
     Höhe der Matratze (der Anker steht sonst bei 20 % von --ph) */
  .pika.inbed ~ .psay .anchor { top: 6%; }
  /* Wenn die Figur die Höchstgröße erreicht, aber das Bett weiter wächst: beide um
     denselben Zusatz anheben. Die Bewegung der Sprechblase bleibt unabhängig. */
  .pika.inbed .depth, .pika.inbed ~ .psay .anchor { translate: 0 calc(-1 * var(--st-bett-extra, 0px)); }
  /* Decke und Fußende stehen hinten bei den Möbeln: Am Boden geht und steht er vor dem Bett.
     Im Bett liegt ihre zweite Fassung (.st-bettv in .raumv) vor ihm. */
  .st-bettv { visibility: hidden; }
  .pika.inbed:not(.bedhop) ~ .raumkreis .st-bettv { visibility: visible; }
  /* Am Scheitel ist noch Platz zwischen Füßen und Bettkante. Dort wechselt
     die Decke die Seite, bevor die Pfoten auf der Matratze aufsetzen. */
  .pika.inbed.bedhop ~ .raumkreis .st-bettv { visibility: visible; transition: visibility 0s .05s; }
  /* Sprung ins Bett und heraus (_bedHop): Die Höhe der Matratze kommt und geht am Scheitel weich */
  .pika.bedhop .jump { --bett-schwung: var(--st-bett-extra, 0px); }
  .pika.bedhop .depth { transition: transform .24s ease-out, translate .24s ease-out; }
  /* Die Lampe flackert: Er schaut vom Buch auf, über die Schulter zu ihr */
  .pika.bedauf .face { animation: none; transform: translate(-3px, -1.6px); transition: transform .25s; }
  /* Mütze ab: Sie hebt sich und verblasst (die Weihnachtsmütze bleibt, sie gehört zum Fest) */
  .pika.bedab:not(.fest-xmas) .cap { display: inline; transform-box: fill-box; transform-origin: 60% 100%; animation: bed-ab .3s ease-in both; }
  @keyframes bed-ab { to { transform: translateY(-9px) rotate(-14deg); opacity: 0; } }

  /* Leselicht: ein warmer Schein über Kopf und Buch (.st-lese, vor dem Pika), die Birne leuchtet auf, die Zugschnur
     wippt nach. Den großen Schein der Lampe (.st-lampe) stellt schon der gemeinsame Stil hell. */
  .st-lese { opacity: 0; transition: opacity .35s; }
  .raumv.t-bedread .st-lese { opacity: .5; }
  .raumv.t-bedread .st-lampe { transition: opacity .35s; }
  .st-birne2 { opacity: 0; transition: opacity .35s; }
  .raum.t-bedread .st-birne2 { opacity: .85; }
  .st-zug { transform-box: fill-box; transform-origin: 50% 0%; }
  .raum.t-bedread .st-zug { animation: st-zug .5s ease-out; }
  @keyframes st-zug { 25% { transform: scaleY(1.35); } 55% { transform: scaleY(.9) rotate(7deg); } 80% { transform: rotate(-4deg); } }
  /* Sein Buch ist das rote aus dem Brett: Solange er liest, fehlt es dort */
  .raum.t-buch .st-buch { visibility: hidden; }
  /* Flackern: ein paar Aussetzer, dann brennt sie wieder ruhig */
  .raumv.t-flacker .st-lampe, .raum.t-flacker .st-birne2 { animation: st-flacker 1.5s steps(1, end) both; }
  .raumv.t-flacker .st-lese { animation: st-flacker2 1.5s steps(1, end) both; }
  @keyframes st-flacker {
    0% { opacity: .3; } 9% { opacity: .9; } 17% { opacity: .2; } 30% { opacity: .8; } 38% { opacity: .25; }
    52% { opacity: .9; } 61% { opacity: .45; } 70% { opacity: .85; }
  }
  @keyframes st-flacker2 {
    0% { opacity: .1; } 9% { opacity: .45; } 17% { opacity: .05; } 30% { opacity: .4; } 38% { opacity: .08; }
    52% { opacity: .45; } 61% { opacity: .2; } 70% { opacity: .42; }
  }

  @media (prefers-reduced-motion: reduce) {
    /* Nichts flackert, wippt oder fliegt: Licht und Mütze wechseln einfach (das Skript lässt Sprung und Flackern weg) */
    .raumv.t-flacker .st-lampe, .raumv.t-flacker .st-lese, .raum.t-flacker .st-birne2, .raum.t-bedread .st-zug { animation: none; }
    .pika.bedab:not(.fest-xmas) .cap { display: none; animation: none; }
    .pika.bedhop .depth { transition: none; }
  }
`;

export { STYLE_STUBE_BETT };
