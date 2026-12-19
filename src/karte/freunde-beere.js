// Pinos Mitbringsel gehört nur zum Besuch. Das Teilen ist wie beim Winterlied
// eine Entscheidung vor Ort, ohne Futterstück, Päckchen oder Eintrag im Plan.
import { FRIEND_TOY } from '../grafik/freunde.js';

export class FreundeBeere {
  // Der Teller bleibt liegen, nur die ganze Frucht ist ein Tippziel. Der
  // native Knopf übernimmt Tab, Enter und Leertaste auch im Shadow DOM.
  _beereTeller(fr) {
    const { pH, pW, gy } = this._g;
    const teller = document.createElement('div');
    teller.className = 'fr-beerenteller';
    teller.style.left = `${(this._x + fr.x) / 2 + this._dir * pW * .03}px`;
    teller.style.top = `${gy - pH * .22}px`;
    teller.innerHTML = FRIEND_TOY.leaf;
    const taste = document.createElement('button');
    taste.type = 'button';
    taste.className = 'fr-erdbeere ktap';
    taste.setAttribute('aria-label', `${this._cfg.name} die Erdbeere mit ${this._frName()} teilen lassen`);
    taste.innerHTML = FRIEND_TOY.berry;
    teller.appendChild(taste);
    this._el.fx.appendChild(teller);
    return { teller, taste };
  }

  async _berryFriend() {
    await this._withFriend(async (fr, w) => {
      const P = this._el.pika.classList;
      const F = fr.el.classList;
      let teller;
      let taste;
      try {
        P.add('beere-teilen');
        F.add('beere-teilen');
        this._frCarry(fr, FRIEND_TOY.berryPino);
        await this._frGegenueber(fr, w, 1.13);
        this._frSay(fr, 'Die letzte …', 1400);
        F.add('beere-greift');
        await w(680);
        this._frCarry(fr, null);
        ({ teller, taste } = this._beereTeller(fr));
        // Beide greifen zu, halten inne und schauen sich an.
        P.add('beere-greift');
        const pikaTeilt = await this._frWahl(fr, w, taste, (ms) => {
          if (ms === 750) {
            P.remove('beere-greift');
            F.remove('beere-greift');
            P.add('beere-schaut');
            F.add('beere-schaut');
            this._say('Nur eine?', 1500);
          }
          if (ms === 2750) {
            P.remove('beere-schaut');
            F.remove('beere-schaut');
          }
        });
        for (const k of [P, F]) k.remove('beere-greift', 'beere-schaut');
        const teilt = pikaTeilt ? P : F;
        const bekommt = pikaTeilt ? F : P;
        const richtung = pikaTeilt ? this._dir : -this._dir;
        const pika = (text) => this._say(text, 1350);
        const pino = (text) => this._frSay(fr, text, 1350);
        const ich = pikaTeilt ? pika : pino;
        const du = pikaTeilt ? pino : pika;
        ich('Wir teilen!');
        teilt.add('beere-schiebt');
        await w(620);

        // Beide möchten dem anderen das größere Stück überlassen.
        taste.remove();
        teller.classList.add('geteilt');
        teller.style.setProperty('--hin', richtung);
        teller.innerHTML = FRIEND_TOY.leaf + `<span class="fr-gross">${FRIEND_TOY.slice}</span><span class="fr-klein">${FRIEND_TOY.slice}</span>`;
        await w(800);
        ich('Für dich!');
        teller.classList.add('angebot');
        await w(900);
        teilt.remove('beere-schiebt');
        bekommt.add('beere-schiebt');
        await w(460);
        du('Nimm du!');
        teller.classList.remove('angebot');
        teller.classList.add('zurueck');
        await w(1250);
        bekommt.remove('beere-schiebt');
        P.add('beere-greift');
        F.add('beere-greift');
        await w(450);
        teller.remove();
        P.remove('beere-greift');
        F.remove('beere-greift');

        // Beide essen gleichzeitig. Erst beim letzten Bissen bemerken sie
        // den roten Klecks auf der Nase des anderen.
        this._frEat(fr, '#ed4044', 1900, FRIEND_TOY.bite);
        await this._eat('#ed4044', 1900, FRIEND_TOY.bite);
        this._frEatEnd(fr);
        P.add('beere-rot');
        F.add('beere-rot');
        await w(650);
        this._frSay(fr, 'Deine Nase!', 1250);
        await w(1300);
        this._say('Deine auch!', 1250);
        this._happy(1300);
        this._frHappy(fr, 1300);
        await w(1400);
        P.add('beere-leckt');
        F.add('beere-leckt');
        await w(780);
      } finally {
        teller?.remove();
        for (const k of [P, F]) k.remove('beere-teilen', 'beere-rot', 'beere-greift', 'beere-schiebt', 'beere-schaut', 'beere-leckt');
      }
    }, { ohneSprung: true });
  }
}
