// Ein Ausflug nutzt denselben Pika wie die Wiese. Das Areal bleibt sein
// Zuhause. Die Handlung am Ziel kennt weder die Uhr der nächsten Beschäftigung
// noch die Sperren der verdeckten Wiese.
import { calmMotion } from '../logik/bewegung-reduzieren.js';
import { localDay } from '../logik/beschaeftigungen.js';
import { AUSFLUEGE, ausflugsZiel } from '../logik/ausfluege.js';
import { ausflugsBlock, ausflugsFenster } from '../logik/ausflugsweg.js';
import { ausflugsBusch } from '../grafik/ausfluege.js';

export const ausflugsTeil = (parent, klasse, bild = '') => {
  const el = document.createElement('div');
  el.className = klasse;
  if (bild) el.innerHTML = bild;
  parent.appendChild(el);
  return el;
};

export class Ausfluege {
  _ausflugMeldung() {
    return this._winL?.open || this._sigVac?.mode === 'stuck'
      || this._bote?.list?.some((a) => a.phase === 'done' || a.live
        || (a.phase === 'run' && (a.st === 'error' || a.st === 'actionrequired')));
  }

  _ausflugFrei() {
    return !this._ausflug && !this._fr && !this._igel && !this._gb && !this._roomOn
      && !this._inside && !this._asleep && !this._fort && !this._foods.length;
  }

  _ausflugWetter(ort, wx = this._wx) {
    if (ort === 'garten') return !wx.shelter;
    return AUSFLUEGE[ort].wetter(this._dbgElev ?? this._elev, wx, this._dbgWeather?.temp ?? this._wxRaw?.temp, this._wind);
  }

  _ausflugDran() {
    const t = this._visitNow();
    if (!ausflugsFenster(t) || this._ausflugFenster === ausflugsBlock(t) || !this._ausflugFrei()
        || this._ausflugMeldung() || this._bildAlt()) return null;
    const jetzt = this._planNow();
    const frei = Math.min(this._slotNext - jetzt, this._wakeLeft(jetzt));
    const ort = ausflugsZiel(t, this._dbgElev ?? this._elev, this._wx, this._dbgWeather?.temp ?? this._wxRaw?.temp,
      this._ausflugTage, frei, this._wind);
    return ort ? AUSFLUEGE[ort].aktion : null;
  }

  // Das Ziel zeichnet seine Kulisse in s.h und s.v, spielt eine Szene und
  // entfernt eigene Haltungen bei jedem Abbruch synchron in ende. Mit einem
  // Gegenstand beginnt und endet der Weg an der Tür (tragen). Ohne ihn geht
  // Pika direkt los. Alle Wege sind über die Lebensschleife unterbrechbar.
  async _aufAusflug(ort, ziel) {
    if (!this._ausflugFrei() || !this._ausflugWetter(ort)) return;
    // Die Vorführung belegt nur das laufende Zeitfenster. Sonst geht Pika
    // in der Morgentour kurz nach der Heimkehr noch einmal zum selben See.
    const t = this._visitNow();
    this._ausflugFenster = ausflugsBlock(t);
    if (!this._forced) (this._ausflugTage ??= {})[ort] = localDay(t);
    const g = AUSFLUEGE[ort].geo(this._W, this._H, this._g.pW, this._Hs, this._seasonK);
    const s = this._ausflug = {
      ort, ziel, g, rand: g.rechts * g.u, ruhig: calmMotion(), animationen: [],
      klasse: AUSFLUEGE[ort].klasse, einstieg: g.links * g.u, hoehe: this._H * (.9 - g.weg / 248),
    };
    try {
      if (ziel.tragen) {
        await this._enterBurrow(this._ausflugTempo(this._g.home, 1.35));
        await this._wait(540);
        this._face(1, true);
        ziel.tragen(true);
        await this._to('door', 460);
        this._inside = false;
        await this._to('out', 410);
      }
      await this._ausflugGang(s.rand, 1.28);
      this._face(1);
      await this._ausflugWechsel(s, true);
      await ziel.spielen(s);
      this._face(-1);
      await this._wait(350);
      await this._ausflugGang(g.links * g.u, 1.23);
      await this._ausflugWechsel(s, false);
      if (ziel.tragen) {
        await this._enterBurrow(this._ausflugTempo(this._g.home, 1.28));
        ziel.tragen(false);
        await this._wait(500);
        await this._comeOut();
      } else {
        await this._ausflugGang(Math.max(this._g.home, s.rand - this._g.pW * .85));
      }
    } finally {
      // Ein Größenwechsel kann den Ausflug bereits beendet haben.
      if (this._ausflug === s) this._ausflugEnde();
    }
  }

  _ausflugTempo(x, min) {
    return Math.max(min, Math.abs(x - this._x) / (this._g.pW * 2.85));
  }

  _ausflugGang(x, tempo = .94) {
    return this._walkTo(x, this._ausflugTempo(x, tempo), true);
  }

  // Für eine Entscheidung am Ziel. Der native Knopf übernimmt auch die
  // Tastatur. Ein Tipp auf einer Karte ändert nur den dortigen Verlauf.
  _ausflugTaste(s, klasse, hinweis, antwort) {
    const taste = s.taste = document.createElement('button');
    taste.type = 'button';
    taste.className = klasse + ' ktap';
    taste.setAttribute('aria-label', hinweis);
    s.klick = (e) => {
      e.stopPropagation();
      if (this._ausflug !== s || s.taste !== taste || s.tipp || this._away()) return;
      s.tipp = true;
      this._ausflugTasteAus(s);
      antwort();
    };
    taste.addEventListener('click', s.klick);
    s.h.appendChild(taste);
    return taste;
  }

  _ausflugTasteAus(s) {
    if (!s.taste) return;
    if (this.shadowRoot?.activeElement === s.taste) this._el.pika.focus({ preventScroll: true });
    s.taste.removeEventListener('click', s.klick);
    s.taste.remove();
    s.taste = s.klick = null;
  }

  // Ein naher Busch verdeckt den Übergang von einem Wegrand zum anderen.
  async _ausflugWechsel(s, hin) {
    this._wieseSperren(true);
    s.gesperrt = true;
    const { scene, pika } = this._el;
    const mitte = 'translateX(0%)';
    const vonRechts = hin !== !!s.nachLinks;
    if (!s.ruhig) {
      const kante = `translateX(${vonRechts ? 100 : -100}%)`;
      s.busch = ausflugsTeil(scene, 'ausflug-busch', ausflugsBusch);
      s.animationen.push(s.busch.animate([{ transform: kante }, { transform: mitte }], 510));
      await this._wait(565);
    }
    if (hin) {
      s.h = ausflugsTeil(scene, `ausflug-h ${s.ort}-h`);
      s.v = ausflugsTeil(scene, `ausflug-v ${s.ort}-v`);
      s.ziel.aufbauen(s);
      scene.classList.add('auf-ausflug', s.klasse);
      this._lift = s.hoehe;
      this._setX(s.einstieg, true);
    } else this._ausflugWiese(s);
    if (s.busch) {
      const weg = `translateX(${vonRechts ? -100 : 100}%)`;
      s.animationen.push(s.busch.animate([{ transform: mitte }, { transform: weg }], { duration: 510, fill: 'forwards' }));
      await this._wait(510);
      s.busch.remove();
      s.busch = null;
    }
    if (!hin) {
      this._wieseSperren(false);
      s.gesperrt = false;
    }
    pika.inert = false;
  }

  _ausflugWiese(s) {
    if (!s.h) return;
    this._el.scene.classList.remove('auf-ausflug', s.klasse);
    s.h.remove();
    s.v.remove();
    s.h = s.v = null;
    this._el.pika.classList.remove('walking');
    this._lift = this._lane = 0;
    this._setX(s.rand, true);
  }

  // Auch synchron bei _stop und vor _layout, damit die Höhe des Waldwegs
  // oder Ufers nie als Sitz auf dem Aussichtsstein gilt.
  _ausflugEnde() {
    const s = this._ausflug;
    if (!s) return;
    this._ausflug = null;
    try {
      // Fokus und örtliche Eingaben zurückgeben, solange die Kulisse noch da ist.
      this._ausflugTasteAus(s);
      s.ziel.ende(s);
    } finally {
      for (const a of s.animationen) a.cancel();
      s.busch?.remove();
      this._ausflugWiese(s);
      if (s.gesperrt) this._wieseSperren(false);
      if (s.besuch && this._running) this._friendPlan();
    }
  }
}
