// Dasselbe Blatt liegt vor den beiden und wird zum Spritzschutz. Der Stiel
// endet unten links an Pikas Pfote. Die Figur spiegelt das ganze Blatt mit.
export const SCHUTZBLATT = `<svg viewBox="0 0 56 84" aria-hidden="true">
  <path d="M7 79Q18 68 23 48" stroke="#394c22" stroke-width="5.6" stroke-linecap="round" fill="none"/>
  <path d="M7 79Q18 68 23 48" stroke="#a3c648" stroke-width="2.6" stroke-linecap="round" fill="none"/>
  <path d="M18 64C4 59 0 47 5 35Q8 36 10 36C7 28 14 17 24 13L23 18Q34 7 47 3Q44 12 49 23Q51 31 48 36L53 33C54 51 39 68 18 64Z"
        fill="#96cc4c" stroke="#38542b" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M45 8C43 23 55 27 44 42L51 38C48 51 38 63 18 63Q21 39 45 8Z" fill="#56a94b"/>
  <path d="M16 66Q24 35 44 10M21 51Q17 46 12 43M21 52Q34 47 42 40M28 37L21 28M30 33L42 26"
        fill="none" stroke="#e1f58a" stroke-linecap="round" stroke-width="2.6"/>
  <g stroke="#337e91" stroke-width="1.2" fill="#94e9f4">
    <circle cx="37" cy="48" r="5.4"/><circle cx="16" cy="36" r="3.1"/>
  </g>
  <path d="M34 47Q35 45 37 45M15 35h.5" stroke="white" fill="none" stroke-linecap="round" stroke-width="2.2"/>
</svg>`;

const tropfen = (x, y, s, laeuft = false) => `<g transform="translate(${x} ${y}) scale(${s})">
  <g${laeuft ? ' class="rufus-rinnt"' : ''}>
    <path d="M0 -6C-1 -3 -4 -1 -4 1A4 4 0 0 0 4 1C4 -1 1 -3 0 -6Z" fill="#7edaf4" stroke="#377caa" stroke-width="1.1"/>
    <path d="M-1.6 -.4Q-2 1 -1.2 1.4" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
  </g>
</g>`;

// Auf der Ebene, die mit dem Fell atmet und sich mit dem Kopf dreht.
// Kopf, Ohren und Rücken haben bei den beiden unterschiedliche Konturen.
export const NASSES_FELL = (hund) => `<svg viewBox="0 0 120 100" aria-hidden="true">
  <path d="M23 52Q26 47 34 47M37 42Q42 40 46 40M49 66Q51 70 54 67M64 29Q68 26 71 28"
        fill="none" stroke="#7abfcf" stroke-linecap="round" stroke-width="2.2"/>
  ${tropfen(24, 66, 1, true)}${tropfen(44, 49, .85)}${tropfen(62, 42, .8)}
  ${hund ? tropfen(110, 40, 1.17, true) + tropfen(77, 58, 1) + tropfen(90, 29, .9)
    : tropfen(78, 35, .9) + tropfen(105, 49, .9, true) + tropfen(90, 60, .75)}
</svg>`;
