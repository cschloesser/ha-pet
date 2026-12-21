// Nur Ausgabe. Die Karte behält ihre Bühne, alle Figuren, Eingaben und Zeitgeber.
// Das Rauchmuster wird aus der eingesetzten Bauzeichnung gelesen. Kein zweiter
// Zeichensatz, keine eigene Uhr. Der Browser bewegt die drei kleinen Flächen.
const FAKTOR = 5; // 4,4 Einheiten → 22 ganze CSS-Pixel vor der Skalierung
const MAX_BYTES = 1024 * 1024; // RGBA einschließlich Austausch der alten Flächen
const phase = (el) => el?.firstElementChild?.getAnimations?.()[0]?.currentTime;
const weiter = (el, t) => {
  if (t == null) return;
  for (const kind of el.children) {
    const a = kind.getAnimations?.()[0];
    if (a) a.currentTime = t; // die Versätze stehen weiterhin im CSS
  }
};

function freigeben(rauch) {
  rauch.el.remove();
  for (const bild of rauch.el.children) {
    bild.removeEventListener('contextlost', rauch.verloren);
    bild.width = bild.height = 0;
  }
}

// Alle Teile der Gefäße außer den Pfoten tragen denselben Filter wie der
// Schal (PK_ACC). Wird eine Tasse mitten im Lichtwechsel sichtbar, auch
// bei einer Gegenbewegung den Ausgangswert und die Restzeit übernehmen.
// Danach laufen die nativen CSS-Übergänge weiter, einschließlich Abbruch.
function filterFortsetzen(pika, neu) {
  const filter = a => a.transitionProperty === 'filter';
  const licht = pika.querySelector('.scarf')?.getAnimations().find(filter);
  // Auch Zeit 0 zählt. Ein gleichzeitiger Richtungswechsel beginnt
  // gegebenenfalls mitten im Farbverlauf des vorigen Übergangs.
  const cup = pika.querySelector('.cup');
  const laufend = () => cup.getAnimations({ subtree: true }).filter(filter);
  if (!licht || licht.playState === 'finished') {
    // Nicht interpolierbare Filterfolgen (z. B. gleichzeitiger Spurwechsel)
    // springen auch am Schal unmittelbar auf den neuen Wert.
    for (const a of laufend()) a.finish();
    return;
  }
  if (neu) {
    const [start] = licht.effect.getKeyframes();
    const hatteStil = cup.hasAttribute('style');
    try {
      cup.style.setProperty('--pi-anfang', start.filter);
      cup.classList.add('pi-anfang');
      void pika.offsetWidth; // Ausgangswert einmal vor dem nächsten Bild übernehmen
    } finally {
      cup.classList.remove('pi-anfang');
      cup.style.removeProperty('--pi-anfang');
      if (!hatteStil && !cup.style.length) cup.removeAttribute('style');
    }
  }
  const { duration } = licht.effect.getTiming();
  for (const a of laufend()) {
    // Bei einer weiteren Umkehr kennt nur der ursprüngliche Übergang
    // den Verkürzungsfaktor der ganzen Folge.
    if (!neu && a.effect.getTiming().duration === duration) continue;
    a.effect.updateTiming({ duration });
    a.currentTime = licht.currentTime ?? 0;
  }
  return true;
}

export class PiRenderer {
  constructor(karte) {
    this.karte = karte;
    this.neueDichte = () => this.sync();
    this.rauch = null;
    this.grund = null;
  }

  status() {
    return {
      aktiv: [
        ...(this.beobachter ? ['Gefäßfilter'] : []),
        ...(this.wolken?.length ? ['Wolkenkuppen'] : []),
        ...(this.rauch ? ['Rauch · Canvas 2D'] : []),
      ],
      bytes: this.rauch?.bytes ?? 0, grenze: MAX_BYTES,
      rueckfaelle: [this.grund, this.filterFehler].filter(Boolean),
    };
  }

  filterStart() {
    if (this.beobachter || this.filterFehler) return;
    const { pika, scene } = this.karte._el;
    // Ohne vollständige Animationsschnittstelle bleiben alle Filter im SVG.
    if (!pika?.getAnimations || !window.MutationObserver || !window.CSSTransition ||
        !window.KeyframeEffect?.prototype.updateTiming || !window.KeyframeEffect.prototype.getKeyframes ||
        !pika.querySelector('.cup') || !pika.querySelector('.scarf')) {
      this.filterFehler = 'Gefäßfilter: Animationsschnittstelle oder Grafik fehlt';
      return;
    }
    let sichtbar = pika.classList.contains('coffee');
    let nachgefuehrt = false;
    const beobachter = new MutationObserver(() => {
      if (this.beobachter !== beobachter) return;
      const an = pika.classList.contains('coffee');
      if (an && (!sichtbar || nachgefuehrt)) nachgefuehrt = this.filterSync(!sichtbar);
      sichtbar = an;
    });
    for (const el of [pika, scene]) beobachter.observe(el, { attributes: true, attributeFilter: ['class'] });
    this.beobachter = beobachter;
    scene.classList.add('pi');
  }

  filterSync(neu = true) {
    try {
      return filterFortsetzen(this.karte._el.pika, neu);
    } catch {
      this.filterFehler = 'Gefäßfilter: Standard';
      this.filterStop();
    }
  }

  filterStop() {
    this.beobachter?.disconnect();
    this.beobachter = null;
    this.karte._el.scene.classList.remove('pi');
  }

  pause(profilwechsel = false) {
    this.auftrag = null;
    for (const form of this.wolken || []) form.remove();
    this.wolken = null;
    if (this.beobachter) {
      this.filterStop();
      if (profilwechsel && !this.karte._el.pika.classList.contains('coffee')) this.filterSync();
    }
    this.medien?.removeEventListener('change', this.neueDichte);
    this.medien = null;
    this.zurueck();
  }

  zurueck(grund = null) {
    this.grund = grund;
    const alt = this.rauch;
    if (!alt) return;
    this.rauch = null;
    const t = phase(alt.el);
    freigeben(alt); // mit Entfernen der Nachbarebene ist das SVG sofort wieder aktiv
    weiter(alt.quelle, t);
  }

  // Himmel, Wind und Figur können im selben HA-Update wechseln. Erst nach
  // den letzten Klassen die Stile auslesen, sonst startet ein Zwischenzustand
  // einen eigenen Farbverlauf. Eine Mikrotask liegt noch vor dem nächsten Bild.
  vormerken() {
    if (this.auftrag || !this.karte._attached || this.karte._away0) return;
    const job = () => { if (this.auftrag === job) this.sync(); };
    this.auftrag = job;
    queueMicrotask(job);
  }

  sync() {
    this.auftrag = null;
    const c = this.karte;
    if (c._pi !== this || !c._attached || c._away0 || !c._g) return;
    this.filterStart();
    // Nur die beiden Kuppen bekommen eine ruhende Hülle innerhalb der
    // bewegten Wolke. Wind, Tippziel und Farbübergang bleiben am Original.
    if (!this.wolken && c._el.clouds?.length) {
      this.wolken = c._el.clouds.map(wolke => {
        const form = document.createElement('span');
        form.className = 'pi-wolke';
        form.setAttribute('aria-hidden', 'true');
        wolke.append(form);
        return form;
      });
    }
    const dpr = window.devicePixelRatio || 1;
    if (!this.medien || this.dpr !== dpr) {
      this.medien?.removeEventListener('change', this.neueDichte);
      this.dpr = dpr;
      const m = window.matchMedia?.('(resolution: ' + dpr + 'dppx)');
      this.medien = m?.addEventListener ? m : null;
      this.medien?.addEventListener('change', this.neueDichte);
    }
    const { scene, lights } = c._el;
    const k = scene.classList;
    const nacht = k.contains('night');
    if (!nacht && !k.contains('dusk') && !k.contains('chilly')) return this.zurueck();
    const quelle = lights?.querySelector?.('svg .smoke');
    if (!quelle) return this.zurueck();
    const u = c._g.bur.u;
    const key = [u, lights.style.left, lights.style.top, dpr, c._pixelBreite, nacht].join('|');
    if (this.rauch?.quelle === quelle && this.rauch.key === key) return;

    const el = document.createElement('div');
    const neu = { el, quelle, key, bytes: 0, verloren: () => {
      if (this.rauch === neu) this.zurueck('Rauch: Kontext verloren');
    } };
    try {
      el.className = 'smoke pi-rauch';
      el.setAttribute('aria-hidden', 'true');
      el.style.left = lights.style.left;
      el.style.top = lights.style.top;
      el.style.transform = 'scale(' + u / FAKTOR + ')';
      el.style.setProperty('--smu', FAKTOR);
      for (const kreis of quelle.children) {
        const { cx, cy, r } = kreis;
        const radius = r.baseVal.value;
        // Auch beim größten Durchmesser (letztes Keyframe) volle Pixeldichte.
        const n = Math.ceil(2 * radius * u * 2.3 * dpr * Math.max(1, 1 / c._pixelBreite));
        neu.bytes += n * n * 4;
        if (!(n > 0) || neu.bytes + (this.rauch?.bytes || 0) > MAX_BYTES) throw new Error('Speichergrenze');
        const bild = document.createElement('canvas');
        el.append(bild);
        bild.width = bild.height = n;
        bild.style.width = bild.style.height = 2 * radius * FAKTOR + 'px';
        bild.style.left = (cx.baseVal.value - radius) * FAKTOR + 'px';
        bild.style.top = (cy.baseVal.value - radius) * FAKTOR + 'px';
        const ctx = bild.getContext('2d');
        if (!ctx || ctx.isContextLost?.()) throw new Error('kein 2D-Kontext');
        const farbe = getComputedStyle(kreis).fill;
        if (!farbe || farbe === 'none' || farbe.startsWith('url(')) throw new Error('Unbekannte Füllung');
        ctx.fillStyle = farbe;
        ctx.beginPath();
        ctx.arc(n / 2, n / 2, n / 2, 0, Math.PI * 2);
        ctx.fill();
        if (ctx.isContextLost?.()) throw new Error('Kontext verloren');
        bild.addEventListener('contextlost', neu.verloren, { once: true });
      }
      if (!el.childElementCount) throw new Error('Zeichnung fehlt');
      const t = phase(this.rauch?.el ?? quelle);
      if (this.rauch) freigeben(this.rauch);
      this.rauch = neu;
      this.grund = null;
      lights.before(el);
      weiter(el, t);
    } catch (e) {
      if (this.rauch !== neu) freigeben(neu);
      this.zurueck('Rauch: ' + (e?.message || 'Zeichenfehler'));
    }
  }
}
