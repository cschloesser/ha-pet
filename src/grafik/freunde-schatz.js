import { STICK } from './freunde.js';
import { PFOTENSIEGEL } from './pfotenpost.js';

// Die Dose steht aufrecht im Gras. Unter dem Deckel steckt ein kleines
// Sofortbild. Das Astloch und die Gabelung verraten das echte Stöckchen.
export const SCHATZDOSE = `<svg viewBox="0 0 180 100" aria-hidden="true">
  <g transform="translate(90 85)" stroke-linecap="round" stroke-linejoin="round">
    <g class="fund-boden">
      <ellipse cx="1" cy="0" rx="38" ry="5" fill="#624224" opacity=".26"/>
      <path d="M-31-1Q-34-7-26-8Q-21-13-15-9Q-7-13 3-10Q8-14 16-10Q27-13 29-5Q35-2 29 1Z"
            fill="#a16a38" stroke="#674729" stroke-width="1.7"/>
      <ellipse cx="0" cy="-4" rx="22" ry="5.6" fill="#5b3e31"/>
      <path d="M-34-1l-4-7 6 4 2-6 2 8M28 0l3-7 2 5 5-4-4 7" fill="#80b844" stroke="#4c8035"/>
    </g>
    <g class="fund-krumen" fill="#ae7646" stroke="#74462b" stroke-width="1.3">
      <path d="M21-8q-5-3-1-6t5 2q2 5-4 4Z"/>
      <circle cx="27" cy="-8" r="2"/><circle cx="14" cy="-10" r="1.8"/>
    </g>
    <g class="fund-dose" stroke="#344d55" stroke-width="1.8">
      <rect x="-24" y="-44" width="48" height="43" rx="8" fill="#65878a"/>
      <rect x="-22" y="-44" width="44" height="39" rx="6" fill="#bad1c8"/>
      <g class="fund-foto" transform="rotate(-8 0 -26)">
        <path d="M-19-43H19V-7H-19Z" fill="#fff9dc" stroke="#75543c" stroke-width="1.4"/>
        <path d="M-16-40H16V-14H-16Z" fill="#9ad7e7" stroke="none"/>
        <circle cx="10" cy="-34" r="3.7" fill="#fff8b6" stroke="none"/>
        <path d="M-16-23Q-6-29 1-24T16-23V-14H-16Z" fill="#95be55" stroke="none"/>
        <g transform="translate(-16 -41) scale(1.33)" stroke="none">${STICK}</g>
        <path d="M-7-10.5h15" stroke="#ba8d68" stroke-width="1"/>
      </g>
      <g class="fund-deckel">
        <rect x="-25" y="-47" width="50" height="42" rx="8" fill="#93b9bd"/>
        <rect x="-21" y="-43" width="42" height="34" rx="5.5" fill="#fff6d5" stroke="#426975" stroke-width="1.4"/>
        <path d="M-22-31v-9q0-4 5-4h16M9-44h5M21-15q0 6-5 6" fill="none" stroke="#edffff" stroke-width="2.1"/>
        <g transform="translate(-1 -26) scale(1.04)" stroke="none">${PFOTENSIEGEL}</g>
        <path d="M-4-9H5V-2H-4Z" fill="#ffc554" stroke="#795431" stroke-width="1.15"/>
      </g>
      <path d="M-12-46h6M5-46h6" stroke-width="3.5"/>
      <path class="fund-glanz" d="M21-57l2 7 6 2-6 2-2 7-2-7-7-2 7-2Z" fill="#fffad0" stroke="#e9a23c" stroke-width="1.3"/>
    </g>
    <g class="fund-stock"><g transform="translate(-12 -12)">${STICK}</g></g>
    <path class="fund-erde" d="M-32 0Q-26-7-20-4Q-16-10-8-6Q-2-8 2-3Q6-9 13-6Q20-11 24-5Q30-4 31 1Q4 6-32 0Z"
          fill="#bd8351" stroke="#72482c" stroke-width="1.4"/>
  </g>
</svg>`;
