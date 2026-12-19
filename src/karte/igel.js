// Der Igel aus dem Buch. Sein zeitlicher Ablauf ist auch ohne freien Pika vollständig.
// Nur der Blick des Pikas läuft als normale, jederzeit unterbrechbare Aktion der Karte.
import { IGEL as T, igelAbend } from '../logik/besucher.js';
import { seasonKey } from '../logik/wetter.js';
import { calmMotion } from '../logik/bewegung-reduzieren.js';
import { igelBild, igelBlatt, igelGras, igelWeg, igelFlug } from '../grafik/igel.js';

export class Igel {
  _igelZeit() {
    const t = this._visitNow();
    return !this._asleep && !this._sleepTime() && !this._fort && !this._urlaubOn()
      && igelAbend(t, this._dbgElev ?? this._elev, seasonKey(t, this._viewN()), this._wx, this._wxRaw?.temp);
  }

  _igelCheck() {
    if (!this._igel) return;
    const w = this._wx;
    if (w.wet || w.snow || w.snowcover || w.storm || w.windy || this._sleepTime() || this._fort || this._urlaubOn()) {
      this._dbgIgel = null;
      this._igel.scare();
    }
  }

  _igelFrei() {
    const i = this._igel;
    return !!i && !i.scared && !i.bemerkt && i.zeit() < (i.wieder ? T.tschuss : T.blatt - 1500)
      && !this._fr && !this._gb && !this._roomOn && !this._inside && !this._asleep;
  }

  // Ein Windstoß gilt nur hier. Der Zeitstempel übersteht eine Größenänderung und kurzes
  // Wegscrollen, damit derselbe Gast sein Blatt auf dieser Karte nicht zweimal verliert.
  _igelTipp(i) {
    if (this._igel !== i || i.scared || i.tipp || this._away() || this._roomOn) return;
    const t = i.zeit();
    if (t < T.da || t >= T.blatt) return;
    i.tipp = i.merk.tipp = { t, fang: !!i.dabei };
    i.wecker.forEach((weiter) => weiter());
  }

  _igelFlug(i, ab) {
    const { w, x, y, blatt } = i;
    const wind = !!i.tipp;
    // Ist Pika gerade beschäftigt, landet das Blatt auf der Nase des Igels.
    i.fang = !!i.tipp?.fang;
    // Nach einem Größenwechsel ist er erst unterwegs. Die Stelle der Nase ergibt sich
    // aus seinem gemeinsamen Treffpunkt, auch wenn er noch nicht wieder dort sitzt.
    const n = i.fang
      ? { x: i.px + this._g.pW * 31 / 120, y: this._g.gy - this._g.pH * 0.43 }
      : { x: x - w * 0.42, y: y - w * 0.2 };
    // Nur der Blattrand berührt die Nase. Die Augen müssen frei bleiben.
    const dx = n.x + w * (i.fang ? 0.15 : -0.11) - (x + w * 13 / 96);
    const dy = n.y + w * (i.fang ? 0.04 : -0.095) - (y - w * 52 / 96);
    const bilder = igelFlug(w, dx, dy, wind);
    if (ab >= T.flug || i.tipp?.fort) blatt.hidden = true;
    else if (i.ruhig) {
      // Ohne Flug: ein kurzer Blick auf das Blatt an seiner neuen Stelle.
      blatt.style.transform = wind ? bilder[3].transform : bilder.at(-2).transform;
    } else {
      i.flug = blatt.animate(bilder, { duration: T.flug, fill: 'both' });
      i.flug.currentTime = ab;
    }
  }

  // Futter oder eine andere Aktion ruft Pika mitten im Fang weg. Das Blatt fällt
  // vom aktuellen Ort ins Gras, statt auf eine Nase zu warten, die längst woanders ist.
  _igelLos(i) {
    if (this._igel !== i || !i.fang || i.zeit() - i.tipp.t >= T.niesen) return;
    i.fang = false;
    i.tipp.fang = false;
    i.tipp.fort = true;
    if (i.ruhig || !i.flug) {
      i.blatt.hidden = true;
      return;
    }
    const hier = getComputedStyle(i.blatt).transform || 'none';
    i.flug.cancel();
    i.flug = i.blatt.animate([{ transform: hier },
      { transform: `translate(${-i.w * 0.76}px, ${i.w * 0.52}px) rotate(-160deg)`, opacity: 0 }],
    { duration: 1050, easing: 'ease-in-out', fill: 'forwards' });
  }

  // Nur bei einem Szenenwechsel rechnen. Dazwischen bewegen sich die SVG-Teile im Browser.
  _igelBild(i, t) {
    const { el, weg, blatt } = i;
    const ab = t - (i.tipp?.t ?? T.blatt);
    const bereit = t >= T.da && ab < 0;
    if (bereit !== i.bereit) {
      i.bereit = bereit;
      weg.classList.toggle('bereit', bereit);
      weg.tabIndex = bereit ? 0 : -1;
      weg.setAttribute('aria-disabled', String(!bereit));
      if (!bereit) weg.blur();
    }
    const cl = el.classList;
    cl.toggle('raschelt', t < T.tapsen || t >= T.ende - 2400);
    cl.toggle('fort', t >= T.ende - 680);
    cl.toggle('tapst', !i.ruhig && ((t >= T.tapsen && t < T.da) || t >= T.heim));
    cl.toggle('heim', t >= T.heim);
    cl.toggle('winkt', t >= T.tschuss && t < T.heim);
    // Ein kleines Schütteln zwischendurch. Wenn der Wind schon da war, bleibt es ruhig.
    cl.toggle('kitzelt', t >= 16400 && t < 17650 && ab < 0);
    cl.toggle('blickhoch', (ab >= 0 && ab < T.niesen && !!i.tipp) || (ab < 0 && t >= T.da && t < 11500));
    cl.toggle('blickrunter', ab >= (i.tipp ? T.niesen + 770 : 1000) && ab < T.flug + 600);
    cl.toggle('freut', (ab >= T.niesen && ab < T.niesen + 920) || (t >= T.tschuss && t < T.heim));
    if (ab >= 0 && !i.gefallen) {
      i.gefallen = true;
      this._igelFlug(i, ab);
    }
    if (ab >= T.flug || (i.ruhig && ab >= T.niesen)) blatt.hidden = true;
    if (!i.dabei) {
      if (i.fang && ab >= T.nase && t >= i.neu + 250) this._igelLos(i);
      return;
    }

    const p = this._el.pika.classList;
    const himmel = i.fang && ab < T.nase;
    const schielt = i.fang && ab >= T.nase && ab < T.niesen;
    p.toggle('ig-blick', !himmel && !schielt && t >= T.da && t < T.tschuss);
    p.toggle('look-f', t >= T.heim);
    p.toggle('look-up', !!himmel);
    p.toggle('crosseye', !!schielt);
    if (t >= T.da && t < 15500 && ab < 0 && !i.merk.erkannt) {
      i.merk.erkannt = true;
      this._say('Wie im Buch!', 2200);
      this._blush(2400);
    }
    if (i.fang && ab >= T.niesen && ab < T.niesen + 750 && !i.merk.niest) {
      i.merk.niest = true;
      if (!i.ruhig) this._cls('sneezing', 510, true);
      this._say('Hatschi!', 1150);
    }
    if (t >= T.tschuss && t < T.heim && !i.merk.gruss) {
      i.merk.gruss = true;
      if (!i.ruhig) this._cls('waving', 1250, true);
      this._say('Bis bald!', 1500);
    }
  }

  async _igelVisit(id, force, pk, late = 0) {
    const at = pk.at ?? this._visitNow() - late;
    // Eine spätere Korrektur der gemeinsamen Uhr soll den laufenden Weg, die Gesten
    // und das Tippfenster nicht gegeneinander verschieben. Nur den laufenden Termin
    // merken, ohne DOM-Referenz und ohne Eintrag im Tagesplan oder im Browser.
    if (this._igelMerk?.at !== at) this._igelMerk = { at, start: Date.now() - Math.max(0, this._visitNow() - at) };
    const merk = this._igelMerk;
    const zeit = () => Date.now() - merk.start;
    if (zeit() >= T.ende) return;
    if (this._ausflug) this._interrupt();
    const w = Math.max(54, this._H * 0.32);
    const x = this._festClear(this._W - Math.min(this._W * 0.31, this._H * 0.71), w, this._W * 0.62, this._W - w * 0.65);
    // Auch bei nur 120 px Höhe liegt Pikas Nase außerhalb der Tippfläche des Igels.
    const px = x - Math.max(this._H * 0.32, w / 2 + this._g.pW * 0.36);
    const y = this._g.gy + this._H * 0.02;
    const el = document.createElement('div');
    el.className = 'igel';
    el.style.cssText = `left:${x - w / 2}px;top:${y - w * 64 / 96}px;width:${w}px;height:${w * 0.75}px;`
      + `--ig-rand:${x + w / 2 - this._W}px;--ig-t:${-zeit()}ms`;
    el.innerHTML = `<div class="ig-weg" role="button" aria-label="Blatt vom Igel pusten">
      <div class="ig-bild">${igelBild}</div><div class="ig-blatt">${igelBlatt(pk.gold)}</div>
      </div><div class="ig-gras">${igelGras}</div>`;
    const weg = el.querySelector('.ig-weg');
    const blatt = el.querySelector('.ig-blatt');
    const i = this._critter({ at, zeit, el, weg, blatt, x, y, w, px, ruhig: calmMotion(), force,
      merk, neu: zeit(), wieder: !!merk.dabei, tipp: merk.tipp });
    this._igel = i;
    try {
      weg.addEventListener('click', (e) => { e.stopPropagation(); this._igelTipp(i); });
      this._keyTap(weg);
      this._el.mice.appendChild(el);
      const wegBilder = i.ruhig
        ? [{ opacity: 0 }, { offset: 0.08, opacity: 1 }, { offset: 0.91, opacity: 1 }, { opacity: 0 }]
        : igelWeg(this._W - x, w, T);
      const anim = weg.animate(wegBilder, { duration: T.ende, fill: 'both' });
      anim.currentTime = Math.max(0, zeit());
      if (this._igelFrei() && ['idle', 'look', 'wander', 'groom', 'squeak'].includes(this._action)) this._interrupt();
      while (!i.scared && zeit() < T.ende) {
        const t = zeit();
        this._igelBild(i, t);
        const fall = i.tipp?.t ?? T.blatt;
        const naechstes = Math.min(...[i.neu + 250, T.tapsen, T.da, 11500, 16400, 17650, fall, fall + 1000, fall + T.nase, fall + T.niesen,
          fall + T.niesen + 770, fall + T.niesen + 920, fall + T.flug, fall + T.flug + 600,
          T.tschuss, T.heim, T.ende - 2400, T.ende - 680, T.ende].filter((ms) => ms > t));
        await this._cw(id, naechstes - t, i);
      }
    } finally {
      if (this._igel === i) {
        this._igel = null;
        if (force) this._dbgIgel = null;
        if (this._action === 'watchIgel') this._interrupt();
      }
      el.getAnimations?.({ subtree: true }).forEach((a) => a.cancel());
      el.remove();
    }
  }

  async _watchIgel() {
    const i = this._igel;
    if (!this._igelFrei()) return;
    i.bemerkt = true;
    const p = this._el.pika;
    if (i.wieder) {
      // Nach einem Größenwechsel ist der Fang schon im Gang. Keine zweite Annäherung.
      this._lane = 0;
      this._setX(i.px, true);
    } else {
      this._face(i.x >= this._x ? 1 : -1);
      p.classList.add('look-f', 'lauscht');
      await this._wait(680);
      p.classList.remove('look-f', 'lauscht');
      await this._walkTo(i.px, 1.2, true);
    }
    if (this._igel !== i || i.scared || i.zeit() >= T.tschuss) return;
    this._face(1, i.wieder);
    i.dabei = i.merk.dabei = true;
    p.style.setProperty('--ig-t', `${-i.zeit()}ms`);
    p.classList.add('ig-freund');
    i.wecker.forEach((weiter) => weiter());
    try {
      await this._wait(T.ende - 550 - i.zeit());
    } finally {
      i.dabei = false;
      if (this._igel === i) i.merk.dabei = false;
      this._igelLos(i);
      p.classList.remove('ig-freund', 'ig-blick', 'look-up', 'look-f', 'crosseye');
      p.style.removeProperty('--ig-t');
    }
  }
}
