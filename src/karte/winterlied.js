// Ein Atemduett mit dem Rotkehlchen. Ein gewöhnlicher Vogelbesuch liefert
// Sitzplatz, Frist und Tippziel. Ohne freien Pika zwitschert der Vogel wie bisher.
import { clamp } from '../logik/hilfen.js';
import { frostTag } from '../logik/besucher.js';
import { calmMotion } from '../logik/bewegung-reduzieren.js';
import { atemTon } from '../grafik/winterlied.js';

export class Winterlied {
  _liedFrei(b) {
    return !!b && b === this._bird && b.sitting && !b.scared && b.liedBis - Date.now() >= 18000
      && !b.gesungen && frostTag(this._wx, this._dbgElev ?? this._elev)
      && !this._asleep && !this._inside && !this._roomOn && !this._fr && !this._gb && !this._igel && !this._foods.length;
  }

  _liedTipp(b) {
    const s = this._lied;
    if (!s || s.b !== b) return false; // wie sonst davonfliegen
    if (!s.schluss && !s.zugabe && !this._away()) {
      s.zugabe = true;
      this._liedZu(s);
      b.el.classList.add('zugabe');
      if (!s.ruhig) this._twitch();
    }
    return true;
  }

  _liedZu(s) {
    s.taste.tabIndex = -1;
    s.taste.setAttribute('aria-disabled', 'true');
    s.taste.setAttribute('aria-label', 'Rotkehlchen singt mit Pika');
  }

  _liedAus() {
    const s = this._lied;
    if (!s) return;
    this._lied = null;
    s.el.remove();
    s.b.el.classList.remove('singt', 'zugabe');
    s.taste.setAttribute('aria-label', 'Rotkehlchen');
    s.taste.removeAttribute('aria-disabled');
    s.taste.tabIndex = 0;
    this._el.pika.classList.remove('tilt', 'calling', 'look-up');
  }

  // Abwechselnd aus dem Schnabel und aus dem Mäulchen, dann treffen
  // sich die beiden kleinen Wölkchen über der Mitte zwischen den Sängern.
  _liedTon(s, art, von, bis, dauer) {
    const el = document.createElement('span');
    const zusammen = art === 'eis' || art === 'beide';
    el.className = 'winterton' + (zusammen ? ' akkord' : '');
    const w = clamp(this._H * .15, 26, 48) * (zusammen ? 1.24 : 1);
    el.style.cssText = `left:${von.x}px;top:${von.y}px;--ton:${w}px;--dauer:${dauer}ms;`
      + `--tx:${bis.x - von.x}px;--ty:${bis.y - von.y}px`;
    el.innerHTML = atemTon(art);
    s.el.appendChild(el);
  }

  async _winterLied() {
    // In der Vorschau den Vogel erst mit der sichtbaren Karte starten.
    // Beim Scrollen zur Szene stand eine Karte gerade noch außerhalb.
    if (this._forced && this._dbgLied) {
      this._startCritters();
      this._visit('bird', this._critId, true, this._dbgLied);
      this._dbgLied = null;
    }
    const b = this._bird;
    if (this._forced && b && !b.sitting) await this._wait(2200);
    if (!this._liedFrei(b)) return;
    b.gesungen = true;
    if (b.termin != null) this._liedZuletzt = b.termin;
    const s = this._lied = {
      b, ruhig: calmMotion(), el: document.createElement('div'), taste: b.el.querySelector('.bw'),
    };
    const p = this._el.pika.classList;
    const { pW, pH, gy } = this._g;
    try {
      s.el.setAttribute('aria-hidden', 'true');
      this._el.fx.appendChild(s.el);
      s.taste.setAttribute('aria-label', 'Rotkehlchen um eine Zugabe bitten');
      const x = b.x - 1.16 * pW;
      await this._walkTo(x, Math.max(1, Math.abs(x - this._x) / (pW * 2.45)), true);
      this._face(1);
      this._birdFace(b, -1);
      p.add('look-up');
      await this._wait(520);
      const mund = { x: this._x + .35 * pW, y: gy - .39 * pH };
      const schnabel = { x: b.x - .047 * this._H, y: b.y - .057 * this._H };
      const mitte = (mund.x + schnabel.x) / 2;
      const ton = { x: mitte, y: Math.min(mund.y, schnabel.y) - .17 * this._H };
      for (let i = 0; i < 2; i++) {
        const weiter = i ? .8 : .48;
        const ziel = (von) => ({ x: von.x + (mitte - von.x) * weiter, y: ton.y });
        b.el.classList.add('singt');
        this._liedTon(s, 'vogel', schnabel, ziel(schnabel), 1850);
        await this._wait(850);
        b.el.classList.remove('singt');
        if (!s.ruhig) this._twitch();
        await this._wait(1050);
        s.el.replaceChildren();
        if (!s.ruhig) p.add('calling');
        this._liedTon(s, 'pika', mund, ziel(mund), 1850);
        await this._wait(650);
        p.remove('calling');
        await this._wait(1350);
        s.el.replaceChildren();
        await this._wait(360);
      }
      s.schluss = true;
      this._liedZu(s);
      b.el.classList.add('singt');
      if (!s.ruhig) {
        p.add('calling');
        this._liedTon(s, 'vogel', schnabel, ton, 1490);
        this._liedTon(s, 'pika', mund, ton, 1490);
        await this._wait(1270);
        s.el.replaceChildren();
      }
      this._liedTon(s, s.zugabe ? 'eis' : 'beide', ton, ton, 2650);
      b.el.classList.remove('singt');
      p.remove('calling');
      const frost = s.zugabe && !s.ruhig ? 940 : 0;
      if (frost) await this._wait(frost);
      if (s.zugabe) this._mimik('awe');
      else p.add('tilt');
      await this._wait(2650 - frost);
      p.remove('tilt', 'look-up');
      s.el.replaceChildren();
      this._mimik(null);
      p.add('happy');
      await this._wait(1050);
      p.remove('happy');
    } finally {
      if (this._lied === s) this._liedAus();
    }
  }
}
