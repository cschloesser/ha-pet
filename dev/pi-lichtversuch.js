// Vorversuch für die drei Phasen der Adventslichter.
const regel = '.fon .flights .nite';
const phasen = [0, 1, 2];
const style = phasen.map(i => `
  @keyframes pi-blink${i} {
    0% { --pi-glanz${i}: 1; }
    ${[1,2,3,4,5,6].map(k => `${45 + k * 55/6}% { --pi-glanz${i}: ${1 - k*.7/6}; }`).join(' ')}
  }
  ${regel} .fbl:nth-child(3n+${i+1}) { animation: none !important; opacity: var(--pi-glanz${i},1); }
`).join('') + `
 .scene:is(.dusk,.night) ${regel} {
   animation: ${phasen.map(i=>`pi-blink${i} 2.8s step-end ${-i*.93}s infinite alternate`).join(',')};
 }
 .scene:is(.raum-offen, .auf-ausflug) ${regel} { animation-play-state: paused !important; }
 @media (prefers-reduced-motion: reduce) { ${regel} { animation:none !important } }
`;

function pruefe(c, css) {
  const n = c.shadowRoot.querySelector(regel);
  if (!n) throw new Error('Lichterkette fehlt');
  const lesen = () => {
    const kinder = [...n.children];
    const a = n.getAnimations({subtree:true}).filter(x=>x.animationName.includes('blink'));
    for (const x of a) x.pause();
    const werte = [];
    for (let t=0;t<5600;t+=17) {
      for (const x of a) x.currentTime=t;
      werte.push(kinder.map(el=>+getComputedStyle(el).opacity));
    }
    return { werte, n: a.length };
  };
  const vorher = lesen();
  css.textContent = style;
  const nachher = lesen();
  let max = 0;
  for (const [j, reihe] of vorher.werte.entries()) {
    for (const [i,v] of reihe.entries()) max = Math.max(max, Math.abs(v-nachher.werte[j][i]));
  }
  css.textContent = '';
  void n.getBoundingClientRect();
  return { max, vorher: vorher.n, nachher: nachher.n };
}

export async function lichtversuch(c, wetter, messen, rueckwaerts) {
  const warte = (ms)=>new Promise(ok=>setTimeout(ok,ms));
  await wetter(3, 'pouring');
  const css = document.createElement('style');
  c.shadowRoot.append(css);
  const probe = pruefe(c, css);
  for (const typ of rueckwaerts ? ['Drei', 'Einzeln'] : ['Einzeln', 'Drei']) {
    css.textContent = typ === 'Drei' ? style : '';
    await warte(700);
    await messen(typ, ()=>warte(8500), probe);
    c._setX(c._g.home, true);
    for(let i=0;i<2;i++) {
      c._setX(c._g.home,true);
      await messen('Öffnen · '+typ, ()=>c._roomIn({k:-1}));
      await warte(350);
      await messen('Schließen · '+typ, ()=>c._run('roomLeave'));
      c._cleanup();
      await c._comeOut();
    }
  }
}
