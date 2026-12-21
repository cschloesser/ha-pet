// Separater Versuch. Die zwölf Kiosk-Szenen behalten ihren bisherigen Ablauf.
// _start erzeugt selbst Laufkennung, Abbruchsignal und Aufräumen. Nur die Wahl
// der nächsten Handlung und des nächsten Besuchs übernimmt die Testwelt.
const warte = (ms) => new Promise((ok) => setTimeout(ok, ms));
const bild = () => new Promise((ok) => requestAnimationFrame(ok));
const pruefe = (ok, text) => { if (!ok) throw new Error(text); };

export function pinoDazu(c) {
  const fr = c._fr = c._friendBuild('pino');
  c._frSetX(fr, c._W * .72);
  fr.arrived = true;
  return fr;
}

export async function wendeprobe(c, messen) {
  const nachweis = [];
  delete c._start;
  c._step = () => c._wait(60000);
  c._start();
  pruefe(c._running && !c._ac.signal.aborted, 'Lebensschleife fehlt');
  const pika = c._el.pika;
  c._setX(c._W * .43, true);
  c._face(1, true);
  const fr = pinoDazu(c);
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const [name, el, drehen] of [
    ['Pika', pika, (d) => c._face(d)],
    ['Pino', fr.el, (d) => c._frFace(fr, d)],
  ]) {
    // Die kurze Funktionsprobe läuft außerhalb des Messintervalls.
    for (const dir of [-1, 1]) {
      drehen(dir);
      if (ruhig) {
        pruefe(!el._dreht && el.classList.contains('left') === (dir < 0), 'Ruhige Wende fehlt');
        continue;
      }
      const d = el._dreht, zeiten = [];
      pruefe(d?.ziel === dir && el.classList.contains('wendet'), 'Keine volle Wende von ' + name);
      while (el._dreht === d) {
        if (zeiten.at(-1) !== d.zeit) zeiten.push(d.zeit);
        await bild();
      }
      pruefe(new Set(zeiten).size >= 3 && !el.classList.contains('wendet'), 'Keine Zwischenbilder von ' + name);
      nachweis.push({ name, dir, zeiten });
    }
    if (ruhig) continue;
    drehen(-1);
    await warte(96);
    const hin = el._dreht;
    pruefe(hin?.zeit > 0, 'Wende zu früh beendet');
    drehen(1);
    const rueck = el._dreht;
    pruefe(rueck && rueck !== hin && Math.abs(hin.dx - rueck.dx) < .001 && hin.dir === rueck.dir,
      'Gegenwende springt: ' + name);
    nachweis.push({ name, hin: hin.zeit, rueck: rueck.zeit });
    await warte(330);
    await messen('Wenden · ' + name, async () => {
      for (let i = 0; i < 16; i++) {
        drehen(i % 2 ? 1 : -1);
        pruefe(el._dreht, 'Fehlendes Laufsignal');
        await warte(320);
      }
    });
  }
  c._friendStop();
  if (ruhig) return { ruhig };
  c._stop();
  let schritte = 0;
  c._step = () => {
    schritte++;
    if (schritte === 1) return c._walkTo(c._g.pW * .55, 1, true);
    if (c._next !== 'petReact') return c._wait(60000);
    c._next = null;
    return c._run('petReact');
  };
  c._start();
  const signal = c._ac.signal;
  await warte(90);
  pruefe(pika._dreht?.zeit > 0 && pika.classList.contains('walking'), 'Kein Lauf mit Wende');
  pika.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  pruefe(signal.aborted && c._next === 'petReact', 'Eingabe unterbricht die Bewegung nicht');
  await warte(380);
  pruefe(!pika._dreht && !pika.classList.contains('walking') && schritte >= 2, 'Abbruch räumt nicht auf');
  return { nachweis, eingabe: 'Enter', schritte };
}

// Nur für die Fotouhr. Beim Bewegen und beim Umkehren werden ausschließlich
// die normalen Methoden der Karte benutzt, nie draw() oder ein Ersatzpfad.
export async function* drehbilder() {
  const { c } = piLabor;
  const { vor, jetzt } = foto;
  const p = c._el.pika;
  c._dbgElev = 28;
  c._dbgWeather = { cond: 'partlycloudy', temp: 8, wind: 8 };
  c._applyWeather();
  c._updateSky();
  delete c._start;
  c._step = () => c._wait(120000);
  c._start();
  const fr = pinoDazu(c);
  c._setX(c._W * .43, true);
  c._frSetX(fr, c._W * .61, 0, 'linear', 0, 1);
  c._frZ(fr);
  c._face(1, true);
  c._frFace(fr, -1);
  await vor(5000);
  for (const [motiv, dir] of [['links', -1], ['rechts', 1], ['zurueck', -1],
    ['blueten', -1], ['muetze', 1], ['schirm', -1]]) {
    const beide = !!c._fr;
    const drehen = (d) => {
      c._face(d);
      if (beide) c._frFace(fr, -d);
    };
    if (motiv === 'blueten') {
      c._mouthBunch(['#fcba44', '#fc8a97', '#fff']);
      p.classList.add('carry');
    }
    if (motiv === 'muetze') p.classList.add('rcap');
    if (motiv === 'schirm') {
      c._dbgWeather = { cond: 'rainy', temp: 8, wind: 12, precip: 3 };
      c._applyWeather();
      await vor(4200);
    }
    const start = jetzt();
    drehen(dir);
    pruefe(p._dreht && (!beide || fr.el._dreht), 'Wende fehlt bei ' + motiv);
    for (let nr = 0; nr <= 16; nr++) {
      if (motiv === 'zurueck' && nr === 6) drehen(1);
      await vor(Math.max(0, start + nr * 1000 / 60 + .001 - jetzt()));
      if (nr === 8 && motiv !== 'zurueck') pruefe(p._dreht?.dx < -30, 'Keine Frontansicht bei ' + motiv);
      yield {
        motiv, nr, ms: +(jetzt() - start).toFixed(2), nase: c._nosePos(),
        pika: p.outerHTML, pino: beide ? fr.el.outerHTML : '',
        zeit: p._dreht?.zeit, richtung: p._dreht?.dir,
        clip: beide ? { x: 328, y: 300, width: 400, height: 258 } : { x: 350, y: 248, width: 324, height: 310 },
      };
    }
    pruefe(!p._dreht && !fr.el._dreht && !p.classList.contains('wendet'), 'Aufräumen fehlt bei ' + motiv);
    await vor(1000 - (jetzt() - start));
    if (motiv === 'zurueck') {
      c._friendStop();
      c._setX(c._W * .5, true);
    }
    if (motiv === 'blueten') {
      p.classList.remove('carry');
      c._mouth(null);
    }
    if (motiv === 'muetze') p.classList.remove('rcap');
  }
}
