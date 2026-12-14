// Ein Atemwölkchen mit einer Note. Zwei Töne ergeben eine kleine Melodie,
// bei einer Zugabe friert die letzte Wolke zu einem Stern aus Eis.
const atemTon = (art) => {
  const blau = '#36768a';
  const rost = '#b34f2c';
  const note = (x, y, farbe, fahne = false) => `<g transform="translate(${x} ${y})" fill="${farbe}">
    <ellipse rx="3.7" ry="2.8" transform="rotate(-24)"/>
    <path d="M1.5 0v-13h2v13Z"/>
    ${fahne ? '<path d="M1.5 -13q8 1 7 8-2 -4 -7 -3Z"/>' : ''}
  </g>`;
  const paar = `${note(15, 23, rost)}${note(25, 21, blau)}
    <path d="M16.5 10 28.5 8v3l-12 2Z" fill="#775961"/>`;
  const ton = art === 'eis' ? `<g class="vor-frost">${paar}</g>
    <g class="eisblume" stroke="${blau}" stroke-width="1.7" stroke-linecap="round" fill="none">
      ${[0, 60, 120].map((r) => `<path transform="rotate(${r} 21 17)" d="M21 7v20 M18 10l3 3 3-3 M18 24l3-3 3 3"/>`).join('')}
      <circle cx="21" cy="17" r="2.4" fill="#c6eef7"/></g>`
    : art === 'beide' ? paar : note(18, 23, art === 'vogel' ? blau : rost, true);
  return `<svg viewBox="0 0 42 35" aria-hidden="true">
    <path d="M10 28Q0 24 6 16Q4 8 14 8Q20 -1 28 7Q37 6 36 15Q43 23 32 27Q27 34 21 30Q13 34 10 28Z"
      fill="#fff" fill-opacity=".92" stroke="#90b5c5" stroke-width="1.2"/>
    ${ton}
  </svg>`;
};

export { atemTon };
