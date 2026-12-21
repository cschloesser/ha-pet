// Stil: der Bau von innen (seit 0.51). Zwei Schichten über der ganzen Bühne: .raum hinter dem Pika (--z-st),
// .raumv vor ihm (--z-stv), er selbst steht dazwischen (--z-stp, _pikaZ). Sie liegen über dem Wetter und unter den
// Sprechblasen; durch das runde Fenster (ein Loch in .raum) sieht man die echte Szene mit Himmel und Regen.

import { PK_DIM } from '../grafik/pika.js';
import { STYLE_ST_MARMELADE } from './stube-marmelade.js';

const STYLE_STUBE = `
  ${STYLE_ST_MARMELADE}
  /* Ein gemeinsamer Kreis von der Tür des Hügels aus (--rx, --ry setzt _roomDraw). Er füllt die
     unteren H px der Karte. Auf hohen Karten bleibt darüber der Himmel. */
  .raumkreis {
    position: absolute; left: 0; bottom: 0; width: 100%; height: var(--H); pointer-events: none; visibility: hidden;
    z-index: var(--z-st);
    clip-path: circle(0% at var(--rx, 20%) var(--ry, 75%));
    transition: clip-path .7s ease-in, visibility 0s .7s;
  }
  .raumkreis.on {
    visibility: visible; clip-path: circle(150% at var(--rx, 20%) var(--ry, 75%));
    transition: clip-path .95s ease-out, visibility 0s;
  }
  .raumkreis.cut { transition: none; }
  /* Offen braucht die Hülle weder Ausschnitt noch eigenen Stapelkontext. Pika, Gast und Futter
     stehen dann wieder zwischen Rückwand und Vordergrund. */
  .raum-offen .raumkreis { clip-path: none; z-index: auto; transition: none; }
  .rauminhalt { position: absolute; inset: 0; pointer-events: none; }
  /* Während der Blende clippt ein runder overflow:hidden-Rahmen per GPU-Counter-Scale statt clip-path. */
  .raumkreis.blende {
    clip-path: none; border-radius: 50%; overflow: hidden; transition: none;
    transform-origin: 50% 50%; will-change: transform, opacity; visibility: visible;
  }
  .raumkreis.blende .rauminhalt { will-change: transform; }
  .raum, .raumv { position: absolute; inset: 0; pointer-events: none; }
  .raum { z-index: var(--z-st); }
  .raumv { z-index: var(--z-stv); }
  /* Die Rückwand fängt Tipps ab. Beim Öffnen und Schließen sperrt _roomLock zusätzlich die Ziele dahinter. */
  .raum.on { pointer-events: auto; }
  /* Nur der gemalte Vordergrund verdeckt auch die Berührung. Lampenschein
     und Leselicht lassen Kopf und Buch durch die vordere Schicht erreichbar. */
  .raumv.on :is(.st-bettv > path:first-child, .st-bettv > rect, .st-napf, .st-m-plv) {
    pointer-events: visiblePainted;
  }
  .raum .st, .raumv .st { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .st-fx { position: absolute; display: block; pointer-events: none; overflow: visible; }
  .st-fx-dampf { transition: opacity 2.5s; }
  .sun-low .st-fx-dampf { opacity: .84; }
  .sun-down .st-fx-dampf { opacity: .7; }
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
  /* visibility allein hält Endlosschleifen nicht an. Nur verdeckte Bewegungen der Wiese anhalten.
     Das Wachstum einer neuen Blume muss sein animationend erreichen. Im Fenster bleiben Himmel und Wetter live. */
  .scene:is(.raum-offen, .auf-ausflug) :is(.flower:not(.grow, .picked), .fly, .fly *, .smoke circle, .pi-rauch canvas, .lt.flk,
    .tvw, .tvl .tvg, .ff .fl, .gwhl, .gnet, .gdrift, .gbob, .gshm, .a2lff, .hb-i *, .hb-a, .hb-bar b,
    .hb-sm i, .fen-v1, .fen-v2, .sig-brush, .sig-led, .sig-wear.hang, .fflk, .flm, .fbl, .lsw, .fpn, .fmai .rb,
    .kite .kr, .kite .kb, .kite .kt, .bird.flying .wu, .flid, .mouse.run .mb, .mouse.run .mtail,
    .snail.crawl .sbody, .snail.crawl .sshell, .snail .sfeel) { animation-play-state: paused !important; }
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
  .fxr { position: absolute; inset: 0; pointer-events: none; z-index: var(--z-fx); contain: layout style; }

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
     An dem einzelnen Haken der schmalen Karten ist nur für eins Platz: Der Schal gewinnt. (.raumkreis folgt im DOM auf den
     Pika, wie die Sprech-Ebene.) */
  .st-schal, .st-blatt { display: none; }
  .pika.cold ~ .raumkreis .st-schal, .pika.wet ~ .raumkreis .st-blatt { display: inline; }
  .pika.cold.wet ~ .raumkreis .st-hk1 .st-blatt { display: none; }
  /* Plüsch-Pino: auf dem Kissen; sitzt der Pika im Bett (er verdeckte ihn dort), lehnt er am Fußende auf der Decke,
     in der Schicht vor dem Pika. Wie die Decke (.st-bettv) hängt das allein an den Klassen des Pikas. */
  .st-m-plv { visibility: hidden; }
  .pika.inbed:not(.bedhop) ~ .raumkreis .st-m-plv { visibility: visible; }
  .pika.inbed:not(.bedhop) ~ .raumkreis .st-m-pl { visibility: hidden; }

  /* Licht: Bei tiefer Sonne und im Dunkeln wird der Raum dunkler, die Lampe am Bett heller; die Glut im Ofen leuchtet immer */
  .st-dunkel { fill: #1d1430; opacity: 0; transition: opacity 2.5s; }
  .sun-low .st-dunkel { opacity: .16; }
  .sun-down .st-dunkel { opacity: .3; }
  .sun-low:not(.sun-down) .pika.inroom .pk { ${PK_DIM(0.94, 0.94)} }
  .st-lampe { opacity: .35; transition: opacity 1.2s; }
  .sun-low .st-lampe { opacity: .7; }
  .sun-down .st-lampe, .raumv.t-bedread .st-lampe { opacity: .8; }
  .st-suppe { fill: var(--suppe, #8fbf5a); }
  /* Erst nach dem Öffnen der Kreisblende animieren, damit die Blende nur statische Ebenen bewegt. */
  .raum-offen .raum.on .st-flamme { animation: st-flamme .7s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; }
  .raum-offen .raum.on .st-dampf path { animation: st-dampf 2.6s ease-out infinite; }
  .raum-offen .raum.on .st-dampf path:nth-child(2) { animation-delay: -.9s; }
  .raum-offen .raum.on .st-dampf path:nth-child(3) { animation-delay: -1.7s; }
  @keyframes st-flamme { from { transform: scaleY(.85); } to { transform: scaleY(1.1); } }
  @keyframes st-dampf { 0% { transform: translateY(4px); opacity: 0; } 30% { opacity: .8; } 100% { transform: translateY(-12px); opacity: 0; } }

  /* Werkzeug in der Pfote (in .raumv, vor dem Pika): nur an der Station. _roomTool setzt t-<station> und Zusätze. */
  .st-loeffel, .st-hammer { display: none; }
  .raumv.t-cook .st-loeffel, .raumv.t-craft .st-hammer { display: inline; }

  /* Kochen: rührt im Topf; t-taste: der Löffel geht zum Maul */
  .cooking .paws { display: inline; }
  /* Löffel und Pfote fahren in denselben Einheiten. Die Figur schaut nach links,
     daher sind die Vorzeichen bei x entgegengesetzt. Prozent bezöge sich aufs ganze Zimmer. */
  .cooking.probiert .paws ellipse:last-child { transform: translate(12px,16px); }
  .raumv.t-cook.t-taste .st-loeffel { transform: translate(var(--st-griff)); }
  .raumv.t-cook.t-taste .st-gelenk { transform: rotate(var(--st-dreh)) scale(var(--st-weg)); }
  /* Zu heiß: zurück an den Topf, dann um die Kelle drehen und loslassen. */
  .raumv.t-cook.t-heiss .st-ablage { transform: rotate(-105deg); }
  .raumv.t-heiss .st-griff { visibility: hidden; }
  @media (prefers-reduced-motion: no-preference) {
    /* Erst den Griff senken, dann drehen. Der Löffel schwenkt unter den Augen vorbei. */
    .raumv.t-cook .st-loeffel, .cooking .paws ellipse:last-child { transition: transform .24s .1s ease-in; }
    .raumv.t-cook.t-taste .st-loeffel, .cooking.probiert .paws ellipse:last-child { transition: transform .24s ease-out; }
    .st-gelenk { transition: transform .33s ease-in-out; }
    .st-ablage { transition: transform .25s ease-in-out; }
    .st-griff { transition: visibility 0s .25s; }
    .raumv.t-heiss .st-ablage, .raumv.t-heiss .st-griff { transition-delay: .35s; }
    .raumv.t-cook.t-taste .st-gelenk { transition-delay: .065s; }
    .raumv.t-cook:not(.t-taste):not(.t-heiss) .st-ruehr { animation: st-ruehr 1.1s ease-in-out infinite alternate; }
  }
  @keyframes st-ruehr { from { transform: rotate(-9deg); } to { transform: rotate(10deg); } }

  @media (prefers-reduced-motion: reduce) {
    /* Ohne Kreis behalten beide Schichten ihren eigenen Helligkeitsverlauf. */
    .raumkreis, .raumkreis.on { clip-path: none; z-index: auto; transition: none; visibility: visible; }
    .raum, .raumv { visibility: hidden; opacity: 0; transition: opacity .45s, visibility 0s .45s; }
    .raum.on, .raumv.on { visibility: visible; opacity: 1; transition: opacity .45s, visibility 0s; }
    .raum.cut, .raumv.cut { transition: none; }
    .raum.on .st-flamme, .raum-offen .raum.on .st-flamme, .raum.on .st-dampf path, .raum-offen .raum.on .st-dampf path, .raumv.t-cook .st-loeffel { animation: none; }
    .pika.rin .clipw { animation: none; }
    .pika.rout .clipw { animation: none; opacity: 0; }
  }
`;

export { STYLE_STUBE };
