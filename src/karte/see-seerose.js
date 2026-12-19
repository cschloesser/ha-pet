import { ausflugsTeil } from './ausfluege.js';
import { seerose } from '../grafik/see-seerose.js';

export class SeeSeerose {
  async _seeSeerose(s) {
    const { platz, pw, spiegel, u, jahreszeit } = s.g;
    const P = this._el.pika.classList;
    const B = s.bild.classList;
    // Das Blatt liegt an derselben Stelle wie der Wellenkamm, wenn das
    // Spiegelbild rechts vom Steg aufrecht aus dem Wasser schaut.
    const rose = s.seerose = ausflugsTeil(s.v, 'see-seerose', seerose(jahreszeit));
    rose.setAttribute('aria-hidden', 'true');
    rose.style.left = `${(platz + pw * .78) * u}px`;
    rose.style.bottom = `${(248 - spiegel - pw * .41) * u}px`;
    P.add('see-schaut');
    await this._wait(670);
    P.add('see-kopf');
    this._say('Wo bin ich?', 1400);
    await this._wait(840);
    B.add('see-duckt', 'see-lugt');
    rose.classList.add('bebt');
    await this._wait(500);
    B.remove('see-fehlt', 'see-duckt');
    await this._wait(720);
    P.remove('see-kopf');
    P.add('see-staunt');
    B.add('see-zwinkert');
    rose.classList.remove('bebt');
    await this._wait(380);
    B.remove('see-zwinkert');
    B.add('see-lacht');
    P.remove('see-staunt');
    this._say('Da bin ich!', 1450);
    await this._wait(830);

    // Erst ganz abtauchen. Die Drehung zurück unter den Steg bleibt so
    // auch bei einem schmalen Bildschirm hinter der Wasserlinie verborgen.
    B.remove('see-lacht');
    B.add('see-duckt');
    rose.classList.add('bebt');
    await this._wait(570);
    B.remove('see-lugt');
    B.add('see-schaut');
    await this._wait(310);
    B.remove('see-duckt');
    rose.classList.add('versinkt');
    await this._wait(930);
    rose.remove();
    s.seerose = null;
  }

  _seeSeeroseEnde(s) {
    s.seerose?.remove();
    s.seerose = null;
    this._el.pika.classList.remove('see-schaut', 'see-kopf', 'see-staunt');
    s.bild?.classList.remove('see-fehlt', 'see-duckt', 'see-lugt', 'see-zwinkert', 'see-lacht', 'see-schaut');
  }
}
