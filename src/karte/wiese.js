// Wiese: Blumen, Futter, Heu und Blütenvorrat

import { rnd, pick, clamp, seedRnd } from '../logik/hilfen.js';
import { GAIN, SELF, sec } from '../logik/zustand.js';
import {
  FLOWER_COLORS, hexRgb, rgbHex, dimRgb, seasonKey, FLOWER_SEASON, FLOWER_SEASON_ALPIN, flowerMid,
} from '../logik/wetter.js';
import { HAY_MAX, FOOD_KINDS, FOOD_MAX, foodArt, foodFolge, hayNow } from '../logik/tagesplan.js';
import { STASH_MAX, FLOWER_SVG, HAY_BITE, FOOD } from '../grafik/szene.js';

// Versatz des Schaukelns einer nachgewachsenen Blume, sobald .grow ab ist (src/stil/szene.js: mit .grow beginnt das
// Schaukeln 1,4 s nach dem Wachsen). 1,4 s minus 79,2 s: Das sind genau 11 ganze Hin-und-Her des ruhigen Schaukelns
// (2 × 3,6 s) und 36 des windigen (2 × 1,1 s), die Blume steht also in beiden Fällen dort, wo sie gerade war. Negativ
// wie bei den Blumen, die von Anfang an da sind: Dreht der Wind, schaukelt sie gleich weiter statt erst nach 1,4 s.
const GROW_SHIFT = '-77.8s';

export class Wiese {
  async _haySnack() {
    await this._walkTo(this._g.stand);
    this._face(-1);
    await this._wait(300);
    await this._eat('#dcbc6a', rnd(2500, 3500), HAY_BITE);
    this._selfFed(SELF.hay);
    await this._wait(rnd(300, 900));
  }

  async _nibble() {
    const f = this._nearestFlower();
    if (!f) return;
    await this._approach(f.xf * this._W);
    await this._sniffPick(f);
    await this._eat(f.color, rnd(2500, 4000));
    this._selfFed(SELF.flower);
    if (Math.random() < 0.4) this._cls('mlem', 950, true);
    await this._wait(rnd(300, 900));
  }

  // Eine Blüte für den Vorrat holen (kleine Beschäftigung aus dem Tagesplan). Die Farbe steht mit dem Fenster
  // fest, damit alle Geräte dieselbe Blüte in die Nische legen; hat dieses Gerät keine Blume der Farbe auf der
  // Wiese, pflückt er die nächste. Sie behält auf der Wiese ihre Farbe (früher färbte sie sich um, während er noch
  // hinlief); erst die gepflückte Blüte im Maul hat die Farbe des Fensters.
  async _gather() {
    const S = this._slotFor('gather');
    const pal = this._flowerPal();
    const ci = Math.floor(S.r(2) * pal.length);
    const color = pal[ci];
    if (this._inside) await this._comeOut();
    const f = this._flowers.filter((o) => o.color === color)
      .sort((a, b) => Math.abs(a.xf * this._W - this._x) - Math.abs(b.xf * this._W - this._x))[0]
      || this._nearestFlower();
    if (f) {
      await this._approach(f.xf * this._W);
      await this._sniffPick(f);
    }
    this._mouth(color);
    this._el.pika.classList.add('carry');
    await this._walkTo(this._g.stand);
    this._face(-1);
    await this._wait(350);
    // Blüte im Bogen auf den Haufen bzw. in die Nische werfen, dort bleibt sie liegen
    this._el.pika.classList.remove('carry');
    this._mouth(null);
    this._toss(color, this._haySpot(Math.min(this._blooms.length, HAY_MAX - 1)));
    await this._wait(460);
    this._planOp({ t: 'gather', m: S.k >= 0 ? S.k : null, c: String(ci) });
    await this._wait(900);
  }

  // Stelle i auf der Oberfläche des Heuhaufens (Koordinaten der Heu-Grafik, 60 × 40), fest je Platz
  _haySpot(i) {
    const sx = 15 + seedRnd('hay', i, 0) * 30;
    const top = 10 + ((sx - 30) / 28) ** 2 * 26;
    const lo = top + 3;
    return { sx: +sx.toFixed(1), sy: +(lo + seedRnd('hay', i, 1) * (Math.min(35, top + 11) - lo)).toFixed(1) };
  }

  // Liegeplätze der Blüten in der Nische (Bau-Einheiten): Reihen von unten nach oben, abwechselnd 6 und 5
  _stashSlots() {
    const S = this._areal().stash;
    if (!S) return [];
    const F = this._areal().vh - this._areal().sink;
    const P = [];
    for (let row = 0; P.length < STASH_MAX; row++) {
      for (let k = 0; k < 6 - (row % 2) && P.length < STASH_MAX; k++) {
        P.push([S.x1 + 3.2 + (row % 2) * 1.5 + k * 2.75, F - 3.6 - row * 1.7 + (k % 2 ? 0.25 : -0.15)]);
      }
    }
    return P;
  }

  _toss(color, spot) {
    const { pW, pH, gy, hay } = this._g;
    const x0 = this._x + this._dir * 0.4 * pW;
    const y0 = gy - pH * 0.335 - this._lift;
    let dx;
    let dy;
    if (this._g.stash) {
      // Ziel: der Platz, auf dem die Blüte gleich in der Nische liegt
      const { l, u, base } = this._g.bur;
      const [bx, by] = this._stashSlots()[Math.min(this._blooms.length, STASH_MAX - 1)];
      dx = l + bx * u - x0;
      dy = base + by * u - y0;
    } else {
      // Ziel bei der Größe, die der Haufen gleich hat
      const hW = this._g.hW;
      const hs = 0.4 + Math.min(12, this._hay + 1) * 0.055;
      dx = hay + ((spot.sx - 30) / 60) * hW * hs - x0;
      dy = gy + 4 - ((40 - spot.sy) / 40) * hW * (2 / 3) * hs - y0;
    }
    const el = document.createElement('span');
    el.className = 'toss';
    el.innerHTML = `<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4.4" fill="${color}" stroke="rgba(0,0,0,.15)" stroke-width=".6"/>`
      + '<circle cx="5" cy="5" r="1.6" fill="#e0a032" opacity=".8"/></svg>';
    el.style.left = `${x0}px`;
    el.style.top = `${y0}px`;
    this._el.fx.appendChild(el);
    el.animate([
      { transform: 'translate(0, 0) rotate(0deg)' },
      { transform: `translate(${dx * 0.5}px, ${Math.min(dy, 0) - pH * 0.28}px) rotate(200deg)`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) rotate(360deg) scale(.75)` },
    ], { duration: 460, easing: 'ease-in-out', fill: 'forwards' });
    setTimeout(() => el.remove(), 480);
  }

  async _eatFood(food) {
    this._say('!');
    await this._wait(400);
    // (im Napf: seit 0.55 frisst er im Raum, ohne hinauszugehen)
    await this._approach(food.napf && this._roomG ? this._roomNapfX() : food.xf * this._W, 1.6);
    if (!this._foods.includes(food)) return;
    this._removeFood(food);
    // Die vorgemerkte Portion steht noch nicht im gemeinsamen Plan. Ein
    // gleichzeitiges Stück auf einer anderen Karte darf sie dort nicht abhaken.
    if (food.nachtrag) {
      food.nachtrag.e = true;
      this._foodKuerzen();
    } else if (food.t != null) {
      (this._foodDone ??= new Set()).add(food.t);
      this._planOp({ t: 'fate', ft: food.t, art: food.art });
    }
    await this._eat(FOOD[food.kind].color, 3800);
    this._memo(food.kind);
    this._cls('mlem', 950, true); // Zungenspitze: lecker
    // Zu hastig gefressen: gleich Schluckauf
    if (Math.random() < 0.25) this._hicDue = true;
    await this._wait(500);
    this._happy();
    this._jump('hop1');
    await this._wait(1300);
  }

  _onFeed() {
    if (!this._g) return;
    if (this._foods.filter((f) => !f.wartet).length >= FOOD_MAX || this._urlaubOn()) {
      if (this._urlaubOn()) this._urlaubPeep();
      const b = this._el.feed;
      b.classList.remove('no');
      void b.offsetWidth;
      b.classList.add('no');
      return;
    }
    this._found('feed');
    this._add('s', GAIN.feed);
    // Im Raum (Bau von innen): Steht er drinnen, fällt das Futter in den Napf, und er frisst dort (seit 0.55, _foodAdd).
    // Ist er gerade auf dem Weg hinein oder hinaus, fällt es auf die Wiese: dann gleich heraus, statt erst zu
    // warten, bis es liegt.
    if (this._roomOn && !this._roomPk) this._interrupt();
    const { fMin, fMax } = this._g;
    let xf = rnd(fMin, fMax);
    // nicht direkt auf den Pika fallen lassen
    if (Math.abs(xf * this._W - this._x) < this._g.pW * 0.6) xf = clamp(xf + 0.25 * pick([-1, 1]), fMin, fMax);
    // Das Futter steht im Tagesplan und fällt von dort auf allen Geräten (_foodFromPlan). t ist seine Kennung.
    const t = Math.max(sec(this._haNow()), ...(this._plan.fd || []).map((f) => f.t + 1000),
      ...(this._foodNachtrag || []).map((f) => f.t + 1000));
    const x = clamp(Math.round(((xf - fMin) / Math.max(1e-6, fMax - fMin)) * 99), 0, 99);
    const f = { t, x, k: Math.random() < 0.6 ? 0 : 1, e: false };
    if (this._foodPlatz()) this._planOp({ t: 'feed', f });
    else {
      this._foodMerken(f);
      this._foodAdd(f, true, true);
    }
  }

  // Beim Wiedersehen können drei Stücke unberührt im Plan stehen, aber noch auf die
  // Bestätigung warten. Ein vierter Eintrag würfe das älteste vorzeitig hinaus.
  _foodPlatz(P = this._plan) {
    const fd = P.fd || [];
    return fd.length < FOOD_MAX || fd[0].e || this._foodDone?.has(fd[0].t) || this._haNow() - fd[0].t > 864e5;
  }

  // Solange nichts davon herausging, konnte es auch keine andere Karte
  // fressen. Wie in _planCompose gelten offene Eingaben höchstens 30 Minuten.
  _foodOffen() {
    const now = this._haNow();
    return (this._planOps || []).filter((o) => o.t === 'feed' && !o.out && !o.folge && o.at > this._planAck && now - o.at < 30 * 6e4);
  }

  // Hat die andere Karte ihr Stück ebenfalls schon gesendet? Die Zuordnung
  // wird nur an der offenen Änderung vermerkt. Bei einem echten Folgetipp
  // können bis zu drei verschiedene Stücke ihre Plätze tauschen.
  _foodGleich(fd, now) {
    const meins = this._plan.fd;
    if (!fd?.length || !meins?.length) return;
    for (const o of this._planOps) {
      if (o.t !== 'feed' || !o.out || now - o.at >= 15000) continue;
      // Auch bei unveränderter Reihenfolge kann ein Bissen dazugekommen sein.
      // Ein später eintreffendes Einzelbild darf ihn nicht wieder aufheben.
      for (const f of o.folge || []) {
        const fertig = (g) => g.e && g.t === f.t && foodArt(g) === foodArt(f);
        if (meins.some(fertig) || fd.some(fertig)) f.e = true;
      }
      const t = o.folge?.[0].t ?? o.f.t;
      const folge = foodFolge(meins, fd, t);
      if (!folge) continue;
      for (const a of this._planOps) {
        if (a.t === 'feed' && a.f.t >= t && a.f.t <= folge.at(-1).t) a.folge = folge;
      }
      this._foodNummern(folge);
      return true;
    }
  }

  _foodNummern(fd) {
    // Zwischen zwei Einzelmeldungen kann noch die erste Blüte zu sehen sein.
    // Entscheidend ist deshalb, was gerade auf der Wiese oder im Maul steckt.
    const da = new Map((this._plan.fd || []).filter((f) => f.e && this._foodDone?.has(f.t)).map((f) => [f.t, foodArt(f)]));
    const bissen = this._planOps.filter((o) => o.t === 'fate' && o.art != null);
    for (const o of bissen) da.set(o.ft, o.art);
    for (const f of this._foods) if (!f.nachtrag) da.set(f.t, f.art);
    const nummer = new Map();
    for (const [t, art] of da) {
      if (!fd.some((f) => f.t === t && foodArt(f) !== art)) continue;
      const ziel = fd.filter((f) => foodArt(f) === art && Math.abs(f.t - t) <= 2000);
      // Eine nur anderswo gefressene Blüte belegt ihre alte Nummer nicht
      // länger, sobald dort eine andere steht. Ein eigener Bissen zieht mit.
      if (!ziel.length && !bissen.some((o) => o.ft === t)) this._foodDone?.delete(t);
      if (ziel.length !== 1 || [...da.values()].filter((k) => k === art).length !== 1) continue;
      nummer.set(t, ziel[0].t);
    }
    // Bei Zwischenständen erst verschieben, wenn auch der Zielplatz frei
    // wird. Ein gegenseitiger Tausch ist möglich, ein doppelter Platz nie.
    for (let i = 0; i < FOOD_MAX && nummer.size; i++) {
      for (const [von, zu] of nummer) if (da.has(zu) && !nummer.has(zu)) nummer.delete(von);
    }
    if (!nummer.size) return;
    // Erst alle alten Nummern einsammeln, dann die neuen vergeben.
    const fertig = [...nummer.keys()].filter((t) => this._foodDone?.delete(t));
    for (const t of fertig) this._foodDone.add(nummer.get(t));
    for (const f of this._foods) if (!f.nachtrag && nummer.has(f.t)) f.t = nummer.get(f.t);
    for (const a of this._planOps) if (a.t === 'fate' && nummer.has(a.ft)) a.ft = nummer.get(a.ft);
  }

  // Hat eine andere Karte inzwischen in derselben Sekunde gefüttert oder sind
  // die letzten Plätze besetzt? Nur eigene, noch nie gesendete Tipps lassen sich
  // sicher umnummerieren. Ihr „gefressen“ gehört ausschließlich zu diesem Stück.
  _foodFremd(fd) {
    if (!fd?.length) return;
    const neu = this._foodOffen();
    if (!neu.length) return;
    const ersetzt = Math.max(0, fd.length + neu.length - FOOD_MAX);
    if (neu.every((o) => o.f.t > fd.at(-1).t) && !fd.slice(0, ersetzt).some((o) => !o.e)) return;
    for (const o of neu) {
      const t = o.f.t;
      const stueck = this._foods.find((f) => !f.nachtrag && f.t === t);
      // Auch einen bereits gegessenen Nachtrag wieder freigeben. Sonst bliebe
      // die alte Nummer belegt und die fremde Portion mit dieser Nummer unsichtbar.
      const gegessen = this._foodDone?.delete(t);
      const f = { ...o.f, e: !!(o.f.e || gegessen) };
      if (stueck) stueck.nachtrag = f;
      this._foodMerken(f);
      this._planOps = this._planOps.filter((a) => a !== o && !(a.t === 'fate' && a.ft === t && !a.out));
    }
  }

  _foodMerken(f) {
    const liste = this._foodNachtrag ??= [];
    liste.push(f);
    liste.sort((a, b) => a.t - b.t);
    if (f.e) this._foodKuerzen();
  }

  // Wie im Plan höchstens die drei letzten gegessenen Stücke behalten. Auch
  // offline wächst die Liste damit nur um die gerade sichtbaren Portionen.
  _foodKuerzen() {
    const liste = this._foodNachtrag;
    const alt = liste.filter((f) => f.e).slice(0, -FOOD_MAX);
    if (alt.length) this._foodNachtrag = liste.filter((f) => !alt.includes(f));
  }

  _foodNachholen(P, now) {
    const liste = this._foodNachtrag;
    while (liste.length && now - liste[0].t > 864e5) liste.shift();
    if (!liste.length || !this._foodPlatz(P)) return null;
    const f = liste.shift();
    const t = Math.max(f.t, ...(P.fd || []).map((o) => o.t + 1000));
    const stueck = this._foods.find((o) => o.nachtrag === f);
    if (stueck) {
      stueck.t = t;
      stueck.nachtrag = null;
    }
    return { t: 'feed', f: { ...f, t }, at: now };
  }

  // Ein Stück, zu dem er beim Wegsehen erst unterwegs war, kann inzwischen woanders gefressen sein.
  // Nur alte Stücke warten auf den Abgleich. Ein neuer Tipp bleibt währenddessen möglich.
  _foodWieder() {
    this._foodAbgleich();
    const warten = !!this._cfg.plan_entity && !!this._bildAlt();
    // Sichtbare Stücke bleiben liegen. Erst wenn ein Platz frei wird, rückt das
    // nächste nach. So verschwindet keine eben erst gefallene Blüte beim Abgleich.
    const eigen = warten ? this._foodOffen() : [];
    let frei = FOOD_MAX - this._foods.filter((f) => !f.wartet).length;
    for (const f of this._foods) {
      if (warten && !f.nachtrag && !eigen.some((o) => o.f.t === f.t)) f.wartet = true;
      if (!warten && f.wartet && frei > 0) {
        f.wartet = false;
        frei--;
        if (f.napf) this._foodNapfPlatz(f);
      }
      f.el.hidden = !!f.wartet;
    }
  }

  // Solange man zusieht, darf er eine begonnene Mahlzeit selbst zu Ende spielen. Nach einer Pause gilt
  // der gemeinsame Stand. Nach drei neueren Portionen ist die alte schon aus der Liste gefallen.
  _foodAbgleich() {
    const fd = this._plan?.fd || [];
    for (const f of this._foods) {
      if (f.nachtrag) {
        if (this._haNow() - f.t > 864e5) this._removeFood(f);
        continue;
      }
      if (this._running && !this._asleep && !f.wartet) continue;
      // Auch bei einer kurzen Pause kann inzwischen ein neuer leerer Plan angekommen sein.
      const fehlt = this._planKnown && !this._bildAlt() && !fd.some((o) => o.t === f.t);
      if (fehlt || this._foodDone?.has(f.t) || this._haNow() - f.t > 864e5 || fd.some((o) => o.t === f.t && o.e)
        || (fd.length === FOOD_MAX && fd.every((o) => o.t > f.t))) {
        this._removeFood(f);
      }
    }
  }

  // Futter aus dem Tagesplan auf die Wiese: gerade gefüttert (auch auf einem anderen Gerät) fällt es herunter, sonst
  // liegt es schon da (Neuladen, Bildschirm war aus). Was dieses Gerät schon fressen sah, kommt nicht wieder.
  _foodFromPlan() {
    if (!this._el || !this._g) return;
    const now = this._haNow();
    const done = (this._foodDone ??= new Set());
    if (this._foods.length) this._foodAbgleich();
    // (älter als ein Tag fällt ohnehin heraus, siehe unten: Die Liste wüchse sonst, solange die Seite offen ist)
    for (const t of done) if (now - t > 864e5) done.delete(t);
    for (const f of this._plan?.fd || []) {
      if (f.e) {
        done.add(f.t);
        continue;
      }
      if (done.has(f.t) || now - f.t > 864e5 || this._foods.some((o) => !o.nachtrag && o.t === f.t)) continue;
      this._foodAdd(f, now - f.t < 2500);
    }
  }

  _foodAdd(f, drop, vormerken = false) {
    if (this._ausflug) this._interrupt(); // Das Stück fällt schon sichtbar auf die eigene Wiese.
    const { fMin, fMax } = this._g;
    const xf = fMin + (f.x / 99) * (fMax - fMin);
    const kind = FOOD_KINDS[f.k] || 'lz';
    const el = document.createElement('div');
    el.className = drop ? 'food drop' : 'food';
    el.style.setProperty('--xf', xf.toFixed(4));
    el.innerHTML = FOOD[kind].svg;
    // Steht er im Raum (und ist nicht schon auf dem Weg hinaus), fällt es dort in den Napf: dasselbe Stück aus dem
    // Tagesplan, nur an anderer Stelle gezeigt. Ein Gerät, das gerade die Wiese zeigt, lässt es dort fallen.
    const napf = !!this._roomOn && !!this._roomPk && !!this._roomG && this._action !== 'roomLeave';
    const food = { xf, kind, el, landed: !drop, t: f.t, art: foodArt(f), napf, platz: null };
    if (vormerken) food.nachtrag = f;
    if (this._foods.filter((o) => !o.wartet).length >= FOOD_MAX) food.wartet = el.hidden = true;
    if (napf) {
      el.classList.add('napf');
      if (!food.wartet) this._foodNapfPlatz(food);
      this._el.scene.appendChild(el);
    } else this._el.foods.appendChild(el);
    this._foods.push(food);
    const land = () => {
      food.landed = true;
      el.classList.remove('drop');
      if (food.wartet) return;
      if (this._asleep) {
        if (!drop) return;
        this._el.pika.classList.add('peek');
        setTimeout(() => this._el.pika.classList.remove('peek'), 900);
      } else if (!['eatFood', 'coffee', 'giftOpen'].includes(this._action)) {
        // Beim Kaffee nicht: das Futter frisst er ohnehin erst danach, er hüpfte nur vom Stein. Beim Auspacken
        // nicht: Der Inhalt verschwände ohne Vorführung („neuer Trick!“), das Futter frisst er gleich danach.
        if (this._action !== 'roomLeave') this._interrupt();
        // (roomLeave, Bau von innen: Der Tipp auf den Futterknopf hat ihn schon aus dem Raum losgeschickt, ein Abbruch
        // ließe ihn auf dem Weg zur Tür nur stocken)
      }
    };
    if (!drop) return land();
    // Sternchenaugen, wenn Futter kommt
    if (!this._asleep) this._cls('sparkle', 2600);
    food.landT = setTimeout(land, 800);
  }

  _initFlowers() {
    for (let i = 0; i < 5; i++) this._addFlower(false);
  }

  _addFlower(grow = true, at = null) {
    const { fMin, fMax } = this._g;
    let xf = at == null ? null : clamp(at, fMin, fMax);
    for (let tries = 0; xf == null || (at == null && tries < 12); tries++) {
      xf = rnd(fMin, fMax);
      if (this._flowers.every((f) => Math.abs(f.xf - xf) * this._W > 26)) break;
    }
    const color = pick(this._flowerPal());
    const el = document.createElement('div');
    el.className = grow ? 'flower grow' : 'flower';
    el.style.setProperty('--xf', xf.toFixed(4));
    el.style.animationDelay = grow ? '' : `${rnd(-3.6, 0).toFixed(2)}s`;
    // Ist sie gewachsen, kommt .grow wieder ab: Solange die Wachs-Animation neben dem Schaukeln in der Liste steht
    // (auch abgelaufen), rechnet Chromium das Schaukeln in jedem Bild im Hauptthread statt im Compositor (gemessen:
    // 60 Stil-Berechnungen je Sekunde statt 10–25, bis 0.49.1 den ganzen Tag, sobald eine Blume nachgewachsen war).
    // Die Klasse abzunehmen reicht dafür nicht: Der Zustand bleibt, bis sich die Zeiten des Schaukelns ändern. Darum
    // der neue Versatz GROW_SHIFT, dieselbe Stelle im Takt. (Eine positive Verzögerung allein kostet nichts.)
    if (grow) {
      el.onanimationend = (e) => {
        if (e.animationName !== 'grow' || e.target !== el || el.classList.contains('picked')) return;
        el.onanimationend = null;
        el.style.animationDelay = GROW_SHIFT;
        el.classList.remove('grow');
      };
    }
    el.innerHTML = FLOWER_SVG(color);
    this._el.flowers.appendChild(el);
    const f = { xf, color, el };
    this._flowers.push(f);
    this._flowerTint(f);
  }

  // Die fünf Blumenfarben dieses Areals in dieser Jahreszeit. Im Tagesplan stehen nur ihre Nummern (Vorrat,
  // Blumengeschenk): Frühling und Sommer malen sie wie bis 0.30, Herbst und Winter in ihren eigenen Farben.
  _flowerPal() {
    this._seasonK ??= seasonKey(this._festNow(), this._viewN());
    const own = this._areal().flowers;
    return (own ? FLOWER_SEASON_ALPIN : FLOWER_SEASON)[this._seasonK] || own || FLOWER_COLORS;
  }

  // Blumen im Licht des Augenblicks, ohne Filter über der schaukelnden Ebene: je Blume Blüte und Mitte, an der
  // Ebene Stiel und Blatt in den Farben der Jahreszeit. only: nur diese eine (neu gewachsen, umgefärbt).
  _flowerTint(only) {
    const L = this._lit;
    if (!L) return;
    const dim = (c) => rgbHex(dimRgb(c, L.lb, L.ls));
    if (!only) {
      const fs = this._el.flowers.style;
      fs.setProperty('--fst', dim(L.pal.stem));
      fs.setProperty('--flf', dim(L.pal.leaf));
    }
    for (const f of only ? [only] : this._flowers) {
      f.el.style.setProperty('--fc', dim(hexRgb(f.color)));
      f.el.style.setProperty('--fm', dim(hexRgb(flowerMid(f.color))));
    }
  }

  // Alle 2,5 Minuten wächst eine Blume nach (bis sechs). Sieht keiner hin, wächst nichts: Es wäre Arbeit am DOM auf
  // einer Karte im Hintergrund, und das Wachsen (.grow) sähe niemand.
  _regrow() {
    if (this._away()) return;
    if (this._g && this._flowers.length < 6) this._addFlower(true);
  }

  _nearestFlower() {
    let best = null;
    for (const f of this._flowers) {
      if (!best || Math.abs(f.xf * this._W - this._x) < Math.abs(best.xf * this._W - this._x)) best = f;
    }
    return best;
  }

  // Erst an der Blüte schnuppern (Nase wackelt, Kopf tief), dann pflücken
  async _sniffPick(f) {
    const p = this._el.pika;
    p.classList.add('sniff');
    await this._wait(rnd(600, 900));
    p.classList.remove('sniff');
    this._pickFlower(f);
  }

  _pickFlower(f) {
    this._flowers = this._flowers.filter((o) => o !== f);
    // (der Versatz des Schaukelns gälte sonst auch fürs Pflücken: Die Blume wäre sofort weg oder bliebe erst stehen)
    f.el.style.animationDelay = '';
    f.el.classList.add('picked');
    setTimeout(() => f.el.remove(), 400);
  }

  // Erst beim Sichtbarwerden ist klar, welcher Platz im Napf frei ist.
  _foodNapfPlatz(food) {
    const belegt = this._foods.filter((o) => o !== food && o.napf && !o.wartet).map((o) => o.platz);
    food.platz = [0, 1, 2].find((i) => !belegt.includes(i)) ?? 0;
    food.el.style.setProperty('--nx', `${(this._roomNapfX() + [0, -0.028, 0.028][food.platz] * this._H).toFixed(1)}px`);
  }

  // Die Ansicht des Raums schließt: Was im Napf lag, liegt wieder auf der Wiese, an seiner Stelle aus dem Tagesplan
  // (gefressen ist es nicht: Er frisst es draußen, oder es bleibt liegen, bis er aufwacht)
  _foodNapfAus() {
    for (const f of this._foods || []) {
      if (!f.napf) continue;
      f.napf = false;
      f.platz = null;
      f.el.classList.remove('napf');
      f.el.style.removeProperty('--nx');
      this._el.foods.appendChild(f.el);
    }
  }

  _removeFood(food) {
    clearTimeout(food.landT);
    this._foods = this._foods.filter((o) => o !== food);
    food.el.classList.add('gone');
    setTimeout(() => food.el.remove(), 350);
  }

  // Vorrat aus dem Tagesplan zeigen; wippt, wenn ein Bündel dazukam
  _hayFromPlan() {
    if (!this._el) return;
    // (im Urlaub verfällt nichts: Stand vom Beginn; bei der Rückkehr rückt der Anker um die Urlaubszeit, voff)
    const ur = this._plan.ur;
    const { n, c } = hayNow(this._plan.hay, ur && ur.d == null ? Math.min(this._haNow(), ur.t) : this._haNow());
    const pal = this._flowerPal();
    const key = `${n}|${c}|${this._arealKey}|${this._seasonK}`;
    if (key === this._hayKey) return;
    const more = this._hayKey != null && n > this._hay;
    this._hayKey = key;
    this._hay = n;
    this._blooms = [...c].slice(-STASH_MAX).map((d, i) => ({ color: pal[Number(d) % pal.length], ...this._haySpot(i) }));
    this._renderHay(more);
  }

  _renderHay(bounce) {
    const S = this._areal().stash;
    const sb = S && this._el.burrow.querySelector('.stashb');
    if (S) {
      if (!sb) return;
      // Heubett auf dem Nischenboden (wächst mit dem Vorrat), darauf die Blüten mit Stiel
      const F = this._areal().vh - this._areal().sink;
      const P = this._stashSlots();
      const n = this._blooms.length;
      const top = F - 2.2 - Math.max(Math.ceil(n / 5.5), this._hay / 3) * 1.7;
      const cx = (S.x1 + S.x2) / 2;
      const f = (v) => +v.toFixed(2);
      sb.innerHTML = `<path d="M${S.x1 + 0.8} ${F + 1} V${F - 1.4} Q${cx} ${f(top)} ${S.x2 - 0.8} ${F - 1.4} V${F + 1}Z"`
        + ' fill="#dcbc6a" stroke="#a9853a" stroke-width=".45"/>'
        + `<path d="M${S.x1 + 3} ${F - 1.2} l2.2 -1.4 M${cx - 2} ${F - 1} l2.6 -1.6 M${S.x2 - 6} ${F - 1.3} l2 -1.2"`
        + ' stroke="#b38c3c" stroke-width=".4" fill="none"/>'
        + this._blooms.map((b, i) => {
          const [x, y] = P[i];
          return `<g${bounce && i === n - 1 ? ' class="new"' : ''}>`
            + `<path d="M${f(x - 2.1)} ${f(y + 1.1)} Q${f(x - 1.1)} ${f(y + 0.3)} ${f(x)} ${f(y)}" stroke="#5e8f3e" stroke-width=".5" fill="none"/>`
            + `<circle cx="${f(x)}" cy="${f(y)}" r="1.5" fill="${b.color}" stroke="rgba(0,0,0,.22)" stroke-width=".25"/>`
            + `<circle cx="${f(x)}" cy="${f(y)}" r=".55" fill="#e0a032"/></g>`;
        }).join('');
      return;
    }
    const hay = this._el.hay;
    hay.style.setProperty('--hs', (0.4 + this._hay * 0.055).toFixed(3));
    hay.querySelector('.hayb').innerHTML = this._blooms.map((b) =>
      `<circle cx="${b.sx}" cy="${b.sy}" r="2.4" fill="${b.color}" stroke="rgba(0,0,0,.15)" stroke-width=".4"/>`
      + `<circle cx="${b.sx}" cy="${b.sy}" r=".9" fill="#e0a032" opacity=".8"/>`).join('');
    if (bounce) {
      hay.classList.remove('boing');
      void hay.offsetWidth;
      hay.classList.add('boing');
    }
  }
}
