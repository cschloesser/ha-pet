// Dieselbe Werkstatt wie im Bau. Die beiden kurzen Füße bleiben auf der Werkbank.
import { OUT } from './pika.js';
import { HOLZBOOT } from './stube.js';

const bootImMaul = `<g class="bach-holz" transform="translate(2 5) scale(1.38) translate(-11 39)">${HOLZBOOT}</g>`;

// Der Nullpunkt ist die Wasserlinie in der Mitte des Kiels. Das Spiegelbild
// bricht nach wenigen Strichen ab, ohne Filter oder zweites bewegtes Boot.
const bootImBach = `<svg class="bach-holz" viewBox="-6 -43 34 66" aria-hidden="true">
  <g class="bach-spiegel" fill="none" stroke-linecap="round">
    <path d="M4 -2h14 M1 1h20 M3 4h15 M8 8h7 M11 12h1 M10 15h1" stroke="#547c82" stroke-width="1.8"/>
    <path d="M13 7h8 M14 10h4 M13 13h3 M13 16h1" stroke="#fff9db" stroke-width="2"/>
    <path d="M6 17h4" stroke="#e38d67" stroke-width="1.8"/>
  </g>
  <g class="bach-wiegt">${HOLZBOOT}</g>
  <ellipse class="bach-pfote" cx="9.5" cy="-29" rx="4" ry="5" fill="#ecdcc6" stroke="${OUT}" stroke-width="1.4"/>
  <path class="bach-linie" d="M-5 -6 Q2 -4 10 -5 T27 -6" stroke="#e1fff6" fill="none" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

const kies = (x, y, s, hell = false) => `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cx="0" cy="-1" rx="32" ry="4" fill="#435a49" opacity=".21"/>
  <path d="M-28 -1 Q-30 -13 -20 -21 Q-16 -25 6 -26 Q21 -27 26 -15 L29 -4 Q25 2 14 2 H-21Z"
    fill="${hell ? '#c1c1af' : '#9da7a4'}" stroke="#626962" stroke-width="1.7" stroke-linejoin="round"/>
  <path d="M-21 -17 Q-16 -24 7 -23 L-10 -20Z" fill="#eef0d3" opacity=".66"/>
  <path d="M15 0 L26 -13 L28 -5 L21 0Z" fill="#616c68" opacity=".38"/>
  <path d="M-3 -14 l3 5 -2 4" stroke="#747d73" stroke-width="1" fill="none"/>
  <path d="M8 -19 l5 1 M-16 -10h3" stroke="#d9da90" stroke-width="2.4" stroke-linecap="round"/>
</g>`;

const schilf = (x, y, s) => `<g class="bach-schilf" transform="translate(${x} ${y}) scale(${s})">
  <ellipse cy="-1" rx="36" ry="4" fill="#406a61" opacity=".23"/>
  <g stroke-linecap="round" fill="none">
    <path d="M-6 0 Q-8 -36 -13 -49 M5 0 Q7 -41 5 -65 M11 0 Q16 -22 22 -41" stroke="#62843f" stroke-width="2"/>
    <path d="M-13 -45l-3 -12 M5 -60l-1 -13 M21 -38l4 -11" stroke="#825634" stroke-width="5.6"/>
    <path d="M-14 -47l-2.1 -9 M4 -62l-.8 -10 M20.7 -40l3 -8" stroke="#c08d56" stroke-width="1.9"/>
  </g>
  <path fill="#608643" d="M-18 0Q-25 -20 -33 -25Q-24 -24 -15 -10Q-21 -36 -28 -43Q-15 -37 -11 -9L-4 -46L-1 -11Q4 -34 17 -54L7 -13Q20 -34 34 -30Q22 -28 15 -7L34 -18L21 0Z"/>
  <path fill="#97b851" d="M-23 0l-10 -13L-14 -4L-18 -31Q-8 -26 -7 -3L-2 -37L3 -5Q7 -18 17 -24L10 -5L25 -16L18 0Z"/>
  <path d="M-18 -1l-9 -6 M0 -2l-2 -18 M7 -2l4 -10" fill="none" stroke="#ced87e" stroke-width="2" stroke-linecap="round"/>
</g>`;

const blueten = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M0 0 L-2 -14 M8 0 L11 -9 M-11 0l-4 -7" stroke="#639348" stroke-width="1.6"/>
  <path d="M-18 0Q-22 -8 -20 -9L-12 -3L-9 -10L0 -2Q1 -10 8 -12L5 -2L17 -6L13 0Z" fill="#78a944"/>
  <path d="M-4 -17a2.4 2.4 0 0 1 4 0a2.4 2.4 0 0 1 2 4a2.4 2.4 0 0 1 -4 2a2.4 2.4 0 0 1 -4 -2a2.4 2.4 0 0 1 2 -4" fill="#fffdf3"/>
  <circle cx="-2" cy="-14" r="1.8" fill="#efa74b"/>
  <circle cx="11" cy="-9" r="3.3" fill="#ba93cf"/><circle cx="-15" cy="-7" r="2.2" fill="#ffe5ab"/>
</g>`;

const ufer = (w, oben, inhalt) => `<svg class="bach-bild" viewBox="0 ${-oben} ${w} ${248 + oben}" aria-hidden="true">${inhalt}</svg>`;

const bachHinten = ({ w, oben }) => ufer(w, oben, `
  <defs>
    <linearGradient id="bach-blau" x2="0" y2="1">
      <stop stop-color="#6fb9c2"/><stop offset=".46" stop-color="#8ed8de"/><stop offset="1" stop-color="#63b3c9"/>
    </linearGradient>
    <linearGradient id="bach-gruen" x2="0" y2="1">
      <stop stop-color="#c3d985"/><stop offset="1" stop-color="#9abd60"/>
    </linearGradient>
  </defs>
  <g fill="#fff" opacity=".86">
    <path transform="translate(${w * .36} 69)" d="M-31 0a9 9 0 1 1 2 -18a13 13 0 0 1 25 -5a11 11 0 0 1 18 5h9a9 9 0 0 1 0 18Z"/>
    <path transform="translate(${w * .74} 47) scale(.71)" d="M-29 0a9 9 0 1 1 3 -18a14 14 0 0 1 26 -2a10 10 0 0 1 18 4a8 8 0 1 1 1 16Z"/>
  </g>
  <g transform="scale(${w / 100} 1)">
    <path d="M0 90Q16 72 33 99T65 96T100 94V173H0Z" fill="#b9d8bf"/>
    <path d="M0 105Q13 85 34 107T72 105T100 99V181H0Z" fill="#aac77e"/>
    <path d="M0 115Q16 126 36 118T70 122T100 124V192H0Z" fill="url(#bach-gruen)"/>
    <path d="M0 152Q27 143 52 153T100 151V173H0Z" fill="#dbe08b" opacity=".62"/>
    <path d="M0 173Q12 178 22 172T46 175T71 174T91 166L100 163V248H0Z" fill="#876d49"/>
    <path d="M0 179Q12 184 22 179T46 182T71 181T91 173L100 169V248H0Z" fill="url(#bach-blau)"/>
    <path d="M0 171Q12 176 22 170T46 173T71 172T91 164L100 161V166Q94 168 91 169T71 177T46 178T22 175T0 176Z" fill="#769e49"/>
  </g>
  <g transform="translate(27 144)">
    <path d="M-19 0Q-6 -20 -13 -63L-40 -93L-35 -102L-12 -86L-6 -149L9 -153L4 -78Q18 -93 20 -110L42 -113Q33 -87 5 -60Q1 -13 14 0Z" fill="#ac794e" stroke="#765638" stroke-width="2.2"/>
    <path d="M-10 -1Q1 -38 -8 -72 M-4 -122L-5 -96" stroke="#885d40" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M-28 -58Q-12 -44 4 -61Q19 -50 30 -69Q53 -61 63 -84Q92 -73 93 -97Q119 -94 116 -119Q138 -132 139 -147Q145 -171 114 -178Q81 -216 -28 -198Z" fill="#79ac59"/>
    <path d="M-27 -80Q-9 -61 12 -84Q42 -72 48 -103Q73 -91 87 -112Q106 -108 110 -126Q138 -134 134 -157Q98 -204 45 -184Q16 -199 -27 -183Z" fill="#a2c864"/>
    <path d="M61 -83 Q58 -71 47 -65Q44 -81 61 -83 M88 -103Q97 -99 96 -87Q84 -89 88 -103" fill="#93b954"/>
  </g>
  ${kies(w * .61, 144, 1.33)}
  ${kies(w * .61 - 30, 147, .58, true)}
  ${kies(w * .61 + 38, 148, .38)}
  ${kies(22, 151, .95, true)}
  ${blueten(48, 150, 1.03)}
  ${blueten(w * .32, 139, .83)}
  ${blueten(w * .61 + 22, 149, .87)}
  ${blueten(w - 18, 147, 1.2)}
  <path d="M0 156l23 1 M${w * .34} 152h13 M${w * .72} 157h6 M${w * .79} 158h16" stroke="#e3e596" stroke-width="3" stroke-linecap="round"/>
  <g fill="none" stroke-linecap="round">
    <path d="M5 186 Q24 188 42 186 M${w * .37} 186h34 M${w * .62} 186 h20 M${w * .91} 179h23" stroke="#dffbef" stroke-width="2" opacity=".76"/>
    <path d="M0 198h21 M31 199h14 M${w * .26} 226h30 M${w * .52} 235h17 M${w * .71} 222h45 M${w - 58} 212h18" stroke="#56a9bd" stroke-width="3"/>
    <path class="bach-glanz" d="M54 213h23 m7 0h8 M${w * .36} 219h29 M${w * .47} 191h21 M${w * .6} 226h13 M${w * .72} 198h23 m7 0h8" stroke="#e6fffa" stroke-width="2.2"/>
  </g>

`);

const bachVorn = ({ w, oben }) => ufer(w, oben, `
  <g class="bach-bucht" transform="translate(${w} 0)">
    <path d="M0 178Q-22 174 -34 190Q-59 197 -65 215Q-34 233 0 204Z" fill="#8a774c"/>
    <path d="M0 163Q-59 170 -64 214Q-32 222 0 201Z" fill="#95b954"/>
    ${kies(-17, 200, .83)}
    ${kies(-46, 209, .48, true)}
    ${schilf(-10, 178, .8)}
  </g>
  <g class="bach-mitte">
    ${schilf(w * .43, 178, .96)}
    ${kies(w * .43 - 19, 179, .28, true)}
    ${kies(w * .43 + 21, 179, .39)}
  </g>
  <g class="bach-nah">
    <path d="M0 222Q41 209 87 234L142 249H0Z" fill="#759849"/>
    ${kies(48, 247, .94, true)}
    ${schilf(8, 236, 1.18)}
    ${blueten(84, 248, 1.12)}
    <path d="M${w} 225q-41 -2 -67 13l-60 12h127Z" fill="#6e9244"/>
    ${schilf(w - 24, 248, .7)}
    ${blueten(w - 57, 245, .91)}
  </g>
`);

// Ein naher Busch fährt zwischen beide Orte, ohne auf ein Bild der Wiese angewiesen zu sein.
const bachBusch = `<svg viewBox="0 0 600 248" preserveAspectRatio="none" aria-hidden="true">
  <path d="M22 0H580Q600 28 570 67Q610 109 574 153Q606 192 578 248H21Q-13 216 27 169Q-16 146 20 85Q-11 38 22 0" fill="#87b459"/>
  <path d="M22 0H580Q592 46 542 46Q520 87 456 72Q401 118 352 67Q311 102 265 65Q224 95 176 70Q145 103 86 69Q41 87 19 66Q0 41 22 0" fill="#a5cb6a"/>
  <path d="M58 129Q124 127 119 95Q81 85 58 129 M240 144Q182 125 205 97Q238 107 240 144 M333 120Q370 78 394 114Q385 141 333 120 M459 130Q490 100 526 123Q522 163 459 130" fill="#739e4b"/>
  <path d="M21 248Q8 176 87 184Q124 135 181 178Q230 140 263 191Q297 134 347 165Q400 118 439 179Q490 159 514 193Q577 173 578 248" fill="#659447"/>
</svg>`;

export { bootImMaul, bootImBach, bachHinten, bachVorn, bachBusch };
