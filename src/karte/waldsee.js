import { waldseeHinten, waldseeVorn } from '../grafik/waldsee.js';
import { seeFigur, SEE_SAUM } from '../grafik/spiegel.js';
import { SEE_VARIANTEN, seeVariante } from '../logik/waldsee.js';
import { MIMIK } from '../logik/interaktion.js';
import { ausflugsTeil } from './ausfluege.js';

const HALTUNGEN = ['see-schaut', 'see-kopf', 'see-zu', 'see-staunt', 'see-winkt', 'see-duckt',
  'see-zunge', 'see-lacht', 'see-kitzelt', 'see-niest'];

export class Waldsee {
  async _waldseeAusflug() {
    const vorgabe = this._dbgSee;
    this._dbgSee = null;
    await this._aufAusflug('waldsee', {
      aufbauen: (s) => this._seeAufbauen(s, vorgabe),
      spielen: (s) => this._seeSpiel(s),
      ende: (s) => {
        if (s.variante === 'seerose') this._seeSeeroseEnde(s);
        if (s.variante === 'flaschenpost') this._seePostEnde(s);
        if (s.sitz) this._wende(s.bild, 0);
        s.bild?.remove();
        s.sitz?.remove();
        this._el.pika.classList.remove(...HALTUNGEN);
      },
    });
  }

  _seeAufbauen(s, vorgabe) {
    // Erst am Ufer wählen. Wird schon der Hinweg abgebrochen, bleibt
    // die letzte wirklich gezeigte Variante für die nächste Wahl gültig.
    s.variante = SEE_VARIANTEN.includes(vorgabe) ? vorgabe : seeVariante(this._seeLetzte, Math.random());
    this._seeLetzte = s.variante;
    const { platz, weg, spiegel, u, pw } = s.g;
    s.h.innerHTML = waldseeHinten(s.g);
    s.v.innerHTML = waldseeVorn(s.g);
    const p = this._el.pika;
    s.bild = ausflugsTeil(p, 'see-spiegel', seeFigur());
    s.bild.setAttribute('aria-hidden', 'true');
    if (s.variante === 'seerose') s.bild.classList.add('see-fehlt');
    // Beim Ausflug ist die Figur einschließlich ihres Spiegelbilds auf
    // 90 % verkleinert. Die Wasserlinie bleibt in Einheiten des Stegs.
    s.bild.style.setProperty('--see-abstand', `${(spiegel - weg) * u / .9}px`);
    s.kreise = ausflugsTeil(s.v, 'see-kreise', '<i></i><i></i><i></i>' + SEE_SAUM);
    s.kreise.setAttribute('aria-hidden', 'true');
    s.ruf = ausflugsTeil(s.v, 'see-ruf');
    s.ruf.setAttribute('aria-hidden', 'true');
    s.ruf.style.left = `${(platz + pw * .64) * u}px`;
    s.ruf.style.bottom = `${(248 - spiegel - pw * .32) * u}px`;
  }

  _seeWellen(s, rechts = false) {
    const { platz, pw, spiegel, u } = s.g;
    const el = s.kreise;
    el.style.left = `${(platz + pw * (rechts ? .78 : .12)) * u}px`;
    el.style.bottom = `${(248 - spiegel - pw * (rechts ? .41 : .3)) * u}px`;
    el.classList.toggle('see-seitlich', rechts);
    el.classList.add('wellenschlag');
  }

  _seeTaste(s) {
    const { platz, spiegel, pw, u } = s.g;
    const hinweis = s.variante === 'flaschenpost'
      ? 'Auf das Spiegelbild tippen, damit es den Gruß auf dem Brief zeigt'
      : 'Auf das Spiegelbild tippen und mit ihm Verstecken spielen';
    const taste = this._ausflugTaste(s, 'see-wasser', hinweis, () => {
      this._seeWellen(s);
      s.ruf.textContent = '';
    });
    taste.style.left = `${(platz + pw * .06) * u}px`;
    taste.style.bottom = `${Math.max(22, (248 - spiegel - pw * .31) * u)}px`;
  }

  async _seeSpiel(s) {
    const P = this._el.pika.classList;
    const B = s.bild.classList;
    const beide = [P, B];
    await this._ausflugGang(s.g.platz * s.g.u);
    this._face(1);
    await this._wait(650);

    const post = s.variante === 'flaschenpost';
    if (post) await this._seePostFund(s, P, B);
    else if (s.variante === 'seerose') await this._seeSeerose(s);
    else {
      for (const k of beide) k.add('see-schaut');
      await this._wait(1120);
      if (s.variante === 'niesen') await this._seeNiesen(s, P);
      else if (s.variante === 'grummeln') await this._seeGrummeln(s, P, B);
      else {
        // Verkehrte Welt beginnt ganz normal. Die Überraschung folgt
        // erst beim Weggehen, unabhängig davon, ob jemand getippt hat.
        for (const k of beide) k.add('see-kopf');
        await this._wait(960);
        for (const k of beide) k.add('see-zu');
        await this._wait(210);
        for (const k of beide) k.remove('see-kopf', 'see-zu');
        await this._wait(860);
      }
    }

    // Nur unter Wasser hebt sich eine Pfote.
    B.remove('see-schaut');
    B.add('see-winkt', 'see-lacht');
    s.ruf.textContent = post ? 'Psst!' : 'Huhu!';
    this._seeTaste(s);
    await this._wait(760);
    P.add('see-staunt');
    this._say(post ? 'Ganz leer?' : 'Du winkst?!', 1950);
    for (let ms = 0; ms < 6000 && !s.tipp; ms += 200) {
      if (ms === 1600) B.remove('see-winkt', 'see-lacht');
      if (ms === 2600) P.remove('see-staunt');
      if (ms === 3200) B.add('see-winkt');
      await this._wait(200);
    }
    this._ausflugTasteAus(s);
    s.ruf.textContent = '';
    B.remove('see-winkt', 'see-lacht');
    P.remove('see-staunt');
    if (post) await this._seePostAntwort(s, P, B);
    else if (s.tipp) await this._seeVersteck(s, P, B);
    else await this._seeGrimassen(s, P, B);

    // Wieder ein Paar. Zum Schluss verrät sich das Spiegelbild ein letztes Mal.
    for (const k of beide) k.add('see-lacht', 'see-winkt');
    this._say('Bis bald!', 1550);
    await this._wait(1800);
    P.remove('see-winkt', 'see-lacht');
    await this._wait(700);
    B.remove('see-winkt', 'see-lacht');
    await this._wait(380);
    if (s.variante === 'verkehrt') await this._seeVerkehrt(s, P, B);
  }

  async _seeNiesen(s, P) {
    // Die normalen Niesklassen würden alle Nachfahren bewegen, also auch
    // das Bild. Hier kribbelt es nur oben auf dem Steg.
    P.add('see-kitzelt');
    this._say('Ha…', 720);
    await this._wait(810);
    this._say('Haa…', 760);
    await this._wait(850);
    P.remove('see-kitzelt');
    P.add('see-niest', 'see-zu');
    this._say('Hatschi!', 1250);
    if (!s.ruhig) {
      const { platz, pw, weg, u } = s.g;
      for (const [x, y] of [[.33, -.13], [.23, -.05], [.36, .04], [.25, .13]]) {
        const el = ausflugsTeil(s.v, 'snz');
        el.style.left = `${(platz + pw * .27) * u}px`;
        el.style.bottom = `${(248 - weg + pw * .25) * u}px`;
        el.style.setProperty('--px', `${x * pw * u}px`);
        el.style.setProperty('--py', `${y * pw * u}px`);
      }
    }
    await this._wait(550);
    P.remove('see-niest', 'see-zu');
    await this._wait(680);
    s.ruf.textContent = 'Gesundheit!';
    P.add('see-kopf');
    await this._wait(1720);
    s.ruf.textContent = '';
    P.remove('see-kopf');
    await this._wait(400);
  }

  async _seeGrummeln(s, P, B) {
    P.add('see-lacht');
    await this._wait(660);
    s.bild.querySelector('.mim')?.setAttribute('d', MIMIK.defy);
    B.add('see-grummelt', 'mi', 'mi-defy');
    s.ruf.textContent = 'Hmpf!';
    await this._wait(1390);
    P.remove('see-lacht');
    P.add('see-kopf');
    this._say('Was ist denn?', 1500);
    await this._wait(1400);
    s.ruf.textContent = '';
    B.remove('see-grummelt', 'mi', 'mi-defy');
    B.add('see-zwinkert');
    await this._wait(800);
    B.remove('see-zwinkert');
    P.remove('see-kopf');
    await this._wait(390);
  }

  async _seeVerkehrt(s, P, B) {
    // Derselbe Pika im Wasser bleibt am Ende des Stegs. Vor der Wende
    // von der laufenden Figur lösen, damit er weder mithoppelt noch sich
    // gleichzeitig umdreht. Die neue Hülle übernimmt ihre exakte Lage.
    const p = this._el.pika;
    const { platz, pw, links, u } = s.g;
    const sitz = s.sitz = ausflugsTeil(s.h, 'see-sitz');
    sitz.style.transform = p.style.transform;
    for (const k of ['calm', 'cold', 'cool', 'content', 'fest-witch', 'fest-party', 'fest-xmas']) {
      sitz.classList.toggle(k, P.contains(k));
    }
    sitz.appendChild(s.bild);
    s.kreise.classList.remove('wellenschlag');
    s.ruf.classList.remove('neben-steg');
    this._face(-1);
    await this._wait(460);
    const halt = platz - Math.min(pw * 1.32, (platz - links) * .86);
    const nachsehen = async () => {
      await this._wait(550);
      this._wende(s.bild, -1);
      B.add('left', 'see-schaut-nach');
    };
    await Promise.all([this._ausflugGang(halt * u), nachsehen()]);
    await this._wait(850);
    this._face(1);
    await this._wait(430);
    P.add('see-schaut');
    this._say('Kommst du?', 1850);
    await this._wait(860);
    s.ruf.textContent = 'Ich bleib noch!';
    await this._wait(1040);
    B.add('see-zwinkert');
    P.remove('see-schaut');
    P.add('see-lacht');
    await this._wait(860);
    P.remove('see-lacht');
    B.remove('see-zwinkert');
    s.ruf.textContent = '';
    // Den letzten Weg zum linken Rand übernimmt der Ausflug. Das Bild
    // bleibt bis zur Blende am See und schaut ihm weiter nach.
  }

  async _seeVersteck(s, P, B) {
    B.add('see-duckt');
    await this._wait(1050);
    this._say('Ich auch!', 1200);
    P.add('see-duckt');
    await this._wait(1160);
    s.kreise.classList.remove('wellenschlag');
    // Im Schutz der Wellen wechselt das noch unsichtbare Bild die Seite.
    B.add('see-lugt');
    await this._wait(370);
    this._seeWellen(s, true);
    B.remove('see-duckt');
    await this._wait(670);
    s.ruf.classList.add('neben-steg');
    s.ruf.textContent = 'Kuckuck!';
    await this._wait(610);
    P.remove('see-duckt', 'see-schaut');
    P.add('see-staunt');
    await this._wait(1150);
    P.remove('see-staunt');
    P.add('see-winkt');
    s.ruf.textContent = '';
    await this._wait(830);
    B.add('see-lacht', 'see-winkt');
    await this._wait(1340);
    P.remove('see-winkt');
    B.remove('see-winkt', 'see-lacht');
    B.add('see-duckt');
    await this._wait(720);
    s.kreise.classList.remove('wellenschlag', 'see-seitlich');
    B.remove('see-lugt');
    await this._wait(350);
    this._seeWellen(s);
    B.remove('see-duckt');
    await this._wait(1150);
  }

  async _seeGrimassen(s, P, B) {
    this._say('Bist du ich?', 1750);
    P.add('see-kopf');
    await this._wait(1060);
    B.add('see-kopf', 'see-schaut');
    await this._wait(750);
    P.remove('see-kopf');
    P.add('see-zunge');
    await this._wait(980);
    P.remove('see-zunge');
    B.remove('see-kopf');
    await this._wait(480);
    B.add('see-zunge');
    await this._wait(1100);
    B.remove('see-zunge');
    B.add('see-zwinkert');
    s.ruf.textContent = 'Hihi!';
    await this._wait(940);
    B.remove('see-zwinkert', 'see-schaut');
    P.remove('see-schaut');
    P.add('see-lacht');
    this._say('Erwischt!', 1300);
    await this._wait(1350);
    s.ruf.textContent = '';
    P.remove('see-lacht');
    await this._wait(500);
  }
}
