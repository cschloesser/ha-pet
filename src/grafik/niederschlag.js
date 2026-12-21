// Ein deterministisches Muster je Geschwindigkeit. Gerundet wird vor der
// Ausgabe, damit Intensitätswechsel und beide Zeichenwege deckungsgleich sind.
import { seeded } from '../logik/hilfen.js';

export const NIEDERSCHLAG = {
  flocke: '#fff', tropfen: ['rgba(255, 255, 255, 0)', 'rgba(215, 232, 255, .85)'],
  breite: 1.5, hoehe: .08,
};

export function fallEbenen(kind, n, t) {
  const schnee = kind === 's';
  const k = schnee ? 2 : 1;
  const u = (i, j, a, b) => a + seeded(k, i, j) * (b - a);
  // Dauer einer Runde (1,2 Kartenhöhen) in Sekunden
  const dauern = schnee ? [8.6, 7.1, 5.7] : [0.65, 0.53, 0.44];
  return dauern.map((dauer, l) => {
    const pendel = schnee ? [7.7, 6.3, 5.3][l] : 0;
    const teilchen = [];
    for (let i = l; i < n; i += dauern.length) {
      const y = u(i, 0, 0, 50);
      teilchen.push({
        x: u(i, 1, 0, 100).toFixed(1), y: y.toFixed(1), y2: (y + 50).toFixed(1),
        deckkraft: (schnee ? u(i, 2, .6, 1) : u(i, 2, .45, .95)).toFixed(2),
        groesse: schnee ? u(i, 3, 2.5, 5).toFixed(1) : null,
      });
    }
    return {
      dauer, phase: (-((t + seeded(k, l) * dauer) % dauer)).toFixed(2),
      pendel, versatz: pendel && (-(t % pendel)).toFixed(2), teilchen,
    };
  });
}

// Das Muster steht zweimal übereinander. Beide Kopien fallen in einer einzigen
// Ebene, Schnee hat zusätzlich die seitlich schaukelnde Hülle.
export function fallHtml(kind, ebenen, mitTeilchen = true) {
  return ebenen.map(({ dauer, phase, pendel, versatz, teilchen }) => {
    let h = '';
    if (mitTeilchen) for (const { x, y, y2, deckkraft, groesse } of teilchen) {
      const mass = groesse ? `width:${groesse}px;height:${groesse}px;` : '';
      const stil = `left:${x}%;${mass}opacity:${deckkraft}`;
      h += `<i class="${kind}" style="top:${y}%;${stil}"></i><i class="${kind}" style="top:${y2}%;${stil}"></i>`;
    }
    const muster = `<div class="pm">${h}</div>`;
    const innen = pendel ? `<div class="pw" style="--pw:${pendel}s;animation-delay:${versatz}s">${muster}</div>` : muster;
    return `<div class="pl" style="--pd:${dauer}s;animation-delay:${phase}s">${innen}</div>`;
  }).join('');
}
