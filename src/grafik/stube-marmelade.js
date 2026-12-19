// Koordinaten im Ofen. Die Blütengläser bleiben auf ihrem eigenen Brett.
// Unter dem Ofenrohr ist links vom Topf Platz für ein Glas Marmelade.
import { BEERE } from './freunde.js';
import { marmeladenglas } from './fruehstueck.js';

export const ST_MARMELADE = `
  <g class="st-erdbeeren">
    <g transform="translate(37 162) rotate(-23) scale(.52) translate(-12 -12)">${BEERE}</g>
    <g transform="translate(48 162) rotate(19) scale(.48) translate(-12 -12)">${BEERE}</g>
    <path d="M32 167Q36 164 40 167Q45 164 54 167Q45 171 32 167" fill="#dc3048"/>
    <path d="M36 167H38M44 168H49" fill="none" stroke="#ffbaa4" stroke-width="1.3" stroke-linecap="round"/>
  </g>
  <g class="st-konfituere" transform="translate(14 180) scale(.5) translate(-50 -47)">
    ${marmeladenglas()}
  </g>`;
