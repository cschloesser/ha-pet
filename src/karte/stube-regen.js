// Ein stiller Moment zwischen zwei Beschäftigungen. Die Uhr entscheidet über die
// Gelegenheit, der Verlauf bleibt auf dieser Karte. Keine Änderung an den Helfern.
import { calmMotion } from '../logik/bewegung-reduzieren.js';
import { GLAS, regenFenster, tropfenBild } from '../logik/regenscheibe.js';
import { regenscheibe } from '../grafik/regenscheibe.js';
import { FEN_R, DY } from '../grafik/stube.js';

export class StubeRegen {
  _glasWetter() {
    const w = this._wx;
    return w.rain > 0 && !w.snow && !w.flash && !w.hail && !this._winL?.open;
  }

  _glasDran() {
    if (!this._roomPk || !this._roomAuf || !this._glasWetter() || this._greetDue || this._denkT
      || this._roomBye() || this._foods.some((f) => !f.wartet)) return false;
    const k = regenFenster(this._planNow());
    if (k == null || k === this._glasZuletzt || this._bildAlt()) return false;
    const fr = this._roomGast();
    return !fr || (fr.arrived && fr.greeted && !fr.leaving && fr.until - Date.now() > 27000);
  }

  _glasKlopf(s) {
    if (s !== this._glas || !this._roomPk || !this._roomAuf || this._away() || s.tipp != null) return;
    const zeit = s.zeit();
    if (zeit >= GLAS.frei) return;
    s.tipp = zeit;
    s.el.classList.add('klopf');
    this._glasZu(s.el);
    this._twitch();
  }

  _glasZu(el) {
    el.classList.add('fertig');
    el.tabIndex = -1;
    el.setAttribute('aria-disabled', 'true');
    el.blur();
  }

  _glasBild(s, t) {
    const b = tropfenBild(t, s.tipp, s.ruhig);
    const set = (el, [x, y], groesse) => {
      el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${groesse.toFixed(3)})`);
    };
    if (s.da !== b.da) {
      s.da = b.da;
      if (b.da) s.el.classList.remove('klopf');
      s.a.style.display = s.b.style.display = b.da ? 'none' : '';
      s.eins.style.display = b.da && !b.herz ? '' : 'none';
      s.herz.style.display = b.herz ? '' : 'none';
    }
    if (b.da) set(b.herz ? s.herz : s.eins, b.gross, b.puls * (b.herz ? 1.19 : 1.28));
    else {
      set(s.a, b.a, b.ein);
      set(s.b, b.b, b.ein * 0.85);
    }
  }

  _glasAus() {
    const s = this._glas;
    if (!s) return;
    this._glas = null;
    if (s.raf != null) cancelAnimationFrame(s.raf);
    s.raf = null;
    s.el.remove();
    this._el.pika.classList.remove('glasblick', 'rg-folgt', 'rg-sinkt');
    this._roomTool(null);
  }

  async _rainWindow() {
    if (!this._roomOk() || !this._glasWetter() || this._roomRaus() || this._foods.some((f) => !f.wartet)) return;
    this._glasZuletzt = regenFenster(this._planNow());
    await this._roomIn({ k: -1 });
    const [cx, cy] = this._roomG.fenster;
    const x = this._roomPx(cx);
    await this._walkTo(x - this._g.pW * 0.54, 1, true);
    this._face(1);
    await this._wait(430);
    if (!this._glasWetter()) return;
    const p = this._el.pika.classList;
    const el = document.createElement('div');
    el.className = 'regenscheibe';
    el.style.cssText = `left:${x}px;top:${this._roomPx(cy + DY)}px;--glas:${this._roomPx(2 * FEN_R)}px`;
    el.innerHTML = regenscheibe;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', 'An die Scheibe klopfen');
    // Änderungen der Wanduhr dürfen die Tropfen nicht rückwärts laufen lassen.
    const bilder = typeof requestAnimationFrame === 'function';
    const jetzt = bilder ? () => performance.now() : () => Date.now();
    const start = jetzt();
    const s = {
      el, tipp: null, zeit: () => jetzt() - start, ruhig: calmMotion() || !bilder, a: el.querySelector('.rg-a'), b: el.querySelector('.rg-b'),
      eins: el.querySelector('.rg-eins'), herz: el.querySelector('.rg-herz'),
    };
    this._glas = s;
    try {
      el.addEventListener('click', (e) => { e.stopPropagation(); this._glasKlopf(s); });
      this._keyTap(el);
      this._roomTool('scheibe');
      p.add('glasblick');
      this._el.raum.appendChild(el);
      this._glasBild(s, 0);
      if (!s.ruhig) {
        // Der Weg über das kleine Glas dauert mehrere Sekunden. Nur die beiden
        // SVG-Gruppen ändern sich. Kein Layout-Lesen und höchstens 25 Bilder/s.
        let zuletzt = 0;
        const zeichnen = (stempel) => {
          if (this._glas !== s) return;
          const t = s.zeit();
          if (stempel - zuletzt >= 40) {
            zuletzt = stempel;
            this._glasBild(s, t);
          }
          if (t < GLAS.ende) s.raf = requestAnimationFrame(zeichnen);
        };
        s.raf = requestAnimationFrame(zeichnen);
      }
      const bis = (t) => this._wait(Math.max(0, t - s.zeit()));
      await bis(1600);
      if (!this._denkT) this._say('Zwei …', 1400);
      await bis(5900);
      p.add('rg-folgt');
      await bis(GLAS.frei);
      this._glasZu(el);
      await bis(GLAS.zusammen);
      this._glasBild(s, GLAS.zusammen);
      this._cls('sparkle', 1400, true);
      this._say(s.tipp != null ? 'Ein Herz!' : '… und eins!', 1650);
      await bis(GLAS.ablauf);
      p.add('rg-sinkt');
      await bis(GLAS.ende);
    } finally {
      if (this._glas === s) this._glasAus();
    }
  }
}
