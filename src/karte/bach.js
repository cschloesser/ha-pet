// Vom eigenen Bau an den Bach und zurück. Nur das Ufer liegt zeitweise vor der
// Wiese. Derselbe Pika läuft weiter, das konfigurierte Areal bleibt unverändert.
import { calmMotion } from '../logik/bewegung-reduzieren.js';
import { localDay } from '../logik/beschaeftigungen.js';
import { bachWetter, bachZeit, bachGeo, bachKurs, BACH_FAHRZEIT } from '../logik/bach.js';
import { bootImMaul, bootImBach, bachHinten, bachVorn, bachBusch } from '../grafik/bach.js';

const ort = ({ x, y }, s, r = 0) => `translate(${x}px, ${y}px) scale(${s}) rotate(${r}deg)`;
const teil = (parent, klasse, bild = '') => {
  const el = document.createElement('div');
  el.className = klasse;
  if (bild) el.innerHTML = bild;
  parent.appendChild(el);
  return el;
};

export class Bach {
  _bachMild(wx = this._wx) {
    return bachWetter(this._dbgElev ?? this._elev, wx, this._dbgWeather?.temp ?? this._wxRaw?.temp);
  }

  _bachMeldung() {
    return this._winL?.open || this._sigVac?.mode === 'stuck'
      || this._bote?.list?.some((a) => a.phase === 'done' || a.live
        || (a.phase === 'run' && (a.st === 'error' || a.st === 'actionrequired')));
  }

  _bachDran() {
    if (!this._bachMild() || this._fr || this._igel || this._gb || this._roomOn || this._inside
        || this._foods.length || this._bachMeldung()) return false;
    const t = this._visitNow();
    if (!bachZeit(t) || this._bachTag === localDay(t) || this._bildAlt()) return false;
    // Vor der nächsten Beschäftigung im Tagesplan genügend Zeit für die Heimkehr lassen.
    // _slotArm hat den nächsten möglichen Beginn schon berechnet.
    const jetzt = this._planNow();
    return this._slotNext - jetzt > 60000 && this._wakeLeft(jetzt) > 60000;
  }

  async _bachAusflug() {
    if (!this._bachMild() || this._foods.length || this._roomOn || this._inside || this._fr || this._igel || this._gb) return;
    if (!this._forced) this._bachTag = localDay(this._visitNow());
    const g = bachGeo(this._W, this._H, this._g.pW, this._Hs);
    const s = this._ufer = {
      g, rand: g.rechts * g.u, ruhig: calmMotion(), animationen: [],
      // Die Größe des Boots richtet sich wie sein Platz im Maul nach der Figur.
      mass: this._g.pH / 100,
    };
    try {
      await this._enterBurrow(this._bachTempo(this._g.home, 1.35));
      await this._wait(540);
      this._face(1, true);
      this._bachTragen(true);
      await this._to('door', 460);
      this._inside = false;
      await this._to('out', 410);
      await this._bachGang(s.rand, 1.28);
      await this._bachWechsel(s, true);
      await this._bachGang(g.ab * g.u);
      await this._bachGreifen(s, false);
      await this._bachFahrt(s);
      await this._bachGreifen(s, true);
      await this._wait(490);
      this._face(-1);
      await this._wait(350);
      await this._bachGang(g.links * g.u, 1.23);
      await this._bachWechsel(s, false);
      await this._enterBurrow(this._bachTempo(this._g.home, 1.28));
      this._bachTragen(false);
      await this._wait(500);
      await this._comeOut();
    } finally {
      if (this._ufer === s) this._bachEnde();
    }
  }

  _bachTempo(x, min) {
    return Math.max(min, Math.abs(x - this._x) / (this._g.pW * 2.85));
  }

  _bachGang(x, tempo = 0.94) {
    return this._walkTo(x, this._bachTempo(x, tempo), true);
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

  // Der vordere Busch verdeckt genau den Augenblick, in dem der Weg am
  // anderen Rand der Karte weitergeht. Hin- und Rückweg sind spiegelbildlich.
  async _bachWechsel(s, hin) {
    this._roomLock(true);
    s.gesperrt = true;
    const { scene, pika } = this._el;
    const kante = `translateX(${hin ? 100 : -100}%)`;
    const mitte = 'translateX(0%)';
    if (!s.ruhig) {
      s.busch = teil(scene, 'bach-busch', bachBusch);
      s.animationen.push(s.busch.animate([{ transform: kante }, { transform: mitte }], 510));
      await this._wait(565);
    }
    const g = s.g;
    if (hin) {
      s.h = teil(scene, 'bach-h', bachHinten(g));
      s.v = teil(scene, 'bach-v');
      s.boot = teil(s.v, 'bach-boot', bootImBach);
      s.boot.hidden = true;
      teil(s.v, 'bach-vorn', bachVorn(g));
      scene.classList.add('am-bach');
      this._lift = this._H * (0.9 - g.weg / 248);
      this._setX(g.links * g.u, true);
    } else this._bachWiese(s);
    if (s.busch) {
      const weg = `translateX(${hin ? -100 : 100}%)`;
      s.animationen.push(s.busch.animate([{ transform: mitte }, { transform: weg }], { duration: 510, fill: 'forwards' }));
      await this._wait(510);
      s.busch.remove();
      s.busch = null;
    }
    if (!hin) {
      this._roomLock(false);
      s.gesperrt = false;
    }
    pika.inert = false;
  }

  _bachWiese(s) {
    if (!s.h) return;
    this._el.scene.classList.remove('am-bach');
    s.h.remove();
    s.v.remove();
    s.h = null;
    this._el.pika.classList.remove('walking');
    this._lift = 0;
    this._lane = 0;
    this._setX(s.rand, true);
  }

  // Auch synchron bei _stop und vor einer neuen Größenberechnung. Sonst
  // hielte _layout die Uferhöhe für einen Sitz auf dem Aussichtsstein.
  _bachEnde() {
    const s = this._ufer;
    if (!s) return;
    this._ufer = null;
    s.animationen.forEach((a) => a.cancel());
    s.busch?.remove();
    this._bachWiese(s);
    if (s.gesperrt) this._roomLock(false);
    this._bachTragen(false);
    this._el.pika.classList.remove('bach-blick', 'bach-neigt', 'bach-auf');
    if (s.besuch && this._running) this._friendPlan();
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
      await this._bachGang(x, 0.88);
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
    if (s !== this._ufer || !s.wasser || this._away()) return;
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
