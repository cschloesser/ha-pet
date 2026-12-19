import { OUT } from './pika.js';

// Dasselbe Glas am Beet, auf der Herdplatte und auf der Picknickdecke.
// Nur der Inhalt schrumpft vom Boden (y = 44) aus, das Etikett bleibt.
export const marmeladenglas = (rest = 4) => {
  const stand = [0, .25, .5, .75, 1][rest] ?? 1;
  return `<g stroke="${OUT}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
    <path d="M35 14H65V19Q70 21 70 26V41Q70 47 63 47H37Q30 47 30 41V26Q30 21 35 19Z" fill="#d5e9e9"/>
    <g class="beet-mus jam-inhalt" stroke="none">
      <g class="glas-fuellung" transform="translate(0 ${44 * (1 - stand)}) scale(1 ${stand})">
        <path d="M33 25Q39 22 49 24T67 25V41Q67 44 62 44H38Q33 44 33 40Z" fill="#bc2743"/>
        <path d="M33 25Q39 22 49 24T67 25V29Q62 40 33 40Z" fill="#eb4052"/>
      </g>
    </g>
    <path d="M50 40C32 29 47 24 50 30C54 24 67 29 50 40Z" fill="#fff1c6" stroke="#b97648" stroke-width="1"/>
    <path d="M36 27V33M36 37V38" stroke="#fff" stroke-width="2.8"/>
    <g class="beet-deckel">
      <path d="M34 8Q50 5 66 8L73 19Q71 23 64 19Q60 24 54 20Q48 24 43 20Q36 24 34 19Q28 22 27 18Z" fill="#fff2d6"/>
      <path d="M39 9L35 18M47 8L46 20M55 8L56 20M63 10L66 18M32 15H68" stroke="#e94a42" stroke-width="4" opacity=".78"/>
      <path d="M33 12Q50 10 67 12" stroke-width="3"/>
    </g>
  </g>`;
};

const teller = (x) => `<g transform="translate(${x} 45)">
  <ellipse cy="2" rx="14" ry="6.8" fill="#665849" opacity=".38"/>
  <ellipse rx="14" ry="6.6" fill="#fffef0" stroke="#715444" stroke-width="1.4"/>
  <ellipse rx="10.2" ry="4" fill="#e1eff0" stroke="#6494a0" stroke-width="1.1"/>
</g>`;

export const fruehstueckSvg = (rest, zuZweit) => `<svg viewBox="0 0 100 66" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
  <ellipse cx="50" cy="58" rx="48" ry="6" fill="#443617" opacity=".24"/>
  <path d="M13 28H87L98 56Q50 62 2 56Z" fill="#fff6e2" stroke="#8f493c" stroke-width="1.8"/>
  <path d="M14 29H21L13 57L5 56ZM28 29H34L29 58H21ZM42 29H47L46 58H38ZM53 29H58L62 58H54ZM66 29H72L79 58H71ZM79 29H86L95 56L87 57Z"
    fill="#e64a4b" opacity=".6"/>
  <path d="M13 30H87L89 35H11ZM9 40H91L94 45H6ZM5 50H95L97 55Q50 60 3 55Z" fill="#da373d" opacity=".6"/>
  <path d="M6 57L5 60M94 57L95 60M13 58L12 61M87 58L88 61M24 59L23 62M76 59L77 62M34 59V62M66 59V62M45 60V63M55 60V63" stroke="#fff4dd" stroke-width="2.3"/>
  <g transform="translate(${zuZweit ? 0 : 14} -2)">
    <ellipse cx="50" cy="46" rx="21" ry="4" fill="#7b3923" opacity=".35"/>
    ${marmeladenglas(rest)}
  </g>
  ${zuZweit ? teller(19) + teller(81) : teller(27)}
</svg>`;

// Die Mundgrafik übernimmt nur die Kinder des äußeren SVG.
const brot = (biss) => `<svg viewBox="0 0 24 24" aria-hidden="true">
  <g stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 20V10${biss ? 'Q8 11 8 7Q12 8 12 3' : 'C-2 6 4 2 12 2'}C20 2 26 6 20 10V20Q20 22 18 22H6Q4 22 4 20Z"
      fill="#d88a3d" stroke="${OUT}" stroke-width="1.2"/>
    <path d="M6 20V11${biss ? 'Q9 11 9 8Q13 8 13 4' : 'C0 5 8 4 12 4'}Q24 4 18 10V20Z" fill="#ffefb6"/>
    <path d="M7 16Q6 12 10 11Q12 10 13 7Q19 5 17 10Q15 12 17 15Q18 19 13 18Q6 20 7 16Z" fill="#d92742"/>
    <path d="M9 15Q9 13 11 13M14 10L15 9" fill="none" stroke="#ff9e92" stroke-width="1.5"/>
  </g>
</svg>`;

export const MARMELADENBROT = brot(false);
export const MARMELADENBISS = brot(true);
