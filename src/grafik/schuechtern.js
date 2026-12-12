// „Ein bisschen schüchtern“ (B in dev/pika-blick-entwurf.html). Dieselbe Figur dreht sich ein Stück
// zum Betrachter. Die Werte für Kopf, Pfoten und Kontur sind in der viewBox des Pikas (120 × 100).
import { clamp } from '../logik/hilfen.js';
import { BODY } from './pika.js';

const mix = (a, b, u) => a + (b - a) * u;
const smooth = (t, a, b) => {
  const u = clamp((t - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
};
const arc = (t, start, ms) => {
  const u = clamp((t - start) / ms, 0, 1);
  return 4 * u * (1 - u);
};

// near bestimmt Abstand und Ebene. Die Sprunghöhe (air) ändert nur den Abstand zum Schatten.
export function shyPose(t) {
  const pulse = (a, b, c, d) => smooth(t, a, b) - smooth(t, c, d);
  return {
    near: pulse(650, 2100, 4700, 6120),
    turn: pulse(700, 1940, 4880, 6100),
    air: arc(t, 650, 640) + arc(t, 1420, 670) + arc(t, 4700, 630) + arc(t, 5480, 640),
    hands: pulse(1700, 2470, 4420, 4870),
    lean: pulse(2180, 2800, 3540, 4170),
    twitch: 14 * pulse(2570, 2720, 2760, 3010),
    sniff: t > 3100 && t < 3720 ? Math.sin((t - 3100) * Math.PI * 6 / 620) : 0,
    blink: pulse(310, 380, 430, 510) + pulse(3970, 4050, 4130, 4220),
    bob: 0.45 * Math.sin(t / 500),
  };
}

// Identische Stützpunkte wie BODY. Auch der Ausschnitt fürs helle Bauchfell folgt dieser Kurve.
const side = BODY.match(/[\d.]+/g).map(Number);
const front = [32, 90, 15, 87, 14, 60, 27, 47, 37, 36, 49, 32, 55, 28, 63, 20, 86, 19, 97, 32,
  107, 45, 108, 66, 100, 79, 96, 87, 90, 91, 82, 92, 63, 94, 46, 94, 32, 90];
const contour = (turn) => {
  let i = 0;
  return BODY.replace(/[\d.]+/g, () => mix(side[i], front[i++], turn).toFixed(2));
};
// Für den Test: front braucht genau so viele Stützpunkte wie BODY, sonst entsteht ein kaputter Pfad.
export { front as SHY_FRONT, contour as shyContour };

// Nur beim Besuch auflösen, immer im eigenen SVG (auch die Freunde haben Ohren, Pfoten usw.).
export function shyDrawing(pika, anchor) {
  const $ = (sel) => pika.querySelector(sel);
  const clip = $('.clipw'), shadow = $('.shadow');
  const body = $('.body > path'), mask = $('#bodyclip path'), fur = $('#fur'), belly = $('.body ellipse');
  const head = [...pika.querySelectorAll('.all > .hd:not(.fear)')];
  const face = $('.face'), nose = $('.nose'), ears = [$('.ear-l'), $('.ear-r')];
  const scarf = $('.scarf'), hats = $('.hats'), shades = $('.shades');
  const feet = [...pika.querySelectorAll('.feet ellipse')];
  const paws = $('.paws'), tips = [...paws.querySelectorAll('ellipse')];
  const translate = (x, y = 0) => `translate(${x}px, ${y}px)`;
  let lastTurn;

  function draw(pose, H, Hs, pH, dir) {
    const { near, turn, air, hands, lean, twitch, sniff, blink, bob } = pose;
    const c = pika.classList;
    const hat = c.contains('fest-witch') || c.contains('fest-party') || c.contains('fest-xmas');
    // Bei 210 px Höhe ist die Nahaufnahme 218 px hoch, unten sieht man bis y=82. Platz für Leiste und Hut lassen.
    const height = mix(pH, Math.min(H * 218 / 210, (Hs - 39) / (hat ? .9 : .74)), near);
    const scale = height / pH;
    const jump = H * (16 / 210) * air;
    const dx = dir * (H * 11 / 210 - height * .08) * near;
    const dy = (H * .1 + height * .125) * near - jump;
    clip.style.transform = `${translate(dx, dy)} scale(${scale})`;
    shadow.style.opacity = String((1 - .6 * air) * (1 - near));
    shadow.style.transform = `translateY(${jump / scale}px) scale(${1 - .3 * air})`;
    // Die Sprechblase bleibt in Originalgröße. Ihr Anker folgt dem Kopf, auch wenn er nach links schaut.
    anchor.style.transform = translate(dx + dir * (height * (.3 - .15 * turn) - .3 * pH), dy - (height - pH) * .745);

    if (turn !== lastTurn) {
      lastTurn = turn;
      const d = contour(turn);
      body.setAttribute('d', d);
      mask.setAttribute('d', d);
      fur.setAttribute('cx', mix(88, 76, turn));
      belly.style.transform = translate(-6 * turn);
      feet.forEach((foot, j) => { foot.style.transform = translate([2, -9, -9][j] * turn); });
      scarf.style.transform = translate(-13 * turn);
      hats.style.transform = translate(-14 * turn);
      shades.style.transform = translate(-15 * turn, -12 * turn);
    }
    for (const part of head) part.style.transform = `translateY(${bob}px) rotate(${-11 * lean}deg)`;
    face.style.transform = translate(-15 * turn, -1.7 * lean);
    ears[0].style.transform = `${translate(-15 * turn, 1.7 * air)} rotate(${-8 * air}deg)`;
    ears[1].style.transform = `${translate(-12 * turn, 1.7 * air)} rotate(${twitch + 8 * air}deg)`;
    nose.style.transform = `translateY(${.75 * sniff}px) scale(${1 + .09 * sniff})`;
    c.toggle('shy-red', lean > .55);
    c.toggle('shy-blink', blink > .5);
    paws.style.opacity = String(hands);
    tips.forEach((paw, j) => {
      const sign = j ? 1 : -1;
      const x = -15 * turn + sign * (mix(11, 4.4, hands) - 7);
      const y = 6 - lean + 10 * (1 - hands) - j * lean * .6;
      paw.style.transform = `${translate(x, y)} rotate(${sign * 22}deg)`;
    });
  }

  function clear() {
    body.setAttribute('d', BODY);
    mask.setAttribute('d', BODY);
    fur.setAttribute('cx', 88);
    for (const el of [clip, shadow, anchor, belly, scarf, hats, shades, face, nose, ...head, ...ears, ...feet, ...tips]) {
      el.style.removeProperty('transform');
    }
    for (const el of [paws, shadow]) el.style.removeProperty('opacity');
  }
  return { draw, clear, nose, get faceX() { return 90 - 15 * lastTurn; } };
}
