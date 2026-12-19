// Unter dem Apfelbaum. Der Himmel und die Hügel der Wiese bleiben durch
// die Lücke über dem Zaun sichtbar. Die Gartenpforte führt nach rechts.
const farben = {
  // Krone von unten nach oben, Wiese von hinten nach vorn
  spring: ['#376e4c', '#59964d', '#94c959', '#e3ef8f', '#cae67c', '#83bf60', '#55994f'],
  summer: ['#2b6548', '#4b8b45', '#84b946', '#c8e46f', '#c4df72', '#87be58', '#548b47'],
  autumn: ['#7e553c', '#b96b35', '#e69e33', '#ffe17c', '#d2d87b', '#a8bb5c', '#688847'],
  winter: ['#385856', '#507969', '#81a080', '#c3d3ab', '#c1d2a2', '#95b386', '#698d73'],
};

const blume = (x, y, s, farbe) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-3 -3C-6 -11 4 -11 3 -4C10 -9 13 1 5 1C13 6 4 11 2 5C2 13 -7 10 -4 4C-12 9 -12 -2 -5 -1C-11 -7 -3 -9 -3 -3Z"
    fill="${farbe}" stroke="#735037" stroke-width=".8"/>
  <circle r="3.1" fill="#ffc947" stroke="#dc8431"/>
</g>`;

const apfel = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${d * s} ${s})">
  <path d="M0 -3C-13 -10 -10 8 -4 9Q0 8 3 9C10 10 14 -10 0 -3Z" fill="#e85739" stroke="#823e28" stroke-width="1.5"/>
  <path d="M-7 3Q-2 7 3 5Q8 3 8 -2Q10 5 4 8Q0 7 -3 8Q-6 7 -7 3Z" fill="#c7352f"/>
  <path d="M-5 1Q-5 -1 -3 -1" stroke="#ffcd8b" stroke-width="2.7" fill="none"/>
  <path d="M0 -2L-2 -10" stroke="#573727" stroke-width="2"/>
  <path d="M-1 -6Q3 -15 10 -11Q8 -5 -1 -6Z" fill="#b5d854" stroke="#436131"/>
</g>`;

const baum = (f, season) => {
  const schmuck = [[12, 72, .87], [42, 44, .75], [61, 89, .93], [92, 63, .85]];
  return `
    <ellipse cx="22" cy="181" rx="74" ry="12" fill="#2b522c" opacity=".19"/>
    <path d="M-9 183Q19 170 12 118L-7 98L-6 78L13 102L18 60L37 70L32 111L70 78L77 86Q44 112 37 127Q28 159 56 179L37 177L31 185L15 179Z"
      fill="#996343" stroke="#64412f" stroke-width="2.2"/>
    <path d="M10 175Q26 163 17 111L25 123Q33 115 56 100L34 124Q24 155 32 169L25 165Z" fill="#c78852"/>
    <path d="M15 171Q24 158 21 146M22 133Q21 127 26 123L40 112M31 172L36 175" fill="none" stroke="#efb46f" stroke-width="2.3"/>
    <path d="M-4 22Q14 5 29 18Q44 3 61 24Q86 16 93 37Q120 44 112 65Q122 83 97 91Q85 113 64 101Q40 114 28 98Q9 112 -6 99Z"
      fill="${f[0]}" stroke="${f[0]}" stroke-width="3"/>
    <path d="M-6 19Q16 3 29 17Q48 0 62 23Q87 13 94 36Q120 40 112 65Q108 78 90 76Q82 96 62 86Q46 99 30 81Q20 95 -4 85Z" fill="${f[1]}"/>
    <path d="M-6 19Q14 3 29 17Q48 0 62 23Q84 16 92 37Q114 38 112 60Q102 51 84 57Q68 46 58 65Q36 56 26 70Q10 58 -5 72Z" fill="${f[2]}"/>
    <path d="M-3 24Q12 10 27 21Q8 18 2 38ZM33 19Q48 4 59 26Q47 15 33 19ZM66 28Q76 18 84 33Q72 35 66 28Z
      M15 50Q14 39 29 40Q28 49 15 50ZM70 51Q60 54 57 43Q68 39 70 51ZM97 46Q104 44 107 52Q98 52 97 46Z" fill="${f[3]}"/>
    <path d="M32 79Q31 67 18 68Q22 78 32 79M78 80Q75 67 65 69Q68 80 78 80M92 79Q106 69 110 81Q102 87 92 79M83 100Q93 111 104 103Q96 95 83 100" fill="${f[2]}"/>
    ${season === 'winter'
      ? '<path d="M-4 27Q16 9 30 22Q53 3 62 28M66 31Q87 24 93 41Q109 42 110 55" stroke="#e1edd8" stroke-width="4" fill="none"/>'
      : schmuck.map(([x, y, s], i) => season === 'spring' ? blume(x, y, s, '#ffe4ed') : apfel(x, y, s, i % 2 ? -1 : 1)).join('')}`;
};

// Für jede Breite eine ganze Zahl Latten. Die Farbe jeder Reihe ist ein
// eigener Pfad, damit breite Karten nicht hunderte Knoten mehr brauchen.
const zaun = (ende) => {
  const n = Math.min(96, Math.round(ende / 21));
  const abstand = ende / n;
  const reihe = (d) => Array.from({ length: n }, (_, i) => `M${((i + .5) * abstand).toFixed(1)} ${141 + i % 3}${d}`).join('');
  return `
    <path d="M0 153H${ende}M0 168H${ende}" stroke="#976940" stroke-width="9"/>
    <path d="M0 152H${ende}M0 167H${ende}" stroke="#d09c64" stroke-width="6"/>
    <path d="${reihe('l7 6v31h-14v-31z')}" fill="#f2d89e" stroke="#b48153" stroke-width="1.5"/>
    <path d="${reihe('l-5 6v22')}" fill="none" stroke="#fff2c8" stroke-width="2.4"/>
    <path d="${reihe('m5 7v29h-10v-4h7v-27z')}" fill="#d7ad79"/>
    <path d="${reihe('m0 11v.2m0 15v.2')}" stroke="#aa8050" stroke-width="2.8"/>`;
};

const pfosten = (x) => `<g transform="translate(${x} 131)">
  <rect x="-9" y="6" width="18" height="46" rx="1.5" fill="#dba670" stroke="#89593d" stroke-width="1.6"/>
  <path d="M-7 13H3V48H-7Z" fill="#f7cf8e"/>
  <path d="M-5 16V35" stroke="#ffe8b6" stroke-width="2.3"/>
  <path d="M-12 5L0 -3L12 5V11H-12Z" fill="#f1bc72" stroke="#89593d" stroke-width="1.6"/>
  <path d="M-10 5L0 0L7 5Z" fill="#ffe4a0"/>
</g>`;

// Am Tor wächst eine Heckenrose. Auf schmalen Karten bleibt diese Stelle
// frei für Pikas Gesicht und die Pfoten über dem Beetrand.
const rose = (x, f, winter) => `<g transform="translate(${x} 181)">
  <path d="M-166 -6Q-172 -37 -154 -45Q-132 -58 -112 -44Q-95 -66 -78 -58Q-72 -77 -53 -74Q-29 -77 -29 -58Q-8 -55 -13 -37Q-4 -23 -22 -12Z"
    fill="${f[1]}"/>
  <path d="M-158 -39Q-150 -56 -111 -41Q-99 -60 -77 -55Q-69 -75 -51 -70Q-31 -69 -32 -54Q-12 -49 -18 -36Q-33 -49 -53 -38Q-66 -49 -86 -37Q-110 -47 -116 -33Z"
    fill="${f[2]}"/>
  <path d="M-104 -41Q-100 -52 -90 -50Q-90 -42 -104 -41M-68 -60Q-73 -51 -61 -50Q-59 -56 -68 -60M-47 -50Q-46 -61 -36 -60Q-36 -51 -47 -50" fill="${f[3]}"/>
  ${winter ? '' : blume(-82, -47, .54, '#ffd4d3') + blume(-53, -61, .85, '#ffa7a9') + blume(-27, -43, .6, '#fff0d6')}
</g>`;

const gras = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-23 0Q-26 -13 -33 -14Q-19 -15 -14 -6Q-15 -19 -25 -24Q-10 -25 -7 -10L0 -27L3 -9Q8 -19 20 -20L12 -7Q22 -17 32 -10Q23 -9 20 -1Z" fill="${f[0]}"/>
  <path d="M-20 1Q-24 -7 -29 -9Q-13 -10 -10 -3L-9 -16L-3 -5L-1 -9L3 -2Q6 -8 17 -13L13 -3L25 -6L21 1Z" fill="${f[2]}"/>
  <path d="M-15 -2L-20 -6M-6 -3L-7 -8M5 -2L9 -6" stroke="${f[3]}" stroke-width="1.9"/>
</g>`;

const topf = (x, winter) => `<g transform="translate(${x} 227)">
  <ellipse cy="1" rx="24" ry="4" fill="#23492e" opacity=".3"/>
  <path d="M-14 -20L-10 -2Q0 2 10 -2L14 -20Z" fill="#dc7044" stroke="#754830" stroke-width="1.7"/>
  <path d="M-10 -18L-8 -5L1 -3L3 -18Z" fill="#f6985c"/>
  <path d="M-16 -23H16V-16H-16Z" fill="#f5a46d" stroke="#754830" stroke-width="1.7"/>
  <path d="M-12 -20H1" stroke="#ffd199" stroke-width="2.2"/>
  <path d="M0 -23Q-6 -32 -12 -38M1 -23Q1 -36 2 -47M6 -23Q9 -31 14 -35" stroke="#456736" stroke-width="2.2" fill="none"/>
  <path d="M-10 -23Q-17 -32 -21 -30Q-21 -23 -10 -23M-3 -23Q-11 -26 -9 -35Q1 -31 -3 -23M3 -23Q1 -38 11 -39Q11 -30 3 -23M10 -23Q13 -32 23 -29Q20 -23 10 -23" fill="#82ae43" stroke="#42603a" stroke-width="1.4"/>
  ${blume(-12, -38, .77, '#fff8df')}${blume(2, -47, .93, winter ? '#d9c8ec' : '#f795a0')}${blume(14, -35, .63, '#fff8df')}
</g>`;

export function gartenBlick(W, H, Hs, season) {
  // Ab der Bodenlinie bleibt die Perspektive auch auf hohen Karten gleich.
  const s = H / 240;
  const w = W / s;
  const f = farben[season] || farben.summer;
  const tor = w - Math.min(104, w * .24);
  const winter = season === 'winter';
  return `<svg viewBox="0 0 ${W} ${Hs}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <linearGradient id="garten-rasen" x2="0" y2="1">
        <stop stop-color="${f[4]}"/><stop offset=".7" stop-color="${f[5]}"/><stop offset="1" stop-color="${f[6]}"/>
      </linearGradient>
    </defs>
    <g transform="translate(0 ${Hs - H}) scale(${s})">
      <path d="M0 160Q${w * .27} 144 ${w * .55} 161T${w} 154V240H0Z" fill="url(#garten-rasen)"/>
      <path d="M0 167V128Q43 102 73 128Q83 118 106 133Q127 118 139 138Q149 130 175 149L189 164Z" fill="${f[1]}"/>
      <path d="M0 165V134Q38 118 73 135Q92 126 102 143Q128 129 144 153L159 165Z" fill="${f[2]}"/>
      <path d="M0 176Q${tor / 2} 186 ${tor} 175L${tor + 16} 186Q${tor * .57} 181 0 194Z" fill="${f[6]}" opacity=".6"/>
      <g transform="translate(${w} 0)">
        <path d="M-3 154C-44 157 -9 169 -58 178Q-121 194 0 222H3V154Z" fill="#d2a35e"/>
        <path d="M0 154C-40 158 -5 171 -55 180Q-104 194 0 218Z" fill="#f2cf89"/>
        <path d="M-11 164Q-11 175 -38 181Q-88 191 -19 201Q-55 190 -26 181Q-8 177 -11 164" fill="#ffe1a4"/>
        <path d="M-63 188h5M-32 174h3M-34 202h7M-19 189h4" stroke="#c49159" stroke-width="2.6"/>
      </g>
      ${w > 580 ? rose(tor, f, winter) : ''}
      ${zaun(tor)}
      ${pfosten(tor)}${pfosten(w - 5)}
      <path d="M${tor + 4} 151h10v4h-10zM${tor + 4} 169h10v4h-10z" fill="#94664e" stroke="#674735"/>
      ${baum(f, season)}
      ${gras(18, 188, 1, f)}${gras(tor - 8, 184, .72, f)}
      ${blume(tor - 20, 169, .61, '#fff9e4')}${blume(tor - 10, 175, .48, '#ffd870')}
      ${w > 470 ? gras(74, 185, .67, f) + blume(72, 174, .57, '#fff9e4') : ''}
      ${w > 640 ? gras(w * .47, 183, .8, f) + blume(w * .47, 165, .62, '#fff9e4') + gras(tor - 66, 185, 1, f) : ''}
      <path d="M8 204l7 5l4 -8M${w * .21} 228l7 4l5 -5M${w * .51} 220l5 4l4 -7M${w * .82} 230l5 4l3 -4"
        fill="none" stroke="${f[4]}" stroke-width="2.5"/>
      <path d="M48 222h12M${w * .38} 231h16M${w * .59} 227h10M${w * .77} 211h9" stroke="${f[6]}" stroke-width="3"/>
      ${topf(w - 25, winter)}
      ${gras(10, 241, 1.15, f)}${gras(w, 244, .86, f)}
      ${blume(17, 222, .8, '#fff9e4')}${blume(32, 231, .53, '#ffd460')}
    </g>
  </svg>`;
}
