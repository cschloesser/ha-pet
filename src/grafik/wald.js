// Die Lichtung bleibt 248 Einheiten hoch. Auf hohen Karten sieht man
// oberhalb davon mehr vom Blätterdach, auf breiten mehr Bäume in der Ferne.
const laub = {
  spring: ['#325e50', '#467e59', '#75a951', '#b7d76c', '#ecf393'],
  summer: ['#29574b', '#3e7451', '#649746', '#a6c85c', '#e3e995'],
  autumn: ['#5a4940', '#99563a', '#c97438', '#eda74a', '#ffdb83'],
  winter: ['#334f4e', '#496a60', '#708765', '#a7b48a', '#e2dda4'],
};

// Der Stamm läuft bis zum oberen Bildrand, die Zweige zur Lichtung hin.
const fernwald = (w, oben, nah) => {
  const n = Math.min(24, Math.ceil(w / (nah ? 61 : 34)));
  const baum = (i) => {
    const ort = (i + (i % 3 === 0 ? .25 : .6)) / n;
    const x = ort * w;
    const y = (nah ? 142 : 125) - (i * 13) % 17;
    const b = (nah ? 7 : 3) + i % 4;
    const d = i % 2 ? 1 : -1;
    // Ein schmaler Durchblick über der Biegung des Wegs.
    if (nah && Math.abs(ort - .41) < .1) return '';
    return `M${x - b * 1.8} ${y}q${b} -6 ${b} -27l${d * 4} -42l${-d * 23} -24l${d * 23} 16
      L${x - b + d * 6} ${-oben - 2}h${b * 1.7}L${x + b} 46l${d * 28} -24l${-d * 27} 32L${x + b} ${y - 19}q0 12 ${b} 19Z`;
  };
  // Ein Pfad je Reihe, auch auf einem breiten Bildschirm.
  return Array.from({ length: n }, (_, i) => baum(i)).join(' ');
};

// Helle Oberseite, dunkle Unterseite, einzelne Blätter an der Silhouette.
const krone = (x, y, s, farbe, richtung = 1) => `<g transform="translate(${x} ${y}) scale(${richtung * s} ${s})">
  <path fill="${farbe[0]}" d="M-10 -52Q12 -63 33 -53Q63 -78 89 -54Q116 -65 126 -52Q168 -31 148 -12Q159 2 140 10Q133 30 113 24Q107 38 86 31Q73 56 48 41Q31 54 18 42Q3 52 -10 42Z"/>
  <path fill="${farbe[1]}" d="M-8 -47Q21 -61 37 -48Q65 -69 91 -48Q111 -61 119 -47Q157 -31 143 -12Q146 7 125 4Q117 26 97 17Q86 39 61 24Q47 42 23 30Q4 44 -8 34Z"/>
  <path fill="${farbe[2]}" d="M-8 -46Q10 -58 38 -44Q62 -69 84 -44Q104 -55 115 -46Q154 -28 131 -8Q103 -10 99 5Q83 14 67 5Q61 24 33 12Q18 32 -8 21Z"/>
  <path fill="${farbe[3]}" d="M14 13Q14 2 28 3Q27 11 14 13M44 7Q41 -3 56 -4Q54 6 44 7M103 8Q104 -6 115 -5Q114 4 103 8M124 -11Q115 -22 108 -16Q112 -8 124 -11"/>
  <path fill="${farbe[2]}" d="M77 36q1 11 -10 16q-3 -11 10 -16M94 30q12 -1 12 11q-10 -2 -12 -11M128 19q13 5 10 16q-10 -4 -10 -16"/>
</g>`;

const farn = (x, y, s, d = 1) => `<g transform="translate(${x} ${y}) scale(${s * d} ${s})">
  <path fill="#336146" d="M-3 1Q-6 -17 -31 -26Q-13 -32 -3 -12Q-10 -28 -4 -44Q5 -30 1 -11Q15 -30 30 -21Q11 -15 5 1Z"/>
  <path fill="#7ea246" d="M0 0Q-1 -13 -14 -13L-9 -10Q-23 -16 -28 -8Q-12 -8 0 0M3 -1Q13 -16 29 -12L22 -8Q31 -10 34 -4Q16 -6 3 -1"/>
  <path fill="#9abb58" d="M1 0Q1 -18 15 -34Q23 -41 27 -39L18 -31L25 -31Q23 -25 13 -25L19 -23Q18 -18 9 -18L14 -15Q14 -11 6 -10Z"/>
  <path d="M1 -1Q5 -20 20 -33M-3 -3Q-7 -16 -21 -22" fill="none" stroke="#cfdd7b" stroke-width="1.7"/>
</g>`;

const pilz = (x, y, s, rot = true) => `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse rx="13" ry="3" fill="#243f33" opacity=".27"/>
  <path d="M-4 -14Q-4 -10 -6 -3Q-7 2 4 0Q8 -1 4 -14Z" fill="#fff2cf" stroke="#714b38" stroke-width="1.5"/>
  <path d="M-4 -13Q7 -9 3 -5L-4 -7Z" fill="#e1bc8e"/>
  <path d="M-15 -13Q-9 -28 2 -27Q10 -26 15 -15Q15 -10 3 -11Q-16 -9 -15 -13Z"
    fill="${rot ? '#dc5840' : '#c98742'}" stroke="#793b2d" stroke-width="1.7"/>
  <path d="M-10 -17Q-5 -24 0 -24" stroke="#ffb57d" stroke-width="2.2" fill="none"/>
  ${rot ? '<path d="M-6 -15h1 M4 -21h.5M9 -16h.4" stroke="#fff4d9" stroke-width="4"/>' : ''}
</g>`;

const nuss = (x, y, s, winkel) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${winkel})">
  <path d="M-6 0Q-6 10 0 12Q7 7 6 -1Z" fill="#da9348" stroke="#734429" stroke-width="1.4"/>
  <path d="M-3 2L-2 6" stroke="#ffd484" stroke-width="2"/>
  <path d="M0 -6Q0 -9 3 -10" stroke="#633e2e" stroke-width="2"/>
  <path d="M-7 0C-8 -9 8 -9 7 0Q0 3 -7 0Z" fill="#8a5b3e" stroke="#5d3e2e" stroke-width="1.4"/>
</g>`;

// Im Hochformat laufen die Stämme über die Lichtung hinaus. Links und
// rechts versetzte Äste lassen die Lücke für das Sonnenlicht in der Mitte.
const obenImWald = ({ oben, w, stamm }, f) => {
  if (oben < 35) return '';
  const ast = (x, y, d, k) => `<g transform="translate(${x} ${y}) scale(${k * d} ${k})">
    <path d="M-5 8Q16 -3 41 -31L46 -65L52 -38Q74 -45 111 -38L109 -34Q78 -36 53 -24L81 -13L79 -10L44 -19Q9 5 -5 34Z"
      fill="#916448" stroke="#674632" stroke-width="2.8"/>
    <path d="M4 13Q26 -10 42 -23M57 -31L76 -36" stroke="#c58d5b" stroke-width="3" fill="none"/>
    <path d="M69 -27Q71 -16 83 -19L81 -13Q93 -10 99 -20Q86 -29 74 -24Z" fill="${f[2]}"/>
    <path d="M86 -37Q95 -17 111 -23Q106 -38 86 -37M83 -39Q97 -56 112 -44Q105 -36 83 -39" fill="${f[3]}"/>
    ${nuss(65, -7, .91, 14)}${nuss(78, -3, .86, -26)}
  </g>`;
  return `
    ${oben > 115 ? ast(stamm + 12, -oben * .27, -1, .84) : ''}
    ${oben > 180 ? ast(38, -oben * .52, 1, 1) : ''}
    ${oben > 280 ? krone(w, -oben * .64, .94, f, -1) : ''}
    ${krone(w, -oben + 10, 1.38, f, -1)}
    ${krone(0, -oben, 1.32, f)}
    ${krone(w * .25, -oben - 16, .95, f)}
  `;
};

const zapfen = (x, y, s, winkel) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${winkel})">
  <path d="M0 -14Q6 -14 8 -5Q11 3 6 9Q0 14 -6 9Q-11 3 -8 -5Q-6 -14 0 -14Z" fill="#85543a" stroke="#583f32" stroke-width="1.7"/>
  <path d="M-5 -8Q-2 -10 0 -6Q3 -10 5 -8M-7 -2Q-4 -6 -2 -1Q1 -5 3 -1Q5 -5 7 -2M-6 4Q-4 0 0 5Q2 0 6 4M-2 8L0 7 2 8"
    fill="none" stroke="#dda366" stroke-width="2.2"/>
</g>`;

// Der Schnabel ruht drei Einheiten vor der Rinde. Beim Trommeln bleiben
// Füße und Stützschwanz fest am Stamm. Der rote Scheitel folgt dem Kopf.
const specht = `<g transform="translate(0 76)" stroke-linejoin="round">
  <path d="M-21 17Q-13 22 -1 30L0 34L-8 32L-5 35Q-18 33 -27 22Z" fill="#303345" stroke="#262435" stroke-width="1.7"/>
  <path d="M-17 26L-8 31" stroke="#e8e4d9" stroke-width="2.6"/>
  <path d="M-17 10L-7 14L0 12L3 15 M0 12L2 9 M-17 18L-6 21L0 19L3 22 M0 19L2 17"
    fill="none" stroke="#775239" stroke-width="3.3"/>
  <path d="M-15 10L-7 14L0 12M-16 18L-6 21L0 19" fill="none" stroke="#efa952" stroke-width="1.7"/>
  <path d="M-40 7C-38 -5 -18 -9 -12 1C-5 12 -9 24 -21 26Q-32 28 -40 17Z" fill="#f3e5c7" stroke="#342e35" stroke-width="1.9"/>
  <path d="M-29 17Q-20 24 -11 18Q-15 28 -26 25Z" fill="#eb5144"/>
  <g class="ws-fluegel">
    <path d="M-37 -2C-47 4 -46 22 -35 29L-34 25Q-26 30 -21 26Q-28 22 -23 13Q-18 -3 -37 -2Z"
      fill="#33384c" stroke="#292734" stroke-width="1.6"/>
    <path d="M-38 4Q-31 -1 -26 7Q-29 17 -38 11Z" fill="#fcf6df"/>
    <path d="M-39 16l2 2M-33 17l2 2M-35 22l1 1" stroke="#f4efdf" stroke-width="2.9"/>
  </g>
  <g class="ws-kopf">
    <path d="M-41 -2C-42 -14 -35 -21 -24 -20C-10 -20 -6 -11 -9 -1Q-9 10 -24 9L-36 6Z"
      fill="#303547" stroke="#282434" stroke-width="1.8"/>
    <path d="M-40 -13Q-38 -18 -33 -19L-37 -22Q-27 -25 -21 -21Q-13 -21 -10 -13Q-20 -17 -28 -13L-37 -7Z"
      fill="#e6453e" stroke="#633643" stroke-width="1.4"/>
    <path d="M-29 -19Q-23 -21 -18 -18" stroke="#ff9b72" stroke-width="2" fill="none"/>
    <path d="M-35 -4Q-34 -11 -26 -9Q-19 -15 -10 -9L-9 -2L-15 1L-14 8Q-21 8 -24 2Q-34 8 -35 -4Z" fill="#fff9e6"/>
    <path d="M-27 5Q-25 1 -21 0L-23 4L-21 10Z" fill="#353649"/>
    <ellipse cx="-27" cy=".1" rx="3.8" ry="2.2" fill="#ffa18a" opacity=".8"/>
    <g class="ws-auge">
      <circle cx="-18" cy="-5" r="3.8" fill="#211e27"/>
      <circle cx="-16.8" cy="-6.6" r="1.35" fill="#fff"/>
    </g>
    <path class="ws-lacht" d="M-22 -4Q-18 -9 -14 -4" fill="none" stroke="#292530" stroke-width="2.2"/>
    <path d="M-12 -3L-3 0L-12 3Z" fill="#edb35b" stroke="#493334" stroke-width="1.4"/>
    <path d="M-11 0L-5 .3L-11 2Z" fill="#b46d36"/>
  </g>
  <g class="ws-spaene">
    <path d="M-2 -3L-6 -9M2 -4L4 -11M0 5L-2 9" stroke="#ffeb90" stroke-width="2.8"/>
    <path d="M-4 3l-2 2M1 5l1 2" stroke="#f4c27e" stroke-width="2"/>
  </g>
</g>`;

// Linke Stammkante x=0 von der Schnabelspitze (y=76) bis zur Pfote (169).
const spechtbaum = ({ stamm, oben }) => `<g transform="translate(${stamm} 0)">
  <ellipse cx="38" cy="191" rx="78" ry="10" fill="#3a5138" opacity=".26"/>
  <path d="M-27 192Q-14 183 0 174V60Q-4 35 -32 23L-67 -1L-57 -10L1 15L-3 ${-oben - 4}H73L70 41L119 9L124 28Q87 44 71 76L74 166Q79 181 106 188L79 193Q52 187 38 199Q19 186 -27 192Z"
    fill="#925e43" stroke="#624333" stroke-width="2.6"/>
  <path d="M2 172V56Q0 34 -29 20Q11 36 15 50Q6 66 13 83Q24 109 11 133Q8 149 14 163Q10 179 -14 188Z" fill="#c38a56"/>
  <path d="M22 ${-oben - 3}H47Q31 23 35 41Q40 57 52 71Q36 47 28 59Q16 31 22 ${-oben - 3}" fill="#b47b50"/>
  <path d="M65 ${-oben - 4}L63 37Q64 53 52 78Q48 92 55 112Q62 135 54 164L44 190Q58 179 78 189Q69 182 67 164L65 67Q73 48 109 28L67 47L71 ${-oben - 4}Z" fill="#704a3b"/>
  <path d="M8 50Q4 64 7 70M6 80L8 92M14 101Q16 117 9 127M6 145L6 156M16 168Q12 180 5 182M18 45Q28 54 25 68M47 132Q54 155 43 171"
    fill="none" stroke="#e6af6b" stroke-width="3"/>
  <path d="M15 4Q12 25 21 38M42 13L45 31L40 39M59 22L55 52M15 68Q22 90 19 96M44 69Q46 83 40 95M57 100L63 117L61 141M31 101Q31 116 25 124M21 172L13 182M35 177L36 191M59 169Q57 178 65 184"
    fill="none" stroke="#674434" stroke-width="3.3"/>
  <path d="M26 82Q25 70 35 68Q45 73 43 85Q38 96 31 93Q26 90 26 82Z" fill="#714537" stroke="#c58b57" stroke-width="2"/>
  <ellipse cx="34" cy="81" rx="5.6" ry="8" fill="#432e2b"/>
  <path d="M32 79Q31 84 35 84L36 78" fill="none" stroke="#241e22" stroke-width="2.4"/>
  <path d="M60 92Q79 97 85 85Q73 84 60 86Z M55 109Q68 119 87 108L78 102L61 99Z" fill="#e5b176" stroke="#674131" stroke-width="1.8"/>
  <path d="M60 89Q81 92 85 85Q78 77 63 84Z M55 109Q75 104 87 108Q80 94 58 99Z" fill="#ba6940" stroke="#704431" stroke-width="1.8"/>
  <path d="M6 124Q24 109 23 93Q28 105 36 107Q47 107 49 120Q34 116 29 128Q15 119 6 124Z" fill="#708543"/>
  <path d="M18 114Q23 106 30 110M34 112L39 113" stroke="#a8bd59" stroke-width="4" fill="none"/>
  <path d="M11 146Q12 131 25 125Q46 129 47 148Q47 168 32 176Q10 166 11 146Z" fill="#b77c48" stroke="#724530" stroke-width="2.5"/>
  <g class="ws-ringe" fill="none" stroke="#f6c981" stroke-width="2.2">
    <ellipse cx="29" cy="150" rx="15" ry="19"/>
    <path d="M30 163Q17 161 20 146Q24 132 35 140Q43 149 34 157Q25 161 25 150Q26 143 31 146Q34 153 29 151"/>
  </g>
  <g class="ws-echo" fill="none" stroke="#fff4b1" stroke-width="3">
    <path d="M7 138Q0 156 14 169M47 134Q55 149 49 161"/>
    <path d="M3 165L7 169M3 174L9 173"/>
  </g>
  <path d="M35 188Q53 175 61 181Q70 168 80 175Q99 171 105 188Q80 181 74 190Q66 186 60 194Z" fill="#648043"/>
  <path d="M53 182Q60 178 65 182M71 178Q83 174 89 179" fill="none" stroke="#acc764" stroke-width="4"/>
  ${specht}
</g>`;

const bild = ({ w, oben }, inhalt) => `<svg class="wald-bild" viewBox="0 ${-oben} ${w} ${248 + oben}"
  aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${inhalt}</svg>`;

export const waldHinten = (g) => {
  const { w, oben, stamm, jahreszeit } = g;
  const f = laub[jahreszeit] || laub.summer;
  const winter = jahreszeit === 'winter';
  const herbst = jahreszeit === 'autumn';
  const gras = winter ? '#9ea888' : herbst ? '#c1ae65' : '#93b860';
  return bild(g, `
    <defs>
      <linearGradient id="wa-luft" x2="0" y2="1">
        <stop stop-color="#88beba"/><stop offset=".67" stop-color="#e1edd6"/><stop offset="1" stop-color="#fff5c3"/>
      </linearGradient>
      <radialGradient id="wa-licht">
        <stop stop-color="#fffbd8" stop-opacity=".96"/><stop offset="1" stop-color="#fff5bd" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="wa-gras" x2="0" y2="1">
        <stop stop-color="${f[4]}"/><stop offset=".42" stop-color="${gras}"/><stop offset="1" stop-color="${winter ? '#6d886c' : '#60833e'}"/>
      </linearGradient>
      <linearGradient id="wa-weg" x2="0" y2="1">
        <stop stop-color="#ffe9ad"/><stop offset=".69" stop-color="#d5aa71"/><stop offset="1" stop-color="#bd8f5a"/>
      </linearGradient>
    </defs>
    <rect y="${-oben}" width="${w}" height="${oben + 145}" fill="url(#wa-luft)"/>
    <path d="${fernwald(w, oben, false)}" fill="#70a19a" opacity=".39"/>
    <ellipse cx="${w * .41}" cy="58" rx="${w * .37}" ry="101" fill="url(#wa-licht)"/>
    <g transform="scale(${w / 100} 1)">
      <path d="M0 68Q17 61 24 93Q36 77 41 101Q53 81 63 89Q74 53 89 78L100 67V140H0Z" fill="#a0baa1"/>
      <path d="M0 103Q19 89 35 108Q44 94 58 110Q77 75 100 96V139H0Z" fill="${winter ? '#a7b59c' : '#b5c884'}"/>
    </g>
    <path d="${fernwald(w, oben, true)}" fill="#55796d" opacity=".62"/>
    <path d="M0 99q39 -9 63 10q30 -20 56 1q14 -9 41 9H0Z" fill="${f[2]}" opacity=".75"/>
    <g transform="scale(${w / 100} 1)">
      <path fill="url(#wa-gras)" d="M0 110Q14 99 32 116Q46 105 53 115Q73 97 100 116V249H0Z"/>
      <path fill="${f[1]}" opacity=".48" d="M0 114Q9 130 27 121L40 133Q25 123 31 146Q25 164 0 157ZM100 113Q70 110 57 130Q67 130 62 142Q89 133 100 152Z"/>
      <path fill="url(#wa-weg)" d="M42 110C53 117 33 126 36 133C40 143 65 146 55 162C48 174 23 177 0 177V224Q34 211 61 218T100 211V183Q86 192 60 181C79 156 56 142 44 135C37 129 54 116 44 110Z"/>
      <path fill="#ffefb5" opacity=".62" d="M5 183Q24 187 42 177Q28 190 5 188ZM53 166Q59 152 43 143Q66 150 53 166ZM31 208Q49 201 78 209Q58 208 31 208Z"/>
      <path fill="#faee98" opacity=".37" d="M27 150Q32 143 45 158Q35 165 17 161ZM64 136L86 129Q89 137 64 136ZM2 235Q26 218 55 228Q26 227 24 241Z"/>
    </g>
    <g fill="#fff5b4" opacity=".32">
      <path d="M${w * .42} ${-oben}l${-oben * .27 - 96} ${oben + 155}l55 -2L${w * .49} ${-oben}Z"/>
      <path d="M${w * .53} ${-oben}l${-oben * .28 - 71} ${oben + 136}l17 -2L${w * .55} ${-oben}Z"/>
    </g>
    <g fill="none" stroke-width="2.8">
      <path d="M41 194h28m8 2h10 M${w * .42} 207h15m6 -1h5M${w * .54} 187h22m9 2h8M${w * .4} 139h13" stroke="#ffe8aa"/>
      <path d="M103 201h10m3 2h16M${w * .61} 199h10m6 2h4M${w * .49} 163h9M${w * .87} 212h21" stroke="#a97a4e" opacity=".58"/>
    </g>
    <path d="M0 164Q36 167 78 162Q100 163 120 170Q58 179 0 174Z" fill="#4d6f44" opacity=".38"/>
    <path d="M-6 164Q11 142 2 82L-7 ${-oben - 4}H51L43 59Q57 54 86 13L99 13Q85 54 42 78Q37 126 44 147L76 163L46 160L33 171L17 161Z"
      fill="#795541" stroke="#513e32" stroke-width="2.7"/>
    <path d="M16 ${-oben - 4}L42 ${-oben - 4}L34 68Q25 88 34 145Q13 123 20 85Z" fill="#9d704d"/>
    <path d="M9 29L15 79L12 122M31 35Q22 51 24 71M27 99Q28 143 48 155M19 140L10 157" stroke="#563f33" stroke-width="3.7" fill="none"/>
    <path d="M-3 116Q12 96 24 113Q9 109 4 136L0 139Z M8 157Q19 130 28 145Q42 137 54 158L32 155L21 165Z" fill="#719047"/>
    ${farn(52, 164, .88)}
    ${pilz(82, 166, .9)}
    ${pilz(101, 168, .56, false)}
    ${spechtbaum(g)}
    ${farn(stamm + 85, 193, .8, -1)}
    ${pilz(stamm + 62, 196, .7, false)}
    ${nuss(stamm + 39, 203, .68, 51)}
    ${krone(0, -6, Math.min(1.34, w / 350), f)}
    ${krone(stamm + 62, -17, 1.13, f, -1)}
    ${krone(w, -6, 1.14, f, -1)}
    ${obenImWald(g, f)}
    <path d="M${w * .31} 87h.2M${w * .34} 68h.3M${w * .38} 95h.3M${w * .41} 49h.5M${w * .48} 63h1M${w * .51} 109h.5"
      stroke="#fffde1" stroke-width="3.2" opacity=".86"/>
  `);
};

// Der untere Rand rahmt den Weg, die Bodenlinie von Pikas Füßen bleibt frei.
export const waldVorn = (g) => {
  const { w, jahreszeit } = g;
  const f = laub[jahreszeit] || laub.summer;
  return bild(g, `
    <path d="M0 215Q22 207 64 223T172 249H0Z M${w} 205q-44 4 -72 22t-94 22h166Z" fill="#497343"/>
    <path d="M0 222Q41 209 117 249H0Z M${w} 213q-70 2 -93 36h93Z" fill="#799944"/>
    ${farn(8, 226, 1.15)}
    ${pilz(42, 238, 1.31)}
    ${pilz(65, 241, .82)}
    ${nuss(95, 235, .86, -46)}
    ${nuss(109, 238, .62, 68)}
    ${zapfen(w - 118, 237, .92, 63)}
    ${farn(w - 55, 246, 1.15, -1)}
    ${zapfen(w - 25, 235, 1.15, -26)}
    <path d="M0 222Q11 224 14 238L19 224L21 240L32 232L26 248H0Z M${w} 220q-9 6 -11 17l-5 -9l-3 17l-15 -4l7 8h27Z" fill="${f[0]}"/>
    <path d="M${w * .45} 236q-12 -14 -31 -7q12 13 31 7M${w * .56} 228q13 5 24 -7q-14 -5 -24 7" fill="${f[3]}"/>
  `);
};
