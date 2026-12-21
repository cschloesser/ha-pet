// Isolierter A/B-Versuch im Browser. Das geladene Bündel bleibt unverändert.
// Jede Messung beginnt nach dem Aufbau, dessen Kosten separat erfasst werden.
import { fallEbenen, fallHtml, NIEDERSCHLAG } from '../src/grafik/niederschlag.js';

function zeichnen(pm, punkte, c) {
  const dpr = devicePixelRatio;
  const w = 1.5 * c._W, h = 2.4 * c._Hs;
  const winkel = parseFloat(c._el.precip.style.getPropertyValue('--slant')) * Math.PI / 180;
  const rand = Math.max(0, .25 * c._W - Math.abs(Math.tan(winkel)) * c._Hs / 2 - 11);
  const sichtbar = punkte.filter(p => p.x * w / 100 + 5 >= rand && p.x * w / 100 <= w - rand);
  if (!sichtbar.length) return 0;
  // Nur der erreichbare Streifen und darin nur das von den beiden Kopien
  // belegte Rechteck. Die periodische Bewegung bleibt bei .pl und .pw.
  const x = Math.floor(Math.min(...sichtbar.map(p => w * p.x / 100)));
  const y = Math.floor(Math.min(...sichtbar.map(p => h * p.y / 100)));
  const rechts = Math.ceil(Math.max(...sichtbar.map(p => w * p.x / 100 + (+p.groesse || NIEDERSCHLAG.breite))));
  const unten = Math.ceil(Math.max(...sichtbar.map(p => h * p.y2 / 100 + (+p.groesse || c._H * NIEDERSCHLAG.hoehe))));
  const b = document.createElement('canvas');
  b.style.cssText = `position:absolute;pointer-events:none;left:${x}px;top:${y}px;width:${rechts-x}px;height:${unten-y}px`;
  b.setAttribute('aria-hidden', 'true');
  b.width = Math.ceil((rechts - x) * dpr);
  b.height = Math.ceil((unten - y) * dpr);
  const g = b.getContext('2d');
  g.scale(b.width / (rechts - x), b.height / (unten - y));
  for (const p of sichtbar) for (const oben of [p.y, p.y2]) {
    const px = w * p.x / 100 - x, py = h * oben / 100 - y;
    g.globalAlpha = +p.deckkraft;
    g.beginPath();
    if (p.groesse) {
      const r = p.groesse / 2;
      g.fillStyle = NIEDERSCHLAG.flocke;
      g.arc(px + r, py + r, r, 0, Math.PI * 2);
    } else {
      const hoehe = c._H * NIEDERSCHLAG.hoehe;
      const farbe = g.createLinearGradient(0, py, 0, py + hoehe);
      NIEDERSCHLAG.tropfen.forEach((f, i) => farbe.addColorStop(i, f));
      g.fillStyle = farbe;
      g.roundRect(px, py, NIEDERSCHLAG.breite, hoehe, 1);
    }
    g.fill();
  }
  pm.append(b);
  return b.width * b.height * 4;
}

function aufbauen(c, art, kind, n) {
  const start = performance.now();
  const ebenen = fallEbenen(kind, n, Date.now() / 1000);
  const el = document.createElement('div');
  el.className = 'pset';
  el.innerHTML = fallHtml(kind, ebenen, art !== 'Canvas');
  let bytes = 0;
  if (art === 'Canvas') {
    [...el.querySelectorAll('.pm')].forEach((pm, i) => { bytes += zeichnen(pm, ebenen[i].teilchen, c); });
  }
  c._el.precip.replaceChildren(el);
  void el.offsetWidth;
  el.classList.add('on');
  return { bytes, aufbauMs: +(performance.now() - start).toFixed(3) };
}

export async function wetterversuch(c, wetter, messen, rueckwaerts) {
  for (const [kind, name, cond, elev, wind] of [
    ['r', 'Starkregen', 'pouring', 3, 30], ['s', 'Schnee', 'snowy', 28, 8],
  ]) {
    await wetter(elev, cond, wind);
    const n = kind === 's' ? c._wx.snow : c._wx.rain;
    for (const art of rueckwaerts ? ['Canvas', 'DOM'] : ['DOM', 'Canvas']) {
      const werte = aufbauen(c, art, kind, n);
      await new Promise((ok) => setTimeout(ok, 2800));
      await messen(name + ' · ' + art, () => new Promise((ok) => setTimeout(ok, 7000)), werte);
    }
  }
}

// Gleiche Flugbahn, aber die konstante Schrägstellung liegt im unbewegten
// Muster. Mit jedem Pixel Fall geht es tan(Winkel) Pixel zur Seite. 75 % ist
// das Zentrum der Wiese im anfangs eine Wetterhöhe nach oben versetzten Band.
const schraeg = `
  .precip { transform: none; }
  .precip .pl { overflow: visible; animation-name: pi-fall; }
  .precip .pw { overflow: visible; }
  .precip .pm { transform-origin: 50% 75%; transform: skewX(var(--slant)); }
  @keyframes pi-fall { to { transform: translate(calc(var(--Hs) * 1.2 * tan(var(--slant))), 50%); } }
`;

export async function windversuch(c, wetter, messen, rueckwaerts) {
  const warten = (ms) => new Promise(ok => setTimeout(ok, ms));
  const style = document.createElement('style');
  c.shadowRoot.append(style);
  for (const [name, cond, elev, wind] of [
    ['Regen', 'pouring', 3, 30], ['Schnee', 'snowy', 28, 8],
  ]) {
    await wetter(elev, cond, wind);
    const reihe = ['Standard', 'Schräges Muster', 'Ohne zweite Maske'];
    for (const art of rueckwaerts ? reihe.reverse() : reihe) {
      style.textContent = art === 'Standard' ? '' : art === 'Schräges Muster' ? schraeg
        : '.precip .pw { overflow: visible }';
      await warten(800);
      await messen(name + ' · ' + art, () => warten(6000));
    }
    style.textContent = '';
  }
}

// Nur zum Nachmessen der verworfenen Varianten. Das ausgelieferte Bündel
// behält beide Ausschnitte. Derselbe Versuch ist auch mit der Fotouhr prüfbar.
export function schneemaske(art) {
  if (!art) return '';
  const pi = '.scene.pi:not(.hoch) .precip';
  return pi + ' .pl:has(> .pw) {overflow:visible;' +
    (art === 'isoliert' ? 'isolation:isolate;' : '') + '}' +
    (art === 'aussen' ? pi + ' { overflow:hidden }' : '');
}

export async function schneeprobe(c, wetter, messen, rueckwaerts, masken) {
  const warte = ms => new Promise(ok => setTimeout(ok, ms));
  await wetter(3, 'pouring');
  await wetter(28, 'snowy', 8);
  const pi = c._pi, root = c.shadowRoot;
  const bewegung = root.getAnimations().filter(a => ['pfall','psway'].includes(a.animationName));
  if (pi?.wolken?.length !== 6 || bewegung.length !== 6) throw new Error('Pi-Profil und Schneefall erforderlich');
  const stil = document.createElement('style');
  if (masken) root.append(stil);
  const reihe = masken ? ['', 'einfach', 'isoliert', 'aussen', ''] : [true, false, true, false, true, false];
  for (const art of rueckwaerts ? reihe.reverse() : reihe) {
    if (masken) stil.textContent = schneemaske(art);
    else if (art) pi.sync();
    else {
      for (const form of pi.wolken) form.remove();
      pi.wolken = null;
    }
    await warte(900);
    const flaeche = root.querySelector('.pw').parentElement;
    if (root.querySelectorAll('.pm > .s').length !== 2 * c._wx.snow ||
        bewegung.some(a => a.playState !== 'running') ||
        getComputedStyle(flaeche).overflow !== (masken && art ? 'visible' : 'hidden'))
      throw new Error('Muster, Bewegung oder Ausschnitt gewechselt');
    const name = masken ? (art || 'Original') : (art ? 'Wolkenhülle' : 'Kuppen direkt');
    await messen(name, () => warte(masken ? 6000 : 10000), { flocken: c._wx.snow });
    if (!masken && !!pi.wolken !== art) throw new Error('Wolkenaufbau gewechselt');
  }
}
