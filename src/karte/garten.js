// Während eines Besuchs folgt die Ansicht Pikas Arbeit. Der andere
// Bildschirm kann schon einen Schritt weiter sein.
import { gardenWork, gardenPortions } from '../logik/garten.js';
import { gardenSvg, ernteKorb } from '../grafik/garten.js';

const BEET = {
  leer: 'Erdbeersamen', saat: 'Frische Saat', keim: 'Keimlinge', bluete: 'Erdbeerblüten',
  reif: 'Reife Erdbeeren', ernte: 'Korb voller Erdbeeren', glas: 'Erdbeermarmelade',
  getragen: 'Abgeerntetes Beet',
};
const RUF = { saeen: 'Wachs schön!', giessen: 'Plitsch!', ernten: 'Alle reif!', kochen: 'Mmmh!' };

export class Garten {
  _gardenNow() {
    return this._haNow() + (this._dbgGardenMs || 0);
  }

  _gardenLayout() {
    const ui = this._gardenUi;
    if (!ui) return;
    // Das Beet steht auf derselben Bodenlinie wie Pika. Seine Vorderpfoten
    // reichen über den rechten Rand, die Früchte bleiben davor sichtbar.
    const breite = Math.min(this._W * .36, this._H * .56);
    const x = Math.max(this._W * .34, this._W * .5 - breite * .65);
    ui.platz = Math.min(this._g.xR, x + breite * .5 + this._g.pW * .34);
    ui.beet.style.width = `${breite}px`;
    ui.beet.style.left = `${x - breite / 2}px`;
    if (this._gardenVisit?.drin) {
      this._gardenOrt(this._gardenVisit);
      this._setX(ui.platz, true);
    }
    this._gardenRender();
  }

  _tickGarden() {
    if (!this._gardenKey) return;
    this._gardenSync();
    this._gardenRender();
  }

  _gardenRender() {
    if (this._roomOn) this._gardenGlas();
    const ui = this._gardenUi;
    if (!ui) return;
    const { beet } = ui;
    const s = this._gardenVisit;
    beet.hidden = !s?.h;
    if (beet.hidden) return;
    const stufe = s.stufe === 'glas' && this._roomOk() ? 'leer' : s.stufe;
    const aktion = this._gardenJob?.aktion || '';
    const regen = this._gardenJob?.regen ?? (this._wx.rain > 0);
    const rest = stufe === 'glas' ? gardenPortions(this._gardenState) : 4;
    const key = `${stufe}/${aktion}/${regen}/${rest}`;
    if (ui.bild === key) return;
    ui.bild = key;
    beet.innerHTML = gardenSvg(stufe, aktion, regen, rest);
    beet.dataset.stufe = stufe;
    beet.setAttribute('aria-busy', String(!!aktion));
    beet.setAttribute('aria-label', stufe === 'glas' && rest === 0 ? 'Leeres Marmeladenglas' : BEET[stufe]);
  }

  // Beide Karten dürfen dieselbe Arbeit zeigen. Bestätigt der Helfer
  // inzwischen schon das Ergebnis der anderen, gilt dieser Schritt auch hier.
  async _gardenErgebnis(s, aktion) {
    if (aktion === 'giessen') return true;
    const id = s.stand?.id ?? null;
    await this._gardenCommit(aktion, id);
    if ((this._gardenVisit !== s && this._gardenKitchen !== s) || s.signal.aborted || this._gardenProblem) return false;
    const beet = this._gardenState;
    if (aktion === 'saeen') return beet?.id === (id ?? 0) + 1 && beet.schritt === 'saat';
    if (beet?.id !== id) return false;
    // Nach dem Einkochen das Glas erst abstellen und abkühlen lassen.
    // Sonst ginge Pika direkt nach dem Verlassen der Stube wieder hinein.
    if (aktion === 'kochen' && beet.schritt === 'glas') this._jamPause = this._gardenNow() + 60000;
    return beet.schritt === 'glas' || (aktion === 'ernten' && beet.schritt === 'ernte');
  }

  async _gardenArbeit(s) {
    const p = this._el.pika.classList;
    const arbeit = gardenWork(s.stufe);
    p.add('look-f');
    if (s.stufe === 'reif') this._say('Oh, Erdbeeren!', 1450);
    else if (s.stufe === 'bluete') this._say('Es blüht!', 1350);
    else if (s.stufe === 'keim') this._say('Die ersten Blätter!', 1350);
    await this._wait(1650);
    for (const aktion of arbeit) {
      if (s.signal.aborted || this._gardenVisit !== s || !this._gardenMayWrite() || this._gardenProblem) return;
      if (aktion === 'kochen' && this._roomOk()) {
        p.remove('look-f');
        s.stufe = 'getragen';
        this._gardenKorb(true);
        this._gardenRender();
        await this._wait(450);
        return;
      }
      this._gardenJob = { aktion, regen: this._wx.rain > 0 };
      this._gardenRender();
      p.add('beet-arbeit');
      await this._wait(850);
      this._say(RUF[aktion], 1300);
      await this._wait(1550);
      p.remove('beet-arbeit');
      // Ein Abbruch vor dem Pflücken lässt die Pflanze stehen, einer
      // zwischen Pflücken und Kochen bewahrt den Korb für das nächste Mal.
      if (!await this._gardenErgebnis(s, aktion)) return;
      this._gardenJob = null;
      if (aktion === 'saeen') s.stufe = 'saat';
      if (aktion === 'ernten') s.stufe = 'ernte';
      if (aktion === 'kochen') s.stufe = 'glas';
      this._gardenRender();
      if (aktion === 'ernten') this._say('Marmelade?', 1450);
      if (aktion !== arbeit[arbeit.length - 1]) await this._wait(1700);
    }
    p.add('happy');
    if (s.stufe === 'glas') this._say('Fertig!', 1600);
    await this._wait(s.stufe === 'glas' ? 3500 : 2100);
    p.remove('look-f', 'happy');
    this._gardenPause = this._gardenNow() + 3 * 36e5;
  }

  _gardenKorb(an) {
    this._el.pika.classList.toggle('carry', an);
    this._mouth('#c49762', an ? ernteKorb : null);
  }

  // Das Glas steht auch dann noch am Herd, wenn die nächste Saat wächst.
  _gardenGlas() {
    const raum = this._el.raumkreis;
    const vorhanden = this._gardenState?.schritt === 'glas' || gardenPortions(this._gardenState) > 0;
    const fertig = vorhanden && (!this._gardenKitchen || this._gardenKitchen.stufe === 'glas');
    raum.classList.toggle('marmelade-glas', fertig && !this._jamSzene?.tuch);
    if (fertig) raum.setAttribute('data-portions', String(gardenPortions(this._gardenState)));
  }

  // Erst nach dem Ende des Weges wechseln wir in den ganz normalen Raum.
  // Die Marmelade braucht weder eine weitere Planzeit noch Wiesenblüten.
  async _gardenEinkochen(s) {
    if (s.signal.aborted || !this._roomOk() || this._roomRaus() || this._urlaubFern()) return;
    const p = this._el.pika.classList;
    const raum = this._el.raumkreis.classList;
    this._gardenKitchen = s;
    try {
      this._gardenKorb(true);
      await this._roomIn({ k: -1 });
      await this._roomGo('cook');
      await this._wait(380);
      this._gardenKorb(false);
      this._gardenJob = { aktion: 'kochen' };
      raum.add('marmelade-kocht');
      this._say('Erdbeermarmelade!', 1700);
      await this._wait(880);
      p.add('cooking');
      this._roomTool('cook');
      await this._wait(2600);
      this._roomTool('cook', 'taste');
      await this._wait(630);
      p.add('lick');
      this._say('Mmmh!', 1150);
      await this._wait(1000);
      p.remove('lick');
      this._roomTool('cook');
      await this._wait(630);
      if (!await this._gardenErgebnis(s, 'kochen')) return;
      this._gardenJob = null;
      this._roomTool(null);
      p.remove('cooking');
      raum.remove('marmelade-kocht');
      s.stufe = 'glas';
      this._gardenGlas();
      this._say('Fertig!', 1600);
      this._mimik('proud', 1600);
      this._gardenPause = this._gardenNow() + 3 * 36e5;
      await this._wait(3200);
    } finally {
      if (this._gardenKitchen === s) this._gardenCancel();
    }
  }

  _gardenCancel() {
    if (this._jamSzene) this._jamEnde(this._jamSzene);
    if (this._next === 'jamBreakfast' || this._next === 'jamFriend') this._next = null;
    this._jamDemo = null;
    if (this._next === 'gardenTrip') this._next = null;
    this._gardenDemo = null;
    if (this._gardenKitchen) {
      this._gardenKitchen = null;
      this._gardenKorb(false);
      this._roomTool(null);
      this._el.pika.classList.remove('cooking', 'lick');
      this._el.raumkreis.classList.remove('marmelade-kocht');
      this._gardenGlas();
    }
    if (!this._gardenJob) return;
    this._gardenJob = null;
    this._el.pika.classList.remove('beet-arbeit');
  }
}
