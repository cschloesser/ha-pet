// Stil: Bau von innen, Station Basteln (seit 0.51).
// Werkstück (in .raum, Zustände von _roomMark): ohne Zustand das Vogelhäuschen, w-boot das Holzboot, w-stern der
// Strohstern; w-s1 und w-s2 zeigen die Teile, die schon sitzen, w-dach den letzten Handgriff (fertig).
// Werkzeug (Klassen von _roomTool an .raum und .raumv): Mit t-craft hat er den Hammer in der Pfote, der liegende
// (.st-liegt) ist weg; t-hit: Er schlägt zu. t-ohne: nichts in der Pfote (der Hammer liegt), t-leim: die Leimflasche
// (die auf der Bank fehlt dann), t-mass: der Zollstock, t-bind: der rote Faden für den Strohstern.
// Am Pika: crafting (Pfoten auf der Werkbank), cr-au (schüttelt die getroffene Pfote), cr-bind (wickelt).

const STYLE_STUBE_BASTELN = `
  /* Er streckt die Pfoten auf die Werkbank (13: HAND_VOR in src/grafik/stube.js, dort setzt das Werkzeug an) */
  .crafting .paws { display: inline; transform: translate(13px, 0); }
  .crafting.cr-au .paws { animation: stb-au .13s ease-in-out infinite alternate; }
  .crafting.cr-bind .paws { animation: stb-bind .28s ease-in-out infinite alternate; }
  @keyframes stb-au { from { transform: translate(12px, -4px); } to { transform: translate(14px, 1px); } }
  @keyframes stb-bind { from { transform: translate(12px, -1.5px); } to { transform: translate(14.5px, 1px); } }

  /* Werkstück: welches, und wie weit es ist. Ein neues Teil ploppt kurz auf. */
  .st-w-boot, .st-w-stern, .st-ab1, .st-ab2, .st-dach1 { display: none; }
  .raum.w-boot .st-w-boot, .raum.w-stern .st-w-stern { display: inline; }
  .raum.w-boot .st-w-haus, .raum.w-stern .st-w-haus { display: none; }
  .raum.w-s1 .st-ab1, .raum.w-s2 .st-ab2, .raum.w-dach .st-dach1 {
    display: inline; transform-box: fill-box; transform-origin: 50% 100%; animation: stb-neu .32s ease-out;
  }
  .raum.w-s2 .st-bis2, .raum.w-dach .st-dach0 { display: none; }
  /* Er zeigt das fertige Werkstück her (seit 0.54, _werkZeig): Solange hält er ein eigenes Bild davon vor der Nase
     (.werkz in der Ebene der Effekte, ganz fertig gezeichnet), und der Platz auf der Werkbank ist leer. Das hängt wie
     Schal und Decke allein an einer Klasse des Pikas: Ein Abbruch braucht kein Aufräumen am Raum. */
  .pika.werkweg ~ .raumkreis .st-werk { visibility: hidden; }
  .werkz { position: absolute; pointer-events: none; }
  .werkz svg { display: block; width: 100%; height: 100%; overflow: visible; }
  /* Das Werkstück behält die Farbe des Raums, wenn es sich von der Werkbank hebt.
     Der kleine Arm kommt hinter dem Stück hervor, die Pfote fasst es von vorn. */
  .sun-low .werkz svg { filter: brightness(.87) saturate(.94); }
  .sun-down .werkz svg { filter: brightness(.76) saturate(.9); }
  .werkz::before, .werkz::after {
    content: ''; position: absolute; box-sizing: border-box; border: 1.15px solid #5a4030;
    border-radius: 50%; pointer-events: none; animation: stb-halten 5.4s both;
  }
  .werkz::before { width: 39%; height: 17%; left: -7%; top: 76%; background: #ad8566; rotate: -13deg; }
  .werkz svg { position: relative; }
  .werkz::after { width: 23%; height: 18%; left: 10%; top: 73%; background: #ecdcc6; rotate: -15deg; }
  @keyframes stb-halten {
    0%, 10%, 90%, 100% { opacity: 0; scale: .5; }
    19%, 81% { opacity: 1; scale: 1; }
  }
  .werkz .st-ab1, .werkz .st-ab2, .werkz .st-dach1 { display: inline; animation: none; }
  .werkz .st-bis2, .werkz .st-dach0 { display: none; }
  @keyframes stb-neu { from { transform: scale(.6); opacity: 0; } 60% { transform: scale(1.12); opacity: 1; } }

  /* Werkzeug: Was er nicht in der Pfote hat, liegt bzw. steht auf der Bank */
  .raum.t-craft .st-liegt, .raum.t-leim .st-leimst { display: none; }
  .raum.t-craft.t-ohne .st-liegt, .raum.t-craft.t-leim .st-liegt, .raum.t-craft.t-mass .st-liegt,
  .raum.t-craft.t-bind .st-liegt { display: inline; }
  .st-fl, .st-zs, .st-fd, .raumv.t-ohne .st-hm, .raumv.t-leim .st-hm, .raumv.t-mass .st-hm, .raumv.t-bind .st-hm { display: none; }
  .raumv.t-leim .st-fl, .raumv.t-mass .st-zs, .raumv.t-bind .st-fd { display: inline; }
  /* Der Hammer ist so gezeichnet, wie er das Werkstück trifft: In der Pfote hält er ihn zum Ausholen angehoben */
  .st-hm { transform: rotate(-23deg); transition: transform .3s ease-out; }
  .raumv.t-hit .st-hm { transform: none; transition: transform .11s ease-in; }
  .raumv.t-leim .st-fl { animation: stb-drueck .45s ease-in-out infinite alternate; }
  .raumv.t-leim .st-tropf { animation: stb-tropf .9s ease-in infinite; }
  .raumv.t-bind .st-fd { animation: stb-faden .28s ease-in-out infinite alternate; }
  @keyframes stb-drueck { from { transform: rotate(-3deg); } to { transform: rotate(2deg); } }
  @keyframes stb-tropf { 0% { transform: translateX(-1px); opacity: 0; } 25% { opacity: 1; } 100% { transform: translateX(4px); opacity: 0; } }
  @keyframes stb-faden { from { transform: rotate(-2.5deg); } to { transform: rotate(2.5deg); } }

  @media (prefers-reduced-motion: reduce) {
    /* Kein Klopfen, kein Schütteln, kein Wickeln: Der Hammer liegt ruhig am Werkstück an */
    .st-hm, .raumv.t-hit .st-hm { transform: none; transition: none; }
    .crafting.cr-au .paws, .crafting.cr-bind .paws, .raumv.t-leim .st-fl, .raumv.t-leim .st-tropf, .raumv.t-bind .st-fd,
    .raum.w-s1 .st-ab1, .raum.w-s2 .st-ab2, .raum.w-dach .st-dach1 { animation: none; }
  }
`;

export { STYLE_STUBE_BASTELN };
