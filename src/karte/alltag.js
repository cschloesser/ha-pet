// Alltag: umsehen, hoppeln, Aussichtsstein, Bau, putzen, piepsen, hungrig sein

import { Cancel, rnd, pick, clamp, weighted } from '../logik/hilfen.js';
import { calmMotion } from '../logik/bewegung-reduzieren.js';

export class Alltag {
  async _idle(variante = null) {
    const p = this._el.pika;
    const gewuenscht = variante || this._idleNext;
    this._idleNext = null;
    const g = this._get('g');
    let art = gewuenscht;
    if (!art && !calmMotion() && !this._roomPk && !p.classList.contains('sad')) {
      art = weighted([
        [4.2, 'still'],
        [g > 50 ? 1.4 : 0.4, 'sway'],
        [1.2, 'sigh'],
        [1.1, 'pawshake'],
        [g > 40 ? 1.1 : 0.4, 'tasty'],
      ]);
    }
    if (art === 'sway') return this._idleSway();
    if (art === 'sigh') return this._idleSigh();
    if (art === 'pawshake') return this._idlePawshake();
    if (art === 'tasty') return this._idleTasty();
    // Glücklich: mit zufriedenem ω-Mund dasitzen
    if (g > 75 && Math.random() < 0.35) p.classList.add('content');
    else if (p.classList.contains('sad') && Math.random() < 0.6) this._mimik('sad');
    await this._wait(rnd(2000, 5000));
  }

  // Gemütliches Hin- und Herwippen mit Füßchen-Tippeln
  async _idleSway() {
    const p = this._el.pika;
    p.classList.add('idle-sway', 'content');
    await this._wait(rnd(2400, 3400));
    p.classList.remove('idle-sway', 'content');
    await this._wait(rnd(350, 600));
  }

  // Tief durchatmen & entspannen: Augen zu, weich ein- und ausatmen mit ω-Mäulchen
  async _idleSigh() {
    const p = this._el.pika;
    p.classList.add('idle-sigh', 'content');
    await this._wait(2800);
    p.classList.remove('idle-sigh');
    this._blink();
    await this._wait(450);
    p.classList.remove('content');
  }

  // Pfötchen abschütteln: kurz auf die Vorderpfote schauen und einen Grashalm oder Tropfen abschütteln
  async _idlePawshake() {
    const p = this._el.pika;
    p.classList.add('idle-paw');
    await this._wait(1450);
    p.classList.remove('idle-paw');
    this._blink();
    await this._wait(rnd(400, 650));
  }

  // Leckerli-Gedanke: witternd schnuppern, genüsslich übers Mäulchen lecken, rote Bäckchen
  async _idleTasty() {
    const p = this._el.pika;
    p.classList.add('idle-tasty');
    await this._wait(1100);
    p.classList.remove('idle-tasty');
    p.classList.add('content');
    this._blush(1800);
    this._cls('mlem', 950, true);
    await this._wait(1050);
    this._blink();
    await this._wait(rnd(550, 850));
    p.classList.remove('content');
  }

  async _look() {
    const n = 1 + Math.floor(rnd(0, 3));
    for (let i = 0; i < n; i++) {
      const c = pick(['look-f', 'look-b', 'look-up']);
      this._el.pika.classList.add(c, 'lauscht');
      await this._wait(rnd(700, 1700));
      this._el.pika.classList.remove(c, 'lauscht');
      await this._wait(rnd(200, 600));
    }
  }

  // Beim Schlendern entdeckt er das Ziel erst mit den Augen. Das nähere Ohr dreht
  // sich hin, dann erst setzt er die Pfoten um. Eilige Wege warten darauf nicht.
  async _losblick(dir) {
    const um = dir !== this._dir;
    const blick = um ? 'look-b' : 'look-f';
    const p = this._el.pika.classList;
    p.add(blick, 'lauscht');
    await this._wait(um ? 380 : 330);
    p.remove(blick, 'lauscht');
    if (um) {
      this._face(dir);
      await this._wait(140);
    }
  }

  async _wander() {
    const { pW, home } = this._g;
    let x = Math.random() < 0.3
      ? rnd(home, this._W)
      : this._x + rnd(pW * 0.6, Math.max(pW, this._W * 0.4)) * pick([-1, 1]);
    // Bei Regen nicht weit weg vom Bau
    if (this._wx.wet) x = rnd(home, home + this._W * 0.35);
    // Tiefe: manchmal auf die hintere Spur, über die ganze Wiese, hinter Heu und Stein vorbei (_laneRange; beide
    // stehen auf der Bühne davor und verdecken ihn). _laneNext erzwingt die Spur, _laneX die Stelle (Vorschau).
    let lane = 0;
    if (this._cfg.depth) {
      const [l, r] = this._laneRange();
      const want = this._laneNext ?? (this._wx.wet ? 0 : Math.random() < 0.4 ? 1 : 0);
      this._laneNext = null;
      if (want && r - l > pW * 0.3) {
        lane = 1;
        x = this._laneX != null ? clamp(this._laneX, l, r) : rnd(l, r);
      }
    }
    this._laneX = null;
    await this._walkTo(x, 1, false, lane);
    await this._wait(rnd(400, 1400));
  }

  // ---------- Aussichtsstein ----------

  // Auf den Stein springen, Ausschau halten und pfeifen, wieder herunter
  async _lookout() {
    const { rock } = this._g;
    await this._walkTo((this._x > rock.cx && this._footX(1)) || this._footX(-1));
    await this._wait(rnd(200, 600));
    // Sitzt ein Vögelchen auf dem Stein, fliegt es vorher weg
    if (this._bird?.perch === 'rock') {
      this._bird.scare();
      await this._wait(600);
    }
    await this._steinHoch();
    await this._wait(rnd(400, 900));
    const n = 3 + Math.floor(rnd(0, 3));
    for (let i = 0; i < n; i++) {
      const r = Math.random();
      if (r < 0.5 || i === 0) await this._call();
      else if (r < 0.75) this._face(-this._dir);
      else {
        this._el.pika.classList.add('look-up');
        await this._wait(rnd(800, 1400));
        this._el.pika.classList.remove('look-up');
      }
      await this._wait(rnd(700, 1800));
    }
    await this._hopDown();
  }

  // Pfiff: aufrichten, Maul auf, iiep – manchmal zweimal hintereinander
  async _call() {
    const p = this._el.pika;
    const twice = Math.random() < 0.3;
    for (let i = 0; i < (twice ? 2 : 1); i++) {
      p.classList.remove('calling');
      void p.offsetWidth;
      p.classList.add('calling');
      this._say(pick(['iiiep!', 'iiep!', 'iiiiep!', 'mip!']), 900);
      await this._wait(650);
      p.classList.remove('calling');
      if (twice) await this._wait(250);
    }
    await this._wait(300);
  }

  // Der Stein kann während der Pause oder beim Ducken an eine andere
  // Stelle rücken. Auch der Landestaub gehört an die aktuelle Position.
  async _steinHoch() {
    const ziel = () => [this._g.rock.cx, this._g.rock.lift];
    await this._hopTo(...ziel(), true, ziel);
    this._puff(this._x, this._g.gy - this._lift, 2);
  }

  async _hopDown() {
    const rechts = Math.random() < 0.5;
    const ziel = () => [(rechts && this._footX(1)) || this._footX(-1), 0];
    await this._hopTo(...ziel(), true, ziel);
    this._puff(this._x, this._g.gy, 3);
  }

  // Staubwölkchen bei der Landung
  _puff(x, y, n) {
    const { pW } = this._g;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span');
      el.className = 'puff';
      const side = i % 2 ? 1 : -1;
      el.style.left = `${x + side * rnd(pW * 0.1, pW * 0.3)}px`;
      el.style.top = `${y - this._H * 0.03}px`;
      el.style.setProperty('--px', `${side * rnd(this._H * 0.03, this._H * 0.07)}px`);
      this._fxEl().appendChild(el);
      setTimeout(() => el.remove(), 650);
    }
  }

  // Absprungstelle neben dem Stein (side -1 links, 1 rechts). Rechts null, wenn dort kein Platz ist.
  _footX(side) {
    const { rock, pW } = this._g;
    const x = rock.cx + side * (rock.w / 2 + pW * 0.15);
    if (side > 0) return x > this._g.xR ? null : x;
    return Math.max(x, pW * 0.45);
  }

  async _hopTo(x, lift, crouch = true, neu = null) {
    const ort = this._g;
    if (Math.abs(x - this._x) > 2) this._face(x > this._x ? 1 : -1);
    const p = this._el.pika;
    p.classList.remove('lnd'); // das Nachwippen der Landung verdeckte sonst den Anlauf
    if (crouch) {
      p.classList.add('crouch');
      await this._wait(180);
      p.classList.remove('crouch');
      if (ort !== this._g) {
        if (!neu) throw new Cancel();
        [x, lift] = neu();
        if (Math.abs(x - this._x) > 2) this._face(x > this._x ? 1 : -1);
      }
    }
    // Erst beim Absprung begrenzen, mit der dann gültigen Größe.
    const { pW } = this._g;
    x = clamp(x, pW * 0.45, lift > 0 ? this._W - pW * 0.45 : this._g.xR);
    p.style.transition = 'transform .55s cubic-bezier(.3, .6, .4, 1)';
    this._lift = lift;
    this._lane = 0;
    this._setX(x);
    this._jump('hop1', true);
    const flug = neu && { ziel: neu, bis: performance.now() + 550 };
    if (flug) this._steinFlug = flug;
    try {
      await this._wait(620);
    } finally {
      if (flug && this._steinFlug === flug) this._steinFlug = null;
    }
    this._bubbleRefit(); // gelandet: wie am Ende von _walkTo
  }

  // ---------- Bau ----------

  // Rein, ein paarmal herausschauen, wieder raus
  async _burrow() {
    if (!this._inside) await this._enterBurrow();
    await this._wait(rnd(1500, 4000));
    const n = 1 + Math.floor(rnd(0, 3));
    for (let i = 0; i < n; i++) {
      await this._peekOut();
      if (i < n - 1) {
        await this._to('hidden', 450);
        await this._wait(rnd(1200, 3500));
      }
    }
    await this._comeOut();
  }

  async _shelter() {
    this._say('!');
    await this._enterBurrow(1.4);
    await this._wait(rnd(800, 1600));
    await this._peekOut();
  }

  async _hideout() {
    if (this._poseName !== 'hidden') await this._to('hidden', 450);
    await this._wait(rnd(2500, 7000));
    await this._peekOut();
  }

  // lookBack: in der Tür dreht er sich noch einmal um und schaut zurück (Schlafengehen)
  async _enterBurrow(speed = 1, lookBack = false) {
    await this._walkTo(this._g.home, speed);
    this._setX(this._g.home, true);
    this._inside = true;
    await this._to('door', 450);
    if (lookBack) {
      this._face(-this._dir);
      await this._wait(500);
      this._blink();
      await this._wait(700);
    }
    await this._wait(150);
    await this._to('hidden', 500);
  }

  // Erst die Ohrspitzen, kurz lauschen, dann der ganze Kopf. Manchmal duckt er sich noch einmal weg.
  async _peekOut() {
    await this._to('ears', 420);
    this._twitch();
    await this._wait(rnd(500, 1100));
    if (Math.random() < 0.25) {
      await this._to('hidden', 220);
      await this._wait(rnd(600, 1200));
      await this._to('ears', 300);
      await this._wait(rnd(300, 600));
    }
    await this._to('peek', 380);
    const p = this._el.pika;
    const n = 2 + Math.floor(rnd(0, 3));
    for (let i = 0; i < n; i++) {
      await this._wait(rnd(600, 1500));
      const r = Math.random();
      if (r < 0.45) this._face(-this._dir);
      else if (r < 0.7) {
        p.classList.add('look-up');
        await this._wait(rnd(700, 1200));
        p.classList.remove('look-up');
      } else if (r < 0.85) this._say(pick(['iiep!', 'mip!']));
      else this._twitch();
    }
    await this._wait(rnd(500, 1000));
  }

  async _comeOut() {
    if (this._poseName !== 'peek') await this._to('peek', 450);
    await this._wait(rnd(300, 700));
    await this._to('door', 350);
    this._inside = false;
    // groß werden und dabei aus der Tür nach vorn hüpfen
    this._face(1);
    this._giftBell();
    this._pose('out', 450);
    await this._hopTo(this._g.home + this._g.pW * 0.35, 0, false);
    this._puff(this._x, this._g.gy, 2);
  }

  async _to(name, ms) {
    this._pose(name, ms);
    await this._wait(ms);
  }

  _poseReset() {
    const cw = this._el?.clipw?.style;
    const dp = this._el?.depth?.style;
    if (cw) cw.overflow = cw.borderRadius = cw.top = cw.right = cw.bottom = cw.left = cw.clipPath = cw.transition = cw.willChange = '';
    if (dp) dp.left = dp.top = dp.width = dp.height = dp.right = dp.bottom = '';
    this._poseBox = null;
  }

  // Haltung im Bau: door = steht im Eingang, peek = Kopf schaut heraus, sleep = Mütze und Augen,
  // hidden = ganz drin, out = draußen in voller Größe. Nutzt overflow: hidden + border-radius statt
  // animiertem clip-path (Chromium rastert clip-path auf dem Pi sonst per CPU).
  _pose(name, ms) {
    if (!this._g || !name) return;
    this._poseName = name;
    const { pH, pW, gy, hole } = this._g;
    const p = this._el.pika;
    const cw = this._el.clipw;
    const dp = this._el.depth;
    const top = gy - pH * 0.945;
    const L = this._x - pW / 2;
    const tr = ms ? `${ms}ms cubic-bezier(.45, 0, .4, 1)` : '0s';
    dp.style.transition = `transform ${tr}`;
    if (name === 'out') {
      p.classList.remove('inside');
      this._pikaZ();
      this._poseReset();
      this._bubbleRefit();
      return;
    }
    const hw = hole.r - hole.l;
    // Im Bau ein Stück kleiner als die Tür (weiter hinten). Beim Fernsehen sitzt er noch weiter drinnen,
    // damit man das Licht vom Fernseher um ihn herum sieht.
    const ds = clamp((0.85 * hw) / (0.43 * pW), 0.4, 0.9) * (name === 'tv' ? 0.68 : 0.8);
    const v = { door: 0.945, peek: 0.6, sleep: 0.53, ears: 0.25, hidden: -0.15, tv: 0.8 }[name];
    const px = (n) => `${n.toFixed(1)}px`;
    const ct = hole.top - top;
    const cr = L + pW - hole.r;
    const cb = top + pH - hole.lip;
    const cl = hole.l - L;
    const r = hw / 2;
    const key = `${ct.toFixed(1)}|${cr.toFixed(1)}|${cb.toFixed(1)}|${cl.toFixed(1)}|${r.toFixed(1)}`;
    if (this._poseBox !== key) {
      this._poseBox = key;
      const cs = cw.style;
      cs.clipPath = cs.transition = cs.willChange = '';
      cs.overflow = 'hidden';
      cs.borderRadius = `${px(r)} ${px(r)} 0 0`;
      cs.top = px(ct);
      cs.right = px(cr);
      cs.bottom = px(cb);
      cs.left = px(cl);
      const d = dp.style;
      d.left = px(-cl);
      d.top = px(-ct);
      d.width = 'var(--pw)';
      d.height = 'var(--ph)';
      d.right = d.bottom = 'auto';
    }
    const s = p.style;
    s.setProperty('--ds', ds.toFixed(3));
    s.setProperty('--dy', px(hole.lip + pH * ds * (1 - v) - (top + pH)));
    s.setProperty('--hc', px(hole.cx - this._x));
    s.setProperty('--hh', px(0.22 * pW * ds));
    // Sprechblase rechts neben dem Eingang (die Blasen hängen an der Sprech-Ebene)
    const ts = this._el.psay.style;
    ts.setProperty('--ax', px(hole.r - L + hw * 0.02));
    ts.setProperty('--ay', px(hole.top - top + pH * 0.02));
    p.classList.add('inside');
    this._pikaZ();
    this._bubbleRefit();
  }

  async _groom() {
    this._el.pika.classList.add('groom');
    await this._wait(rnd(1800, 3200));
  }

  async _squeak() {
    const p = this._el.pika;
    p.classList.add('calling');
    this._say(pick(['iiep!', 'iiep!', 'mip!', 'iiiep!']));
    this._jump('hop1');
    await this._wait(650);
    p.classList.remove('calling');
    await this._wait(950);
  }

  async _binky() {
    this._jump('binky');
    await this._wait(1100);
  }

  async _hungry() {
    this._announce('hat Hunger');
    this._thinkReset(true);
    this._bubble(this._el.think, true);
    this._el.pika.classList.add('look-up');
    this._mimik('sad');
    await this._wait(3500);
  }
}
