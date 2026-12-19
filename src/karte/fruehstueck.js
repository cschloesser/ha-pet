// Pika kann sein Frühstück als Marmeladenbrot später am Tag nachholen.
// Das Teilen mit Pino bleibt eine eigene Gelegenheit.
import { FRIEND_LAST } from '../logik/besucher.js';
import { pikaDay } from '../logik/tagesplan.js';
import { gardenMayEat, gardenPortions } from '../logik/garten.js';
import { fruehstueckSvg, MARMELADENBROT, MARMELADENBISS } from '../grafik/fruehstueck.js';

// Der Mund hat sein eigenes Koordinatensystem. Pino bekommt die größere Hälfte.
const brot = (bild, mass) => `<g transform="translate(9 17) rotate(-17) scale(${mass}) translate(-12 -12)">${bild.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;
const SCHEIBE = brot(MARMELADENBROT, 1.5);
const GROSS = brot(MARMELADENBROT, 1.95);
const BISS = brot(MARMELADENBISS, 1.45);

export class Fruehstueck {
  _jamDran() {
    const stand = this._gardenState;
    if (!gardenPortions(stand) || !this._gardenKey || this._gardenPending || this._gardenProblem
        || this._jamSzene || this._ausflug || this._foods.length || this._igel || this._gb
        || this._sigVac?.hold || !this._gardenMayWrite()) return null;
    const t = this._gardenNow();
    const plan = this._planNow();
    if (t < this._jamPause || Math.min(this._slotNext - plan, this._wakeLeft(plan)) < 30000) return null;
    const fr = this._fr;
    if (fr) {
      if (!this._cfg.friend || fr.kind !== 'pino' || !fr.arrived || !fr.greeted || fr.leaving || fr.busy
          || !!fr.drin !== !!this._roomPk || Date.now() >= fr.until - FRIEND_LAST) return null;
      return gardenMayEat(stand, 'teilen', t) ? 'jamFriend' : null;
    }
    if (this._roomOn || (this._wx.shelter && !this._roomOk())) return null;
    // Ein gemeinsamer Tagesstempel verhindert eine zweite Portion am Abend.
    return new Date(t).getHours() >= 4 && gardenMayEat(stand, 'fruehstueck', t) ? 'jamBreakfast' : null;
  }

  // Nur die Vorschau kann den Zeitpunkt und den Gast vorgeben.
  _gardenEssenDemo(aktion, stand, spaet = false) {
    this._jamDemo = { stand, spaet };
    if (aktion === 'teilen') this._friendCome(1, 35000, true, 'pino');
    this._next = aktion === 'teilen' ? 'jamFriend' : 'jamBreakfast';
    this._start();
  }

  async _jamBreakfast() {
    await this._jamEssen(null, (ms) => this._wait(ms));
  }

  async _jamFriend() {
    const gast = this._fr;
    if (gast?.kind !== 'pino' || !this._cfg.friend) return;
    await this._withFriend(async (fr, w) => {
      if (fr !== gast) return;
      fr.greeted = true;
      await this._jamEssen(fr, w);
    }, { ohneSprung: true });
  }

  async _jamEssen(fr, w) {
    const aktion = fr ? 'teilen' : 'fruehstueck';
    const jetzt = this._gardenNow();
    const stand = this._jamDemo?.stand ?? this._gardenState;
    const spaet = this._jamDemo?.spaet ?? (new Date(jetzt).getHours() >= 12);
    this._jamDemo = null;
    if (!gardenMayEat(stand, aktion, jetzt) || this._urlaubFern() || this.preview === true) return;
    const s = this._jamSzene = { fr, rest: gardenPortions(stand), signal: this._ac.signal };
    // Nach einer Unterbrechung erst wieder zur Ruhe kommen.
    this._jamPause = jetzt + 60000;
    const p = this._el.pika.classList;
    try {
      if (fr) {
        if (fr.drin) await this._frMeet(fr, w, 1.25, this._g.pW * 1.62);
        else await this._frGegenueber(fr, w, 1.62);
      } else {
        if (this._roomOk()) await this._roomIn({ k: -1 });
        await this._walkTo(this._W * .42, 1.25);
        this._face(1);
      }
      if (this._jamSzene !== s || s.signal.aborted) return;
      this._jamDecke(s);
      this._say(fr ? 'Selbst gekocht!' : spaet ? 'Marmeladenbrot!' : 'Frühstück!', 1500, true);
      await w(1650);
      if (fr) {
        this._frSay(fr, 'Für mich?', 1200);
        await w(1350);
      }
      p.add('beere-schiebt');
      await w(540);
      // Erst beim Bestreichen vom Glas abziehen. Ein zweites Tablet kann
      // denselben Bissen bereits bestätigt haben, auch während des Hinwegs.
      if (pikaDay(jetzt) !== pikaDay(this._gardenNow()) || !this._gardenMayWrite()) return;
      await this._gardenCommit(aktion, stand.id, s.rest, stand.schritt);
      const neu = this._gardenState;
      if (s.signal.aborted || this._jamSzene !== s || this._gardenProblem || neu?.id !== stand.id
          || neu[aktion] !== pikaDay(jetzt) || gardenPortions(neu) !== s.rest - 1) return;
      const inhalt = s.tuch.querySelector('.jam-inhalt');
      inhalt.style.transform = `scaleY(${(s.rest - 1) / s.rest})`;
      s.tuch.setAttribute('data-portions', String(s.rest - 1));
      s.tuch.setAttribute('aria-label', this._jamText(s.rest - 1));
      const links = this._dir > 0;
      const meins = this._jamTeller(s, fr ? (links ? 19 : 81) : 27, false);
      const deins = fr && this._jamTeller(s, links ? 81 : 19, true);
      await w(650);
      p.remove('beere-schiebt');
      if (fr) {
        this._say('Das große für dich!', 1550);
        await w(1450);
        fr.el.classList.add('beere-greift');
        await w(380);
        deins.remove();
        fr.el.classList.remove('beere-greift');
        this._frCarry(fr, GROSS);
        this._frHappy(fr, 1000);
        await w(480);
      } else await w(700);
      meins.remove();
      this._frPikaCarry(SCHEIBE);
      await w(850);
      this._frPikaCarry(BISS);
      if (fr) this._frCarry(fr, BISS);
      await w(620);
      if (fr) this._frEat(fr, '#d92742', 1350, BISS);
      await this._eat('#d92742', 1350, BISS);
      this._frPikaCarry(null);
      if (fr) this._frEatEnd(fr);
      p.add('beere-rot', 'happy');
      if (fr) {
        fr.el.classList.add('beere-rot');
        this._frSay(fr, 'Noch besser als pur!', 1750);
        this._frHappy(fr, 1600);
      } else this._say('Mmmh!', 1200);
      await w(1250);
      p.add('beere-leckt');
      if (fr) fr.el.classList.add('beere-leckt');
      await w(820);
      if (s.rest === 1) {
        this._say('Bis zum letzten Klecks!', 1600);
        await w(1700);
      }
    } finally {
      this._jamEnde(s);
    }
  }

  _jamText(rest) {
    return rest ? `Erdbeermarmelade, noch ${rest} von 4 Portionen` : 'Leeres Marmeladenglas';
  }

  _jamDecke(s) {
    const { pW, gy } = this._g;
    const breite = pW * .86;
    const mitte = s.fr ? (s.fr.x + this._x) / 2 : this._x + .8 * pW;
    const el = s.tuch = document.createElement('div');
    el.className = 'jam-tuch';
    el.style.cssText = `width:${breite}px;left:${mitte - breite / 2}px;top:${gy + .065 * pW - breite * .66}px`;
    el.innerHTML = fruehstueckSvg(s.rest, !!s.fr);
    el.setAttribute('role', 'img');
    el.setAttribute('data-portions', String(s.rest));
    el.setAttribute('aria-label', this._jamText(s.rest));
    this._fxEl().appendChild(el);
    if (this._roomOn) this._gardenGlas();
  }

  _jamTeller(s, x, gross) {
    const toast = document.createElement('span');
    toast.className = gross ? 'jam-brot gross' : 'jam-brot';
    toast.style.left = `${x}%`;
    toast.innerHTML = MARMELADENBROT;
    s.tuch.appendChild(toast);
    return toast;
  }

  _jamEnde(s) {
    if (this._jamSzene !== s) return;
    this._jamSzene = null;
    s.tuch?.remove();
    for (const el of [this._el.pika, s.fr?.el]) {
      el?.classList.remove('beere-schiebt', 'beere-greift', 'beere-rot', 'beere-leckt', 'carry', 'eating');
    }
    if (s.fr) {
      this._frEatEnd(s.fr);
      this._frCarry(s.fr, null);
    }
    this._mouth('#d92742');
    this._mouth(null);
    if (this._roomOn) this._gardenGlas();
  }
}
