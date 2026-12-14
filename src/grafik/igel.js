// Der Igel aus dem Buch. Nase links, vordere Pfote auf (28|64), Blatt auf (61|13).
// Die Kontur hat für Tippbewegung, Schritte und Lichtfilter ringsum Platz.
import { OUT } from './pika.js';

const igelBild = `
<svg viewBox="0 0 96 72" aria-hidden="true">
  <ellipse cx="49" cy="64" rx="38" ry="3.3" fill="#573e2c" opacity=".19"/>
  <g stroke="${OUT}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <g class="ig-pfote-b" fill="#bb8460">
      <path d="M37 53q8 6 2 11h-8q-5-3 2-6Z"/><path d="M78 52q6 8 1 11h-9q-4-4 3-6Z"/>
    </g>
    <g class="ig-ruecken">
      <path fill="#78503e" d="M22 33Q24 24 33 17L33 23Q39 15 46 12L45 18Q54 11 61 11L58 17
        Q67 13 73 15L69 19Q78 18 83 22L77 25Q86 26 89 32L83 32Q89 36 91 42L86 41Q91 47 89 51L85 49
        Q85 58 76 60Q59 65 34 57Z"/>
      <path fill="#926349" stroke="none" d="M34 30Q44 19 67 22Q84 25 84 44Q80 52 65 53L40 46Z"/>
      <path d="M47 25l4-4m7 6 6-3m5 7 6-1m-21 7 5-4m5 8 5-3m7 4 5-2m-11 9 5-1m-22-1 5-3"
        fill="none" stroke="#e0b683" stroke-width="2.5"/>
      <path d="M39 52q6-13 13-9t11 6q11 6 20 1-3 10-17 11T28 60Z" fill="#ecc494" stroke="none"/>
      <path d="M37 60q24 6 39 0" fill="none"/>
      <g class="ig-kopf">
        <path d="M7 46Q13 43 15 37C18 27 26 23 36 25Q41 25 44 31Q51 33 49 40L46 39Q51 46 47 49L45 47
          Q46 57 37 60Q29 62 22 59Q14 57 7 51Z" fill="#edc492"/>
        <path d="M9 49Q17 44 21 45Q29 46 33 52Q37 58 44 53Q41 60 31 60Q17 59 9 51Z" stroke="none" fill="#fff0d4"/>
        <path d="M34 35Q32 24 42 25C51 26 49 37 41 37" fill="#e7b480"/>
        <path d="M37 34q-1-7 5-6t0 7Z" stroke="none" fill="#cb806a"/>
        <ellipse cx="32.5" cy="48.6" rx="4.3" ry="2.5" fill="#d87962" opacity=".63" stroke="none"/>
        <g class="ig-blick" fill="#2f201c" stroke="none">
          <g class="ig-augen">
            <ellipse cx="17.5" cy="41.5" rx="2.3" ry="3.1"/><ellipse cx="29.2" cy="41.5" rx="3.2" ry="3.8"/>
            <g fill="#fff"><circle cx="18.2" cy="40.3" r="1"/><circle cx="30" cy="40.2" r="1.25"/></g>
          </g>
          <path class="ig-froh" d="M15 42q2-4 5 0m6 0q3-5 6 0" stroke="${OUT}" fill="none"/>
        </g>
        <path d="M11 52q5 3 8-1" stroke-width="1.5" fill="none"/>
        <g class="ig-nase" stroke="none">
          <path d="M4 45Q6 42 11 45Q13 47 10 51Q6 53 4 49Q3 47 4 45Z" fill="#372623"/>
          <ellipse cx="6.4" cy="46" rx="1.5" ry=".9" fill="#fff0dd"/>
        </g>
      </g>
    </g>
    <g class="ig-pfote-a" fill="#f3ce9f">
      <path d="M32 58Q34 64 30 65H21Q16 62 24 59L26 58"/><path d="M67 58Q68 65 63 65H55Q51 62 57 59L60 57"/>
    </g>
  </g>
</svg>`;

const igelBlatt = (gold) => `
<svg viewBox="0 0 32 26" aria-hidden="true">
  <path d="M6 20Q2 12 10 6Q16 1 29 4C24 10 28 17 18 21Q11 24 6 20Z"
    stroke="#784527" stroke-width="1.8" fill="${gold ? '#f5ae3f' : '#dc7440'}" stroke-linejoin="round"/>
  <path d="M8 16Q11 5 25 6Q16 8 8 16Z" fill="#ffdd86"/>
  <path d="M2 24Q11 14 24 8M12 15l1-5m3 3 5 1" stroke="#98522c" stroke-width="1.45" fill="none" stroke-linecap="round"/>
</svg>`;

const igelGras = `
<svg viewBox="0 0 64 32" aria-hidden="true">
  <path fill="var(--h3)" d="M0 32Q2 27 14 21L11 29Q15 22 24 17L21 27Q26 20 36 16L31 27Q44 12 51 8L46 24Q56 16 64 14V32Z"/>
  <path fill="var(--h2)" d="M4 32Q12 25 19 26L17 31Q25 23 29 21L25 31Q30 24 42 20L37 29Q48 23 57 24L52 32Z"/>
</svg>`;

// Wege in Pixeln relativ zum Sitzplatz. Die Nase lugt kurz hervor, dann kommt der ganze Igel.
const igelWeg = (rand, w, T) => {
  const bei = (ms, x) => ({ offset: ms / T.ende, transform: `translateX(${x}px)`, easing: 'ease-in-out' });
  const aus = rand + w * 0.6;
  const nase = rand + w * 0.12;
  return [bei(0, aus), bei(T.rascheln, aus), bei(T.rascheln + 650, nase), bei(T.tapsen - 180, nase),
    bei(T.da, 0), bei(T.heim, 0), bei(T.ende - 330, aus), bei(T.ende, aus)];
};

// Vom Stachel bis ins Gras. Mit einem Windstoß landet es kurz auf einer Nase.
const igelFlug = (w, dx, dy, wind) => {
  const bei = (offset, x, y, d, opacity = 1) => ({
    offset, transform: `translate(${x}px, ${y}px) rotate(${d}deg)`, opacity, easing: 'ease-in-out',
  });
  return [
    bei(0, 0, 0, 0),
    ...(wind ? [
      bei(0.13, dx * 0.34, -w * 0.54, -78),
      bei(0.245, dx * 0.87, dy - w * 0.27, -138),
      bei(0.35, dx, dy, -166), bei(0.49, dx, dy + 1, -154),
      bei(0.56, dx, dy, -162), bei(0.67, dx * 0.73, dy - w * 0.24, -45),
    ] : [
      bei(0.14, -w * 0.035, -w * 0.03, -19), bei(0.31, -w * 0.24, w * 0.035, -72),
      bei(0.52, -w * 0.61, w * 0.25, -124), bei(0.68, -w * 0.58, w * 0.38, -160),
    ]),
    bei(0.84, -w * 0.78, w * 0.48, -142),
    bei(0.93, -w * 0.78, w * 0.48, -142), bei(1, -w * 0.78, w * 0.52, -152, 0),
  ];
};

export { igelBild, igelBlatt, igelGras, igelWeg, igelFlug };
