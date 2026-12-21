// Vorbereitungsversuche nur mit der statischen Geometrie im bestehenden SVG.
// Keine Kopie von Beleuchtung, Fensterflügeln, Erinnerungen oder Werkzeugen.
async function boden(c) {
  const { raum } = c._el;
  const svg = raum.querySelector('.st-h');
  const grund = svg.querySelector(':scope > g[clip-path="url(#st-loch)"]');
  const moebel = grund.nextElementSibling.firstElementChild;
  // Die ersten Elemente sind Teppich und Tür. Spätestens am Fernseher aufhören.
  const fest = [];
  for (const kind of moebel.children) {
    if (!kind.matches('ellipse, path') || kind.hasAttribute('class')) break;
    fest.push(kind);
  }
  const kopie = svg.cloneNode(false);
  kopie.setAttribute('width', c._W);
  kopie.setAttribute('height', c._H);
  const festes = moebel.cloneNode(false);
  festes.append(...fest.map(el => el.cloneNode(true)));
  kopie.append(svg.querySelector('defs').cloneNode(true), grund.cloneNode(true), festes);
  const bild = new Image();
  bild.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(kopie));
  await bild.decode();
  const b = document.createElement('canvas');
  b.width = Math.ceil(c._W * devicePixelRatio);
  b.height = Math.ceil(c._H * devicePixelRatio);
  b.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  b.setAttribute('aria-hidden', 'true');
  b.getContext('2d').drawImage(bild, 0, 0, b.width, b.height);
  svg.before(b);
  for (const el of [grund, ...fest]) el.style.display = 'none';
  return { bytes: b.width * b.height * 4, ende() {
    b.remove();
    b.width = b.height = 0;
    for (const el of [grund, ...fest]) el.style.removeProperty('display');
  } };
}

export async function raumversuch(c, wetter, messen, rueckwaerts, farben = false) {
  const warte = (ms) => new Promise(ok => setTimeout(ok, ms));
  await wetter(3, 'pouring');
  c._setX(c._g.home, true);
  c._roomDraw();
  const reihe = farben ? ['Original', 'Gefäßfilter'] : ['SVG', 'Boden', 'Ebene'];
  const pi = c._el.scene.classList.contains('pi');
  for (const art of rueckwaerts ? reihe.reverse() : reihe) {
    const start = performance.now();
    // Gleiches Rauchprofil in allen Versuchen. Nur die Filterregel wechseln.
    if (farben) c._el.scene.classList.toggle('pi', art === 'Gefäßfilter');
    const back = c._el.raum.querySelector('.st-h');
    const wand = art === 'Boden' ? await boden(c) : null;
    back.style.willChange = art === 'Ebene' ? 'transform' : 'auto';
    const aufbau = { aufbauMs: +(performance.now() - start).toFixed(3), bytes: wand?.bytes ?? 0 };
    await warte(400);
    for (let n = 0; n < 3; n++) {
      c._setX(c._g.home, true);
      c._face(-1, true);
      c._ac = new AbortController();
      await messen('Öffnen · ' + art, () => c._roomIn({ k: -1 }), aufbau);
      if (!c._roomPk || !c._roomAuf) throw new Error('Bau nicht offen');
      await warte(500);
      await messen('Schließen · ' + art, () => c._run('roomLeave'));
      if (c._roomOn) throw new Error('Bau nicht geschlossen');
      c._cleanup();
      await messen('Austritt · ' + art, () => c._comeOut());
      await warte(650);
    }
    wand?.ende();
    back.style.removeProperty('will-change');
  }
  c._el.scene.classList.toggle('pi', pi);
}

// Zusätzliche Kontrollreihe gegen Streuung zwischen Seitenladungen. Dieselbe
// Karte bleibt im offenen Bau. Jeder Durchgang beginnt an der Zimmertür.
export async function leseversuch(c, wetter, messen, umgekehrt, eintritt = false) {
  const warten = (ms) => new Promise(ok => setTimeout(ok, ms));
  const anfang = c._cfg.renderer;
  const folge = ['standard', 'raspberry_pi'];
  if (umgekehrt) folge.reverse();
  await wetter(3, 'pouring');
  c._setX(c._g.home, true);
  await c._roomIn({ k: -1 });
  const tuer = c._roomPx(c._roomG.spots.door.x);
  // Kontrollvariante mit erster Messung direkt nach der Blende, dann
  // Wiederholung im selben Profil und einmaligem Hin- und Rückschalten.
  const reihe = eintritt ? [anfang, anfang, folge.find(p => p !== anfang), anfang] : [...folge, ...folge.reverse()];
  for (const [i, renderer] of reihe.entries()) {
    const direkt = eintritt && i === 0;
    if (!direkt) {
      c.setConfig({ ...c._cfg, renderer });
      c._ac = new AbortController();
      c._setX(tuer, true);
      c._face(1, true);
      await warten(4200);
    }
    if (!c._roomPk || !c._roomAuf || c.rendererStatus().profil !== renderer) {
      throw new Error('Andere Ausgangslage am Bett');
    }
    const aktiv = direkt ? [] : c.shadowRoot.getAnimations().filter(a => a.playState === 'running');
    const animationen = aktiv.map(a => a.animationName || a.transitionProperty || 'WA').sort();
    c._slot = { ...c._slotFor('bedread'), end: c._planNow() + 15000, r: () => .6 };
    const titel = eintritt ? ['Nach Eintritt', 'Wiederholung', 'Profilwechsel', 'Rückkehr'][i] : 'Lesen';
    await messen(titel + ' · ' + renderer, () => c._run('bedread'), direkt ? undefined : { animationen });
    c._slot = null;
    c._cleanup();
  }
  c.setConfig({ ...c._cfg, renderer: anfang });
}
