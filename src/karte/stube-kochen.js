// Der Bau von innen, Station Kochen (seit 0.51): Erst holt er die Zutaten. Wie echte Pikas pflückt er draußen eine
// bis drei Blüten, trägt sie im Maul in den Bau und wirft sie am Ofen in den Topf. Dann rührt er, probiert, findet
// es zu heiß, würzt nach. Am Ende ist die Suppe der Jahreszeit fertig. Sie ändert keine Werte: Satt macht ihn das
// Füttern. Die gepflückten Blumen fehlen auf der Wiese dieses Geräts, bis sie nachwachsen (wie beim Knabbern).

import { rnd, pick } from '../logik/hilfen.js';
import { calmMotion } from '../logik/bewegung-reduzieren.js';
import { roomSoup } from '../logik/stube.js';

// Zutaten pflücken: höchstens so viele Blüten, und nur gleich zu Beginn des Zeitfensters (ms seit dessen Beginn). Wer
// später dazukommt oder nach dem Füttern weiterkocht, geht ohne Umweg hinein.
const COOK_PICK = { max: 3, bis: 12000 };

// Haltungen des Pikas, die zu dieser Station gehören: _cleanup nimmt sie ihm (über _roomTidy) wieder ab
export const COOK_CLS = ['cooking'];

export class StubeKochen {
  // Draußen Blüten für die Suppe pflücken (eine bis drei, aus der festen Zahl des Fensters; nie mehr, als da sind).
  // → ihre Farben, in der Reihenfolge des Pflückens. Leer, wenn er nicht pflückt: Er ist schon im Raum, steigt mitten
  // ins Fenster ein, das Fenster läuft schon länger, es ist Unwetter, es liegt Schnee oder es steht keine Blume da.
  async _cookPick(S) {
    const wx = this._wx;
    if (this._roomOn || this._jumpIn(S) || wx.shelter || wx.snowcover || !this._flowers.length
      || this._planNow() - S.start > COOK_PICK.bis) return [];
    // Sitzt er gerade im Bau, kommt er für die Zutaten erst heraus
    if (this._inside) await this._comeOut();
    const p = this._el.pika;
    const n = Math.min(this._flowers.length, 1 + Math.floor(S.r(6) * COOK_PICK.max));
    const farben = [];
    for (let i = 0; i < n; i++) {
      const f = this._nearestFlower();
      if (!f) break;
      await this._approach(f.xf * this._W, 1.3);
      await this._sniffPick(f);
      farben.push(f.color);
      this._mouthBunch(farben); // was er schon hat, bleibt im Maul: Das Sträußchen wächst
      p.classList.add('carry');
      if (i === 0) this._say(pick(['für die Suppe!', 'Zutaten!', 'mmh, die da!']), 1200);
      await this._wait(250);
    }
    return farben;
  }

  // Die Blüten aus dem Maul in den Topf: eine nach der anderen im Bogen, „plumps!“
  async _cookDrop(farben) {
    const p = this._el.pika;
    const G = this._roomG;
    const { pW, pH, gy } = this._g;
    const tx = this._roomPx(G.pot);
    const ty = this._Hs - this._H + this._roomPx(G.potY);
    // Geworfen wird in umgekehrter Folge: Die Blüte vorn im Maul (die erste) bleibt bis zuletzt, die anderen behalten
    // solange ihren Platz
    for (let i = farben.length - 1; i >= 0; i--) {
      const c = farben[i];
      this._mouthBunch(farben.slice(0, i + 1));
      await this._wait(i === farben.length - 1 ? 400 : 260);
      this._mouthBunch(farben.slice(0, i));
      if (!i) p.classList.remove('carry');
      if (!calmMotion()) {
        const x0 = this._x + this._dir * 0.4 * pW;
        const y0 = gy - pH * 0.335;
        const el = document.createElement('span');
        el.className = 'toss';
        el.innerHTML = `<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4.4" fill="${c}" stroke="rgba(0,0,0,.15)" stroke-width=".6"/>`
          + '<circle cx="5" cy="5" r="1.6" fill="#e0a032" opacity=".8"/></svg>';
        el.style.left = `${x0}px`;
        el.style.top = `${y0}px`;
        this._fxEl().appendChild(el);
        el.animate([
          { transform: 'translate(0, 0) rotate(0deg)' },
          { transform: `translate(${(tx - x0) * 0.5}px, ${Math.min(ty - y0, 0) - pH * 0.3}px) rotate(200deg)`, offset: 0.5 },
          { transform: `translate(${tx - x0}px, ${ty - y0}px) rotate(360deg) scale(.7)` },
        ], { duration: 460, easing: 'ease-in-out', fill: 'forwards' });
        setTimeout(() => el.remove(), 480);
        await this._wait(460);
      }
      this._peep(tx, ty - 4, i ? 'plumps' : 'plumps!', true);
    }
    await this._wait(500);
  }

  async _cook() {
    const S = this._slotFor('cook');
    const p = this._el.pika;
    const farben = await this._cookPick(S);
    await this._roomIn(S);
    // (durch die Tür getragen: Im Bau sieht man ihn nicht, das Maul bleibt, wie es ist)
    await this._roomGo('cook', S);
    if (farben.length) await this._cookDrop(farben);
    p.classList.add('cooking');
    this._roomTool('cook');
    while (this._planNow() < S.end) {
      await this._waitMax(rnd(2600, 5200), S.end);
      if (this._planNow() >= S.end) break;
      const r = Math.random();
      if (r < 0.34) {
        // probieren: der Löffel geht zum Maul
        this._roomTool('cook', 'taste');
        await this._wait(650);
        if (Math.random() < 0.3) {
          // Erst den Löffel im Topf abstellen, dann erschrocken hochhüpfen.
          this._roomTool('cook', 'heiss');
          await this._wait(380);
          this._say('heiß!', 900);
          if (!calmMotion()) this._jump('hop1');
          this._mimik('sad', 900);
        } else {
          p.classList.add('lick');
          this._say(pick(['mmh!', 'lecker!', 'noch etwas Salz', 'fast!']), 1100);
        }
        await this._wait(1100);
        p.classList.remove('lick');
        this._roomTool('cook');
      } else if (r < 0.5) {
        // schnuppert am Dampf
        this._noseWiggle();
        p.classList.add('look-up');
        await this._wait(rnd(900, 1400));
        p.classList.remove('look-up');
      } else if (r < 0.62) {
        this._say(pick(['rühr, rühr', 'blubb', 'la-la ♪']), 1100);
      } else if (r < 0.7) this._twitch();
    }
    this._roomTool(null);
    p.classList.remove('cooking');
    const mo = (new Date(this._festNow()).getMonth() + (this._viewN() ? 6 : 0)) % 12;
    this._mimik('proud', 1400);
    this._say(`${roomSoup(mo).name}!`, 1500);
    await this._wait(1500);
  }
}
