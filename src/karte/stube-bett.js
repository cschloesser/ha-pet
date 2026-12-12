// Der Bau von innen, Station Lesen im Bett (seit 0.51): Abends hoppelt er ans Bett, hüpft vom Fußende hinein, setzt
// die Zipfelmütze auf, knipst die Lampe heller und zieht sein Buch hervor (es fehlt solange im Bücherbrett). Er liest
// (der Kopf wandert die Zeilen entlang), blättert um, kichert, die Lampe flackert einmal, er gähnt und nickt manchmal
// kurz ein. Am Ende: Buch zu, ein zufriedener Satz, Mütze ab, hinaus aus dem Bett. Es ändert keine Werte.
//
// Was wann geschieht, steht mit dem Fenster fest (S.r, Planzeit): Auf allen Geräten kichert und gähnt er zur selben
// Zeit, und wer mitten ins Fenster einsteigt, überspringt, was vorbei ist. Nur Kleinigkeiten (Umblättern, Ohrzucken)
// würfelt jedes Gerät selbst.

import { rnd, pick } from '../logik/hilfen.js';
import { calmMotion } from '../logik/bewegung-reduzieren.js';
import { ACT_WALK, walkSpeed } from '../logik/beschaeftigungen.js';

// Haltungen des Pikas, die zu dieser Station gehören: _cleanup nimmt sie ihm (über _roomTidy) wieder ab.
// inbed: er sitzt auf der Matratze, die Decke über den Beinen; bedhop: im Sprung ins Bett oder heraus (die Decke liegt
// noch nicht bzw. nicht mehr über ihm); bedauf: Blick zur Lampe; bedab: die Mütze fliegt ab. Buch, Einnicken, Gähnen,
// Kichern und die Mütze selbst sind die Klassen von draußen (reading, doze, yawning, tickle, rcap …), die _cleanup
// ohnehin kennt.
export const BED_CLS = ['inbed', 'bedhop', 'bedauf', 'bedab'];

// Sätze
const BED_START = ['wo war ich?', 'Kapitel 3 …', 'Es war einmal …'];
const BED_KICHER = ['hihi', 'hihihi!', 'hihi, der Igel!'];
const BED_KLEIN = ['hm…', 'aha!', 'oh!', 'soso…'];
const BED_ENDE = ['…und morgen lese ich weiter.', 'So. Morgen geht es weiter.', 'Schönes Kapitel! Morgen mehr.'];
// Satz aus der Liste L nach der festen Zahl u des Fensters (auf allen Geräten derselbe)
const satz = (L, u) => L[Math.min(L.length - 1, Math.floor(u * L.length))];

export class StubeBett {
  async _bedread() {
    const S = this._slotFor('bedread');
    const p = this._el.pika;
    const calm = calmMotion();
    // Frisch geladen mitten im Fenster: Dann sitzt er gleich lesend im Bett
    const gleich = this._jumpIn(S);
    await this._roomIn(S);
    const { pW } = this._g;
    const G = this._roomG;
    const bett = this._roomPx(G.spots.bedread.x);
    // Am Boden vor dem Fußende: Von dort springt er hinein, dorthin springt er am Ende wieder heraus
    const vor = this._roomPx(G.bed - 4) - pW * 0.46;
    if (gleich) {
      await this._roomGo('bedread', S);
      p.classList.add('inbed', 'rcap', 'reading');
      this._roomTool('bedread', 'buch');
    } else {
      if (calm) {
        // Bewegung reduzieren: kein Sprung, er sitzt einfach drin
        await this._roomGo('bedread', S);
        p.classList.add('inbed');
      } else {
        // (Tempo wie in _roomGo: Er kommt zum Beginn des Hauptteils an)
        await this._walkTo(vor, walkSpeed(Math.abs(vor - this._x), pW, S.start + ACT_WALK - this._planNow(), 0.9));
        this._face(1);
        await this._bedHop(bett, true);
      }
      await this._wait(250);
      p.classList.add('rcap'); // die Zipfelmütze plumpst auf den Kopf (wie beim Abendritual)
      await this._wait(600);
      this._roomTool('bedread'); // Leselicht an
      this._say('klick', 700);
      await this._wait(650);
      this._propOn('reading');
      this._roomTool('bedread', 'buch');
      await this._wait(500);
      if (this._planNow() < S.end - 8000) this._say(satz(BED_START, S.r(7)), 1200);
    }

    // Der Abend im Buch: feste Stellen des Fensters. t: ab wann, ms: so lange lohnt es noch (bzw. Dauer des
    // Nickerchens). Gähnen und Einnicken zählen vom Ende her (wie draußen, _read), Kichern und Flackern liegen davor.
    const t0 = S.start + ACT_WALK + 3000;
    const gaehn = S.end - 36000;
    const M = Math.max(0, gaehn - t0);
    const nick = S.r(3) < 0.45 ? [S.end - 30000, S.end - 23000 + S.r(4) * 5000] : null;
    const stellen = [
      { t: t0 + M * (0.2 + S.r(2) * 0.2), ms: 4000, tun: () => this._bedGiggle(satz(BED_KICHER, S.r(10))) },
      !calm && S.r(5) < 0.7 && { t: t0 + M * (0.6 + S.r(8) * 0.2), ms: 4000, tun: () => this._bedFlicker() },
      { t: gaehn, ms: 4000, tun: () => this._bedYawn() },
      nick && { t: nick[0], ms: nick[1] - nick[0], tun: () => this._bedDoze(nick[1]) },
      { t: S.end - 9000, ms: 3000, tun: () => this._bedGasp() },
    ].filter((e) => e && e.t + e.ms > this._planNow()).sort((a, b) => a.t - b.t);
    while (this._planNow() < S.end) {
      const e = stellen[0];
      if (e && this._planNow() >= e.t) {
        stellen.shift();
        if (this._planNow() < e.t + e.ms) await e.tun();
        continue;
      }
      const bis = e ? Math.min(e.t, S.end) : S.end;
      await this._waitMax(rnd(2600, 5200), bis);
      if (this._planNow() >= bis) continue;
      const r = Math.random();
      if (r < 0.45) this._pageFlip();
      else if (r < 0.56) this._say(pick(BED_KLEIN), 1100);
      else if (r < 0.66) this._twitch();
      else if (r < 0.76) this._blink();
    }

    // Schluss: Buch zu (es steht wieder im Brett), strecken, ein zufriedener Satz, Mütze ab, Licht aus, hinaus
    await this._wait(400);
    await this._propOff('reading', 'doze');
    this._roomTool('bedread');
    p.classList.add('content');
    if (!calm && S.r(6) < 0.5) {
      this._say('mmmh…', 1000);
      p.classList.add('stretch');
      await this._wait(1200);
      p.classList.remove('stretch');
    }
    this._say(satz(BED_ENDE, S.r(9)), 1800);
    await this._wait(1800);
    p.classList.remove('content', 'rcap');
    if (!calm) {
      p.classList.add('bedab');
      await this._wait(300);
      p.classList.remove('bedab');
    }
    this._roomTool(null);
    if (calm) {
      p.classList.remove('inbed');
      await this._wait(300);
    } else await this._bedHop(vor, false);
  }

  // Der Sprung ins Bett (rein) und wieder heraus: ein Bogen zwischen dem Platz vor dem Fußende und der Matratze.
  // Solange bleibt er vor Decke und Fußende (bedhop); am Scheitel wechselt die Höhe (inbed), und hinein dreht er sich
  // in der Luft um: Er landet mit dem Rücken am Kopfende, dann erst liegt die Decke über seinen Beinen. Die Höhe hängt
  // nur an der Klasse (nicht an _lift): Nach einem Abbruch steht er damit von selbst am Boden, vor dem Bett.
  async _bedHop(x, rein) {
    const p = this._el.pika;
    p.classList.remove('lnd'); // das Nachwippen der Landung verdeckte sonst den Anlauf
    p.classList.add('crouch');
    await this._wait(180);
    p.classList.remove('crouch');
    p.classList.add('bedhop');
    // Der Weg läuft gleichmäßig, solange er in der Luft ist (der Sprung hop1 hebt nach 0,09 s ab und landet bei 0,45 s)
    p.style.transition = 'transform .38s linear .08s';
    this._setX(x);
    this._jump('hop1', true);
    await this._wait(270);
    p.classList.toggle('inbed', rein);
    if (rein) this._face(-1);
    await this._wait(350);
    p.classList.remove('bedhop');
    this._bubbleRefit();
  }

  // Eine lustige Stelle: Er kichert, die Bäckchen werden rot
  async _bedGiggle(text) {
    const p = this._el.pika;
    this._say(text, 1200);
    this._blush(1600);
    if (!calmMotion()) p.classList.add('tickle');
    await this._wait(1000);
    p.classList.remove('tickle');
    await this._wait(400);
    this._pageFlip();
  }

  // Die Lampe flackert: Er schaut vom Buch auf, sie fängt sich wieder (nicht mit „Bewegung reduzieren“)
  async _bedFlicker() {
    const p = this._el.pika;
    this._roomTool('bedread', 'buch', 'flacker');
    await this._wait(450);
    p.classList.add('bedauf');
    this._say('nanu?', 1000);
    await this._wait(1050);
    this._roomTool('bedread', 'buch');
    await this._wait(700);
    p.classList.remove('bedauf');
  }

  // Gähnen (wie _yawn, mit dem Buch in den Pfoten)
  async _bedYawn() {
    const p = this._el.pika;
    this._say('*gähn*', 1400);
    p.classList.add('yawning');
    await this._wait(2300);
    p.classList.remove('yawning');
    if (!calmMotion()) this._cls('mlem', 950, true); // schmatzen
    await this._wait(700);
  }

  // Kurz eingenickt: Das Buch sinkt, zzz steigen auf (doze, wie draußen). Streicheln weckt ihn (_pet nimmt die
  // Klasse), sonst schreckt er zur Planzeit bis von selbst hoch.
  async _bedDoze(bis) {
    const p = this._el.pika;
    p.classList.add('doze');
    while (this._planNow() < bis && p.classList.contains('doze')) await this._wait(500);
    if (p.classList.contains('doze')) {
      p.classList.remove('doze');
      if (!calmMotion()) this._jump('hop1');
      this._say('!', 900);
    }
    await this._wait(1100);
    this._say('wo war ich?', 1200);
    this._pageFlip();
    await this._wait(900);
  }

  // Kurz vor Schluss wird es spannend
  async _bedGasp() {
    this._mimik('awe', 1300);
    this._say('oh!', 1000);
    await this._wait(1300);
    this._pageFlip();
  }
}
