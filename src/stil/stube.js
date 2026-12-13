// Stil: der Bau von innen (seit 0.51). Zwei Schichten über der ganzen Bühne: .raum hinter dem Pika (--z-st),
// .raumv vor ihm (--z-stv), er selbst steht dazwischen (--z-stp, _pikaZ). Sie liegen über dem Wetter und unter den
// Sprechblasen; durch das runde Fenster (ein Loch in .raum) sieht man die echte Szene mit Himmel und Regen.

const STYLE_STUBE = `
  /* Die Schichten füllen die Bühne (die unteren H px der Karte; auf hohen Karten bleibt darüber der Himmel). Der
     Übergang ist ein Kreis, der sich von der Tür des Hügels aus öffnet (--rx, --ry setzt _roomDraw). */
  .raum, .raumv {
    position: absolute; left: 0; bottom: 0; width: 100%; height: var(--H); pointer-events: none; visibility: hidden;
    clip-path: circle(0% at var(--rx, 20%) var(--ry, 75%));
    transition: clip-path .7s ease-in, visibility 0s .7s;
  }
  .raum { z-index: var(--z-st); }
  .raumv { z-index: var(--z-stv); }
  .raum.on, .raumv.on {
    visibility: visible; clip-path: circle(150% at var(--rx, 20%) var(--ry, 75%));
    transition: clip-path .95s ease-out, visibility 0s;
  }
  /* Der Raum fängt Tipps ab: Was draußen unter ihm liegt (Häufchen, Blumen, Geräte), ist nicht zu sehen */
  .raum.on { pointer-events: auto; }
  .raum.cut, .raumv.cut { transition: none; }
  .raum .st, .raumv .st { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  /* Was über dem Raum läge: Tippflächen und Fähnchen von Flugzeugen und Geräten */
  .scene.stube .phits, .scene.stube .ptags, .scene.stube .hb-t, .scene.stube .fen-t { display: none; }

  /* Alles, was draußen steht oder aufsteigt, ist verborgen, solange die Ansicht steht: Was über dem Raum läge
     (Effekte in .fx wie der Schein der Laterne, das Blumengeschenk, Noten der Vögel; Sprechblasen des Freunds),
     sofort; was unter ihm liegt, erst wenn der Kreis offen ist (sonst verschwände es sichtbar neben dem Kreis). So
     bleibt auch nichts davon mit der Tastatur erreichbar. Geht die Ansicht zu, ist alles sofort wieder da (noch
     unter dem Raum). Himmel, Wolken und Wetter bleiben: Man sieht sie durch das Fenster. */
  .scene.stube .fx, .scene.stube .frsay { visibility: hidden; }
  .scene.stube :is(.poops, .mice, .props, .friends, .gifts, .foods, .flowers, .birds, .ff, .kites, .fest-b, .fest-f,
    .fore, .grass, .acts, .actsf, .held) { visibility: hidden; transition: visibility 0s .95s; }
  /* Besuch im Raum (seit 0.55): Der Freund, der drinnen zu Besuch ist (.drin), bleibt samt Sprechblase zu sehen und
     steht wie der Pika zwischen den beiden Schichten (_frZ). Schal und Blatt trägt auch er drinnen nicht. In der Tür
     erscheint und verschwindet er wie der Pika. */
  .scene.stube .friend.drin, .scene.stube .frsay.drin { visibility: visible; }
  .friend.drin .scarf, .friend.drin .brolly { display: none; }
  .friend.rin .clipw { animation: st-rin .28s ease-out; }
  .friend.rout .clipw { animation: st-rout .26s ease-in forwards; }
  /* Futter im Napf (seit 0.55): Die Stücke der Karte, kleiner, an der Stelle des Napfs (--nx), zwischen den Schichten
     des Raums: hinter dem vorderen Rand des Napfs, vor dem Boden. */
  .food.napf {
    left: calc(var(--nx) - var(--dw) * .3); bottom: calc(var(--gb) + var(--H) * .03); width: calc(var(--dw) * .6);
    z-index: var(--z-stp); visibility: visible;
  }
  /* Offenes Fenster im Haus (seit 0.55, .fen-auf setzt _winShow): Der Flügel des runden Fensters ist gekippt */
  .st-kipp { display: none; }
  .scene.fen-auf .st-kipp { display: inline; }
  .scene.fen-auf .st-sprossen { display: none; }
  /* Effekte, die in den Raum gehören (Herzchen, „tock“, Funkeln, Staub: _fxEl), liegen in einer eigenen Ebene */
  .fxr { position: absolute; inset: 0; pointer-events: none; z-index: var(--z-fx); }

  /* Der Pika im Raum: ohne Blattschirm; in der Tür des Raums erscheint und verschwindet er */
  .pika.inroom { z-index: var(--z-stp); }
  .pika.inroom .brolly, .pika.inroom .scarf { display: none; } /* drinnen ist es warm: Der Schal hängt am Haken */
  .pika.rin .clipw { animation: st-rin .28s ease-out; }
  /* (eine Animation, kein Übergang: _pose setzt an .clipw selbst transition: clip-path, das gewönne) */
  .pika.rout .clipw { animation: st-rout .26s ease-in forwards; }
  @keyframes st-rin { from { opacity: 0; transform: scale(.8); } }
  @keyframes st-rout { to { opacity: 0; transform: scale(.8); } }

  /* Erinnerungen im Raum (seit 0.53). Am Haken hängt, was er drinnen ablegt: der Schal, wenn es kalt ist, das Blatt,
     wenn es regnet. Dieselben Klassen geben ihm draußen Schal und Blatt, im Raum trägt er beides nicht (.inroom oben).
     An dem einzelnen Haken der schmalen Karten ist nur für eins Platz: Der Schal gewinnt. (.raum folgt im DOM auf den
     Pika, wie die Sprech-Ebene.) */
  .st-schal, .st-blatt { display: none; }
  .pika.cold ~ .raum .st-schal, .pika.wet ~ .raum .st-blatt { display: inline; }
  .pika.cold.wet ~ .raum .st-hk1 .st-blatt { display: none; }
  /* Plüsch-Pino: auf dem Kissen; sitzt der Pika im Bett (er verdeckte ihn dort), lehnt er am Fußende auf der Decke,
     in der Schicht vor dem Pika. Wie die Decke (.st-bettv) hängt das allein an den Klassen des Pikas. */
  .st-m-plv { visibility: hidden; }
  .pika.inbed:not(.bedhop) ~ .raumv .st-m-plv { visibility: visible; }
  .pika.inbed:not(.bedhop) ~ .raum .st-m-pl { visibility: hidden; }

  /* Licht: Bei tiefer Sonne und im Dunkeln wird der Raum dunkler, die Lampe am Bett heller; die Glut im Ofen leuchtet immer */
  .st-dunkel { fill: #1d1430; opacity: 0; transition: opacity 2.5s; }
  .sun-low .st-dunkel { opacity: .16; }
  .sun-down .st-dunkel { opacity: .3; }
  .st-lampe { opacity: .35; transition: opacity 1.2s; }
  .sun-low .st-lampe { opacity: .7; }
  .sun-down .st-lampe, .raumv.t-bedread .st-lampe { opacity: .8; }
  .st-suppe { fill: var(--suppe, #8fbf5a); }
  .raum.on .st-flamme { animation: st-flamme .7s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; }
  .raum.on .st-dampf path { animation: st-dampf 2.6s ease-out infinite; }
  .raum.on .st-dampf path:nth-child(2) { animation-delay: -.9s; }
  .raum.on .st-dampf path:nth-child(3) { animation-delay: -1.7s; }
  @keyframes st-flamme { from { transform: scaleY(.85); } to { transform: scaleY(1.1); } }
  @keyframes st-dampf { 0% { transform: translateY(4px); opacity: 0; } 30% { opacity: .8; } 100% { transform: translateY(-12px); opacity: 0; } }

  /* Werkzeug in der Pfote (in .raumv, vor dem Pika): nur an der Station. _roomTool setzt t-<station> und Zusätze. */
  .st-loeffel, .st-hammer { display: none; }
  .raumv.t-cook .st-loeffel, .raumv.t-craft .st-hammer { display: inline; }

  /* Kochen: rührt im Topf; t-taste: der Löffel geht zum Maul */
  .cooking .paws { display: inline; }
  .raumv.t-cook .st-loeffel { animation: st-ruehr 1.1s ease-in-out infinite alternate; }
  .raumv.t-cook.t-taste .st-loeffel { animation: none; transform: rotate(38deg) translate(-6%, -2%); transition: transform .35s ease-out; }
  @keyframes st-ruehr { from { transform: rotate(-9deg); } to { transform: rotate(10deg); } }

  @media (prefers-reduced-motion: reduce) {
    /* Ohne Kreis: Die Ansicht blendet über; es rührt, dampft und flackert nichts */
    .raum, .raumv { clip-path: none; opacity: 0; transition: opacity .45s, visibility 0s .45s; }
    .raum.on, .raumv.on { clip-path: none; opacity: 1; transition: opacity .45s, visibility 0s; }
    .raum.cut, .raumv.cut { transition: none; }
    .raum.on .st-flamme, .raum.on .st-dampf path, .raumv.t-cook .st-loeffel { animation: none; }
    .pika.rin .clipw { animation: none; }
    .pika.rout .clipw { animation: none; opacity: 0; }
  }
`;

export { STYLE_STUBE };
