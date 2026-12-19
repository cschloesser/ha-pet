import { spiegelPika } from './pika.js';

// Der vordere Wellenkamm liegt vor dem Bauch. In der Mitte ist er etwas
// tiefer als an den Seiten, damit die Wasserlinie dem Körper folgt.
export const SEE_SAUM = `<svg viewBox="0 0 120 22" aria-hidden="true" fill="none" stroke-linecap="round">
  <ellipse cx="57" cy="12" rx="50" ry="7" fill="#227c85" opacity=".28"/>
  <path d="M6 9Q14 5 24 9Q36 12 45 9Q50 7 62 10Q83 14 92 8Q104 6 115 10Q105 18 62 16Q12 17 6 9Z" fill="#69c3c4"/>
  <path d="M7 9Q15 6 22 9Q30 12 41 10M46 9Q52 7 62 10Q80 13 92 9Q103 6 113 10" stroke="#ebffef" stroke-width="1.8"/>
  <path d="M14 15Q29 19 46 17M77 17Q91 19 104 15M64 14h6" stroke="#aff7e7" stroke-width="1.4"/>
  <path d="M4 13h6M111 14h7" stroke="#e0fff8" stroke-width="1.5"/>
</svg>`;

// Kopf, Ohren, Fell, Brille und Mützen kommen direkt aus dem Original.
// Die inneren Hüllen übernehmen auch Pikas Laufrichtung und seine Schritte.
export const seeFigur = () => `<div class="flip"><div class="jump"><div class="hop"><div class="br">
  ${spiegelPika()}
</div></div></div></div>`;
