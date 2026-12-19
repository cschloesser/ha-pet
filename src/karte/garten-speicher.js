// Ein eigener Text je Garten. Kein Platzbedarf in Pflege und Tagesplan, keine zweite
// Gutschrift neben dem gespeicherten Schritt, auch wenn zwei Geräte gleichzeitig ernten.
import { gardenAhead, gardenApply, gardenMerge, gardenParse, gardenSer } from '../logik/garten.js';

const lokal = (cfg) => `pika-pet-garden:${cfg.name}`;
const pauseKey = (beet) => `pika-pet-garden-pause:${beet}`;
const BESUCHSPAUSE = 3 * 36e5;
const gleicherStand = (a, b) => a?.id === b?.id && a?.saat === b?.saat && a?.schritt === b?.schritt;
const KURZ = 'Gartenhelfer zu kurz. Bitte auf 64 Zeichen stellen.';

export class GartenSpeicher {
  // Auch bei einem geteilten Garten ist die Besuchspause lokal. Eine
  // Brotportion ändert sie nicht. Ein anderes Beet oder ein voller Korb
  // darf dagegen keine alte Frist erben.
  _gardenPauseLesen(jetzt) {
    const beet = this._gardenState;
    if (!beet || beet.schritt === 'ernte') return 0;
    try {
      const p = JSON.parse(localStorage.getItem(pauseKey(this._gardenKey)));
      if (gleicherStand(p, beet)
          && Number.isSafeInteger(p.bis) && p.bis > jetzt && p.bis <= jetzt + BESUCHSPAUSE) return p.bis;
    } catch { /* Auch mit gesperrtem Speicher bleibt der Helfer nutzbar. */ }
    return 0;
  }

  _gardenPausiert(jetzt) {
    // Nach dem ersten Lesen nur bei einem anderen Beetstand oder einer
    // unplausiblen Frist (Uhrkorrektur) erneut auf den Speicher zugreifen.
    if (this._gardenPause == null || this._gardenPause > jetzt + BESUCHSPAUSE
        || (this._gardenPauseStand && !gleicherStand(this._gardenPauseStand, this._gardenState))) {
      this._gardenPauseStand = this._gardenState;
      this._gardenPause = this._gardenPauseLesen(jetzt);
    }
    return jetzt < this._gardenPause;
  }

  _gardenFertig() {
    const beet = this._gardenState;
    if (!beet || beet.schritt === 'ernte') return;
    this._gardenPauseStand = beet;
    const bis = this._gardenPause = Math.floor(this._gardenNow()) + BESUCHSPAUSE;
    const { id, saat, schritt } = beet;
    try {
      localStorage.setItem(pauseKey(this._gardenKey), JSON.stringify({ id, saat, schritt, bis }));
    } catch { /* Die Frist gilt dann wie bisher für die geladene Karte. */ }
  }

  _gardenReset() {
    this._gardenDetach();
    this._gardenPending = null;
    this._gardenState = null;
    this._gardenStamp = 0;
    this._gardenPruefung = null;
    this._gardenProblem = '';
    if (this._cfg.garden !== false) this._gardenSync();
  }

  _gardenDetach() {
    if (this._gardenPending) this._gardenFinish(this._gardenPending, false);
  }

  // Erst nach bestätigter Sichtbarkeit (_sichtArm) handeln. Auch ein Garten im Browser
  // wartet auf den frischen Tagesplan, damit er keinen Urlaub übersieht.
  _gardenMayWrite() {
    return !!this._attached && !!this._running && !!this._sicht && !this._away()
      && this.preview !== true && this._cfg.garden !== false && (!this._cfg.garden_entity || !!this._hass)
      && !this._bildAlt() && !this._planNewer && !this._urlaubFern();
  }

  // Beim Öffnen, nach einer Pause, bei jeder Meldung zum Helfer und unmittelbar vor einer
  // Entscheidung. Ohne Helfer liest die Karte auch, was ein anderer Tab gespeichert hat.
  _gardenSync() {
    if (this._cfg.garden === false) return;
    const altauftrag = this._gardenPending;
    if (altauftrag && altauftrag.lauf !== this._runId) this._gardenFinish(altauftrag, false);
    const id = this._cfg.garden_entity;
    const ent = id && this._hass?.states[id];
    let text, problem = '';
    if (id) {
      text = ent?.state;
      if (!this._hass || this._getrennt()) problem = 'Keine Verbindung zum Garten.';
      else if (!ent || text === 'unavailable' || text === 'unknown') problem = 'Gartenhelfer nicht bereit.';
      else if (Number(ent.attributes?.max) < 64) problem = KURZ;
    } else {
      try {
        text = localStorage.getItem(lokal(this._cfg)) ?? '';
      } catch {
        problem = 'Browserspeicher gesperrt.';
      }
    }
    const vorher = this._gardenState;
    const beet = gardenParse(text);
    if (!problem && beet === undefined) problem = 'Unbekanntes Gartenformat. Bitte Karte aktualisieren.';
    if (!problem) {
      const stamp = Date.parse(ent?.last_updated) || 0;
      const auftrag = this._gardenPending;
      if (auftrag && text !== auftrag.vorher && text !== auftrag.nachher) {
        // HA kann zwei Änderungen in einer Meldung zusammenfassen. Unser eigenes
        // Schreiben zählt dann nur mit erfolgreicher Dienstantwort und einem
        // aktuellen, lesbaren Fremdstand. Leere oder ältere Stände nie ergänzen.
        const gemeinsam = auftrag.gesendet && beet && this._gardenStamp && stamp >= this._gardenStamp
          && !gardenAhead(this._gardenState, beet) && this._gardenMayWrite();
        if (gemeinsam && !auftrag.bestaetigt) {
          // Antwort und Stand kommen in beliebiger Reihenfolge. Fehlt die Antwort,
          // den fremden Stand bald allein übernehmen, ohne den Besuch aufzuhalten.
          auftrag.frist ??= setTimeout(auftrag.abbruch, 500);
          return;
        }
        if (gemeinsam) this._gardenState = gardenMerge(gardenParse(auftrag.nachher), beet);
        this._gardenFinish(auftrag, !!gemeinsam);
      }
      const alt = this._gardenState;
      // Während die eine Karte sät, kann die andere noch ein Brot streichen.
      // In diesem Fall ist weder die Saat noch die Entnahme allein aktuell.
      const ziel = id && this._gardenStamp !== null ? gardenMerge(alt, beet) : beet;
      if (id && (gardenAhead(alt, beet) || gardenSer(ziel) !== text)) {
        // Alte Meldung ignorieren. Hat HA aber tatsächlich ein verspätetes Schreiben
        // ausgeführt, den bereits bestätigten Schritt wieder einsetzen. Auf dieselbe
        // Millisekunde können zwei verschiedene Entnahmen derselben Portion fallen.
        // Höchstens ein Versuch je Änderung. Leere und unbekannte Helfer nie füllen.
        // Wurde der Helfer inzwischen geleert, darf eine alte Karte auch eine danach
        // neu begonnene erste Aussaat nicht mehr mit ihrer früheren Ernte überschreiben.
        if (!beet && stamp >= this._gardenStamp) this._gardenStamp = null;
        // Scheitert schon das Lesen, nicht mit jedem Sensorwert neu fragen. Nach
        // einem erneuten Einblenden hat die Schleife eine neue Laufnummer.
        const probe = this._gardenPruefung;
        const warten = probe?.stamp === stamp && probe.lauf === this._runId && Date.now() < probe.bis;
        if (beet && stamp >= this._gardenStamp && this._gardenStamp && !warten && !this._gardenPending && this._gardenMayWrite()) {
          this._gardenPruefung = { stamp, lauf: this._runId, bis: Date.now() + 20000 };
          this._gardenSend(text, gardenSer(ziel), stamp);
        }
        if (this._gardenPending) return;
        problem = beet && this._gardenStamp !== null ? 'Warte auf den aktuellen Gartenstand.' : 'Gartenhelfer geleert. Bitte Karte neu laden.';
      } else {
        this._gardenStamp = Math.max(this._gardenStamp, stamp);
        if (gardenSer(alt) !== text) this._gardenState = beet;
      }
    }
    const neu = problem !== this._gardenProblem || vorher !== this._gardenState;
    this._gardenProblem = problem;
    const offen = this._gardenPending;
    if (offen && (problem || text !== offen.vorher)) this._gardenFinish(offen, !problem && text === offen.nachher);
    else if (neu) this._gardenRender();
  }

  async _gardenCommit(aktion, id, vorherigePortionen, vorherigerSchritt) {
    if (this._gardenPending || !this._gardenMayWrite() || this._asleep || this._ac?.signal.aborted) return false;
    this._gardenSync();
    if (this._gardenProblem || this._gardenPending) return false;
    const alt = this._gardenState;
    const neu = gardenApply(alt, aktion, id, this._gardenNow(), vorherigePortionen, vorherigerSchritt);
    if (neu === alt) return false;
    const text = gardenSer(neu);
    if (this._cfg.garden_entity) return this._gardenSend(gardenSer(alt), text);
    try {
      localStorage.setItem(lokal(this._cfg), text);
    } catch {
      this._gardenProblem = 'Speichern im Browser fehlgeschlagen.';
      this._gardenRender();
      return false;
    }
    this._gardenSync();
    return gardenSer(this._gardenState) === text;
  }

  // Vor dem Schreiben den Helfer erneut lesen. Auch während der Antwort kann eine andere
  // Karte geerntet haben, der Urlaub begonnen oder ein anderer Helfer ausgewählt worden sein.
  // Bei Verbindungsverlust oder ausbleibendem Echo keine veralteten Befehle
  // in eine Warteschlange stellen.
  _gardenSend(vorher, nachher, korrektur = null) {
    const id = this._cfg.garden_entity;
    // Ein abgebrochener Besuch darf nach einer langsamen GET-Antwort keine Aktion mehr
    // auslösen. Eine Berichtigung gilt unabhängig vom Besuch, solange die Karte läuft.
    const offen = { vorher, nachher, lauf: this._runId, signal: korrektur ? null : this._ac?.signal };
    const fertig = new Promise((resolve) => { offen.resolve = resolve; });
    this._gardenPending = offen;
    offen.abbruch = () => {
      if (this._gardenPending !== offen) return;
      this._gardenFinish(offen, false);
      if (offen.frist) this._gardenSync();
    };
    offen.signal?.addEventListener('abort', offen.abbruch, { once: true });
    offen.timer = setTimeout(offen.abbruch, 10000);
    this._gardenRender();
    const senden = async () => {
      const h = this._hass;
      const frisch = h.callApi ? await h.callApi('GET', `states/${id}`) : h.states[id];
      if (this._gardenPending !== offen) return;
      if (offen.lauf !== this._runId || !this._gardenMayWrite() || (!korrektur && this._asleep)
        || frisch?.state !== vorher || this._hass.states[id]?.state !== vorher
        || Number(frisch.attributes?.max) < nachher.length) return offen.abbruch();
      // Vorher kann die Karte noch verschwinden. Dann muss sie die Berichtigung
      // beim Wiedersehen erneut prüfen dürfen.
      if (korrektur) {
        this._gardenStamp = korrektur;
        this._gardenPruefung.bis = Infinity;
      } else offen.gesendet = true;
      await this._hass.callService('input_text', 'set_value', { entity_id: id, value: nachher });
      if (offen.gesendet && this._gardenPending === offen) {
        offen.bestaetigt = true;
        if (offen.frist) this._gardenSync();
      }
    };
    senden().catch(offen.abbruch);
    return fertig;
  }

  _gardenFinish(offen, ok) {
    if (this._gardenPending !== offen) return;
    offen.signal?.removeEventListener('abort', offen.abbruch);
    clearTimeout(offen.frist);
    clearTimeout(offen.timer);
    this._gardenPending = null;
    offen.resolve(ok);
    this._gardenRender();
  }
}
