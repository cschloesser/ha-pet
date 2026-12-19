// Bausteine: laufen, stellen, schauen, fressen, springen, sprechen, Herzchen, Mimik, Zeichen über dem Kopf,
// Schriftzug, Funkeln

import { rnd, pick, clamp, hasKey } from '../logik/hilfen.js';
import { calmMotion } from '../logik/bewegung-reduzieren.js';
import { LANE_DY, LANE_S } from '../logik/einstellungen.js';
import { buehneZ, REIHE, spurBogen } from '../logik/buehne.js';
import { MIMIK, MIMIK_CLS } from '../logik/interaktion.js';
import { HOP_MS, hopRound, EAR_SWING, JUMPS, jumpBusy } from '../logik/beschaeftigungen.js';
import { ROOM_BED_UP } from '../logik/stube.js';
import { ICON_HEART, STAR } from '../grafik/szene.js';
import { EMOTE } from '../grafik/momente.js';
import { drehung, WENDE_MS } from '../grafik/schuechtern.js';

export class Bausteine {
  // lane (Tiefe): 1 = hintere Spur. Alle anderen Wege führen auf die vordere Spur zurück.
  // back: rückwärts, er dreht sich nicht in Laufrichtung (ein paar Schritte vom Bild zurücktreten)
  async _walkTo(x, speed = 1, steady = false, lane = 0, back = false) {
    const { pW, xR } = this._g;
    x = clamp(x, pW * 0.45, xR);
    lane = this._cfg.depth ? lane : 0;
    const vor = this._lane || 0;
    if (lane === vor && Math.abs(x - this._x) < 4) return;
    const bogen = lane !== vor ? spurBogen(this._g, this._x, x, pW, lane) : null;
    if (!steady && !back && this._action === 'wander' && !calmMotion()) {
      const erstes = bogen?.find((ort) => Math.abs(ort - this._x) >= 4);
      const dx = (erstes ?? x) - this._x;
      if (Math.abs(dx) >= pW * 0.55) {
        const ort = this._g;
        await this._losblick(dx > 0 ? 1 : -1);
        if (this._g !== ort) return; // Kartengröße geändert, das alte Ziel läge womöglich außerhalb
      }
    }
    if (bogen) {
      // Bis zur Kehre, um das Geröll und zum Ziel. Ein Abbruch an jeder Stelle hält ihn dort an.
      const tempo = Math.max(speed, 1.3);
      await this._walkTeil(bogen[0], tempo, true, vor, back, true);
      await this._walkTeil(bogen[1], tempo, true, lane, back, true);
      return this._walkTeil(x, tempo, true, lane, back);
    }
    return this._walkTeil(x, speed, steady, lane, back);
  }

  async _walkTeil(x, speed, steady, lane, back, weiter = false) {
    const { pW } = this._g;
    if (!this._cfg.depth) lane = 0;
    const dx = x - this._x;
    const vor = this._lane || 0;
    const dl = lane !== vor;
    if (Math.abs(dx) < 4 && !dl) return;
    if (Math.abs(dx) >= 4 && !back) this._face(dx > 0 ? 1 : -1);
    // Der Spurwechsel zählt wie ein kurzes Stück Weg
    const dist = Math.max(Math.abs(dx), dl ? pW * 0.6 : 0);
    const p = this._el.pika;
    // Gangart: kurze Wege trippelt er, eilig macht er große Hopser
    const gait = dist < pW * 0.8 && speed <= 1.2 ? 'trip' : speed >= 1.8 ? 'bighop' : null;
    // Der Weg dauert ganze Hopser (das Tempo gibt dafür ein wenig nach): Er kommt am Boden an statt mitten im Sprung
    const dur = hopRound((dist / (pW * 0.85 * speed)) * 1000, HOP_MS[gait || 'hop']) / 1000;
    // Beim Herumhoppeln stolpert er selten über die eigenen Füße
    const stumble = !steady && !dl && this._action === 'wander' && Math.abs(dx) > pW * 1.5 && Math.random() < 0.05;
    p.style.transition = `transform ${dur.toFixed(2)}s linear`;
    this._lane = lane;
    this._setX(x);
    // Ebene (Bühne) erst auf halbem Weg wechseln: bis dahin steht er noch auf der alten Spur
    if (dl) {
      this._pikaZ(vor);
      this._laneZT = setTimeout(() => this._pikaZ(), dur * 500);
    }
    p.classList.add('walking');
    if (gait) p.classList.add(gait);
    try {
      if (stumble) {
        await this._wait(dur * 550);
        this._freeze();
        p.classList.remove('walking');
        p.classList.add('stumble');
        this._emote('drop', 1400);
        await this._wait(750);
        p.classList.remove('stumble');
        this._say('hoppla!', 900);
        this._blush(1500);
        await this._wait(500);
        return await this._walkTo(x, speed, true, lane);
      }
      await this._wait(dur * 1000);
    } finally {
      if (gait) p.classList.remove(gait);
    }
    p.classList.remove('walking');
    if (!weiter) this._cls('lnd', 600, true);
    this._bubbleRefit(); // angekommen: eine Blase, die unterwegs nur für den Start passte, gilt jetzt fürs Ziel
  }

  async _approach(x, speed) {
    const dir = Math.abs(x - this._x) < 2 ? this._dir : Math.sign(x - this._x);
    const ziel = x - dir * this._g.pW * 0.36;
    // Zu nah zum Zugreifen: einen Schritt zurücktreten, den Blick noch am Ziel.
    const zurueck = !this._lane && (ziel - this._x) * dir < 0;
    if (zurueck) this._face(dir);
    await this._walkTo(ziel, speed, false, 0, zurueck);
    this._face(x >= this._x ? 1 : -1);
    if (this._el.pika._dreht) await this._ausdrehen();
  }

  // svg: Grafik des Futters (24 × 24), wenn es keine Blüte ist
  async _eat(color, ms, svg = null) {
    const p = this._el.pika;
    const m = this._el.mfood;
    this._mouth(color, svg);
    p.style.setProperty('--eat', `${ms}ms`);
    m.classList.remove('shrink');
    void m.getBoundingClientRect();
    m.classList.add('shrink');
    p.classList.add('eating');
    await this._wait(ms);
    p.classList.remove('eating');
    this._mouth(null);
  }

  // Nur die Kulisse erbt den Versatz. An der ganzen Szene träfe jede neue
  // Laufstrecke auch Pika, Requisiten und das vollständige Zimmer im Bau.
  _parallaxe(x) {
    const ziel = this._cfg.depth && this._W ? clamp(x / this._W * 2 - 1, -1, 1).toFixed(3) : null;
    if (ziel === this._plx) return;
    this._plx = ziel;
    for (const el of this._kulisse || []) {
      if (ziel === null) el.style.removeProperty('--plx');
      else el.style.setProperty('--plx', ziel);
    }
  }

  _setX(x, instant, mass = null) {
    const p = this._el.pika;
    this._x = x;
    if (instant) p.style.transition = 'none';
    // Auf dem Stein (weiter hinten) etwas kleiner, Ursprung sind die Füße. Tiefe: auf der
    // hinteren Spur höher und kleiner
    const ly = this._laneDy();
    // Beim Mitfahren mit depth steht er vorn auf dem Roboter (_reiter): nicht weiter hinten, also nicht kleiner
    const s = mass ?? ((this._lift > 0 && !this._reiter ? 0.9 : 1) * (ly ? LANE_S : 1));
    p.style.transform = `translate(${(x - this._g.pW / 2).toFixed(1)}px, ${(-this._lift - ly).toFixed(1)}px)`
      + (s !== 1 ? ` scale(${s.toFixed(3)})` : '');
    // Die Sprech-Ebene läuft mit: gleiche Überblendung (gesetzt in _walkTo, _hopTo oder hier), gleiches Ziel
    const t = this._el.psay.style;
    t.transition = p.style.transition;
    t.transform = p.style.transform;
    if (this._a2LanternWeg) this._a2LanternFollow(p.style.transition);
    p.classList.toggle('lane1', !!ly);
    clearTimeout(this._laneZT);
    this._laneZT = null;
    this._pikaZ();
    // Kulisse folgt dem Pika ein wenig (-1 links … 1 rechts), die Übergänge macht das CSS
    if (this._cfg.depth) this._parallaxe(x);
    if (instant) void p.offsetWidth;
    this._bubbleRefit();
  }

  // Tiefe (depth): Bereich der hinteren Spur für eine Figur der Breite w (px, Mitte der Figur). Sie führt über die
  // ganze Wiese, hinter Heu und Stein vorbei (beide stehen davor, siehe REIHE): von der Mitte des Heuhaufens bzw.
  // rechts neben der Nische bis an den rechten Rand. Links davon steht der Bau (er liegt hinter der Spur, seine
  // Tür auf der Bodenlinie: Wer hinten an ihm vorbeiginge, stünde in der Wand).
  _laneRange(w = this._g.pW) {
    const g = this._g;
    const l = g.stash ? g.hayR + w * 0.3 : g.hay;
    return [l, Math.max(l, this._W - w * 0.45)];
  }

  // Bühne: Ebene des Pikas aus seinem Fußpunkt (lane: die Spur, sonst die jetzige). Im Bau zählt der Eingang (Rang
  // pikaBau, vor den Vögeln, hinter Pino). Auf dem Stein, im Sprung und beim Mitfahren zählt der Fußpunkt, von dem er
  // abgesprungen ist: Hochspringen geht nur von der vorderen Spur (_hopTo), die Höhe (_lift) zählt nicht. Ausnahme
  // mit depth: Auf dem Saugroboter (_reiter, _sigRide) steht er vorn auf dem vorderen Wiesenstreifen, vor allem.
  _pikaZ(lane = this._lane) {
    const p = this._el.pika;
    const hinten = this._cfg.depth && lane && !(this._lift > 0) ? LANE_DY : 0;
    // Im Raum (Bau von innen) steht er zwischen dessen beiden Schichten, über der ganzen Bühne; in der Nahaufnahme
    // (er zeigt sein Werkstück) vor beiden, wie draußen vor allem am Boden
    p.style.zIndex = this._roomPk || this._ausflug?.h ? (this._shyState ? 'var(--z-stn)' : 'var(--z-stp)') : String(p.classList.contains('inside') ? buehneZ(0, 'pikaBau')
      : this._reiter ? buehneZ(REIHE.rand, 'reiter') : buehneZ(this._shyState?.foot ?? -hinten, 'pika'));
  }

  // y für den Anteil f der Größeneinheit, gemessen ab der Oberkante der Bühne (die unteren H px der Karte): für
  // alles in der Luft, das zum Pika gehört (Drachen, Ballon, Funkeln am Himmel). Auf normalen Karten H · f.
  _sy(f) {
    return this._Hs - this._H + this._H * f;
  }

  // Tiefe (depth, seit 0.44 Standard): Höhe der hinteren Spur über der Bodenlinie, sonst 0
  _laneDy() {
    return this._cfg.depth && this._lane && !(this._lift > 0) ? this._H * LANE_DY : 0;
  }

  // Wo der Pika gerade wirklich steht. Beim Laufen ist this._x schon das Ziel, die CSS-Transition
  // bewegt ihn erst noch dorthin.
  _liveX() {
    const t = getComputedStyle(this._el.pika).transform;
    return t && t !== 'none' ? new DOMMatrixReadOnly(t).m41 + this._g.pW / 2 : this._x;
  }

  _liveLift() {
    const t = getComputedStyle(this._el.pika).transform;
    return t && t !== 'none' ? -new DOMMatrixReadOnly(t).m42 : this._lift;
  }

  _freeze() {
    const x = this._liveX();
    const e = this._liveLift();
    if (this._lift > 0) this._lift = Math.max(0, e);
    else {
      // Am Boden misst _liveLift nur die Höhe der Spur. Mitten im Spurwechsel: auf der Spur bleiben, der er schon
      // näher ist. Eine eigene Höhe hat er dabei nicht: Bis 0.49.1 blieb hier der Rest des Spurwechsels stehen
      // (oder auf der hinteren Spur ein Rundungsrest von 3e-15 px, die Höhe steht mit einer Nachkommastelle im
      // Stil), und _step schickte ihn mit hopDown quer über die Wiese an den Fuß des Aussichtssteins.
      if (this._cfg.depth) this._lane = e > this._H * LANE_DY / 2 ? 1 : 0;
      this._lift = 0;
    }
    this._setX(x, true);
  }

  _face(dir, sofort = false) {
    if (dir !== this._dir || sofort) this._wende(this._el.pika, sofort ? 0 : dir);
    this._dir = dir;
    this._el.pika.classList.toggle('left', dir < 0);
    if (this._a2LanternWeg && dir !== this._a2LanternWeg.dir) this._a2LanternFollow();
    this._bubbleRefit(); // der Anker wechselt die Seite
  }

  // Blattschirm, Blüten und Holzboot können sich mitdrehen. Ein Werkzeug,
  // das an einem eigenen Platz steht, bleibt in der seitlichen Haltung.
  _wende(el, dir) {
    if (!el) return;
    // Wenn es gleich wieder zurückgeht, genau vom letzten gezeichneten
    // Zwischenbild in die entgegengesetzte Richtung laufen.
    const ab = dir && el._dreht?.ziel === -dir ? WENDE_MS - el._dreht.zeit : 0;
    if (el._dreht) {
      cancelAnimationFrame(el._dreht.raf);
      el._dreht.clear();
      el.classList.remove('wendet');
      el._dreht = null;
    }
    if (!dir || ab >= WENDE_MS || !this._running || typeof requestAnimationFrame !== 'function' || !el.querySelector?.('.flip') || calmMotion()) return;
    const pika = el === this._el.pika;
    if (pika && (this._inside || this._shyState || this._a2LanternCarry)) return;
    const k = el.classList;
    // Beim sofortigen Szenenwechsel kann die Pfote noch am Papier liegen.
    // Mit der Flasche im Maul drehen sich Figur und Glas als Ganzes.
    const frei = !['eating', 'reading', 'cooking', 'crafting', 'coffee', 'gaming', 'rout', 'rin', 'post-blick', 'see-traegt',
      'spy', 'wcan', 'sling', 'tablet', 'boating', 'painting', 'crowned'].some((c) => k.contains(c))
      && (!k.contains('carry') || !el.querySelector('.mfood.item') || !!el.querySelector('.bach-holz'));
    const pino = k.contains('fr-pino');
    const ganz = (pika || pino) && frei && 'translate' in el.style;
    const bild = drehung(el, dir, ganz, pino);
    if (ganz) k.add('wendet');
    el._dreht = bild;
    const jetzt = performance.now();
    const start = jetzt - ab;
    bild.ziel = dir;
    bild.ende = start + WENDE_MS;
    let zuletzt = -Infinity;
    const frame = (jetzt) => {
      if (el._dreht !== bild) return;
      const t = jetzt - start;
      if (t >= WENDE_MS) {
        bild.clear();
        k.remove('wendet');
        el._dreht = null;
        return;
      }
      // Auch auf einer schnellen Anzeige genügen rund 16 Bilder für die kleine Drehung.
      if (jetzt - zuletzt >= 14) {
        bild.zeit = Math.max(0, t);
        bild.draw(bild.zeit);
        zuletzt = jetzt;
      }
      bild.raf = requestAnimationFrame(frame);
    };
    frame(jetzt);
  }

  // Am Ende der Bewegung sitzt die Pfote am Griff und das Futter am Maul.
  // Nur die noch fehlende Zeit abwarten, auch bei einer kurzen Gegenwende.
  async _ausdrehen() {
    const p = this._el.pika;
    const d = p._dreht;
    if (!d) return;
    const rest = d.ende - performance.now();
    if (rest > 0) await this._wait(Math.ceil(rest));
    if (p._dreht === d) this._wende(p, 0);
  }

  // Was er im Maul hat: eine Blüte in color, oder mit svg (24 × 24) genau dieses Futter. null: nichts mehr.
  _mouth(color, svg = null) {
    const m = this._el.mfood;
    m.classList.remove('n2', 'n3'); // ein Sträußchen (_mouthBunch) gilt nur, bis das Maul wieder etwas anderes hält
    if (!color) return m.classList.remove('shrink');
    this._el.pika.style.setProperty('--mf', color);
    const it = m.querySelector('.mf-item');
    if (it && (it._svg || null) !== svg) {
      it._svg = svg;
      it.innerHTML = svg ? svg.replace(/^\s*<svg[^>]*>|<\/svg>\s*$/g, '') : '';
    }
    m.classList.toggle('item', !!svg && !!it);
  }

  // Ein Sträußchen im Maul: bis zu drei Blüten in ihren Farben (die erste in der Mitte, die zweite rechts darüber, die
  // dritte rechts darunter). Leer: nichts mehr. Bis 0.52.0 sah man beim Zutatenholen immer nur die zuletzt gepflückte.
  _mouthBunch(farben) {
    this._mouth(farben[0] || null);
    const n = Math.min(farben.length, 3);
    for (let i = 1; i < n; i++) this._el.pika.style.setProperty(`--mf${i + 1}`, farben[i]);
    if (n > 1) this._el.mfood.classList.add(`n${n}`);
  }

  // fresh: der Sprung trägt ihn woandershin (_hopTo), er beginnt in jedem Fall neu
  _jump(kind, fresh = false) {
    if (kind === 'binky' && calmMotion()) kind = 'hop1'; // Bewegung reduzieren: ruhiger Hüpfer statt Luftsprung
    // Noch in der Luft vom letzten Sprung (schnelle Tipps, Schreck beim Blitz): den zu Ende springen. Ein neuer
    // finge am Boden an, er schnappte aus der Luft herunter.
    const J = this._jumpOn;
    if (!fresh && J && jumpBusy(J.kind, Date.now() - J.at)) return;
    this._jumpOn = { kind, at: Date.now() };
    const j = [this._el.jump, this._el.shadow, this._el.psay].filter(Boolean); // Schatten und Sprech-Ebene machen den Sprung mit
    this._sprungStart(j, kind);
    clearTimeout(this._jumpT);
    this._jumpT = setTimeout(() => j.forEach((el) => el.classList.remove(kind)), JUMPS[kind]?.ms ?? 1000);
    this._earSwing(this._el.pika, kind);
  }

  // Nur nach einem gerade erst gestarteten Sprung muss der Browser die Pause
  // dazwischen sehen. Auch beim Wechsel teilen sich beide Sprünge die Animation der Pfoten.
  _sprungStart(teile, kind) {
    const kl = teile[0].classList;
    if (kl.contains('hop1') || kl.contains('binky')) {
      for (const el of teile) el.classList.remove('hop1', 'binky');
      void teile[0].offsetWidth;
    }
    for (const el of teile) el.classList.add(kind);
  }

  // Ohren schwingen bei einem Sprung auf der Stelle nach (EAR_SWING), bei Pika und Pino (root: .pika bzw. .friend).
  // Als eigene Animation der Eigenschaft rotate statt über den Stil: Die Drehung kommt zur Haltung der Ohren dazu
  // (hängend bei .sad und .meh, angelegt bei .flat: Sie schwingen um ihre Lage, nicht bis fast senkrecht hoch), und
  // sie nimmt keiner Ohr-Regel den Platz (Flappen beim Antippen, Zucken, Wippen beim Seilspringen, Verbeugung;
  // als Regel am Sprung schlug sie alle und wurde beim Fangen auf 0,21 s gekürzt). Nicht mitten im Hoppeln (da
  // wippen die Ohren schon) und nicht mit „Bewegung reduzieren“. Ein Browser ohne rotate lässt es einfach weg.
  _earSwing(root, kind) {
    root._earAn?.forEach((a) => a.cancel());
    root._earAn = null;
    const S = EAR_SWING[kind];
    if (!S || calmMotion() || root.classList.contains('walking')) return;
    const frames = [{ rotate: '0deg', easing: 'ease-out' },
      ...S.k.map(([offset, deg]) => ({ offset, rotate: `${deg}deg`, easing: 'ease-out' })), { rotate: '0deg' }];
    root._earAn = [...root.querySelectorAll('.ear-l, .ear-r')].map((ear) =>
      ear.animate?.(frames, { duration: S.ms, delay: ear.classList.contains('ear-r') ? 50 : 0 })).filter(Boolean);
  }

  _happy(ms = 1200) {
    const p = this._el.pika;
    p.classList.add('happy');
    clearTimeout(this._happyT);
    this._happyT = setTimeout(() => p.classList.remove('happy'), ms);
    this._hearts(3);
  }

  // loud: auch dem Bildschirmleser ansagen (sparsam, siehe _announce)
  _say(text, ms = 1400, loud = false) {
    if (loud) this._announce(text);
    this._denkAus(true); // die Denkblase der Signale im Raum weicht dem, was er sagt
    this._el.say.textContent = text;
    this._bubble(this._el.say, true);
    clearTimeout(this._sayT);
    this._sayT = setTimeout(() => this._bubble(this._el.say, false), ms);
  }

  // Höchstens alle 20 s etwas in die aria-live-Region, damit der Bildschirmleser nicht dauernd plappert
  _announce(text) {
    const now = Date.now();
    if (!this._el.sr || now - (this._srAt || 0) < 20000) return;
    this._srAt = now;
    this._el.sr.textContent = `${this._cfg?.name || 'Pika'}: ${text}`;
  }

  _bubble(el, on) {
    el.classList.toggle('on', on);
    if (!on) return;
    // Am Kartenrand ins Bild schieben: der Pika (auf dem Stein 0,9 groß um die Füße) bzw. Pino an seinem Ziel
    const fr = this._fr?.say === el ? this._fr : null;
    if (fr) this._bubbleFit(el, fr.x, this._g.pW * this._frSc(fr), this._frLaneDy(fr) ? LANE_S : 1, this._frLive(fr).x);
    else if (el.parentElement === this._el.anchor) this._bubbleFit(el, this._x, this._g?.pW, this._lift > 0 ? 0.9 : this._laneDy() ? LANE_S : 1, this._g ? this._liveX() : null);
  }

  // Blase el so verschieben (--bx), dass sie 4 px vom Rand bleibt. cx: Mitte der Hülle (Ziel, beim Laufen schon dort),
  // w0: deren Breite, s: Verkleinerung um die Mitte. Gemessen wird nur, wenn sie gerade zu sehen ist.
  // cx2: wo die Hülle gerade wirklich ist (unterwegs; sonst wie cx). Die Blase soll dann am Start und am Ziel im Bild
  // sein, dazwischen ist sie es damit auch. Bis 0.49.1 zählte nur das Ziel: Sagte er am Rand etwas und lief gleich
  // los, stand sie die ersten Schritte bis zu 70 px über den Rand hinaus. Reicht der Platz nicht für beide Enden
  // (langer Weg auf schmaler Karte), zählt, wo er gerade ist; am Ziel passt _walkTo sie noch einmal ein.
  _bubbleFit(el, cx, w0, s = 1, cx2 = null) {
    if (!this._g || !el.classList.contains('on')) return;
    const w = el.offsetWidth;
    const inside = el.parentElement === this._el.anchor && this._el.pika.classList.contains('inside');
    const off = (el.parentElement.offsetLeft - w0 / 2) * s - w * (inside ? 0.06 : 0.35);
    const now = cx2 ?? cx;
    // Auf gleicher Höhe wie Futter- oder Päckchen-Knopf: links davon bleiben, sonst verdeckt der Knopf die Blase
    let R = this._W - 4;
    const sr = this._szeneRect(this._el.scene);
    const er = this._szeneRect(el);
    // Beim Einblenden ist die Blase noch klein. Ein unmittelbar folgender
    // Freudensprung trägt sie bis zu einer halben Figurenhöhe nach oben.
    const hoch = (el.offsetHeight || er.height || 0) * 1.1 + w0 / 2.4;
    const oben = Math.min(er.top, er.bottom - hoch * s);
    for (const b of [this._el.feed, this._el.gbtn]) {
      const r = this._szeneRect(b);
      if (r?.width && er.bottom > r.top && oben < r.bottom) R = Math.min(R, r.left - sr.left - 4);
    }
    // Spielraum von --bx: mindestens lo (linker Rand), höchstens hi (rechter Rand, Knöpfe); am liebsten 0. Passt die
    // Blase gar nicht hinein, gewinnt der linke Rand (der Anfang des Texts bleibt lesbar).
    const fit = (a, b) => {
      const lo = 4 - (Math.min(a, b) + off);
      const hi = R - w - (Math.max(a, b) + off);
      return lo > hi ? null : clamp(0, lo, hi);
    };
    const bx = fit(cx, now) ?? fit(now, now) ?? 4 - (now + off);
    // Von der ungesprungenen Lage aus messen, auch mitten im Sprung.
    // Auf kleinen Karten bleibt unter der Statusleiste weniger Luft.
    const anker = el.parentElement;
    const stats = this._szeneRect(this._el.stats);
    if (anker.parentElement && stats?.width) {
      const y = anker.parentElement.getBoundingClientRect().top + (anker.offsetTop + el.offsetTop) * s;
      const rand = Math.min(cx, now) + off + bx + sr.left < stats.right + 4 ? stats.bottom : sr.top;
      anker.style.setProperty('--wort-frei', Math.min(0, Math.ceil((rand + 5 - y) / s)) + 'px');
    }
    // Zuerst alle Maße nehmen. Der seitliche Versatz ändert keine der Höhen.
    el.style.setProperty('--bx', `${bx.toFixed(1)}px`);
    el.style.setProperty('--bs', (1 / s).toFixed(4)); // --bx in Kartenpixeln, auch auf dem Stein
  }

  // Sprech- und Denkblase des Pikas neu einpassen (nach Drehen, Laufen, Bau)
  _bubbleRefit() {
    if (!this._g) return;
    const on = [this._el.say, this._el.think].filter((el) => el.classList.contains('on'));
    if (!on.length) return;
    const s = this._lift > 0 ? 0.9 : this._laneDy() ? LANE_S : 1;
    const live = this._liveX();
    for (const el of on) this._bubbleFit(el, this._x, this._g.pW, s, live);
  }

  _hearts(n) {
    const { pW, pH, gy, hole } = this._g;
    const lift = this._liveLift();
    // Beim Spurwechsel zählt die aktuelle Größe, nicht die Zielspur.
    const s = this._liveScale(lift);
    const dreh = this._el.pika._dreht;
    let x = this._liveX() + (dreh?.dir ?? this._dir) * pW * (0.25 + (dreh?.dx || 0) / 120) * s;
    let y = gy - pH * (0.945 - 0.25) * s - lift;
    if (this._shyState) {
      ({ x, y } = this._nosePos());
    } else if (this._inside) {
      x = hole.cx;
      y = hole.top + (hole.lip - hole.top) * 0.2;
    } else if (this._el.pika.classList.contains('inbed')) {
      // Im Bett sitzt er um die Höhe der Matratze höher, und die steckt nicht in _lift (sie hängt nur an der Klasse):
      // Bis 0.52.0 stiegen die Herzchen darum an seiner Brust auf statt am Kopf
      y -= pH * ROOM_BED_UP + this._roomPx(this._roomG?.bettExtra || 0);
    }
    for (let i = 0; i < n; i++) {
      const h = document.createElement('span');
      h.className = 'heart';
      h.innerHTML = ICON_HEART;
      h.style.left = `${x + rnd(-pW * 0.12, pW * 0.12)}px`;
      h.style.top = `${y}px`;
      h.style.setProperty('--dx', `${rnd(-pW * 0.3, pW * 0.3)}px`);
      h.style.animationDelay = `${i * 110}ms`;
      this._fxEl().appendChild(h);
      setTimeout(() => h.remove(), 1700 + i * 110);
    }
  }

  _blink() {
    const p = this._el.pika;
    if (this._asleep) return;
    p.classList.add('blink');
    setTimeout(() => p.classList.remove('blink'), 140);
    if (Math.random() < 0.25) {
      setTimeout(() => p.classList.add('blink'), 280);
      setTimeout(() => p.classList.remove('blink'), 420);
    }
  }

  _twitch() {
    if (this._asleep) return;
    const c = pick(['twitch-l', 'twitch-r']);
    const p = this._el.pika;
    p.classList.add(c);
    setTimeout(() => p.classList.remove(c), 550);
  }

  // ---------- Mimik ----------

  // Brauen und Mund für Trauer ('sad'), Trotz ('defy'), Stolz ('proud') und Staunen ('awe'); null nimmt sie zurück.
  // ms: so lange, sonst bis zum Ende der Aktion (_cleanup). Die Teile sitzen im Gesicht (.face): Sie wandern mit dem
  // Blick und der Spiegelung mit und fehlen in der Rückansicht. Im Schlaf, beim Fressen, Gähnen, Pfeifen und Trinken
  // blendet das CSS sie aus.
  _mimik(name, ms = 0) {
    const p = this._el?.pika;
    if (!p) return;
    clearTimeout(this._mimT);
    const d = name && hasKey(MIMIK, name) ? MIMIK[name] : null;
    if (this._mim || d) p.classList.remove('mi', ...MIMIK_CLS);
    this._mim = d ? name : null;
    if (!d) return;
    (this._el.mim ??= p.querySelector('.mim'))?.setAttribute('d', d);
    p.classList.add('mi', `mi-${name}`);
    if (ms > 0) this._mimT = setTimeout(() => this._mimik(null), ms);
  }

  // Zustandsklasse c für ms Millisekunden (eigener Zeitgeber je Klasse; restart spielt die Animation neu ab)
  _cls(c, ms, restart) {
    const p = this._el.pika;
    if (restart && p.classList.contains(c)) {
      p.classList.remove(c);
      void p.offsetWidth;
    }
    p.classList.add(c);
    const T = (this._clsT ??= {});
    clearTimeout(T[c]);
    T[c] = setTimeout(() => p.classList.remove(c), ms);
  }

  _blush(ms = 1800) {
    if (!this._asleep) this._cls('blush', ms);
  }

  _noseWiggle() {
    if (this._asleep || this._action === 'eatFood' || this._action === 'nod') return;
    this._cls('nosey', 850, true);
  }

  // Kleines Zeichen über dem Kopf: ? ! Schweißtropfen, Funkeln, Grummelwolke
  _emote(kind, ms = 1500) {
    const a = this._el.anchor;
    if (!a) return;
    const el = document.createElement('span');
    el.className = `emo emo-${kind}`;
    el.innerHTML = EMOTE[kind] ?? kind;
    el.style.setProperty('--emt', `${ms}ms`);
    a.appendChild(el);
    setTimeout(() => el.remove(), ms + 60);
  }

  _liveScale(lift) {
    if (this._steinFlug) return 1 - 0.1 * clamp(lift / this._g.rock.lift, 0, 1);
    if (this._lift > 0) return 0.9;
    return this._cfg.depth ? 1 - (1 - LANE_S) * clamp(lift / (this._H * LANE_DY), 0, 1) : 1;
  }

  // Wo die Nase gerade ist (Szene-Pixel), auch auf der hinteren Spur und mitten in der Wende.
  _nosePos() {
    if (this._shyState) {
      const n = this._shyState.view.nose.getBoundingClientRect();
      const r = this._el.scene.getBoundingClientRect();
      if (r.width && r.height) return {
        x: (n.left + n.width / 2 - r.left) * this._W / r.width,
        y: (n.top + n.height / 2 - r.top) * this._Hs / r.height,
      };
    }
    return this._noseAt(this._liveX(), this._liveLift());
  }

  // Dieselbe Nase am Ziel einer Bewegung, ohne den laufenden Übergang auszulesen.
  _noseAt(x, lift) {
    const { pW, pH, gy } = this._g;
    const s = this._liveScale(lift);
    const dreh = this._el.pika._dreht;
    return { x: x + (dreh?.dir ?? this._dir) * pW * (31 + (dreh?.dx || 0)) / 120 * s, y: gy - lift - pH * 0.43 * s };
  }

  // Ebene für kurzlebige Effekte, die zum Pika gehören (Herzchen, Schriftzug, Funkeln, Staub): im Raum des Baus eine
  // eigene (.fxr), weil .fx mit allem von draußen dort verborgen ist
  _fxEl() {
    return ((this._roomPk || this._ausflug?.h) && this._el.fxr) || this._el.fx;
  }

  // Kleiner Schriftzug („piep!“, „plopp!“), der aufsteigt und verblasst. Nicht _squeak: das ist die Aktion.
  // drin: Der Schriftzug gehört in den Raum (Bau von innen). Solange dessen Ansicht steht, bleibt alles andere
  // stumm: „quak!“ und „piep!“ der Besucher draußen stünden sonst mitten im Raum (.fx liegt über ihm).
  _peep(x, y, text, drin = false) {
    if (this._ausflug?.h || (this._roomOn && !drin)) return;
    const s = document.createElement('span');
    s.className = 'squeak';
    s.textContent = text;
    s.style.left = `${x}px`;
    // Er steht über der Stelle (translate -100 %) und steigt noch 6 px: so tief ansetzen, dass er im Bild bleibt. Das
    // „plopp!“ am abgeschossenen Ballon war bis 0.49.1 oben abgeschnitten. (Schrift: max(10 px, H × 0,05), .squeak)
    s.style.top = `${Math.max(y, Math.max(10, (this._H || 0) * 0.05) * 1.5 + 8)}px`;
    this._fxEl().appendChild(s);
    setTimeout(() => s.remove(), 1100);
  }

  _sparkle(x, y, n) {
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'spark';
      s.innerHTML = `<svg viewBox="0 0 24 24"><path d="${STAR}"/></svg>`;
      s.style.left = `${x + rnd(-8, 8)}px`;
      s.style.top = `${y + rnd(-4, 4)}px`;
      s.style.setProperty('--dx', `${rnd(-12, 12).toFixed(1)}px`);
      s.style.animationDelay = `${i * 120}ms`;
      this._fxEl().appendChild(s);
      setTimeout(() => s.remove(), 1000 + i * 120);
    }
  }
}
