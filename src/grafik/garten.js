// Ein Erdbeerbeet im Garten. Dieselbe Frucht wie bei Pinos Besuch steckt
// auf der Samentüte, wächst am Strauch und wandert in den Korb.
import { BEERE } from './freunde.js';
import { OUT } from './pika.js';
import { marmeladenglas } from './fruehstueck.js';

const beere = (x, y, winkel, groesse) =>
  `<g transform="translate(${x} ${y}) rotate(${winkel}) scale(${groesse}) translate(-12 -12)" stroke="none">${BEERE}</g>`;

const beet = (regen) => `
  <ellipse cx="50" cy="62" rx="49" ry="4" fill="#433317" opacity=".26" stroke="none"/>
  <path d="M5 47L16 32H84L95 47Z" fill="#df9c58"/>
  <path d="M11 47L19 36Q23 33 29 35Q40 32 48 35Q60 31 69 35Q77 34 81 36L89 47Z"
    fill="${regen ? '#704634' : '#985f3e'}" stroke-width="1.4"/>
  <path d="M21 40l3 -1M35 44h3M50 39h2M69 43l2 -1M80 41h1" stroke="${regen ? '#a67451' : '#d39460'}" stroke-width="2.5"/>
  ${regen ? '<path d="M16 45h7M53 43h8M74 39h4" stroke="#bceff2" stroke-width="1.6"/>' : ''}`;

const brett = `
  <path d="M5 47H95L94 61Q94 63 91 63H9Q6 63 6 61Z" fill="#d78a4a"/>
  <path d="M8 49H92" stroke="#ffd18a" stroke-width="2.4"/>
  <path d="M8 61H92M19 55Q31 54 38 56T54 56M66 55H81" stroke="#a86435" stroke-width="1.4"/>
  <path d="M12 46V60M88 46V60" stroke="${OUT}" stroke-width="9"/>
  <path d="M12 46V60M88 46V60" stroke="#f4b76c" stroke-width="5.5"/>
  <path d="M12 51v.4M88 51v.4" stroke-width="2.6"/>`;

const tuete = `
  <g transform="translate(49 35) rotate(-51)" stroke-width="1.4">
    <path d="M-10 -12H10Q12 0 10 12H-10Q-12 0 -10 -12Z" fill="#fff1c8"/>
    <path d="M-10 -13H10V-9H-10ZM-10 9H10V12H-10Z" fill="#79ac4c"/>
    <path d="M-7 -11H3" stroke="#d4e994"/>
    ${beere(0, 0, 24, .69)}
  </g>`;

const aussaat = `
  <g class="beet-tuete">${tuete}</g>
  <g fill="#ffdf81" stroke-width="1.4">
    ${[22, 43, 62].map((x, i) => `<ellipse class="beet-korn" cx="${x}" cy="42" rx="2.5" ry="3.3"
      style="--weg:${44 - x}px;animation-delay:${.65 + .32 * i}s"/>`).join('')}
  </g>`;

const saat = `
  <g transform="translate(75 43) rotate(10) scale(.8) translate(-75 -43)">
    <path d="M75 41V29" stroke-width="6"/><path d="M75 41V29" stroke="#efb377" stroke-width="3"/>
    <rect x="63" y="11" width="24" height="21" rx="3" fill="#ffe5aa"/>
    ${beere(75, 21, 14, .8)}
  </g>
  <path d="M14 45Q22 32 31 45M34 45Q43 30 52 45M54 45Q62 34 69 45" fill="#b5774e" stroke-width="1.5"/>
  <path d="M20 41l2 -1M40 40l3 -1M61 42h1" stroke="#f0b879"/>`;

const keim = `
  <path d="M0 0Q-3 -9 1 -16" stroke="#385d32" stroke-width="3.4"/>
  <path d="M-1 -8Q-15 -6 -15 -19Q-2 -21 -1 -8ZM0 -12Q-1 -26 15 -26Q15 -13 0 -12Z" fill="#a2d94f" stroke="#385d32"/>
  <path d="M-2 -9L-10 -15M1 -13L9 -21" stroke="#609139"/>`;

const blatt = `
  <path d="M0 0Q-11 -3 -9 -12L-7 -11Q-9 -16 -6 -19L-4 -17Q-5 -21 0 -24Q5 -21 4 -17L6 -19Q9 -16 7 -11L9 -12Q11 -3 0 0Z" stroke="#355a30"/>
  <path d="M0 -1V-17M0 -7L-5 -11M0 -10L5 -14" stroke="#c5e874" stroke-width="1.45"/>`;
const laub = `<g stroke="#385d32" stroke-width="3.5">
  <path d="M28 46Q31 25 24 22M50 46Q45 21 51 18M72 46Q66 27 76 22"/>
  ${[[31, 43, -69], [32, 38, -20], [49, 35, -11], [58, 40, 35], [73, 43, 62], [44, 46, -44], [53, 46, 48]]
    .map(([x, y, w], i) => `<g transform="translate(${x} ${y}) rotate(${w})" fill="${i % 2 ? '#80bf47' : '#579941'}" stroke-width="1.6">${blatt}</g>`).join('')}
</g>`;
const bluete = `
  <path d="M-4 -5C-3 -13 5 -12 5 -5C13 -6 13 3 6 3C10 10 1 13 0 7C-4 14 -11 8 -6 3C-14 3 -12 -6 -4 -5Z"
    fill="#fffdf2" stroke-width="1.4"/>
  <circle r="4.3" fill="#ffca37" stroke="#c17d24" stroke-width="1.2"/>`;

const pflanze = (stufe, regen) => {
  const keime = stufe === 'keim';
  return `${keime ? `<g transform="translate(24 43) scale(.8)">${keim}</g>
    <g transform="translate(50 45) scale(1.13)">${keim}</g>
    <g transform="translate(77 42) scale(.72)">${keim}</g>` : laub}
    ${regen ? `<g fill="#a3e6ee" stroke="#437c81" stroke-width="1.1">
      <ellipse cx="19" cy="32" rx="3.1" ry="2.4"/><ellipse cx="57" cy="22" rx="2.8" ry="2.4"/>
      <path d="M18 31h.6M56 21h.6" stroke="white" stroke-width="1.7"/></g>` : ''}
    ${stufe === 'bluete' ? `<g transform="translate(23 24)">${bluete}</g>
      <g transform="translate(50 17) scale(1.15)">${bluete}</g>
      <g transform="translate(76 24) rotate(25)">${bluete}</g>` : ''}`;
};

const kanne = `
  <g class="beet-kanne">
    <path d="M88 11Q102 17 90 25M73 9Q77 -4 88 8" stroke-width="5"/>
    <path d="M88 11Q102 17 90 25M73 9Q77 -4 88 8" stroke="#b1d86e" stroke-width="2"/>
    <path d="M76 22L61 13L58 17L74 30Z" fill="#5ca344"/>
    <path d="M63 15L56 10L50 21L59 20Z" fill="#f3c35f"/>
    <path d="M67 11L87 6L92 24Q93 27 90 28L76 32Q73 33 72 29Z" fill="#72be4e"/>
    <path d="M71 14L85 10M74 20L76 27" stroke="#c6ef91" stroke-width="2.7"/>
  </g>
  <g class="beet-regen" stroke="#8bdffb" stroke-width="3">
    <path d="M49 17Q35 18 23 38M52 20Q44 25 42 39M55 22L59 40"/>
    <path d="M49 17Q35 18 23 38M52 20Q44 25 42 39M55 22L59 40" stroke="#e5fcff" stroke-width="1"/>
  </g>`;

const henkel = `
  <path d="M30 34C30 0 70 0 70 34" stroke-width="7"/>
  <path d="M30 34C30 0 70 0 70 34" stroke="#ebaa55" stroke-width="3.6"/>
  <ellipse cx="50" cy="34" rx="26" ry="5" fill="#8a512e"/>`;
const korb = `
  <path d="M24 33Q26 47 33 48H67Q74 47 76 33Z" fill="#eda952"/>
  <path d="M30 41Q50 44 70 41M35 35L38 46M45 35L46 46M55 35L54 46M65 35L62 46" stroke="#b86c32"/>
  <path d="M23 32Q50 36 77 32L76 37Q50 41 24 37Z" fill="#ffd579"/>`;

// Die Beeren landen beim Pflücken genau dort, wo sie bis zum Einkochen bleiben.
const fruechte = (stufe) => [
  [24, 32, 35, 29, -17], [76, 32, 65, 29, 17], [50, 25, 50, 25, 8],
].map(([x, y, u, v, w], i) => {
  if (stufe === 'ernte') return beere(u, v, w, .88);
  const rot = beere(x, y, w, 1.15);
  return stufe === 'ernten' ? `<g class="beet-pfluecken" style="transform-origin:${x}px ${y}px;--weg:${u - x}px;--hoch:${v - y}px;animation-delay:${220 + i * 470}ms">${rot}</g>` : rot;
}).join('');

// Am Henkel zwischen den Zähnen, in den Koordinaten von _mouth.
export const ernteKorb = `<g class="beet-tragekorb" transform="translate(6 7) translate(-50 -8)"
  fill="none" stroke="${OUT}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
  ${henkel}${fruechte('ernte')}${korb}</g>`;

const topf = `
  <g class="beet-topf">
    <path d="M12 31H4V36H14" fill="#a36c40"/>
    <path d="M10 26L12 41Q13 46 18 46H39Q44 46 45 41L49 26Z" fill="#d6e5e6"/>
    <path d="M39 32L37 42H21" stroke="#98b9c9" stroke-width="3"/>
    <path d="M16 33L17 39" stroke="white" stroke-width="2.8"/>
    <ellipse cx="29.5" cy="26" rx="19.5" ry="4.6" fill="#ec4051"/>
    <path d="M16 25Q20 23 23 25M30 27h5" stroke="#ffb38d"/>
    <g class="beet-dampf" stroke="#fff9e6" stroke-width="3.4">
      <path d="M20 17Q25 14 21 10T23 4M32 17Q28 14 33 9"/>
    </g>
  </g>
  <path class="beet-guss" d="M66 18Q71 18 72 31" stroke="#eb3543" stroke-width="5.5"/>`;

const glanz = `<path class="beet-glanz" d="M19 14L21 20L26 22L21 24L19 30L17 24L12 22L17 20ZM80 28L82 33L86 35L82 37L80 42L78 37L74 35L78 33Z"
    fill="#fff5a2" stroke="#cc7c25" stroke-width="1.3"/>`;
const glas = (rest) => `<g class="beet-glas">${marmeladenglas(rest)}</g>${rest === 0 ? '' : glanz}`;

const inhalt = (stufe, aktion, regen, rest) => {
  if (stufe === 'getragen') return '';
  if (aktion === 'saeen') return `<g class="beet-bedeckt">${saat}</g>${aussaat}`;
  if (aktion === 'kochen') return `<g class="beet-kochen">${topf}${glas(4)}</g>`;
  if (aktion === 'ernten') return `<g class="beet-laub">${pflanze('reif', regen)}</g>
    <g class="beet-korb">${henkel}</g>${fruechte(aktion)}<g class="beet-korb">${korb}</g>`;
  if (stufe === 'glas') return glas(rest);
  if (stufe === 'ernte') return henkel + fruechte(stufe) + korb;
  if (stufe === 'reif') return pflanze(stufe, regen) + fruechte(stufe);
  if (stufe === 'bluete' || stufe === 'keim') return pflanze(stufe, regen);
  if (stufe === 'saat') return saat;
  return tuete;
};

export const gardenSvg = (stufe, aktion = '', regen = false, rest = 4) => `
  <svg viewBox="0 0 100 66" aria-hidden="true" fill="none" stroke="${OUT}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
    ${beet(regen)}${inhalt(stufe, aktion, regen, rest)}${brett}
    ${aktion === 'giessen' ? kanne : ''}
  </svg>`;
