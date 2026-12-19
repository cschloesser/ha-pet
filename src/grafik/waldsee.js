// Uferbäume, von den schattigen Blättern bis zu den sonnenbeschienenen Spitzen.
const laub = {
  spring: ['#336c56', '#65a34e', '#add064', '#e1ea8f'],
  summer: ['#2b6151', '#538e4a', '#8bbc57', '#ccde75'],
  autumn: ['#834d3e', '#bd6234', '#e3953a', '#f9c760'],
  winter: ['#3e5e56', '#5a7867', '#8ea47d', '#c4ce9d'],
};

const tanne = (x, y, s, hell = false) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-2 0L-1 -24H1L2 0Z" fill="#604c3e"/>
  <path d="M0 -77L-11 -52L-6 -54Q-10 -42 -17 -34L-10 -36Q-12 -26 -23 -16L-15 -18L-21 -10Q0 -5 22 -12L15 -20L21 -19L9 -36L15 -35L5 -54L11 -52Z"
    fill="${hell ? '#427765' : '#285750'}"/>
  <path d="M0 -77L-11 -52L-5 -54L0 -57L-4 -46L-1 -46L-11 -34L-3 -38L-10 -26L-4 -28L-14 -14L-19 -13L-14 -19L-22 -16L-9 -37L-17 -34L-6 -54Z"
    fill="${hell ? '#80aa6b' : '#538a65'}"/>
  <path d="M2 -50L6 -43M-4 -20L-8 -15M8 -27L11 -23" stroke="${hell ? '#adc474' : '#74a579'}" stroke-width="2.3"/>
</g>`;

const baum = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path fill="${f[0]}" d="M-19 -15Q-34 -21 -26 -36Q-34 -50 -17 -57Q-15 -71 3 -68Q19 -70 20 -53Q36 -45 27 -32Q32 -17 12 -14Q1 -7 -19 -15Z"/>
  <path fill="${f[1]}" d="M-27 -25Q-34 -33 -25 -42Q-29 -53 -17 -57Q-11 -72 6 -68Q17 -66 20 -52Q35 -45 24 -34Q10 -38 8 -27Q-3 -35 -10 -25Q-17 -29 -27 -25Z"/>
  <path fill="${f[2]}" d="M-25 -42Q-30 -54 -15 -56Q-9 -73 8 -66Q18 -61 14 -53Q2 -58 -4 -49Q-9 -52 -13 -45Q-19 -47 -25 -42Z"/>
  <path d="M-15 -51l4 -2 M-6 -61l5 -2M15 -43l4 4" stroke="${f[3]}" stroke-width="3.2"/>
  <path fill="#77563b" d="M-5 0Q-1 -10 -3 -20L-13 -34L-3 -25L-1 -41L2 -23L14 -32L3 -18Q2 -5 6 0Z"/>
</g>`;

const rohr = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s * d} ${s})">
  <ellipse rx="39" ry="5" fill="#356661" opacity=".6"/>
  <path d="M-29 -1Q-22 -19 -37 -39Q-20 -33 -21 -15L-11 -47L-12 -14Q-9 -41 -4 -56L-5 -8Q6 -29 25 -37Q11 -23 10 -12Q27 -25 36 -20L17 0Z" fill="#376246"/>
  <g fill="none">
    <path d="M-16 -1Q-15 -37 -23 -60M-6 0Q-2 -39 7 -73M2 0Q11 -35 19 -45" stroke="#698946" stroke-width="2.4"/>
    <path d="M-22 -58l-3 -13M6 -68l3 -14M18 -43l5 -12" stroke="#744432" stroke-width="6.8"/>
    <path d="M-23 -60l-3 -11M5 -70l3 -11M17 -44l5 -11" stroke="#c89057" stroke-width="2.3"/>
  </g>
  <path fill="#76a14b" d="M-31 0L-37 -21L-20 -7Q-25 -22 -21 -33L-10 -11L-6 -42L-2 -9Q8 -39 18 -38L5 -8Q24 -21 38 -13L17 -2Z"/>
  <path d="M-18 -2L-29 -12M-10 -3L-15 -15M0 -4L10 -22M9 -3L25 -10" stroke="#c1d369" stroke-width="2" fill="none"/>
  <path d="M-23 3h16m6 -1h15m4 0h8M-5 6h20" stroke="#bce9cc" stroke-width="1.7"/>
</g>`;

const rose = (x, y, s, bluete = true) => `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cy="3" rx="22" ry="5" fill="#2b6964" opacity=".44"/>
  <path d="M-3 0L-19 -3C-11 -10 19 -7 20 0C22 7 -14 11 -21 1Z" fill="#80b154" stroke="#437b50" stroke-width="1.4"/>
  <path d="M-12 3Q3 6 13 2" fill="none" stroke="#c5da79" stroke-width="1.5"/>
  ${bluete ? `<g fill="#fff5ed" stroke="#c76980" stroke-width="1" transform="translate(2 0)">
    <path d="M0 -1Q-10 -6 -9 -14Q-3 -14 0 -8Q4 -14 10 -14Q8 -7 0 -1Z"/>
    <path d="M0 0Q-9 -9 0 -19Q9 -9 0 0Z"/>
    <path d="M0 0Q-11 0 -14 -10Q-4 -11 0 -3Q5 -11 14 -10Q10 1 0 0Z" fill="#ffc7d4"/>
    <ellipse cx="0" cy="-4" rx="4" ry="2.6" fill="#ffcc5a" stroke="#f59a51"/>
  </g>` : ''}
</g>`;

const wolke = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-59 0Q-65 -6 -49 -8Q-45 -23 -25 -19C-17 -45 15 -43 23 -18Q38 -25 44 -10Q61 -12 66 0Z" fill="#ffffef"/>
  <path d="M-38 0Q-29 -12 -9 -6Q9 -19 20 -4L47 0Z" fill="#fff1cd"/>
</g>`;

// Hängende Zweige am diesseitigen Ufer. Im Hochformat rahmen sie die
// zusätzliche Himmelsfläche, ohne die Höhe der Baumkronen zu verzerren.
const zweig = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})">
  <path fill="#744d36" d="M-4 -21Q33 6 92 19L137 10L92 24L118 46Q61 17 -4 -6Z"/>
  <path fill="${f[0]}" d="M-4 -21H102Q132 -26 143 -12Q159 -3 140 7Q117 25 96 10Q83 24 65 19Q53 36 28 24Q22 40 -5 43Z"/>
  <path fill="${f[1]}" d="M-6 -26H133Q135 -6 106 -7Q97 12 70 3Q53 21 29 10Q21 27 -6 26Z"/>
  <path fill="${f[2]}" d="M17 11Q12 25 1 27Q1 14 17 11M57 4Q51 17 38 16Q40 3 57 4M95 1Q112 -12 119 2Q110 9 95 1
    M111 40Q129 35 135 55Q117 55 111 40M95 31Q102 51 84 54Q82 39 95 31M130 12Q145 10 151 21Q137 26 130 12"/>
  <path fill="${f[3]}" d="M85 54Q82 40 95 31Z M111 40Q130 35 135 55Z M128 12Q130 0 147 -1Q143 12 128 12"/>
</g>`;

const himmel = ({ w, oben }, sonne) => {
  const y = 33 - oben * .31;
  return `
    <rect y="${-oben}" width="${w}" height="${oben + 104}" fill="url(#see-luft)"/>
    <circle cx="${sonne}" cy="${y}" r="126" fill="url(#see-gold)"/>
    <circle cx="${sonne}" cy="${y}" r="21" fill="#fff5c3" opacity=".58"/>
    <circle cx="${sonne}" cy="${y}" r="16" fill="#fffbd8"/>
    <g opacity=".79">
      ${wolke(w * .24, 35 - oben * .27, .7)}
      ${wolke(w * .82, 43 - oben * .09, .52)}
      ${oben > 30 ? wolke(w * .54, -oben * .74, .55) : ''}
      ${oben > 120 ? wolke(w * .16, -oben * .55, 1.12) + wolke(w * .87, -oben * .68, 1.08) : ''}
      ${oben > 240 ? wolke(w * .39, -oben * .93, .9) + wolke(w * .7, -oben * .47, .43) : ''}
    </g>
    <path d="M${sonne - 60} ${y - 12}q5 -1 8 4q2 -5 7 -6m-35 11q4 -1 6 3q2 -4 5 -4"
      fill="none" stroke="#59767b" stroke-width="1.8"/>`;
};

// Eine gemeinsame Wasserlinie für das Ufer und seine Spiegelung. Die
// Silhouette der ferneren Bäume ist ein einziger Pfad pro Höhenzug.
const bergwald = (w) => {
  const n = Math.min(100, Math.ceil(w / 9));
  const baum = (i) => {
    const x = i * w / n;
    const h = 11 + 7 * Math.sin(i / n * Math.PI * 2.4 + 1.5) ** 2 + (i * 13) % 9;
    const b = w / n * .74;
    return `M${x - b} -3l${b * .45} ${-h * .39}h${-b * .19}L${x} ${-h}l${b} ${h - 3}Z`;
  };
  return Array.from({ length: n + 1 }, (_, i) => baum(i)).join(' ');
};

const ufer = ({ w }, f) => {
  const k = Math.min(1.35, w / 480);
  return `<g id="see-ufer">
    <g transform="scale(${w / 100} 1)">
      <path d="M0 -47Q13 -67 25 -45Q32 -32 40 -43Q48 -59 58 -43Q67 -31 78 -53Q90 -72 100 -56V0H0Z" fill="#b3cebd"/>
      <path d="M0 -39Q17 -53 29 -30C40 -13 56 -48 70 -28Q83 -31 100 -47V0H0Z" fill="#89b1a3"/>
      <path d="M0 -31C12 -41 22 -21 38 -21S59 -13 68 -17Q83 -29 100 -33V0H0Z" fill="#6d9a8b"/>
    </g>
    <path d="${bergwald(w)}" fill="#55867b"/>
    <g transform="scale(${w / 100} 1)">
      <path d="M0 -11Q8 -6 17 -5T42 -8Q50 -17 65 -9Q81 -1 100 -10V0H0Z" fill="#55867b"/>
      <path d="M0 -5Q17 -9 36 -4T77 -5L100 -3V0H0Z" fill="#93b669"/>
    </g>
    <g transform="scale(${k} 1)">
      ${tanne(81, -2, .54)}
      ${tanne(109, -1, .37, true)}
      ${baum(62, -3, .7, f)}
      ${tanne(25, -5, .99)}
      ${baum(3, -2, .83, f)}
      <path d="M-4 -17Q15 -16 35 -9Q59 -14 86 -7L130 0H-4Z" fill="${f[0]}"/>
      <path d="M-4 -9Q30 -10 48 -4L105 -3L115 0H-4Z" fill="${f[2]}"/>
    </g>
    <g transform="translate(${w} 0) scale(${-k} 1)">
      ${tanne(115, -1, .39)}
      ${baum(87, -2, .65, f)}
      ${tanne(65, -2, .86, true)}
      ${tanne(39, -4, 1.11)}
      ${tanne(14, -5, .84, true)}
      ${baum(6, -4, .73, f)}
      <path fill="${f[0]}" d="M-4 -13Q19 -20 36 -14Q51 -20 62 -8Q94 -18 102 -4Q123 -8 146 0H-4Z"/>
      <path fill="${f[2]}" d="M-4 -11Q21 -13 48 -8Q81 -7 124 -1L125 0H-4Z"/>
      <path fill="#82765d" d="M-4 -4Q26 -7 92 0H-4Z"/>
    </g>
  </g>`;
};

// Spur der Sonne. Die lange, helle Spiegelung liegt rechts neben
// der ruhigen Fläche vor dem Steg. Der Himmel schimmert durch die Bäume.
const wasser = (g, sonne) => {
  const { w } = g;
  return `
    <rect y="100" width="${w}" height="149" fill="url(#see-wasser)"/>
    <g transform="translate(0 100)">
      ${ufer(g, laub[g.jahreszeit] || laub.summer)}
      <use href="#see-ufer" transform="scale(1 -.73)" opacity=".51"/>
      <rect width="${w}" height="71" fill="url(#see-schleier)"/>
      <path d="M0 0H${w}" stroke="#ecf1bd" stroke-width="1.5"/>
      <path d="M0 7h${w * .25}m${w * .48} 1H${w}M${w * .27} 2h${w * .24}m${w * .15} 0h${w * .08}" stroke="#f7f4ce" opacity=".8" stroke-width="1.7"/>
      <path d="M10 19h36m6 2h12M${w - 112} 6h60M${w - 66} 26h51M${w - 124} 18h23M${w * .32} 21h41m7 -1h5M${w * .6} 12h16"
        fill="none" stroke="#bcead3" stroke-width="2.8" opacity=".72"/>
    </g>
    <g transform="translate(${sonne} 100)">
      <ellipse cy="28" rx="72" ry="80" fill="url(#see-gold)" opacity=".46"/>
      <path d="M-26 3H21M-16 7H14M-23 13H6M-7 18H20M-9 24H8M-5 28H4M-16 32H1M-4 38H10"
        stroke="#fff9cd" stroke-width="2.2" fill="none"/>
      <path class="see-funkeln" d="M15 10h14M-30 20h15M10 26h9M-14 40h8"
        stroke="#ffffea" stroke-width="3.1"/>
    </g>
    <path d="M0 174q32 2 47 0m17 4h13M${w - 66} 161q25 -2 48 0M${w - 124} 201q19 1 36 -1M${w * .25} 228q31 -3 56 0M${w * .52} 240h27m8 2h12"
      stroke="#d4f4db" stroke-width="2.4" fill="none" opacity=".52"/>
    <path d="M${w * .21} 207q23 3 39 1M${w * .48} 182q25 2 40 -1M${w * .54} 218h18m5 -1h9"
      stroke="#438f94" stroke-width="1.9" fill="none" opacity=".29"/>`;
};

// Das Holz berührt das Wasser auf Höhe der Spiegelachse. Die letzten
// Bretter kragen über den Pfosten hinaus, damit sich Pika ungestört sieht.
const pfosten = (x, y) => `<g transform="translate(${x} ${y})">
  <path d="M-8 1H8L5 24H-5Z" fill="#32646a" opacity=".33"/>
  <path d="M-14 7h11m5 -1h14M-7 14H4M-4 21H8" stroke="#a9d8bd" stroke-width="2.4"/>
  <path d="M-8 0L-9 -32H9L8 0Q0 3 -8 0Z" fill="#985a37" stroke="#5d402c" stroke-width="1.8"/>
  <path d="M1 -28L2 -3L6 -3L7 -28Z" fill="#c88447"/>
  <path d="M-4 -5L-5 -21" stroke="#72412c" stroke-width="2.5"/>
  <path d="M-16 1Q-9 3 6 2m4 -1h6" stroke="#f5f2c6" stroke-width="1.8" fill="none"/>
</g>`;

const steg = ({ kante, platz, pw, spiegel, weg }) => {
  const a = platz - pw * .56 - 19;
  const n = Math.max(3, Math.round(kante / 33));
  const b = kante / n;
  const brett = (i) => {
    const x = i * b;
    const holz = ['#d59656', '#e3a966', '#e8b473', '#da9c5e'][i % 4];
    return `<path d="M${x - 8} -10h${b}l8 17h${-b}Z" fill="${holz}" stroke="#72482d" stroke-width="1.4"/>
      <path d="M${x - 5} -8h${b - 3}M${x + 2} 5h${b - 6}" stroke="#ffe0a2" stroke-width="1.6"/>
      <path d="M${x + 5} -5l2 5m${b * .31} -8l4 9" stroke="#bd7e46" stroke-width="1.45" opacity=".8"/>
      <circle cx="${x + b - 5}" cy="3" r="1.2" fill="#694932"/>`;
  };
  return `
    <path d="M0 ${spiegel + 1}H${a + 11}L${a - 3} ${spiegel + 6}H0Z" fill="#357376" opacity=".65"/>
    <path d="M0 ${weg - 17}Q14 ${weg - 8} 26 ${weg - 9}" fill="none" stroke="#67472d" stroke-width="5"/>
    <path d="M0 ${weg - 17}Q14 ${weg - 8} 26 ${weg - 9}" fill="none" stroke="#f8ce90" stroke-width="2.7"/>
    ${a > 138 ? pfosten(a * .38, spiegel) : ''}
    ${pfosten(a, spiegel)}
    <g transform="translate(0 ${weg})">
      <path d="M0 7H${kante}v7H0Z" fill="#995c3a" stroke="#593f2e" stroke-width="2"/>
      <path d="M0 12h${kante - 3}" stroke="#c48244" stroke-width="1.8"/>
      ${Array.from({ length: n }, (_, i) => brett(i)).join('')}
      <path d="M${kante - 20} 1q-3 -5 5 -4q6 4 -5 4" stroke="#a3683d" stroke-width="1.5" fill="none"/>
      <g transform="translate(26 8)">
        <path d="M-10 2L-11 -29H11L10 2Q2 6 -10 2Z" fill="#bd7745" stroke="#573c2b" stroke-width="2"/>
        <path d="M-6 -26V1M1 -28L2 -9" stroke="#925634" stroke-width="3"/>
        <path d="M7 -27L6 -3" stroke="#efbc7c" stroke-width="3"/>
        <ellipse cy="-30" rx="11" ry="4.6" fill="#eaba7d" stroke="#724429" stroke-width="1.8"/>
        <ellipse cy="-30" rx="5.6" ry="2" fill="none" stroke="#af7340" stroke-width="1.6"/>
        <path d="M-11 -19Q0 -13 11 -19M-11 -14Q0 -8 11 -14" fill="none" stroke="#5c3b28" stroke-width="6.3"/>
        <path d="M-11 -19Q0 -13 11 -19M-11 -14Q0 -8 11 -14" fill="none" stroke="#f7d197" stroke-width="3.4"/>
      </g>
    </g>`;
};

// Die Libelle steht ein Stück über dem Schilf. Zwei Flügelpaare sitzen
// am selben Gelenk, der Schatten bleibt unter ihr auf dem Wasser.
const libelle = (x, y) => `<g transform="translate(${x} ${y})">
  <ellipse cx="9" cy="22" rx="12" ry="1.7" fill="#326467" opacity=".3"/>
  <g class="see-libelle">
    <path d="M5 -1L22 -4" stroke="#255467" stroke-width="3.6"/>
    <path d="M7 -1L20 -3.4" stroke="#62e5d7" stroke-width="1.9" stroke-dasharray="2 2"/>
    <g class="see-fluegel" fill="#f1fffb" stroke="#578898" stroke-width="1.2">
      <path d="M4 -2Q-8 -14 -2 -16Q5 -17 4 -2Z M5 -2Q11 -21 19 -16Q24 -11 5 -2Z"/>
      <path d="M5 -2Q21 -12 23 -6Q21 -1 5 -2Z"/>
    </g>
    <ellipse cx="4" cy="-1" rx="6" ry="3.3" fill="#42acaa" stroke="#26545b" stroke-width="1.4"/>
    <circle cx="-2" cy="-2" r="4.3" fill="#65d2af" stroke="#284850" stroke-width="1.45"/>
    <circle cx="-3.3" cy="-2" r="2.1" fill="#222631"/><circle cx="-3.8" cy="-3" r=".75" fill="#fff"/>
  </g>
</g>`;

const bild = ({ w, oben }, inhalt) => `<svg class="waldsee-bild" viewBox="0 ${-oben} ${w} ${248 + oben}"
  aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${inhalt}</svg>`;

export const waldseeHinten = (g) => {
  const { w, oben, jahreszeit } = g;
  const winter = jahreszeit === 'winter';
  const herbst = jahreszeit === 'autumn';
  const f = laub[jahreszeit] || laub.summer;
  const sonne = w * .66;
  const ast = Math.min(1.15, w / 560);
  return bild(g, `
    <defs>
      <linearGradient id="see-luft" x2="0" y2="1">
        <stop stop-color="${winter ? '#89b4c8' : '#86cedb'}"/>
        <stop offset=".58" stop-color="${herbst ? '#ffdaa4' : '#ffedbb'}"/>
        <stop offset="1" stop-color="#f8d590"/>
      </linearGradient>
      <radialGradient id="see-gold">
        <stop stop-color="#fffad0"/><stop offset="1" stop-color="#ffe886" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="see-wasser" x2="0" y2="1">
        <stop stop-color="#bbdfce"/><stop offset=".47" stop-color="#88d4cc"/>
        <stop offset=".8" stop-color="#64bdbe"/><stop offset="1" stop-color="#46a3aa"/>
      </linearGradient>
      <linearGradient id="see-schleier" x2="0" y2="1">
        <stop stop-color="#b8e4d7" stop-opacity=".04"/><stop offset=".68" stop-color="#8cd3cd" stop-opacity=".7"/>
        <stop offset="1" stop-color="#88d4cc"/>
      </linearGradient>
    </defs>
    ${himmel(g, sonne)}
    ${wasser(g, sonne)}
    ${zweig(0, -oben + 5, ast, f)}
    ${oben > 90 ? zweig(w, -oben + 12, -ast * 1.26, f) : ''}
    ${steg(g)}
  `);
};

// Die Schilfbüschel rahmen die Spiegelung auch auf schmalen Karten ein.
export const waldseeVorn = (g) => {
  const { w, platz, pw, jahreszeit } = g;
  const links = Math.min(1.18, (platz - pw * .56) / 117);
  const rechts = Math.min(1.2, (w - platz - pw * .93) / 120);
  const warm = jahreszeit !== 'winter';
  return bild(g, `
    <g transform="translate(0 248) scale(${links})">
      ${rose(87, -36, .86, warm)}
      ${rose(100, -23, .54, false)}
      ${rohr(13, -11, .83, 1)}
      ${rohr(50, -3, .62, -1)}
      <path d="M0 -21Q17 -20 27 -12L18 -24L45 -8L43 -16L65 -5L83 0H0Z" fill="#477544"/>
      <path d="M4 -16L14 -11M26 -7L43 -3M46 -8L53 -5" fill="none" stroke="#89a644" stroke-width="3.1"/>
    </g>
    <g transform="translate(${w} 248) scale(${rechts})">
      ${rose(-98, -65, .68, false)}
      ${rose(-79, -58, 1.03, warm)}
      ${rose(-49, -74, .6, false)}
      ${rohr(-6, -20, 1.04, -1)}
      ${rohr(-40, -5, .57, 1)}
      <path d="M0 -32Q-8 -22 -22 -21L-19 -30L-35 -12L-48 -20L-45 -10Q-67 -12 -74 0H0Z" fill="#406e44"/>
      <path d="M-10 -21L-17 -13M-24 -9L-32 -6M-50 -7L-58 -5" fill="none" stroke="#729242" stroke-width="3.6"/>
    </g>
    ${warm ? libelle(w - 69 * rechts, 147) : ''}
  `);
};
