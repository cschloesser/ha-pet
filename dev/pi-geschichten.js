// Nur auf der Messseite. In den zehn Messsekunden gibt es keine DOM-Abfragen.
// Die Abbruchprobe läuft separat auf derselben Karte, ohne simulierte Zeit.
const SZENEN = {
  erdbeere: ['berryFriend', 'pino', '.fr-beerenteller', '.fr-erdbeere:enabled', '.beere-rot'],
  briefkasten: ['mailFriend', 'pino', '.post-schickt', '.fr-briefkasten:enabled', '.post-herz'],
  schatz: ['treasureFriend', 'rufus', '.fund-graben', '.fr-schatz:enabled', '.fund-stolz'],
  verkehrt: ['waldseeAusflug', null, '.see-spiegel', '.see-wasser', '.see-sitz'],
  flaschenpost: ['waldseeAusflug', null, '.fl-hebt', '.see-wasser', '.fl-traegt'],
};
const TEILE = '.friend, .frsay, .fr-beerenteller, .fr-post, .fr-briefkasten, .fr-fund, .fr-schatz, '
  + '.ausflug-h, .ausflug-v, .ausflug-busch, .see-spiegel, .see-post, .see-sitz';
const warte = (ms) => new Promise((ok) => setTimeout(ok, ms));

// Die schon vorher vorhandenen Pfoten gehören auch im Papiergriff zur Figur.
// Keine zufällige Wolke oder Blume soll als Rest eines Spiels gezählt werden.
function beobachter(c) {
  const root = c.shadowRoot;
  const basis = new Set(root.querySelectorAll('*'));
  const pfoten = [...c._el.pika.querySelectorAll('.clipw .feet > .ffoot')];
  return (wann, ruhe) => {
    const knoten = [...root.querySelectorAll('*')].filter((el) => !basis.has(el) && el.closest(TEILE));
    const animationen = root.getAnimations().filter((a) => a.playState === 'running'
      && (a.effect?.target?.closest?.(TEILE) || /^(post-|see-|fl-|dosen|krume|buddeln|suchhund|beeren)/.test(a.animationName)));
    const zurueck = [...c._el.pika.querySelectorAll('.clipw .feet > .ffoot')];
    if (ruhe && (knoten.length || animationen.length || c._fr || c._ausflug || c._el.pika.inert || c._el.gifts.inert
        || pfoten.length !== 2 || zurueck.length !== 2 || pfoten.some((p, i) => p !== zurueck[i])
        || [...c._el.pika.classList].some((k) => /^(post-|see-|fund-|beere-)/.test(k)))) {
      throw new Error(`${wann} blieb etwas zurück. ${knoten.length} Knoten, ${animationen.length} Animationen.`);
    }
    return { wann, knoten: knoten.length, animationen: animationen.length };
  };
}

export async function messgeschichte(c, optionen, messen) {
  const id = optionen.get('szene');
  if (!Object.hasOwn(SZENEN, id)) throw new Error('Unbekannte Geschichte.');
  const [aktion, gast, aufbau, wahl, ende] = SZENEN[id];
  const see = !gast;
  if (see && (!c._ausflugWetter('waldsee') || c._wind !== 0)) throw new Error('Kein ruhiger See.');
  const tipp = optionen.get('tipp') === '1';
  const kontrolle = optionen.get('kontrolle') === '1';
  const probe = [];
  const pruefe = kontrolle && beobachter(c);
  const methode = see ? '_seeTaste' : '_frWahl';
  const original = c[methode];

  async function spiel(abbruch, runde) {
    c._ac = new AbortController();
    c._setX(c._g.home + c._g.pW, true);
    c._face(1, true);
    let gleicherOrt, antwort, messung, timer, fehler;
    if (see) c._dbgSee = id;
    else c._friendCome(1, 90000, true, gast);
    if (!abbruch) c[methode] = function (...args) {
      if (messung || this._action !== aktion || (see ? this._ausflug?.variante !== id : this._fr?.kind !== gast)) {
        throw new Error('Unerwartete Szene oder zweites Tippfenster.');
      }
      antwort = original.apply(this, args);
      gleicherOrt = this._ausflug;
      const taste = see ? gleicherOrt.taste : args[2];
      if (!taste?.isConnected) throw new Error('Das Tippziel fehlt.');
      if (tipp) timer = setTimeout(() => taste.click(), 1000);
      messung = messen(id + (tipp ? ' · Tipp' : ' · Zuschauen'), () => warte(10000)).catch((e) => { fehler = e; });
      return antwort;
    };
    try {
      if (abbruch) {
        const [phase, ziel] = abbruch;
        const lauf = c._run(aktion).catch((e) => e);
        const bis = performance.now() + 55000;
        while (!c.shadowRoot.querySelector(ziel) && performance.now() < bis) await warte(80);
        if (!c.shadowRoot.querySelector(ziel)) throw new Error('Abbruchstelle fehlt. ' + phase);
        probe.push(pruefe(phase, false));
        c._interrupt();
        const e = await lauf;
        if (e?.constructor.name !== 'Cancel') throw e || new Error('Abbruch verpasst.');
      } else {
        await c._run(aktion);
        if (!messung || (see ? c._seeLetzte !== id : c._fr?.last !== aktion)) throw new Error('Die Geschichte lief nicht.');
        await messung;
        if (fehler) throw fehler;
        if ((see ? !!gleicherOrt.tipp : await antwort) !== tipp) throw new Error('Falscher Ausgang.');
      }
    } finally {
      clearTimeout(timer);
      delete c[methode];
      c._interrupt();
      c._friendStop();
      c._cleanup();
    }
    if (kontrolle) {
      await warte(1600);
      if (c._errs?.length) throw new Error(c._errs[0].msg);
      probe.push(pruefe((abbruch ? 'Nach Abbruch ' : 'Nach Rückkehr ') + runde, true));
    }
  }

  if (kontrolle) {
    probe.push(pruefe('Vorher', true));
    const phasen = [['Aufbau', aufbau], ['Entscheidung', wahl], ['Schluss', ende]];
    for (const [i, phase] of phasen.entries()) {
      await spiel(phase, i + 1);
      await spiel(null, i + 1);
    }
  } else await spiel();
  return probe;
}
