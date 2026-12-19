// Gartenbesuche sind kurze Beschäftigungen in einer freien Pause. Die
// Abenteuer rechts haben Vorrang und behalten ihr eigenes Zeitfenster.
import { calmMotion } from '../logik/bewegung-reduzieren.js';
import { gardenDue, gardenStage } from '../logik/garten.js';
import { gartenBlick } from '../grafik/gartenblick.js';

export class Gartenweg {
  get _gardenVisit() {
    return this._ausflug?.ort === 'garten' ? this._ausflug : null;
  }

  _gardenDran() {
    if (!this._gardenKey || !this._gardenUi || this._gardenProblem || this._gardenPending
      || !this._ausflugFrei() || !this._gardenMayWrite()
      || this._wx.shelter || this._sigVac?.hold || this._ausflugMeldung()) return false;
    const jetzt = this._planNow();
    if (Math.min(this._slotNext - jetzt, this._wakeLeft(jetzt)) < 40000) return false;
    const gartenzeit = this._gardenNow();
    return !this._gardenPausiert(gartenzeit) && gardenDue(this._gardenState, gartenzeit);
  }

  // Nur preview.html stellt einen Besuch zu einem bestimmten Stand nach.
  _gardenEnter(stand = this._gardenState) {
    this._gardenDemo = { stand };
    this._greetDue = false;
    this._next = 'gardenTrip';
    this._interrupt();
  }

  // _walkTo hält an der Bildkante an. Hier geht der letzte Hopser ganz hinaus.
  _gardenGang(x) {
    const tempo = Math.max(1.55, Math.abs(x - this._x) / this._g.pW);
    return this._walkTeil(x, tempo, true, 0);
  }

  _gardenOrt(s) {
    const rand = this._g.pW * .64;
    s.rand = -rand;
    s.einstieg = this._W + rand;
    s.heim = this._g.home + this._g.pW * .6;
    if (s.h) s.h.innerHTML = gartenBlick(this._W, this._H, this._Hs, this._seasonK);
  }

  async _gardenTrip() {
    const demo = this._gardenDemo;
    this._gardenDemo = null;
    if (!this._gardenKey || !this._ausflugFrei() || this._urlaubFern() || this._wx.shelter) return;
    this._gardenSync();
    if (!demo && !this._gardenDran()) return;
    const stand = demo ? demo.stand : this._gardenState;
    const stufe = gardenStage(stand, this._gardenNow());
    // Die kurze Sperre ab Aufbruch bleibt auch bei einem Schrittwechsel
    // während der Arbeit bestehen. Sie gilt nur auf dieser Karte.
    this._gardenPauseStand = null;
    this._gardenPause = this._gardenNow() + 5 * 60000;
    const s = this._ausflug = {
      ort: 'garten', klasse: 'im-garten', nachLinks: true, animationen: [], ruhig: calmMotion(),
      hoehe: 0, stand, stufe, signal: this._ac.signal,
      ziel: {
        aufbauen: (besuch) => {
          this._gardenOrt(besuch);
          this._gardenRender();
        },
        ende: (besuch) => {
          if (besuch.stufe === 'getragen') this._gardenKorb(false);
          // Auch mitten im Weg oder unter der Blende muss Pika nach einem
          // Abbruch wieder sichtbar und die Wiese sofort erreichbar sein.
          besuch.rand = besuch.heim;
          this._el.pika.classList.remove('walking', 'look-f', 'happy', 'beet-arbeit');
          this._lane = 0;
          if (!besuch.h) this._setX(besuch.heim, true);
          this._gardenCancel();
          this._gardenRender();
        },
      },
    };
    this._gardenOrt(s);
    try {
      if (!s.ruhig) await this._gardenGang(s.rand);
      await this._ausflugWechsel(s, true);
      const platz = this._gardenUi.platz;
      if (s.ruhig) this._setX(platz, true);
      else await this._gardenGang(platz);
      this._face(-1, true);
      s.drin = true;
      await this._gardenArbeit(s);
      if (s.signal.aborted || this._ausflug !== s) return;
      s.drin = false;
      if (!s.ruhig) await this._gardenGang(s.einstieg);
      await this._ausflugWechsel(s, false);
      this._face(1, true);
      if (!s.ruhig) await this._gardenGang(s.heim);
    } finally {
      if (this._ausflug === s) this._ausflugEnde();
    }
    if (s.stufe === 'getragen') await this._gardenEinkochen(s);
  }
}
