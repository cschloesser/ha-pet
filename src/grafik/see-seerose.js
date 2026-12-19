// Der breite Blattrand verdeckt die Wasserlinie. Die Blüte sitzt rechts
// davon, sodass die Augen und die Nase links neben ihr zu sehen sind.
export const seerose = (jahreszeit) => {
  const [rand, schatten, licht] = {
    spring: ['#aa547b', '#ec91b7', '#fff2f8'],
    summer: ['#b55576', '#f694ac', '#fff4ea'],
    autumn: ['#ad6545', '#ffad6e', '#fff0d9'],
    winter: ['#686691', '#b6b6e4', '#fafbff'],
  }[jahreszeit] || ['#b55576', '#f694ac', '#fff4ea'];
  return `<svg viewBox="-60 -34 120 68" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="1" cy="5" rx="45" ry="7" fill="#26696b" opacity=".48"/>
    <g class="seerosen-wasser" stroke="#e0fff3" stroke-width="1.8" fill="none">
      <path d="M-55 0Q-48 -6 -37 -5M-50 7Q-34 13 -15 12M-6 13H7M26 12Q58 9 54 2"/>
      <path d="M-42 14Q-31 16 -18 16M14 16Q30 16 40 14" opacity=".67"/>
    </g>
    <g class="seerosen-blatt">
      <path d="M-14 3L-47 -1C-45 -16 44 -15 46 -1Q46 10 5 10Q-36 11 -44 4Z"
        fill="#60954d" stroke="#326452" stroke-width="1.85"/>
      <path d="M-43 -2Q-22 -13 26 -6Q9 -5 -13 1Z M-35 5L-9 4L-1 8Q-28 8 -35 5Z" fill="#a5c954"/>
      <path d="M-34 -4Q-24 -7 -12 -7M-2 2L5 7M-9 -4L-2 0" fill="none" stroke="#dae787" stroke-width="1.7"/>
      <ellipse cx="-24" cy="-2" rx="3.3" ry="2.1" fill="#cbfbec" stroke="#568478"/>
      <path d="M-25 -3h1M-16 -4h.3" stroke="#fff" stroke-width="1.8"/>
      <g transform="translate(20 2)" stroke="${rand}" stroke-width="1.4">
        <ellipse cy="1" rx="19" ry="3" fill="#2f653d" stroke="none" opacity=".65"/>
        <path d="M0 -1Q-15 -4 -16 -22Q-7 -20 0 -12Q6 -21 16 -22Q17 -8 0 -1Z" fill="${schatten}"/>
        <path d="M0 -2Q-13 -13 0 -30Q13 -15 0 -2Z" fill="${licht}"/>
        <path d="M0 -1Q-18 -1 -21 -16Q-11 -16 -5 -9L0 -16L5 -9Q13 -17 22 -16Q17 0 0 -1Z" fill="${licht}"/>
        <ellipse cy="-7" rx="7" ry="4.6" fill="#ffcd5d" stroke="#ca782e"/>
        <path d="M-20 -7Q-11 -11 0 -3Q8 -11 19 -7Q12 2 0 2T-20 -7Z" fill="${schatten}"/>
        <path d="M-3 -8L0 -9M9 -5L13 -6" stroke="#fff0b0" stroke-width="2.1"/>
      </g>
    </g>
  </svg>`;
};
