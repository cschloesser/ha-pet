// Das Boot, seine Fahrt und die Welle gehören an den Bach. Hin- und Rückweg
// nutzen dieselbe Bühne und dieselben Abbruchregeln wie die übrigen Ausflüge.
import { bachKurs, BACH_FAHRZEIT } from '../logik/bach.js';
import { bootImMaul, bootImBach, bachHinten, bachVorn } from '../grafik/bach.js';
import { ausflugsTeil as teil } from './ausfluege.js';

const ort = ({ x, y }, s, r = 0) => `translate(${x}px, ${y}px) scale(${s}) rotate(${r}deg)`;

export class Bach {
  async _bachAusflug() {
    await this._aufAusflug('bach', {
      tragen: (an) => this._bachTragen(an),
      aufbauen: (s) => {
        s.mass = this._g.pH / 100;
        s.h.innerHTML = bachHinten(s.g);
        s.boot = teil(s.v, 'bach-boot', bootImBach);
        s.boot.hidden = true;
        teil(s.v, 'bach-vorn', bachVorn(s.g));
      },
      spielen: async (s) => {
        await this._ausflugGang(s.g.ab * s.g.u);
        await this._bachGreifen(s, false);
        await this._bachFahrt(s);
        await this._bachGreifen(s, true);
        await this._wait(490);
      },
      ende: () => {
        this._bachTragen(false);
        this._el.pika.classList.remove('bach-blick', 'bach-neigt', 'bach-auf');
      },
    });
  }

  _bachTragen(an) {
    const k = this._el.pika.classList;
    if (an) {
      this._mouth('#c49762', bootImMaul);
      k.add('carry');
    } else {
      k.remove('carry');
      const it = this._el.mfood.querySelector('.mf-item');
      if (it?._svg === bootImMaul) {
        it.innerHTML = '';
        it._svg = null;
      }
      this._mouth(null);
    }
  }

  // Die Übergabe folgt dem tatsächlich gezeichneten Rumpf, einschließlich
  // des Vorbeugens, der Atmung und einer möglichen äußeren Skalierung.
  _bachKiel(s) {
    const r = this._el.mfood.querySelector('.bach-holz > path').getBoundingClientRect();
    const b = s.h.getBoundingClientRect();
    return {
      x: (r.left + r.width / 2 - b.left) * this._W / b.width,
      y: this._H + (r.bottom - b.bottom) * this._Hs / b.height,
      mass: r.width * this._W / b.width / 28,
    };
  }

  async _bachGreifen(s, holen) {
    const k = this._el.pika.classList;
    k.remove('lnd', 'bach-auf');
    k.add('bach-blick');
    await this._wait(420);
    k.add('bach-neigt');
    await this._wait(420);
    const wasser = bachKurs(s.g, holen ? 1 : 0);
    if (holen) this._bachTragen(true);
    const kiel = this._bachKiel(s);
    this._bachTragen(false);
    const weg = [
      { transform: ort(kiel, kiel.mass) },
      { transform: ort({ x: (kiel.x + wasser.x) / 2 + 5, y: (kiel.y + wasser.y) / 2 }, s.mass, 8), offset: .5 },
      { transform: ort(wasser, s.mass) },
    ];
    const b = s.boot;
    b.hidden = false;
    b.classList.remove('treibt');
    b.style.transform = weg[holen ? 0 : 2].transform;
    if (!s.ruhig) {
      b.classList.add('greift');
      s.animationen.push(b.animate(holen ? weg.reverse() : weg, { duration: 640, easing: 'ease-in-out' }));
      await this._wait(640);
      b.classList.remove('greift');
    }
    if (holen) {
      this._bachTragen(true);
      b.hidden = true;
    } else b.classList.add('treibt');
    k.remove('bach-neigt');
    k.add('bach-auf');
    await this._wait(410);
    k.remove('bach-auf');
    if (holen) k.remove('bach-blick');
  }

  async _bachFahrt(s) {
    const g = s.g;
    const kurs = (f) => ort(bachKurs(g, f), s.mass);
    s.start = performance.now();
    s.wasser = teil(s.h, 'bach-wasser');
    s.wasser.setAttribute('role', 'button');
    s.wasser.setAttribute('aria-label', 'Eine kleine Welle zum Holzboot schicken');
    s.wasser.addEventListener('click', (e) => this._bachWelle(s, e));
    this._keyTap(s.wasser, () => this._bachWelle(s));
    if (!s.ruhig) {
      const weg = Array.from({ length: 25 }, (_, i) => ({ transform: kurs(i / 24) }));
      s.boot.style.transform = kurs(1);
      s.animationen.push(s.boot.animate(weg, BACH_FAHRZEIT));
    }
    // Erst schaut er dem Segel zu, dann läuft er ein Stück weit mit.
    for (let n = 1; n <= 4; n++) {
      await this._wait(1140);
      if (s.ruhig) {
        s.boot.style.transform = kurs(n / 4);
        if (s.tipp && performance.now() - s.tipp > 1000) s.welle.remove();
      }
      const x = bachKurs(g, n / 4).x - g.mast * g.u;
      await this._ausflugGang(x, 0.88);
      if (n === 2 && !s.ruhig) this._twitch();
      await this._wait(Math.max(80, s.start + BACH_FAHRZEIT * n / 4 - performance.now()));
    }
    s.wasser?.remove();
    s.wasser = null;
    await this._wait(Math.max(510, (s.tipp || 0) + 1850 - performance.now()));
    s.welle?.remove();
    this._el.pika.classList.remove('bach-blick');
    this._say(s.tipp ? 'hui!' : 'da bist du!', 1370);
    await this._wait(940);
  }

  _bachWelle(s, e) {
    if (s !== this._ausflug || !s.wasser || this._away()) return;
    const b = s.h.getBoundingClientRect();
    const { u } = s.g;
    const start = e?.detail ? {
      x: (e.clientX - b.left) * this._W / b.width,
      y: this._H + (e.clientY - b.bottom) * this._Hs / b.height,
    } : { x: this._W * .51, y: u * 228 };
    s.tipp = performance.now();
    s.wasser.remove();
    s.wasser = null;
    const ziel = bachKurs(s.g, Math.min(1, (s.tipp - s.start + 860) / BACH_FAHRZEIT));
    const w = s.welle = teil(s.h, 'bach-welle', '<i></i><i></i>');
    if (s.ruhig) {
      w.style.transform = ort(start, u * .9);
      return;
    }
    w.style.opacity = '0';
    this._twitch();
    s.animationen.push(w.animate([
      { transform: ort(start, u * .22), opacity: 0 },
      { transform: ort(start, u * .75), opacity: .96, offset: .16 },
      { transform: ort(ziel, u), opacity: .8, offset: .64 },
      { transform: ort(ziel, u * 1.45), opacity: 0 },
    ], 1350));
    s.animationen.push(s.boot.firstElementChild.animate([
      { transform: 'none' }, { transform: 'translateY(-5px) rotate(10deg)' },
      { transform: 'translateY(1px) rotate(-6deg)' }, { transform: 'translateY(-1px) rotate(3deg)' }, { transform: 'none' },
    ], { delay: 710, duration: 1080, easing: 'ease-in-out' }));
  }
}
