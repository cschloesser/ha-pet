// Ein Klopfspiel am Waldrand. Ohne Tipp lernt Pika den Ruf des Spechts.
// Klopft jemand mit, tauschen sie die Rollen und der Specht lernt von Pika.
import { WALD_RUF, WALD_ANTWORT } from '../logik/wald.js';
import { waldHinten, waldVorn } from '../grafik/wald.js';
import { ausflugsTeil } from './ausfluege.js';

const HALTUNGEN = ['wald-horcht', 'wald-kopf', 'wald-pfote', 'wald-klopft', 'wald-freut'];

export class Wald {
  async _waldAusflug() {
    await this._aufAusflug('wald', {
      aufbauen: (s) => {
        s.h.innerHTML = waldHinten(s.g);
        s.v.innerHTML = waldVorn(s.g);
        s.laut = ausflugsTeil(s.v, 'wald-laut');
        s.laut.setAttribute('aria-hidden', 'true');
        s.laut.style.left = `${(s.g.stamm + 31) * s.g.u}px`;
      },
      spielen: (s) => this._waldSpiel(s),
      ende: () => this._el.pika.classList.remove(...HALTUNGEN),
    });
  }

  // Der native Knopf umfasst auch den Specht. Die Bilder selbst bekommen
  // keine Listener, die üblichen Gesten am Pika bleiben erreichbar.
  _waldTaste(s) {
    const { stamm, u } = s.g;
    const taste = this._ausflugTaste(s, 'wald-stamm', 'An den Baum klopfen und Pika einen eigenen Rhythmus spielen lassen', () => {
      s.h.classList.remove('wald-bereit');
      s.h.classList.add('stamm-antwort');
    });
    Object.assign(taste.style, {
      left: `${(stamm - 48) * u}px`, bottom: `${58 * u}px`,
      width: `${120 * u}px`, height: `${142 * u}px`,
    });
    s.h.classList.add('wald-bereit');
  }

  // Jede Bewegung und der dazugehörige Schriftzug hängen am selben Schlag.
  // Am Schluss fallen Schnabel und Pfote kurz zusammen.
  async _waldTakt(s, wer, takt) {
    const pika = wer !== 'specht';
    const specht = wer !== 'pika';
    const P = this._el.pika.classList;
    s.laut.style.bottom = `${(specht ? 171 : 123) * s.g.u}px`;
    for (const [i, pause] of takt.entries()) {
      if (specht) s.h.classList.add('specht-klopft');
      if (pika) {
        P.add('wald-klopft');
        s.h.classList.add('stamm-klopft');
      }
      s.laut.textContent = i === takt.length - 1 ? 'tok!' : 'tok';
      s.laut.classList.add('klang');
      await this._wait(155);
      P.remove('wald-klopft');
      s.h.classList.remove('specht-klopft', 'stamm-klopft');
      s.laut.classList.remove('klang');
      await this._wait(pause - 155);
    }
  }

  async _waldSpiel(s) {
    const P = this._el.pika.classList;
    const { halt, platz, u } = s.g;
    await this._ausflugGang(halt * u);
    this._face(1);
    P.add('wald-horcht');
    await this._waldTakt(s, 'specht', WALD_RUF);
    P.add('wald-kopf');
    this._say('Wer klopft da?', 1650);
    s.h.classList.add('specht-horcht');
    this._waldTaste(s);
    for (let ms = 0; ms < 6000 && !s.tipp; ms += 200) {
      if (ms === 1600) P.remove('wald-kopf');
      if (ms === 3000 && !s.ruhig) this._twitch();
      if (ms === 4200) P.add('wald-kopf');
      await this._wait(200);
    }
    this._ausflugTasteAus(s);
    s.h.classList.remove('wald-bereit');
    P.remove('wald-kopf');
    this._say(s.tipp ? 'Nochmal!' : 'Kann ich auch!', 1420);
    await this._wait(1550);
    s.h.classList.remove('stamm-antwort', 'specht-horcht');
    if (s.tipp) await this._waldTakt(s, 'specht', WALD_RUF);
    P.remove('wald-horcht');
    await this._ausflugGang(platz * u);
    P.add('wald-pfote');
    s.h.classList.add('specht-horcht');
    await this._wait(630);
    const antwort = s.tipp ? WALD_ANTWORT : WALD_RUF;
    await this._waldTakt(s, 'pika', antwort);
    s.h.classList.remove('specht-horcht');
    P.add('wald-horcht');
    await this._wait(690);
    await this._waldTakt(s, 'specht', antwort);
    await this._wait(620);
    await this._waldTakt(s, 'beide', [350, 520]);
    P.remove('wald-pfote');
    P.add('wald-freut');
    s.h.classList.add('specht-freut');
    await this._wait(1400);
    P.remove('wald-freut', 'wald-horcht');
    await this._ausflugGang(halt * u);
    this._face(1);
    P.add('wald-horcht');
    await this._wait(450);
    this._say('Tschüss, Specht!', 1460);
    await this._wait(1700);
    P.remove('wald-horcht');
  }
}
