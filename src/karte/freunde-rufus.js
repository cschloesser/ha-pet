// Rufus kommt schon nass vom Bach. Die Tropfen gehören nur zu diesem Spiel,
// unabhängig vom Hauswetter und von Pikas Sauberkeit.
import { calmMotion } from '../logik/bewegung-reduzieren.js';
import { SCHUTZBLATT, NASSES_FELL } from '../grafik/freunde-rufus.js';
import { SCHATZDOSE } from '../grafik/freunde-schatz.js';
import { FRIEND_TOY } from '../grafik/freunde.js';

export class FreundeRufus {
  // Das Bild zeigt Rufus' Lieblingsstöckchen aus dem Apportierspiel.
  // Dose und Fund gehören nur zu diesem Besuch, auch wenn Pika zuerst gräbt.
  async _treasureFriend() {
    await this._withFriend(async (fr, w) => {
      await this._frGegenueber(fr, w, 1.18);
      const { gy, pW, pH } = this._g;
      const P = this._el.pika.classList, F = fr.el.classList;
      const x = (this._x + fr.x) / 2 + this._dir * pW * .055;
      const fund = document.createElement('div');
      fund.className = 'fr-fund';
      fund.style.left = `${x}px`;
      fund.style.top = `${gy}px`;
      fund.style.transform = `scaleX(${this._dir})`;
      fund.innerHTML = SCHATZDOSE;
      const K = fund.classList;
      const taste = document.createElement('button');
      taste.type = 'button';
      taste.className = 'fr-schatz ktap';
      taste.setAttribute('aria-label', `${this._cfg.name} die Dose öffnen und zuerst nach Rufus’ Schatz suchen lassen`);
      taste.style.left = `${x}px`;
      taste.style.top = `${gy - pH * .25}px`;
      try {
        this._el.fx.appendChild(fund);
        F.add('fund-nase');
        P.add('fund-blick', 'shup');
        await w(720);
        F.add('fund-buddelt');
        K.add('fund-graben');
        await w(1480);
        F.remove('fund-nase', 'fund-buddelt');
        K.add('fund-da');
        this._frSay(fr, 'Was ist das?', 1450);
        if (!calmMotion()) await w(720);
        this._el.fx.appendChild(taste);
        const tipp = await this._frWahl(fr, w, taste, (ms) => {
          if (ms === 1250) this._say('Ein Schatz?', 1500);
          if (ms === 3000) F.add('fund-schaut');
        });
        taste.remove();
        F.remove('fund-schaut');
        const wer = tipp ? P : F;
        if (tipp) K.add('fund-tipp');
        wer.add('fund-greift');
        await w(510);
        K.add('fund-auf');
        await w(810);
        wer.remove('fund-greift');
        F.add('fund-schaut');
        this._frSay(fr, 'Mein Stöckchen!', 1450);
        await w(1500);
        this._say('Nur ein Foto?', 1450);
        await w(1310);

        // Die Dose rutscht zur Seite. Wer genauer nachschaut, entdeckt
        // die Astgabel im lockeren Erdreich und zieht den Stock heraus.
        K.add('fund-seite');
        await w(650);
        F.remove('fund-schaut');
        wer.add('fund-nase', 'fund-greift');
        await w(640);
        K.add('fund-entdeckt');
        if (tipp) this._say('Hier unten!', 1450);
        else this._frSay(fr, 'Da drunter!', 1450);
        await w(1190);
        wer.remove('fund-nase', 'fund-greift');
        K.add('fund-hebt');
        await w(680);
        if (tipp) {
          // Pika gibt den echten Stock weiter. In der Luft ist erst
          // dann ein Stöckchen zu sehen, wenn er es losgelassen hat.
          K.add('fund-im-maul');
          const vorher = this._el.mfood.querySelector('.mf-item')._svg;
          this._frPikaCarry(FRIEND_TOY.stickPika);
          try {
            await w(1000);
          } finally {
            this._frPikaCarry(null);
            this._mouth('#b98a55', vorher); // auch den zwischengespeicherten Stock wieder herausnehmen
          }
          this._say('Fang!', 900);
          K.remove('fund-im-maul');
          K.add('fund-wurf');
          F.add('fund-faengt');
          await w(770);
          F.remove('fund-faengt');
        }
        K.add('fund-im-maul');
        this._frCarry(fr, FRIEND_TOY.stickRufus);
        this._frSay(fr, 'Mein Schatz!', 1750);
        F.add('fund-stolz');
        await w(2020);
        K.add('fund-ende');
        await w(510);
      } finally {
        taste.remove();
        fund.remove();
        this._frCarry(fr, null);
        P.remove('fund-blick', 'shup', 'fund-nase', 'fund-greift');
        F.remove('fund-nase', 'fund-buddelt', 'fund-greift', 'fund-schaut', 'fund-faengt', 'fund-stolz');
      }
    }, { ohneSprung: true });
  }

  _rufusBlatt(fr) {
    const taste = document.createElement('button');
    taste.type = 'button';
    taste.className = 'fr-rufus ktap';
    taste.setAttribute('aria-label', `${this._cfg.name} mit dem Blatt vor Rufus’ Spritzern schützen`);
    const { gy, pW, pH } = this._g;
    taste.style.left = `${(this._x + fr.x) / 2 + this._dir * pW * .055}px`;
    taste.style.top = `${gy - pH * .17}px`;
    taste.style.setProperty('--seite', this._dir);
    taste.innerHTML = SCHUTZBLATT;
    this._el.fx.appendChild(taste);
    return taste;
  }

  // Ein Fächer aus kurzen und langen Flugbahnen. Die Tropfen zur anderen
  // Figur enden am Blatt bzw. im Fell. Die übrigen landen hinter Rufus.
  _rufusSpray(fr, blatt, retour = false) {
    if (calmMotion()) return;
    const { pH, pW, gy } = this._g;
    const s = this._frSc(fr);
    const d = this._dir;
    const hund = fr.x - d * pW * s * .21;
    const pika = this._x + d * pW * (blatt ? .54 : .24);
    const weg = Math.abs(hund - pika) / pH;
    const el = document.createElement('div');
    el.className = 'rufus-spritzer';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = `left:${retour ? pika : hund}px;top:${gy - pH * .49 * (retour ? 1 : s)}px;`
      + `font-size:${pH}px;transform:scaleX(${retour ? d : -d})`;
    const n = retour ? 7 : 20;
    for (let i = 0; i < n; i++) {
      const hinten = !retour && i % 4 === 3;
      const x = hinten ? -.4 - (i % 5) * .085 : weg * (.84 + (i % 4) * .075);
      const y = hinten ? .31 : (retour ? .13 : -.12) + (i % 5 - 2) * .085;
      const h = .16 + (i * 3 % 7) * .065;
      const spritzer = document.createElement('i');
      spritzer.style.cssText = `--x:${x}em;--y:${y}em;--bogen:${h}em;--winkel:${hinten ? -1 : 1};`
        + `animation-delay:${i * 48}ms;animation-duration:${410 + (i % 3) * 55}ms`;
      el.appendChild(spritzer);
    }
    this._el.fx.appendChild(el);
    return el;
  }

  async _shakeFriend() {
    await this._withFriend(async (fr, w) => {
      const pika = this._el.pika;
      const P = pika.classList;
      const F = fr.el.classList;
      const nass = (figur) => {
        const el = document.createElement('span');
        el.className = 'rufus-tropft';
        el.innerHTML = NASSES_FELL(figur === fr.el);
        figur.querySelector('.br').appendChild(el);
        return el;
      };
      let taste, fell, wasser, schutz, spritzer;
      try {
        F.add('rufus-feucht');
        fell = nass(fr.el);
        await this._frGegenueber(fr, w, 1.09);
        this._frSay(fr, 'War im Bach!', 1600);
        P.add('rufus-staunt');
        await w(1050);
        taste = this._rufusBlatt(fr);
        const blatt = await this._frWahl(fr, w, taste, (ms) => {
          if (ms === 750) this._say('Oh, oh …', 1400);
          if (ms === 2500) F.add('rufus-holt-luft');
        });
        taste.remove();
        P.remove('rufus-staunt');
        F.add('rufus-holt-luft');
        if (blatt) {
          P.add('rufus-blatt');
          schutz = document.createElement('span');
          schutz.className = 'rufus-schild';
          schutz.innerHTML = SCHUTZBLATT;
          pika.querySelector('.br').appendChild(schutz);
          this._say('Hinterm Blatt!', 1550);
        } else this._say('Warte …', 900);
        await w(760);
        F.remove('rufus-holt-luft', 'rufus-feucht');
        fell.remove();
        F.add('rufus-schuettelt');
        spritzer = this._rufusSpray(fr, blatt);
        await w(410);
        P.add('rufus-duckt');
        if (!blatt) {
          P.add('rufus-nass');
          wasser = nass(pika);
        }
        await w(1160);
        spritzer?.remove();
        F.remove('rufus-schuettelt');
        F.add('rufus-flauschig');
        P.remove('rufus-duckt');
        this._frSay(fr, 'Trocken!', 1200);
        await w(1300);
        if (blatt) {
          this._say('Ich auch!', 1300);
          await w(1350);
          schutz.remove();
          P.remove('rufus-blatt');
          this._frSay(fr, 'Schlau!', 1050);
          await w(1050);
        } else {
          // Pika schaut an sich herunter, dann bekommt Rufus eine kleine
          // Dusche zurück. Die zweite Welle ist kürzer als die erste.
          this._say('Pitschnass!', 1500);
          await w(1570);
          P.remove('rufus-nass');
          wasser.remove();
          P.add('rufus-schuettelt');
          spritzer = this._rufusSpray(fr, false, true);
          await w(450);
          F.remove('rufus-flauschig');
          F.add('rufus-duckt');
          this._frSay(fr, 'Huch!', 1100);
          await w(480);
          spritzer?.remove();
          P.remove('rufus-schuettelt');
          F.remove('rufus-duckt');
          await w(700);
        }
        this._happy(1450);
        this._frHappy(fr, 1450);
        await w(1550);
      } finally {
        for (const el of [taste, fell, wasser, schutz, spritzer]) el?.remove();
        F.remove('rufus-feucht', 'rufus-holt-luft', 'rufus-schuettelt', 'rufus-flauschig', 'rufus-duckt');
        P.remove('rufus-staunt', 'rufus-blatt', 'rufus-nass', 'rufus-duckt', 'rufus-schuettelt');
      }
    }, { ohneSprung: true });
  }
}
