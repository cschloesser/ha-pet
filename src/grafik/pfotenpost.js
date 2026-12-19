// Türkis wie Pinos Halstuch. Die Mitte des Abdrucks ist (0, 0),
// das kleine schiefe Herz sitzt rechts neben dem Ballen.
export const PFOTENSIEGEL = `<g class="pfotensiegel" transform="rotate(-12)" fill="#079e98">
  <path d="M-11 5Q-5-7 0-1Q9 9 2 11Q-2 9-6 10Q-14 12-11 5Z"/>
  <ellipse cx="-12" cy="-3" rx="2.7" ry="3.9" transform="rotate(-25 -12 -3)"/>
  <ellipse cx="-6" cy="-8" rx="2.8" ry="4"/>
  <ellipse cx="1" cy="-7" rx="2.7" ry="3.8" transform="rotate(18 1 -7)"/>
  <ellipse cx="6" cy="-2" rx="2.3" ry="3.2" transform="rotate(30 6 -2)"/>
  <path class="post-stempelherz" d="M10 12C-1 0 11-2 12 4C18-2 23 7 10 12Z" fill="#ed5046" stroke="#c64033" stroke-width=".8"/>
</g>`;

// Drei kleine Bögen für die Ohren, Tupfer aus dem Farbkasten, sogar das Halstuch.
const KRITZELEI = `<g class="post-kritzelei" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <path d="M-45 12l5-1 35 1 16-2m-13 4h-29m-15-6-2-4m3 4 2-4m54 2 2-4" stroke="#82aa65"/>
  <path d="M-41 8Q-45-1-33-4Q-36-11-29-8Q-25-10-22-8Q-15-11-18-4Q-11 10-25 9Q-41 11-41 6" fill="#d3ac83" stroke="#86593f"/>
  <path d="M-14 7Q-19 2-14-4Q-17-12-10-8L-4-7Q2-10 0-4Q11 3 6 8Q-11 11-14 6" fill="#f3a554" stroke="#ae6837"/>
  <path d="M-13 2l9 1-5 5z" fill="#19b3a5" stroke="#079184"/>
  <path d="M-29-2v1m8-1v1m-6 3q2 3 5 0M-12-3v1m6-1v1m-5 1q2 2 3 0" fill="none" stroke="#633829"/>
  <path d="M-17-10q-8-6-3-7l3 2q6-4 4 1z" fill="#f07669" stroke="none"/>
</g>`;

const KASTEN = `<g class="post-kasten" stroke="#643f2b" stroke-width="1.8" stroke-linejoin="round">
  <ellipse cx="2" cy="0" rx="33" ry="4" fill="#4a321d" opacity=".23" stroke="none"/>
  <path d="M-16-16l-2 15 7 1 2-17M12-15l1 14 7-1-2-17" fill="#af693e"/>
  <path d="M-22-45L-2-57L25-48V-12L15-9H-22Z" fill="#b57546"/>
  <path d="M-22-41L-4-55L16-44V-10H-22Z" fill="#f1b269"/>
  <path d="M-21-19h36m-36-10h36m3 9 7-2m-6-8 5-2" stroke="#b97640" stroke-width="1.2"/>
  <path d="M-28-43L-6-61L6-60L29-49L28-43L16-39L-5-53L-25-38Z" fill="#c94935"/>
  <path d="M-25-43L-6-58L15-44L26-47" fill="none" stroke="#ff9c6a" stroke-width="2.5"/>
  <path d="M-17-38h28v6h-28z" fill="#482c22"/>
  <path d="M-16-31h26" stroke="#ffe0a2"/>
  <path d="M-10-26H5V-16H-10Z" fill="#fff4cc" stroke-width="1.2"/>
  <path d="M-10-26l7 6 8-6" fill="none" stroke-width="1.2"/>
  <path d="M-18-23h1m28 6h1m-30 3h1m28-9h1" stroke-linecap="round" stroke-width="2.5"/>
  <g class="post-fahne">
    <path d="M21-28L20-75" stroke-width="4.3" stroke-linecap="round"/>
    <path d="M21-72L41-76L37-67L42-59L21-56Z" fill="#eb4d41"/>
    <path d="M24-69l11-2" stroke="#ffb693" stroke-width="2.4" stroke-linecap="round"/>
  </g>
  <circle cx="21" cy="-28" r="3.4" fill="#fdd657"/>
</g>`;

const BRIEF = `<g class="post-papier" stroke="#875337" stroke-linejoin="round">
  <g class="post-falte post-links">
    <path d="M-56-19H-18V19H-55Z" fill="#fff8d8" stroke-width="2"/>
    <path d="M-48-7l12-1 9 1m-21 7 9 1 11-1m-15 9 11-1" fill="none" stroke="#bd8464" stroke-width="2" stroke-linecap="round"/>
  </g>
  <g class="post-falte post-mitte">
    <path d="M-18-19H18V19H-18Z" fill="#f2d89e" stroke-width="2"/>
    <path d="M-10-9L9-8m-19 7L4 0M-9 7L10 6" fill="none" stroke="#bd8464" stroke-width="2" stroke-linecap="round"/>
  </g>
  <g class="post-falte post-rechts">
    <path d="M18-19H55L56 19H18Z" fill="#fff8d8" stroke-width="2"/>
    <g transform="translate(34 -1) scale(.89)" stroke="none">${PFOTENSIEGEL}</g>
  </g>
  ${KRITZELEI}
</g>`;

// In Pika-Einheiten, gespiegelt, wenn Pino von links gekommen ist.
// Die beiden leeren Gruppen nehmen die echten Vorderpfoten auf.
export const BRIEFKASTEN = `<svg viewBox="0 0 240 140" aria-hidden="true"><g transform="translate(120 120)">
  ${KASTEN}
  <g class="post-umschlag" stroke="#7b4830" stroke-linejoin="round" stroke-width="1.8">
    <path d="M-12-8H12V8H-12Z" fill="#fff5ce"/>
    <path d="M-12-8L0 1L12-8" fill="#ffe5ab"/>
    <circle cy="1" r="3" fill="#e75340" stroke="none"/>
  </g>
  <g class="post-halt">
    ${BRIEF}
    <g fill="#ecdcc6" stroke="#5a4030" stroke-width="1.6">
      <g class="post-pika"><g class="post-griff-p" transform="translate(-97 -90.5)"></g></g>
      <g class="post-pino"><g class="post-griff-f" transform="translate(-97 -90.5)"></g></g>
    </g>
  </g>
</g></svg>`;
