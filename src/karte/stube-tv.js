// Der Bau von innen, Fernsehen (seit 0.51): Wo es den Raum gibt (Areal Erdhügel), sieht er dort fern statt mit dem
// Rücken zu uns im Eingang: auf einem Kissen, der Fernseher steht auf dem Brett über der Tür. Was er dabei tut, ist
// dasselbe wie im Eingang (kichern, zucken, kurz zu uns schauen). Auswahl, Dauer und Schlüssel im Plan (tv) sind
// unverändert: Für die anderen Geräte ist es dieselbe Beschäftigung.

import { rnd, pick } from '../logik/hilfen.js';
import { calmMotion } from '../logik/bewegung-reduzieren.js';

// Haltungen des Pikas, die zu dieser Station gehören: _cleanup nimmt sie ihm (über _roomTidy) wieder ab
export const TV_CLS = ['tvsit'];

export class StubeTv {
  async _tvRoom() {
    const S = this._slotFor('tv');
    const p = this._el.pika;
    await this._roomIn(S);
    await this._roomGo('tv', S);
    p.classList.add('tvsit', 'look-up');
    this._roomTool('tv');
    if (!this._roomJump) {
      // einschalten
      await this._wait(500);
      this._peep(this._roomPx(this._roomG.tv[0]), this._Hs - this._H + this._roomPx(this._roomG.tv[1] - 12), 'klick', true);
    }
    this._roomTool('tv', 'an');
    this._tvOn(true);
    while (this._planNow() < S.end) {
      await this._waitMax(rnd(2500, 6000), S.end);
      if (this._planNow() >= S.end) break;
      const r = Math.random();
      if (r < 0.25) this._say(pick(['hihi', 'hihi!', 'ohh!', 'hihihi']), 1100);
      else if (r < 0.45) this._twitch();
      else if (r < 0.57) {
        // schaut kurz zu uns herüber
        p.classList.remove('look-up');
        this._cls('tilt', 1400);
        if (Math.random() < 0.5) this._say(pick(['mip?', 'iiep!']), 900);
        await this._wait(rnd(1400, 2400));
        p.classList.add('look-up');
      } else if (r < 0.65 && !calmMotion()) {
        this._jump('hop1');
        this._say('!', 800);
      }
    }
    // ausschalten, aufstehen
    this._tvOn(false);
    this._roomTool('tv');
    p.classList.remove('look-up');
    await this._wait(500);
    this._roomTool(null);
    p.classList.remove('tvsit');
  }
}
