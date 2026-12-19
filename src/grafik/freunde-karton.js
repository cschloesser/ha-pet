// Vorder- und Rückwand umschließen die Figur aus der Wiese.
// Nur die Pfötchen liegen auf der vorderen Klappe.
const rahmen = `<svg viewBox="0 0 120 94" aria-hidden="true" fill="none" stroke="#67432e" stroke-width="1.8"
  stroke-linecap="round" stroke-linejoin="round">`;

export const KARTON_HINTEN = `${rahmen}
  <ellipse cx="60" cy="86" rx="43" ry="5" fill="#39240f" opacity=".22" stroke="none"/>
  <g class="karton-pappe">
    <path d="M25 47L33 31H87L95 47Z" fill="#875030"/>
    <path d="M33 31L29 21 91 21 87 31Z" fill="#df9e59"/>
    <path d="M25 47L33 31 16 24 6 38Z M95 47L87 31 104 24 114 38Z" fill="#ffc77e"/>
  </g>
</svg>`;

export const KARTON_VORN = `${rahmen}
  <g class="karton-pappe">
    <path d="M25 46H95L92 86H28Z" fill="#da9452"/>
    <path d="M27 50H93L87 69H33Z" fill="#b46b3a" stroke="none"/>
    <path d="M25 46H95L88 65H32Z" fill="#f6bb75"/>
    <path d="M27 48H93" stroke="#ffdfa2" stroke-width="2.5"/>
    <path d="M56 66H64V85H56Z" fill="#ffe1a3" stroke="none"/>
    <g transform="translate(78 71) rotate(-12)">
      <rect x="-11" y="-10" width="22" height="20" rx="2" fill="#fff3cd" stroke-width="1.2"/>
      <g fill="#bc563b" stroke="none">
        <path d="M-5 4Q-4 -1 0 -1T5 4Q5 7 0 5Q-5 7 -5 4Z"/>
        <circle cx="-5.5" cy="-2" r="1.9"/><circle cy="-5" r="2.2"/><circle cx="5.5" cy="-2" r="1.9"/>
      </g>
    </g>
    <path d="M34 73H46M34 78H42" stroke="#93532f" stroke-width="2.7"/>
    <g class="karton-pfoetchen" fill="#fbd2a0" transform="translate(60 46) scale(.8) translate(-60 -46)">
      <path d="M35 47Q35 41 42 41T49 47Q49 52 42 52T35 47Z M71 47Q71 41 78 41T85 47Q85 52 78 52T71 47Z"/>
      <path d="M40 49V51M44 49V51M76 49V51M80 49V51" stroke-width="1.3"/>
    </g>
  </g>
  <path class="karton-klopf" d="M18 59L8 54M18 66L6 68M102 59L112 54M102 66L114 68"
    stroke="#fff5a8" stroke-width="4"/>
</svg>`;
