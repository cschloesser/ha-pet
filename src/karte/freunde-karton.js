// Katzumis Lieblingskarton gehört ihr und wird immer wieder mitgenommen.
import { KARTON_HINTEN, KARTON_VORN } from '../grafik/freunde-karton.js';

export class FreundeKarton {
  async _boxFriend() {
    await this._withFriend(async (fr, w) => {
      await this._frGegenueber(fr, w, 1.56);
      const { pW, gy } = this._g;
      const P = this._el.pika.classList;
      const F = fr.el.classList;
      const inert = fr.el.inert;
      // 1,25 Katzenbreiten vor ihr. Der Sprung läuft in der gespiegelten
      // Figur, sodass sie von beiden Seiten in derselben Öffnung landet.
      const x = fr.x - this._dir * pW * .625;
      // In .friends ist --pw Katzumis Breite, in .fx Pikas. Beide Wände
      // deshalb in derselben Größe auslegen. Katzumi bleibt auf ihrer Spur.
      const wand = (svg) => {
        const el = document.createElement('div');
        el.className = 'fr-schachtel';
        el.style.width = `${pW * .82}px`;
        el.style.left = `${x}px`;
        el.style.top = `${gy}px`;
        el.innerHTML = svg;
        return el;
      };
      const hinten = wand(KARTON_HINTEN);
      hinten.classList.add('karton-hinten');
      const box = wand(KARTON_VORN);
      const taste = document.createElement('button');
      taste.type = 'button';
      taste.className = 'fr-karton ktap';
      taste.style.left = box.style.left;
      taste.style.top = `${gy - pW * .18}px`;
      taste.setAttribute('aria-label', 'An Katzumis Karton klopfen');
      try {
        this._el.friends.appendChild(hinten);
        this._el.fx.appendChild(box);
        F.add('karton-lugt');
        await w(1150);
        this._frSay(fr, 'Passt das?', 1350);
        await w(1350);
        F.remove('karton-lugt');
        F.add('karton-hinein');
        await w(800);

        // Die Vorderwand verdeckt Katzumi bis auf die Ohren. Nur am Karton
        // kann man jetzt klopfen, ihr alter Platz bleibt frei.
        this._el.fx.appendChild(taste);
        if (this.shadowRoot?.activeElement === fr.el) taste.focus({ preventScroll: true });
        fr.el.inert = true;
        F.remove('karton-hinein');
        F.add('karton-versteckt');
        fr.sw.classList.add('karton-stimme');
        box.classList.add('besetzt');
        hinten.classList.add('wartet');
        P.add('karton-sucht');
        this._say('Wo ist Katzumi?', 1700);
        const tipp = await this._frWahl(fr, w, taste, (ms) => {
          if (ms === 1750) P.add('karton-lauscht');
          if (ms === 3500) P.remove('karton-lauscht');
        });
        taste.remove();
        hinten.classList.remove('wartet');
        P.remove('karton-sucht', 'karton-lauscht');
        box.classList.add(tipp ? 'geklopft' : 'schlummert');
        F.add(tipp ? 'karton-oben' : 'karton-schlaf');
        await w(650);
        if (tipp) {
          // Noch eine Runde Verstecken, diesmal hält Pika selbst Ausschau.
          this._frSay(fr, 'Kuckuck!', 1300);
          await w(1350);
          this._say('Erwischt!', 1300);
          this._happy();
          await w(1450);
          F.remove('karton-oben');
          box.classList.remove('besetzt');
          P.add('karton-sucht');
          await w(1150);
          F.add('karton-oben');
          box.classList.add('besetzt');
          P.remove('karton-sucht');
          this._frSay(fr, 'Nochmal!', 1150);
          await w(1300);
        } else {
          // Beim Lauschen bemerkt er, warum sie so still geworden ist.
          P.add('karton-lauscht');
          this._frSay(fr, 'mrrr…', 1500);
          await w(1600);
          this._say('Ein Katzenbett!', 1650);
          await w(1800);
          P.remove('karton-lauscht');
          F.remove('karton-schlaf');
          F.add('karton-oben');
          await w(850);
        }

        box.classList.remove('besetzt');
        F.remove('karton-oben');
        await w(420);
        fr.sw.classList.remove('karton-stimme');
        F.remove('karton-versteckt');
        F.add('karton-heraus');
        await w(800);
        F.remove('karton-heraus');
        fr.el.inert = inert;
        this._frHappy(fr);
        this._frSay(fr, 'Passt!', 1300);
        await w(1350);
        F.add('karton-lugt');
        box.classList.add('gefaltet');
        hinten.classList.add('gefaltet');
        await w(700);
      } finally {
        taste.remove();
        box.remove();
        hinten.remove();
        fr.el.inert = inert;
        fr.sw.classList.remove('karton-stimme');
        F.remove('karton-lugt', 'karton-hinein', 'karton-versteckt', 'karton-oben', 'karton-schlaf', 'karton-heraus');
        P.remove('karton-sucht', 'karton-lauscht');
      }
    }, { ohneSprung: true });
  }
}
