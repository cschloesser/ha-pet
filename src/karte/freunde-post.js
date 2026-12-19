import { BRIEFKASTEN } from '../grafik/pfotenpost.js';
import { calmMotion } from '../logik/bewegung-reduzieren.js';

// Die äußerste Vorderpfote greift über die Papierkante. Sie kommt aus dem
// Original-SVG und kehrt auch bei Abbruch an dieselbe Stelle zurück.
function postGriff(figur, ziel) {
  const fuesse = figur.querySelector('.feet');
  const pfote = fuesse.querySelector('.ffoot:last-child');
  ziel.appendChild(pfote);
  return () => fuesse.appendChild(pfote);
}

export class FreundePost {
  async _mailFriend() {
    await this._withFriend(async (fr, w) => {
      await this._frGegenueber(fr, w, 1.38);
      const { pH, gy } = this._g;
      const mitte = (this._x + fr.x) / 2;
      const P = this._el.pika.classList, F = fr.el.classList;
      const post = document.createElement('div');
      post.className = 'fr-post';
      post.style.left = `${mitte}px`;
      post.style.top = `${gy}px`;
      post.style.transform = `scaleX(${this._dir})`;
      post.innerHTML = BRIEFKASTEN;
      const K = post.classList;
      const taste = document.createElement('button');
      taste.type = 'button';
      taste.className = 'fr-briefkasten ktap';
      taste.style.left = `${mitte + this._dir * pH * .29}px`;
      taste.style.top = `${gy - pH * .66}px`;
      taste.setAttribute('aria-label', `Die rote Fahne antippen und ${this._cfg.name} den Brief von ${this._frName()} aufklappen lassen`);
      const loslassen = [];
      try {
        this._el.fx.appendChild(post);
        loslassen.push(postGriff(this._el.pika, post.querySelector('.post-griff-p')));
        loslassen.push(postGriff(fr.el, post.querySelector('.post-griff-f')));
        for (const k of [P, F]) k.add('post-blick');
        P.add('shup');
        await w(750);
        this._frSay(fr, 'Für dich!', 1550);
        F.add('post-reicht');
        K.add('post-schickt');
        await w(960);
        K.add('post-einwurf');
        await w(830);
        F.remove('post-reicht');
        K.add('post-bereit');
        if (!calmMotion()) await w(360);
        this._el.fx.appendChild(taste);
        const tipp = await this._frWahl(fr, w, taste, (ms) => {
          if (ms === 750) P.add('post-spaeht');
          if (ms === 2250) {
            P.remove('post-spaeht');
            this._frSay(fr, 'Ganz kurz!', 1600);
          }
          if (ms === 3500) F.add('post-spaeht');
        });
        taste.remove();
        for (const k of [P, F]) k.remove('post-spaeht');
        K.remove('post-bereit');
        P.add('post-reicht');
        K.add('post-zieht');
        await w(tipp ? 360 : 900);
        if (!tipp) {
          K.add('post-stockt');
          await w(860);
        }
        // Die letzte Falte schießt rechts aus dem Kasten.
        P.remove('post-reicht');
        K.add('post-offen');
        for (const k of [P, F]) k.add('post-staunt');
        await w(1130);
        for (const k of [P, F]) k.remove('post-staunt');
        if (tipp) {
          this._say('Festhalten!', 1450);
          K.add('post-fangen');
          await w(1750);
          K.add('post-glatt');
          for (const k of [P, F]) k.add('post-liest');
          await w(1950);
          this._say('Das sind wir!', 1700);
          P.remove('post-liest');
          await w(1850);
          F.remove('post-liest');
          this._frSay(fr, 'Du und ich!', 1550);
          await w(850);
        } else {
          // Unter dem Brief rücken die beiden zusammen. Die Pfoten bleiben
          // beim Anheben vor dem Papier, die Nasen kommen darunter hervor.
          this._say('Kurz?!', 1450);
          K.add('post-ecke');
          F.add('post-spaeht');
          await w(1560);
          F.remove('post-spaeht');
          K.add('post-dach');
          // Am Rand macht manchmal nur einer den Schritt. Auf der vorderen
          // Spur stehen beide Ziele beim Losgehen fest. Nur das Papier mit
          // den Pfoten folgt der neuen Mitte, der Kasten bleibt im Gras.
          const heran = this._frGegenueber(fr, w, .83);
          const versatz = ((this._x + fr.x) / 2 - mitte) * this._dir * 100 / pH;
          post.querySelector('.post-halt').style.transform = `translateX(${versatz}px)`;
          await heran;
          for (const k of [P, F]) k.add('post-lugt');
          await w(1450);
        }
        for (const k of [P, F]) k.add('post-laechelt');
        K.add('post-herz');
        await w(1220);
        for (const k of [P, F]) k.remove('post-laechelt');
        await w(360);
        K.add('post-ende');
        await w(540);
      } finally {
        for (const los of loslassen) los();
        taste.remove();
        post.remove();
        P.remove('shup');
        for (const k of [P, F]) k.remove('post-blick', 'post-reicht', 'post-spaeht', 'post-staunt', 'post-lugt', 'post-liest', 'post-laechelt');
      }
    }, { ohneSprung: true });
  }
}
