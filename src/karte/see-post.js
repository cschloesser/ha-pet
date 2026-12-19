import { FLASCHENPOST } from '../grafik/see-post.js';

// Das Papier soll vor der Schnute, aber hinter den Pfoten liegen. Beide
// Originale behalten dabei ihre Fußgruppe, auch die winkende Pfote im See.
function einlegen(figur) {
  const fuesse = figur.querySelector('.feet');
  const vorher = fuesse.parentElement;
  const danach = fuesse.nextSibling;
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  el.classList.add('see-post');
  el.innerHTML = FLASCHENPOST;
  vorher.appendChild(el);
  el.appendChild(fuesse);
  return {
    k: el.classList,
    weg() {
      vorher.insertBefore(fuesse, danach);
      el.remove();
    },
  };
}

export class SeePost {
  async _seePostFund(s, P, B) {
    B.add('see-postbild');
    const oben = s.brief = einlegen(this._el.pika);
    const unten = s.spiegelbrief = einlegen(s.bild);
    const beide = [oben.k, unten.k];
    P.add('see-schaut', 'shup'); // Sonnenbrille auf die Stirn, das Kuckuck-Auge bleibt frei
    B.add('see-schaut');
    await this._wait(1900);
    this._say('Post?', 1250);
    for (const k of beide) k.add('fl-greift');
    await this._wait(670);
    for (const k of beide) k.add('fl-hebt');
    await this._wait(1250);
    for (const k of beide) k.add('fl-plopp');
    P.remove('see-schaut');
    B.remove('see-schaut');
    await this._wait(630);
    for (const k of beide) k.add('fl-zieht');
    await this._wait(770);
    for (const k of beide) k.add('fl-liest');
    await this._wait(1100);
    // Auf dem Steg noch die leere Rückseite, im Wasser schon der Abdruck.
    P.add('see-kopf');
    oben.k.add('fl-ratlos');
    unten.k.add('fl-gruss');
    await this._wait(1420);
    P.remove('see-kopf');
    oben.k.remove('fl-ratlos');
  }

  async _seePostAntwort(s, P, B) {
    const oben = s.brief.k, unten = s.spiegelbrief.k;
    if (s.tipp) {
      s.ruf.textContent = 'Dreh um!';
      unten.add('fl-zeigt');
      B.add('see-zwinkert');
      await this._wait(1580);
      unten.remove('fl-zeigt');
      B.remove('see-zwinkert');
      s.ruf.textContent = '';
    } else {
      this._say('Von unten?', 1650);
      P.add('see-mitlesen');
      oben.add('fl-lupft');
      await this._wait(1150);
      P.add('see-schief');
      oben.add('fl-hoeher');
      await this._wait(1370);
      P.remove('see-mitlesen', 'see-schief');
      oben.remove('fl-lupft', 'fl-hoeher');
    }
    oben.add('fl-wendet');
    await this._wait(380);
    oben.remove('fl-wendet');
    oben.add('fl-gruss');
    await this._wait(670);
    this._say(this._cfg.friend ? this._frName() + '!' : 'Ein Gruß!', 1500);
    await this._wait(1570);
    if (s.tipp) {
      // Erst die Ohren. Dann lugt ein Auge über die schräge Papierkante.
      oben.add('fl-versteckt');
      await this._wait(590);
      unten.add('fl-versteckt');
      await this._wait(1060);
      oben.add('fl-auge');
      this._say('Kuckuck!', 1500);
      await this._wait(810);
      unten.add('fl-auge');
      s.ruf.textContent = 'Huhu!';
      await this._wait(1770);
      for (const k of [oben, unten]) k.remove('fl-versteckt', 'fl-auge');
    } else {
      B.add('see-lacht');
      await this._wait(830);
      B.remove('see-lacht');
      B.add('see-zunge', 'see-zwinkert');
      unten.add('fl-grimasse');
      s.ruf.textContent = 'Hihi!';
      await this._wait(1510);
      B.remove('see-zunge', 'see-zwinkert');
      unten.remove('fl-grimasse');
      P.add('see-lacht');
      await this._wait(950);
      P.remove('see-lacht');
    }
    s.ruf.textContent = '';
    s.kreise.classList.remove('wellenschlag');
    await this._wait(620);
    // Brief zurück in die Flasche, Korken drauf. Beim Abschied sind die
    // Pfoten frei. Am Korken trägt Pika den Fund bis nach Hause.
    for (const k of [oben, unten]) k.add('fl-rollt');
    await this._wait(800);
    for (const k of [oben, unten]) k.add('fl-zu');
    await this._wait(720);
    for (const k of [oben, unten]) k.add('fl-traegt');
    P.add('see-traegt');
    await this._wait(560);
  }

  _seePostEnde(s) {
    s.brief?.weg();
    s.spiegelbrief?.weg();
    s.brief = s.spiegelbrief = null;
    s.bild?.classList.remove('see-postbild');
    this._el.pika.classList.remove('see-mitlesen', 'see-schief', 'see-traegt', 'shup');
  }
}
