// Nur für die getrennte Ursachenprüfung im lokalen Browser. Weder die freie
// Szenenfolge noch die normalen Chrome-Spuren installieren diese Beobachter.
const warte = ms => new Promise(ok => setTimeout(ok, ms));

// Wird nur bei --zustand vor dem Laden der Karte in die Testseite eingesetzt.
export function beobachterZaehlen() {
  const werte = window.piBeobachter = { aufrufe: 0, eintraege: 0 };
  window.MutationObserver = class extends MutationObserver {
    constructor(fn) {
      super((liste, beobachter) => {
        if (liste.some(e => e.target.matches?.('.scene, .pika'))) {
          werte.aufrufe++;
          werte.eintraege += liste.length;
        }
        fn(liste, beobachter);
      });
    }
  };
}

function zustand(c, punkt) {
  const root = c.shadowRoot, { scene, pika, wetter, sun, moon } = c._el;
  const anzahl = sel => root.querySelectorAll(sel).length;
  const animationen = {};
  for (const a of root.getAnimations()) {
    const el = a.effect.target;
    const name = a.animationName || a.transitionProperty || 'WA';
    const ziel = el.getAttribute('class') || el.parentElement?.getAttribute('class') || el.localName;
    // CSS-Sichtbarkeit sagt nichts über die Überdeckung durch die Rückwand.
    const sicht = getComputedStyle(el).visibility;
    const k = [a.playState, name, ziel, sicht].join(' · ');
    animationen[k] = (animationen[k] || 0) + 1;
  }
  const filter = pika.querySelector('.cup').getAnimations({ subtree: true });
  const laterne = c._a2Els?.get('lantern');
  const r = wetter.getBoundingClientRect();
  const schichten = {};
  if (punkt === 'Im Bett') for (const el of scene.children) {
    const name = el.classList[0] || el.localName;
    schichten[name] = (schichten[name] || 0) + 1 + el.querySelectorAll('*').length;
  }
  window.__piMeldung?.(JSON.stringify({ phase: 'ebenen', punkt }));
  return {
    punkt, szene: scene.className, pose: pika.className, raum: c._roomAuf, pino: !!c._fr,
    blende: !!(c._roomAnim || c._roomInAnim), wetter: c._wxKey,
    gleiten: [sun, moon].map(el => el._glide?.anim?.playState ?? 'aus'),
    sonne: getComputedStyle(sun).opacity, laterne: !!c._a2LanternStand,
    laternenknoten: laterne ? 1 + laterne.querySelectorAll('*').length : 0,
    laternenschein: !!c._a2LanternGlow?.isConnected,
    ausschnitt: [r.x, r.y, r.width, r.height].map(x => +x.toFixed(2)),
    knoten: anzahl('*'), svg: anzahl('svg'), canvas: anzahl('canvas'),
    ...(punkt === 'Im Bett' ? { schichten } : {}),
    svgVerborgen: [...root.querySelectorAll('svg')].filter(el =>
      !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })).length,
    gruppen: anzahl('.pset'), alteGruppen: anzahl('.pset:not(.on)'), tropfen: anzahl('.pset .r'),
    rauchSvg: getComputedStyle(c._el.lights.querySelector('.smoke')).display,
    gefaessfilter: filter.filter(a => a.transitionProperty === 'filter').length,
    aktiv: c.rendererStatus(), zeitgeber: window.zeitgeber(), beobachter: { ...window.piBeobachter },
    animationen: Object.fromEntries(Object.entries(animationen).sort()),
  };
}

// Ein Faktor pro Stichprobe, derselbe geöffnete Raum, dieselbe Sitzhaltung wie
// beim Einstieg mitten in die Lesezeit. Das gezielte Anhalten ist ausschließlich
// eine Gegenprobe für den Aufwand und keine zur Auslieferung geeignete Variante.
async function einzelkosten(c, messen, rueckwaerts) {
  c._roomPkIn(c._roomPx(c._roomG.spots.bedread.x), -1);
  c._el.pika.classList.add('inbed', 'rcap', 'reading');
  c._roomTool('bedread', 'buch');
  await warte(4200);
  const reihe = ['alle', 'st-flamme', 'st-dampf', 'pfall', 'drift', 'read', 'breathe', 'alle'];
  for (const name of rueckwaerts ? reihe.reverse() : reihe) {
    const a = c.shadowRoot.getAnimations().filter(x => x.playState === 'running' && x.animationName === name);
    if (name !== 'alle' && !a.length) throw new Error('Keine laufende Animation ' + name);
    try {
      for (const anim of a) anim.pause();
      await warte(650);
      await messen(name === 'alle' ? 'Unverändert' : 'Pause · ' + name, () => warte(4000), { anzahl: a.length });
    } finally {
      for (const anim of a) anim.play();
    }
  }
}

// Die abgestellte Laterne bleibt vier Minuten lang Teil der Welt. Daneben
// behält das Maul die zuletzt getragene Grafik für den nächsten Gebrauch.
// Nur auf der Testseite diese beiden Teile getrennt untersuchen.
function laternenprobe(c, art) {
  const maul = c._el.mfood, grafik = maul.querySelector('.mf-item');
  const aussen = [c._a2Els.get('lantern'), c._a2LanternGlow];
  if (!grafik.firstElementChild || getComputedStyle(maul).display !== 'none' ||
      aussen.some(el => !el?.isConnected || getComputedStyle(el).visibility !== 'hidden'))
    throw new Error('Die Laterne ist nicht vollständig verdeckt');
  const teile = [grafik, ...aussen];
  const daten = {
    knoten: teile.map((el, i) => el.querySelectorAll('*').length + Number(i > 0)),
    laufend: teile.map(el => el.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length),
  };
  const inhalt = [...grafik.childNodes];
  const anzeige = aussen.map(el => el.style.display);
  if (art === 'Ohne Tragegrafik') grafik.replaceChildren();
  if (art === 'Außen ganz ausgeblendet') for (const el of aussen) el.style.display = 'none';
  return { daten, ende() {
    if (art === 'Ohne Tragegrafik') grafik.replaceChildren(...inhalt);
    if (art === 'Außen ganz ausgeblendet') aussen.forEach((el, i) => { el.style.display = anzeige[i]; });
  } };
}

// Nach der langen Folge am selben Eingang neu beginnen. Keine Tasse ist
// sichtbar. Beobachter allein, die ganze Filteroptimierung und die drei
// pausierten Canvas-Flächen lassen sich so unabhängig voneinander prüfen.
async function bausteine(c, messen, rueckwaerts, weg) {
  const pi = c._pi;
  const wolken = weg === 'wolken';
  if (!pi?.rauch || !pi.beobachter) throw new Error('Beide Pi-Komponenten erforderlich');
  if (wolken && pi.wolken?.length !== 6) throw new Error('Wolkenprobe braucht sechs Hüllen');
  const reihe = wolken ? ['Komplett', 'Kuppen direkt', 'Komplett', 'Kuppen direkt']
    : weg === 'laterne' ? ['Komplett', 'Ohne Tragegrafik', 'Außen ganz ausgeblendet', 'Komplett']
    : ['Komplett', 'Ohne Beobachter', 'Ohne Gefäßfilter', 'SVG-Rauch', 'Komplett'];
  for (const art of rueckwaerts ? reihe.reverse() : reihe) {
    c._ac = new AbortController();
    c._setX(c._roomPx(c._roomG.spots.door.x), true);
    c._face(1, true);
    if (art === 'Ohne Beobachter') pi.beobachter.disconnect();
    if (art === 'Ohne Gefäßfilter') pi.filterStop();
    if (art === 'SVG-Rauch') pi.zurueck();
    // Nur die Kuppen umschalten. Keine Wolke anhalten oder den Wind neu setzen.
    if (art === 'Kuppen direkt') {
      for (const form of pi.wolken) form.remove();
      pi.wolken = null;
    }
    const laterne = weg === 'laterne' ? laternenprobe(c, art) : null;
    try {
      await warte(4200);
      c._slot = { ...c._slotFor('bedread'), end: c._planNow() + 15000, r: () => .6 };
      await messen(art, () => c._run('bedread'), laterne?.daten);
      if (!!pi.rauch !== (art !== 'SVG-Rauch') || !!pi.beobachter !== (art !== 'Ohne Gefäßfilter') ||
          pi.status().rueckfaelle.length) throw new Error('Versuchsaufbau gewechselt: ' + art);
      if (wolken && c.shadowRoot.querySelectorAll('.pi-wolke').length !== (art === 'Komplett' ? 6 : 0))
        throw new Error('Wolkenaufbau gewechselt');
    } finally {
      c._slot = null;
      c._cleanup();
      laterne?.ende();
      if (art === 'Ohne Beobachter') pi.filterStop();
      pi.sync();
    }
  }
}

export async function leseprobe(c, wetter, messen, vorlauf, optionen) {
  const weg = optionen.get('szene').slice('lesen-'.length);
  const teile = ['teile', 'wolken', 'laterne'].includes(weg);
  const lang = weg === 'voll' || teile;
  const blick = optionen.has('zustand');
  const punkte = [];
  if (blick && c._pi) {
    for (const name of ['filterSync', 'sync']) {
      const original = c._pi[name];
      window.piBeobachter[name] = 0;
      c._pi[name] = function (...args) {
        window.piBeobachter[name]++;
        return original.apply(this, args);
      };
    }
  }
  const merke = punkt => { if (blick) punkte.push(zustand(c, punkt)); };
  if (lang) await vorlauf();
  else if (weg === 'wetter') {
    await wetter(28);
    await wetter(-12);
  } else if (!['direkt', 'isoliert', 'kosten'].includes(weg)) throw new Error('Unbekannter Vorlauf ' + weg);
  // Für die teure Invalidierungsspur nur den letzten Wetterwechsel und den Bau aufnehmen.
  window.__piMeldung?.(JSON.stringify({ phase: 'regen' }));
  await wetter(3, 'pouring');
  if (lang) await c._walkTo(c._g.home, 1.4);
  else c._setX(c._g.home, true);
  merke('Vor Eintritt');
  await messen('Tür und Bau öffnen', () => c._roomIn({ k: -1 }));
  if (!c._roomPk || !c._roomAuf) throw new Error('Der Bau ist nicht offen');
  if (weg === 'kosten') return einzelkosten(c, messen, optionen.has('rueckwaerts'));
  if (teile) return bausteine(c, messen, optionen.has('rueckwaerts'), weg);
  if (weg === 'isoliert') {
    c.setConfig({ ...c._cfg });
    c._ac = new AbortController();
    c._setX(c._roomPx(c._roomG.spots.door.x), true);
    c._face(1, true);
    await warte(4200);
  }
  merke('Vor Lesen');
  c._slot = { ...c._slotFor('bedread'), end: c._planNow() + 15000, r: () => .6 };
  await messen('Lesen im Bett', async () => {
    const lesen = c._run('bedread');
    if (blick) {
      await warte(8400);
      merke('Im Bett');
      await warte(4700);
      merke('Im Bett nach dem Flackern');
    }
    await lesen;
  }, blick ? { punkte } : undefined);
  c._slot = null;
  c._cleanup();
  merke('Nach Lesen');
}

// Für die Fotouhr die komplette Vorgeschichte der Leistungsmessung übernehmen.
// Die Aufnahmen liegen auf den echten Aktionen. Ein verfehlter Zeitpunkt darf
// nicht versehentlich als Vergleich zweier leerer oder ruhender Bilder gelten.
export async function* lesebilder() {
  const { c, vorlauf, wetter } = window.piLabor;
  const { vor, jetzt } = window.foto;
  const { pika, raumv } = c._el;
  const bis = async (test, limit, text) => {
    const ende = jetzt() + limit;
    while (!test() && jetzt() < ende) await vor(40);
    if (!test()) throw new Error('Zeitpunkt fehlt: ' + text);
  };
  let bereit = false, fehler;
  const vorbereiten = async () => {
    await vorlauf();
    await wetter(3, 'pouring');
    await c._walkTo(c._g.home, 1.4);
    bereit = true;
  };
  vorbereiten().catch(e => { fehler = e; });
  await bis(() => bereit || fehler, 120000, 'Laterne und Regen');
  if (fehler) throw fehler;
  yield 'vor-bau';
  const ein = c._roomIn({ k: -1 });
  await bis(() => c._roomAnim, 3500, 'Blende');
  await vor(450);
  yield 'blick-hinein';
  await vor(1700);
  await ein;
  yield 'an-der-tuer';
  c._slot = { ...c._slotFor('bedread'), end: c._planNow() + 15000, r: () => .6 };
  const lesen = c._run('bedread');
  const start = jetzt();
  await bis(() => pika.classList.contains('bedhop'), 7000, 'Bettsprung');
  await vor(240);
  yield 'bettsprung';
  await vor(160);
  yield 'bettdecke';
  await bis(() => raumv.classList.contains('t-bedread'), 2000, 'Licht');
  await vor(170);
  yield 'leselicht';
  await bis(() => pika.classList.contains('reading'), 1500, 'Buch');
  await vor(235);
  yield 'buch-auf';
  await vor(start + 8400 - jetzt());
  if (!pika.matches('.inbed.reading.rcap')) throw new Error('Keine Lesehaltung');
  yield 'im-bett';
  await bis(() => raumv.classList.contains('t-flacker'), 3000, 'Flackern');
  await vor(150);
  yield 'blatt';
  await vor(610);
  if (!pika.classList.contains('bedauf')) throw new Error('Blick zur Lampe fehlt');
  yield 'flackern';
  await vor(start + 13750 - jetzt());
  yield 'weiterlesen';
  await bis(() => pika.classList.contains('bedab'), 5000, 'Mütze');
  await vor(130);
  yield 'muetze-ab';
  await vor(515);
  yield 'aus-dem-bett';
  await vor(900);
  await lesen;
  c._slot = null;
  c._cleanup();
  const zu = c._run('roomLeave');
  await bis(() => c._roomAnim, 9000, 'Schließen');
  await vor(385);
  yield 'blick-hinaus';
  await vor(750);
  await zu;
  c._cleanup();
  const raus = c._comeOut();
  await vor(725);
  yield 'wieder-draussen';
  await vor(2500);
  await raus;
}
