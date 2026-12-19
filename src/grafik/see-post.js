import { PFOTENSIEGEL } from './pfotenpost.js';

// Der Ursprung der Flasche liegt am Hals. So kann Pika sie am Korken
// hochziehen, ohne dass der Griff beim Aufrichten über das Glas rutscht.
export const FLASCHENPOST = `
  <ellipse class="fl-schatten" cx="-8" cy="94" rx="33" ry="3" fill="#613c26"/>
  <g class="fl-glas" stroke-linejoin="round" stroke-linecap="round">
    <g class="fl-korken" stroke="#674229" stroke-width="1.6">
      <path d="M-8-5L2-4V4L-8 5Z" fill="#dc9955"/>
      <path d="M-5-2h1m1 4h1"/>
    </g>
    <path d="M1-4H9Q12-4 14-8Q16-12 22-12H42Q47-12 47-7V7Q47 12 42 12H22Q16 12 14 8Q12 4 9 4H1Z"
          fill="#7ce7cd" fill-opacity=".72" stroke="#1b605d" stroke-width="2.1"/>
    <path d="M15 5Q17 10 23 10H42Q45 10 45 4L43 7H23Z" fill="#259d98"/>
    <g class="fl-rolle" stroke="#895c32" stroke-width="1.35">
      <path d="M18-3L41-6V3L18 6Q15 1 18-3Z" fill="#ffefc0"/>
      <path d="M18-3Q21 1 18 6M22 0l17-2" stroke="#ce965e" fill="none"/>
      <path d="M29-4L30 4" stroke="#ce4a36" stroke-width="3"/>
    </g>
    <path d="M19-7Q20-9 24-9H36M41-9h1M5-2h5" fill="none" stroke="#edfffa" stroke-width="2.7"/>
    <path d="M0-6H5V6H0Z" fill="#8de5ce" stroke="#24665f" stroke-width="1.6"/>
    <path class="fl-kiel" d="M-5 8Q10 10 18 8T41 8Q48 7 53 9M6 13h10m15 1h16" fill="none" stroke="#eaffeb" stroke-width="2"/>
  </g>
  <g class="fl-blatt" stroke-linejoin="round">
    <path d="M-23-18Q-1-16 21-19L23 18Q0 16-21 19Z" fill="#fffae2" stroke="#805438" stroke-width="2.1"/>
    <path d="M-21 18Q-19 11-22-12M-19 16Q0 13 21 16" stroke="#f1d49b" stroke-width="2" fill="none"/>
    <path d="M14-18L20-12L21-18Z" fill="#ecd394" stroke="#997044"/>
    <g transform="translate(-1 0) scale(1.13)">${PFOTENSIEGEL}</g>
  </g>`;
