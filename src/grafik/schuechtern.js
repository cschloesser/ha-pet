// Nahaufnahmen: Dieselbe Figur kommt an den Kartenrand und dreht sich dabei mehr oder weniger zum Betrachter.
//   A „Ein Hüpfer näher“ (seit 0.54): Er bleibt seitlich sitzen, hebt die Nase, spitzt die Ohren. Zum Zeigen.
//   B „Ein bisschen schüchtern“ (seit 0.52): halb zum Betrachter gedreht, Pfötchen aneinander, rote Bäckchen.
//   C „Über den Rand“ (seit 0.54): ganz zum Betrachter gedreht; er duckt sich weg, die Pfötchen kommen zuerst über
//     den Kartenrand, dann lugt er hoch. Zum Wiedersehen.
//   D „Am Fenster spähen“: ganz zum Betrachter gedreht, beide Pfötchen am Rand; schaut neugierig erst links, dann rechts.
//   E „Nase ans Fenster“: noch näher an die Scheibe gerückt, Nase leicht platt gedrückt, schnuppert und schielt, lächelt.
//   F „Hallo rauswinken“: eine Pfote am Rand, die andere winkt fröhlich aus der Karte heraus mit lächelnden Augen.
// Die Werte für Kopf, Pfoten und Kontur sind in der viewBox des Pikas (120 × 100).
import { clamp } from '../logik/hilfen.js';
import { BODY, zipfelPfad, schirmStiel, schirmDach, schirmAder } from './pika.js';

const mix = (a, b, u) => a + (b - a) * u;
const smooth = (t, a, b) => {
  const u = clamp((t - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
};
const arc = (t, start, ms) => {
  const u = clamp((t - start) / ms, 0, 1);
  return 4 * u * (1 - u);
};

// Kontur von vorn, mit denselben Stützpunkten wie BODY (auch der Ausschnitt fürs helle Bauchfell folgt ihr):
// B halb gedreht, C ganz
const front = [32, 90, 15, 87, 14, 60, 27, 47, 37, 36, 49, 32, 55, 28, 63, 20, 86, 19, 97, 32,
  107, 45, 108, 66, 100, 79, 96, 87, 90, 91, 82, 92, 63, 94, 46, 94, 32, 90];
const frontC = [38, 91, 29, 88, 28, 66, 32, 49, 34, 35, 39, 28, 47, 25, 55, 21, 65, 21, 73, 25,
  83, 29, 88, 43, 89, 61, 90, 78, 88, 88, 82, 91, 71, 94, 49, 94, 38, 91];

// Je Bewegung: ms Dauer; h Höhe der Figur bei 210 px Kartenhöhe (normal 84); cut: bis zu welchem y man sie am
// Kartenrand sieht; bot: wie weit die Füße unter die Bodenlinie rücken (Anteil der Größeneinheit H); center: welches x
// der Figur in der Mitte steht; face: Gesichtsmitte nach der Drehung (seitlich 91); tilt: Kopfneigung in Grad; look:
// Gesicht rückt beim Neigen um so viel; ears, feet, belly, scarf, hats, shades: Versatz der Teile bei voller Drehung;
// paw: Pfötchen (y unter ihrem Platz, Abstand von der Mitte offen und zu, Drehung, ob sie dem Neigen folgen);
// lim: sichtbarer Anteil der Figur zwischen Ohren und Kartenrand (bestimmt die Höhe unter der Leiste, mit Hut + .16)
const NAH = {
  A: { ms: 5400, h: 158, cut: 94.5, bot: 17 / 210, center: 64, face: 91, tilt: -7, look: -2, front: null,
    ears: [0, 0], feet: [0, 0, 0], belly: 0, scarf: 0, hats: 0, shades: [0, 0], paw: null, lim: 0.87 },
  B: { ms: 6400, h: 218, cut: 82, bot: 0.1, center: 68, face: 76, tilt: -11, look: 0, front,
    ears: [-15, -12], feet: [2, -9, -9], belly: -6, scarf: -13, hats: -14, shades: [-15, -12],
    paw: { y: 6, auf: 11, zu: 4.4, grad: 22, neigt: 1 }, lim: 0.74 },
  C: { ms: 6400, h: 286, cut: 70, bot: 0.1, center: 60, face: 60, tilt: 4, look: 0, front: frontC,
    ears: [-29, -27], feet: [10, -18, -19], belly: -22, scarf: -27, hats: -29, shades: [-31, -12],
    paw: { y: 6.75, auf: 15, zu: 15, grad: 8, neigt: 0 }, lim: 0.62 },
  D: { ms: 6800, h: 248, cut: 75, bot: 0.1, center: 60, face: 60, tilt: 12, look: 0, front: frontC,
    ears: [-29, -27], feet: [10, -18, -19], belly: -22, scarf: -27, hats: -29, shades: [-31, -12],
    paw: { y: 6.5, auf: 18, zu: 13.5, grad: 10, neigt: 0 }, lim: 0.67 },
  E: { ms: 6600, h: 274, cut: 72, bot: 0.1, center: 60, face: 60, tilt: -6, look: 0, front: frontC,
    ears: [-29, -27], feet: [10, -18, -19], belly: -22, scarf: -27, hats: -29, shades: [-31, -12],
    paw: { y: 4.5, auf: 20, zu: 15, grad: 18, neigt: 0 }, lim: 0.64 },
  F: { ms: 6200, h: 242, cut: 77, bot: 0.1, center: 60, face: 60, tilt: -8, look: 0, front: frontC,
    ears: [-29, -27], feet: [10, -18, -19], belly: -22, scarf: -27, hats: -29, shades: [-31, -12],
    paw: { y: 6.5, auf: 16, zu: 13, grad: 10, neigt: 0 }, lim: 0.69 },
};
const NAH_MS = { A: NAH.A.ms, B: NAH.B.ms, C: NAH.C.ms, D: NAH.D.ms, E: NAH.E.ms, F: NAH.F.ms };
// Mit reduzierter Bewegung steht nur die Geste, so lange
const NAH_RUHIG = 2400;

// Pose zur Zeit t (ms seit Beginn). near bestimmt Abstand und Ebene, die Sprunghöhe (air) ändert nur den Abstand zum
// Schatten. lift (nur C): so weit duckt er sich unter den Kartenrand (px bei 210 px Kartenhöhe).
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
// Neigen, Ohrzucken, Schnuppern, Blinzeln: bei A und C wie bei B, bei A um 600 ms früher (ein Hüpfer statt zwei)
const geste = (t) => {
  const pulse = (a, b, c, d) => smooth(t, a, b) - smooth(t, c, d);
  return {
    lean: pulse(2180, 2800, 3540, 4170),
    twitch: 14 * pulse(2570, 2720, 2760, 3010),
    sniff: t > 3100 && t < 3720 ? Math.sin((t - 3100) * Math.PI * 6 / 620) : 0,
    blink: pulse(310, 380, 430, 510) + pulse(3970, 4050, 4130, 4220),
    bob: 0.45 * Math.sin(t / 500),
  };
};
export function nahPose(k, t) {
  if (k === 'B') return shyPose(t);
  const pulse = (a, b, c, d) => smooth(t, a, b) - smooth(t, c, d);
  if (k === 'A') {
    return { ...geste(t + 600), near: pulse(200, 1050, 4400, 5230), turn: 0, air: arc(t, 200, 850) + arc(t, 4400, 830), hands: 0 };
  }
  if (k === 'D') {
    const lookX = -2.2 * pulse(2180, 2620, 3220, 3580) + 2.2 * pulse(3620, 4020, 4560, 4950);
    return {
      near: pulse(600, 2000, 5200, 6550),
      turn: pulse(650, 1880, 5350, 6520),
      air: arc(t, 600, 620) + arc(t, 1340, 650) + arc(t, 5200, 620) + arc(t, 5920, 620),
      hands: pulse(1780, 2220, 4950, 5380),
      lean: pulse(2120, 2650, 3250, 3650) - 0.95 * pulse(3550, 4050, 4580, 5020),
      lookX,
      lookDir: lookX < -1.1 ? -1 : lookX > 1.1 ? 1 : 0,
      twitchL: -14 * pulse(2480, 2640, 2700, 2940),
      twitch: 14 * pulse(3880, 4040, 4100, 4340),
      sniff: t > 4420 && t < 5020 ? Math.sin((t - 4420) * Math.PI * 6 / 600) : 0,
      blink: pulse(310, 380, 430, 510) + pulse(3440, 3510, 3570, 3650) + pulse(4920, 4990, 5050, 5130),
      bob: 0.45 * Math.sin(t / 500),
    };
  }
  if (k === 'E') {
    const press = pulse(2250, 2680, 3820, 4220);
    return {
      near: 0.78 * pulse(600, 1850, 5050, 6350) + 0.22 * pulse(2100, 2650, 3850, 4320),
      turn: pulse(650, 1800, 5180, 6320),
      air: arc(t, 600, 600) + arc(t, 1280, 580) + 0.35 * arc(t, 2100, 480) + arc(t, 5050, 600) + arc(t, 5740, 600),
      hands: pulse(1950, 2450, 4680, 5120),
      lean: pulse(2200, 2720, 3850, 4350),
      press,
      squish: press,
      cross: pulse(2750, 2850, 3720, 3850),
      red: pulse(3750, 4050, 4780, 5100) > 0.5,
      happy: pulse(4050, 4180, 4750, 4920),
      twitch: 12 * pulse(4100, 4240, 4300, 4520),
      sniff: t > 2680 && t < 3800 ? Math.sin((t - 2680) * Math.PI * 10 / 1120) : 0,
      blink: pulse(310, 380, 430, 510) + pulse(3920, 3980, 4030, 4100),
      bob: 0.45 * Math.sin(t / 500) * (1 - 0.65 * press),
    };
  }
  if (k === 'F') {
    const waveUp = pulse(2080, 2460, 4180, 4560);
    const osc = waveUp * Math.sin((t - 2300) * Math.PI * 6 / 1900);
    return {
      near: pulse(550, 1900, 4750, 6000),
      turn: pulse(600, 1800, 4880, 5980),
      air: arc(t, 550, 600) + arc(t, 1240, 620) + 0.45 * arc(t, 2080, 420) + arc(t, 4750, 600) + arc(t, 5400, 580),
      hands: pulse(1720, 2150, 4480, 4880),
      waveUp,
      wave: 26 * osc,
      lean: pulse(2180, 2680, 4020, 4480),
      happy: pulse(2350, 2450, 4050, 4200),
      red: pulse(2300, 2650, 4150, 4550) > 0.5,
      twitchL: -6 * osc,
      twitch: 10 * osc,
      sniff: t > 4050 && t < 4480 ? Math.sin((t - 4050) * Math.PI * 4 / 430) : 0,
      blink: pulse(300, 370, 420, 500) + pulse(4350, 4420, 4480, 4560),
      bob: 0.45 * Math.sin(t / 500) - 0.6 * waveUp * Math.abs(Math.sin((t - 2300) * Math.PI * 3 / 1900)),
    };
  }
  return {
    ...geste(t),
    near: pulse(650, 2100, 4700, 6120),
    turn: pulse(700, 1940, 4880, 6100),
    air: arc(t, 650, 640) + arc(t, 4700, 630) + arc(t, 5480, 640),
    hands: pulse(1920, 2160, 4550, 4980),
    lift: 158 * pulse(1320, 1890, 2130, 2860) - 5 * arc(t, 2850, 320),
  };
}
// Die Geste an Ort und Stelle (Bewegung reduzieren): die Pose mitten in der Nahaufnahme, in normaler Größe
export const nahStill = (k) => {
  const base = nahPose(k, k === 'A' ? 2350 : 2950);
  const still = { ...base, near: 0, twitch: 0, lift: 0 };
  if (base.twitchL != null) still.twitchL = 0;
  if (base.wave != null) still.wave = 0;
  return still;
};

// Maße der Figur bei near (0 normal, 1 ganz vorn): Höhe, Versatz der Mitte (dx: in Blickrichtung) und nach unten
// (dy, ohne Sprung und Ducken). H: Größeneinheit, Hs: Höhe der Karte, pH: normale Höhe des Pikas.
// Bei 210 px Höhe ist B 218 px hoch, unten sieht man bis y = 82: Platz für Leiste und Hut lassen.
export function nahMass(k, near, H, Hs, pH, hat = false) {
  const v = NAH[k];
  const voll = H * v.h / 210;
  const ziel = Math.min(voll, (Hs - 39) / (hat ? v.lim + 0.16 : v.lim));
  const height = mix(pH, ziel, near);
  return {
    height, kurz: ziel / voll,
    dx: (H * 11 / 210 + (60 - v.center) / 100 * height) * near,
    dy: (H * v.bot + (94.5 - v.cut) / 100 * height) * near,
  };
}
// Am Rand der Karte rückt er für die Nahaufnahme ins Bild: um so viel (px, schon mit Vorzeichen), wenn seine Mitte
// bei x steht und er in Richtung dir schaut. Die Figur ist rund 0,96 ihrer Höhe breit.
export function nahRand(k, x, dir, W, H, Hs, pH, hat = false) {
  const M = nahMass(k, 1, H, Hs, pH, hat);
  const m = Math.min(W / 2, M.height * 0.48);
  const cx = x + dir * M.dx;
  return clamp(cx, m, W - m) - cx;
}

const side = BODY.match(/[\d.]+/g).map(Number);
const contourOf = (ziel, turn) => {
  let i = 0;
  return BODY.replace(/[\d.]+/g, () => mix(side[i], ziel[i++], turn).toFixed(2));
};
const contour = (turn) => contourOf(front, turn);
// Für den Test: Jede Frontkontur braucht genau so viele Stützpunkte wie BODY, sonst entsteht ein kaputter Pfad.
export { front as SHY_FRONT, contour as shyContour, NAH, NAH_MS, NAH_RUHIG, contourOf as nahContour };

// Kurze Wende über die Frontalansicht des Wiedersehens. Die Seite wechselt im
// Frontalbild. Ein stetiges scaleX(1 … -1) ließe ihn für ein Bild verschwinden.
// Gesicht, Füße und Pfad immer im selben Bild setzen. Dabei pausiert der Stil der
// einzelnen Teile (.wendet), sonst bleibt der Kopf während eines Blickwechsels zurück.
export const WENDE_MS = 260;
export function drehung(root, dir, ganz, pino) {
  const $ = (s) => root.querySelector(s);
  const flip = $('.flip');
  const body = ganz && $('.body > path');
  const mask = ganz && $(pino ? '#bodyclip2 path' : '#bodyclip path');
  const fur = ganz && $(pino ? '#fur2' : '#fur');
  const teile = [];
  let muetze, bommel, schirm, stiel, hinten, pfote, dach, ader, maul, boot;
  if (ganz) {
    // Die Augen führen, die Ohren folgen einen kleinen Augenblick später.
    const add = (s, x, ab = 0.1) => teile.push([$(s), x, ab]);
    add('.face', -31, 0);
    add('.ear-l', -29, 0.06);
    add('.ear-r', -27, 0.12);
    add('.body ellipse:not(.blaze)', -22);
    if (pino) {
      add('.blaze', -29);
      add('.bandana', -27);
    }
    const kl = root.classList;
    if (kl.contains('cold')) {
      add('.scarf', -28.5);
      add('.scarf > path:nth-child(3)', 13);
      add('.scarf > path:nth-child(4)', 13);
    }
    if (!pino && kl.contains('wet') && !kl.contains('inroom')) {
      schirm = $('.brolly');
      stiel = $('.brolly > path');
      dach = $('.brolly > path:nth-child(2)');
      ader = $('.brolly > path:nth-child(3)');
      pfote = $('.brolly > ellipse');
      // Einzig während der Drehung braucht es den Stiel hinter dem Kopf.
      // So decken Stirn und Ohren ihn bis zur gemalten Kontur ab.
      hinten = stiel.cloneNode(false);
      hinten.setAttribute('class', 'schirm-hinten');
      $('.all').prepend(hinten);
      teile.push([schirm, -13.5, .1]);
    }
    if (kl.contains('carry')) {
      maul = $('.mfood');
      boot = maul.classList.contains('item');
      // Blüten hängen in der Mitte nach unten. Beim Boot sieht man den schmalen Bug.
      const x = boot ? 96.16 : 92;
      teile.push([maul, 60 - x, 0]);
      maul.style.transformOrigin = `${x}px 58px`;
    }
    if (kl.contains('cool')) add('.shades', -31, 0);
    // Die Weihnachtsmütze hängt bei Pino am gemeinsamen Behälter .friends.
    const weihnachten = kl.contains('fest-xmas') || (pino && root.parentElement?.classList.contains('fest-xmas'));
    const hut = weihnachten ? '.hat-xmas' : !pino && kl.contains('rcap') ? '.cap' : null;
    if (hut) {
      add(hut, -30);
      muetze = $(hut + ' > path');
      bommel = $(hut + ' > circle:last-child');
    } else if (kl.contains('fest-witch') || kl.contains('fest-party')) add('.hats', -29);
  }
  // Beim Wiedersehen liegen die Füße unter dem Rand. Hier müssen sie beim Wechsel
  // symmetrisch stehen (x = 51 und 69). Der Hinterlauf ist dann verdeckt.
  const pfoten = ganz && [...root.querySelectorAll('.feet ellipse')];
  if (ganz) [27, -31, -28].forEach((x, i) => teile.push([pfoten[i], x, 0.1]));
  let seite = -dir;
  let dx = 0;
  const draw = (t) => {
    const ms = clamp(t, 0, WENDE_MS);
    seite = ms < WENDE_MS / 2 ? -dir : dir;
    const halb = Math.min(ms, WENDE_MS - ms) / WENDE_MS;
    const m = smooth(halb, 0.1, 0.46);
    flip.style.transform = `scale(${seite * (ganz ? 1 : 1 - 0.12 * m)},${1 - 0.04 * m})`;
    if (!ganz) return;
    dx = -31 * smooth(halb, 0, 0.46);
    const d = contourOf(frontC, m);
    body.setAttribute('d', d);
    mask.setAttribute('d', d);
    fur.setAttribute('cx', mix(88, 60, m));
    for (const [el, x, ab] of teile) el.style.translate = `${x * smooth(halb, ab, 0.46)}px`;
    pfoten[0].style.opacity = String(1 - m);
    if (schirm) {
      const x = mix(105, 73.5, m), y = mix(63, 67, m);
      const weg = schirmStiel(m);
      stiel.setAttribute('d', weg);
      hinten.setAttribute('d', weg);
      hinten.style.translate = schirm.style.translate;
      hinten.style.display = m > .12 && root.classList.contains('wet') ? '' : 'none';
      stiel.style.strokeDasharray = `${100 - 93 * smooth(m, .12, .32)} 110`;
      dach.setAttribute('d', schirmDach(m));
      ader.setAttribute('d', schirmAder(m));
      pfote.setAttribute('cx', x);
      pfote.setAttribute('cy', y);
      schirm.style.transformOrigin = `${x}px ${y}px`;
      schirm.style.setProperty('--pendel', `${3 * (1 - smooth(m, 0, .12))}deg`);
    }
    if (maul) {
      if (boot) {
        maul.style.scale = `${1 - .39 * m} 1`;
        maul.style.setProperty('--segel', String(1 - m));
      } else maul.style.rotate = `${80 * m}deg`;
    }
    if (muetze) {
      muetze.setAttribute('d', zipfelPfad(m));
      bommel.setAttribute('cx', mix(62, 90, m));
      bommel.setAttribute('cy', mix(9, 7, m));
    }
  };
  const clear = () => {
    flip.style.removeProperty('transform');
    if (!ganz) return;
    body.setAttribute('d', BODY);
    mask.setAttribute('d', BODY);
    fur.setAttribute('cx', 88);
    for (const [el] of teile) el.style.removeProperty('translate');
    pfoten[0].style.removeProperty('opacity');
    if (schirm) {
      hinten.remove();
      stiel.setAttribute('d', schirmStiel());
      dach.setAttribute('d', schirmDach());
      ader.setAttribute('d', schirmAder());
      stiel.style.removeProperty('stroke-dasharray');
      pfote.setAttribute('cx', 105);
      pfote.setAttribute('cy', 63);
      schirm.style.removeProperty('transform-origin');
      schirm.style.removeProperty('--pendel');
    }
    if (maul) {
      maul.style.removeProperty('transform-origin');
      maul.style.removeProperty(boot ? 'scale' : 'rotate');
      if (boot) maul.style.removeProperty('--segel');
    }
    if (muetze) {
      muetze.setAttribute('d', zipfelPfad());
      bommel.setAttribute('cx', 62);
      bommel.setAttribute('cy', 9);
    }
  };
  return { draw, clear, get dir() { return seite; }, get dx() { return dx; } };
}

// Nur beim Besuch auflösen, immer im eigenen SVG (auch die Freunde haben Ohren, Pfoten usw.). k: die Bewegung.
export function shyDrawing(pika, anchor, k = 'B') {
  const v = NAH[k];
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

  // sx: so weit rückt er dabei zusätzlich ins Bild (nahRand), px
  function draw(pose, H, Hs, pH, dir, sx = 0) {
    const { near, turn, air, hands, lean, twitch, sniff, blink, bob } = pose;
    const c = pika.classList;
    const hat = c.contains('fest-witch') || c.contains('fest-party') || c.contains('fest-xmas');
    const M = nahMass(k, near, H, Hs, pH, hat);
    const { height } = M;
    const scale = height / pH;
    const jump = H * (16 / 210) * air;
    // Ducken (C): in px dieser Karte; auf niedrigen Karten, wo die Figur kleiner bleibt, entsprechend weniger
    const duck = (pose.lift || 0) * (H / 210) * M.kurz;
    const dx = dir * M.dx + sx * near;
    const dy = M.dy - jump + duck;
    const drehX = (v.face - 91) * turn;
    clip.style.transform = `${translate(dx, dy)} scale(${scale})`;
    shadow.style.opacity = String((1 - .6 * air) * (v.paw ? 1 - near : 1));
    shadow.style.transform = `translateY(${jump / scale}px) scale(${1 - .3 * air})`;
    // Die Sprechblase bleibt in Originalgröße. Ihr Anker folgt dem Kopf, auch wenn er nach links schaut.
    anchor.style.transform = translate(dx + dir * (height * (.3 + drehX / 100) - .3 * pH), dy - (height - pH) * .745);

    if (turn !== lastTurn) {
      lastTurn = turn;
      if (v.front) {
        const d = contourOf(v.front, turn);
        body.setAttribute('d', d);
        mask.setAttribute('d', d);
        fur.setAttribute('cx', mix(88, v.face, turn));
      }
      belly.style.transform = translate(v.belly * turn);
      feet.forEach((foot, j) => { foot.style.transform = translate(v.feet[j] * turn); });
      scarf.style.transform = translate(v.scarf * turn);
      hats.style.transform = translate(v.hats * turn);
      shades.style.transform = translate(v.shades[0] * turn, v.shades[1] * turn);
    }
    for (const part of head) part.style.transform = `translateY(${bob}px) rotate(${v.tilt * lean}deg)`;
    face.style.transform = translate(drehX + v.look * lean + (pose.lookX || 0), -1.7 * lean + (pose.lookY || 0));
    ears[0].style.transform = `${translate(v.ears[0] * turn, 1.7 * air)} rotate(${(pose.twitchL || 0) - 8 * air}deg)`;
    ears[1].style.transform = `${translate(v.ears[1] * turn, 1.7 * air)} rotate(${twitch + 8 * air}deg)`;
    nose.style.transform = pose.squish
      ? `translateY(${.75 * sniff - .5 * pose.squish}px) scale(${1 + .09 * sniff + .24 * pose.squish}, ${1 + .09 * sniff - .16 * pose.squish})`
      : `translateY(${.75 * sniff}px) scale(${1 + .09 * sniff})`;
    c.toggle('shy-red', (k === 'B' && lean > .55) || !!pose.red);
    c.toggle('shy-blink', blink > .5);
    if (pose.happy != null) c.toggle('shy-happy', pose.happy > .5);
    if (pose.cross != null) c.toggle('shy-cross', pose.cross > .5);
    if (pose.lookDir != null) {
      c.toggle('shy-look-l', pose.lookDir < 0);
      c.toggle('shy-look-r', pose.lookDir > 0);
    }
    const P = v.paw;
    paws.style.opacity = String(P ? hands : 0);
    // Beim Wiedersehen sieht man kurz nur die Pfötchen über dem Rand.
    if (k === 'C') paws.style.setProperty('pointer-events', hands > 0.4 ? 'visiblePainted' : 'none');
    if (P) {
      // (C: Die Pfötchen bleiben am Kartenrand liegen, während er sich duckt und wieder hochkommt)
      const hoch = duck / (height / 100);
      const press = pose.press || 0;
      const waveUp = pose.waveUp || 0;
      const wave = pose.wave || 0;
      tips.forEach((paw, j) => {
        const sign = j ? 1 : -1;
        let x = drehX + sign * (mix(P.auf, P.zu, hands) - 7 + 3 * press);
        let y = P.y - P.neigt * lean - hoch + 10 * (1 - hands) - j * lean * .6 - 7 * press;
        let deg = sign * (P.grad + 10 * press);
        if (j && waveUp) {
          x += 6 * waveUp + wave * 0.16;
          y -= 19 * waveUp;
          deg += wave;
        }
        paw.style.transform = `${translate(x, y)} rotate(${deg}deg)`;
      });
    }
  }

  function clear() {
    body.setAttribute('d', BODY);
    mask.setAttribute('d', BODY);
    fur.setAttribute('cx', 88);
    for (const el of [clip, shadow, anchor, belly, scarf, hats, shades, face, nose, ...head, ...ears, ...feet, ...tips]) {
      el.style.removeProperty('transform');
    }
    for (const el of [paws, shadow]) el.style.removeProperty('opacity');
    paws.style.removeProperty('pointer-events');
  }
  return { draw, clear, nose, k, get faceX() { return 90 + (v.face - 91) * (lastTurn || 0); } };
}
