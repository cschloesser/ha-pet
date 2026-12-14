// Zwei helle Reflexe machen die Tropfen auch vor dem Abendhimmel lesbar.
const perle = (d, innen) => `<path d="${d}" stroke="#315979" stroke-width=".95" fill="#79c4e7" fill-opacity=".92" stroke-linejoin="round"/>
  <path d="${innen}" fill="none" stroke="#fff" stroke-width="1.25" stroke-linecap="round"/>
  <circle cx="1.35" cy="1.15" r=".65" fill="#eaffff"/>`;
const tropfen = perle('M0-5C-1.6-3-3.4-.9-3.4.8A3.4 3.4 0 0 0 3.4.8C3.4-.9 1.6-3 0-5Z', 'M-1.9.4q0-1.2 1.65-3');
const herz = perle('M0 4Q-4.9.8-4.9-1.7C-4.9-4.8-1.5-5.3 0-3.1C1.5-5.3 4.9-4.8 4.9-1.7Q4.9.8 0 4Z', 'M-3.4-1.4q-.1-1.7 1.6-1.6');
const regenscheibe = `<svg viewBox="0 0 36 36" aria-hidden="true">
  <circle cx="18" cy="18" r="18" fill="#3e6680" opacity=".22"/>
  <path d="M5 11 Q9 4 15 4" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="1.3" stroke-linecap="round"/>
  <circle class="rg-welle" cx="18" cy="18" r="13" stroke="#fff7c0" stroke-width="1.4" fill="none"/>
  <g class="rg-a">${tropfen}</g><g class="rg-b">${tropfen}</g>
  <g class="rg-eins">${tropfen}</g><g class="rg-herz">${herz}</g>
</svg>`;

export { regenscheibe };
