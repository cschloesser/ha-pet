// Optionaler Durchlauf in einem echten Browser. Der Aufrufer hat die eigene,
// frisch geladene Vorschau samt beiden Karten bereits ins Bild gerückt.
// Im normalen Tempo genau eine Seite berühren, die andere spielt von selbst.
export async function pfotenProbe({ js, warte, seite }) {
  const stationen = [
    ['briefkasten', '.fr-briefkasten', '.post-glatt', '.post-lugt'],
    ['flaschenpost', '.see-wasser', '.fl-auge', '.fl-grimasse'],
    ['schatz', '.fr-schatz', '.fund-wurf', '.fund-stolz:not(.fund-faengt)'],
  ];
  const bis = Date.now() + 115000;
  await seite('Emulation.setTouchEmulationEnabled', { enabled: true });
  try {
    for (const [id, taste, links, rechts] of stationen) {
      let tipp = false, a = false, b = false;
      while (Date.now() < bis) {
        const bild = await js(`(() => {
          const aktiv = document.querySelector('.stationen [aria-pressed=true]')?.dataset.szene;
          const cs = [...document.querySelectorAll('pika-pet-card')];
          const ziele = cs.map((c) => c.shadowRoot.querySelector('${taste}:enabled'));
          const r = ziele.every(Boolean) && ziele[0].getBoundingClientRect();
          return {
            aktiv, laeuft: document.getElementById('runde').getAttribute('aria-pressed') === 'true',
            punkt: r && { x: r.left + r.width / 2, y: r.top + r.height / 2 },
            links: !!cs[0].shadowRoot.querySelector('${links}'),
            rechts: !!cs[1].shadowRoot.querySelector('${rechts}') && !cs[1].shadowRoot.querySelector('.fund-tipp'),
          };
        })()`);
        if (bild.aktiv !== id || !bild.laeuft) break;
        if (!tipp && bild.punkt) {
          await seite('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [bild.punkt] });
          await warte(60);
          await seite('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          tipp = true;
        }
        a ||= bild.links;
        b ||= bild.rechts;
        await warte(120);
      }
      if (!tipp || !a || !b) throw new Error(`${id} unvollständig (Tipp ${tipp}, links ${a}, rechts ${b}).`);
    }
    if (await js("document.getElementById('runde').getAttribute('aria-pressed') !== 'false'")) throw new Error('Tourende fehlt.');
    console.log('Pfotenpost automatisch durchlaufen, alle sechs Ausgänge gesehen.');
  } finally {
    await seite('Emulation.setTouchEmulationEnabled', { enabled: false });
  }
}

export async function tourProbe({ js, warte, seite, geschluckt }) {
  const pruefe = (fn) => js(`(${fn})(...document.querySelectorAll('pika-pet-card'))`);
  const erwarte = async (text, fn, sekunden = 2) => {
    const bis = Date.now() + sekunden * 1000;
    do {
      if (await pruefe(fn)) return;
      await warte(120);
    } while (Date.now() < bis);
    const stand = await pruefe((a, b) => [a, b].map((c) => c._action || 'Pause'));
    throw new Error(`${text} fehlt. Zu sehen waren ${stand.join(' und ')}.`);
  };
  const tipp = async (ziel) => {
    const [x, y] = await pruefe(ziel);
    await seite('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await warte(60);
    await seite('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const filter = async () => {
    const r = await pruefe((a, b) => [a, b].map((c) => buehneUeberstand(c)));
    if (r.some((f) => f.length)) throw new Error(`SVG-Überstand ${JSON.stringify(r)}`);
    await geschluckt();
  };

  await erwarte('Startknopf', () => !!document.getElementById('runde'));
  await js("document.getElementById('runde').click()");
  // Unterschiedlich lange Wege und Pausen. Beide müssen hinter dem Stein
  // anhalten, aber sie müssen dort nicht gleichzeitig sitzen.
  const amStein = [false, false];
  for (let i = 0; i < 95 && !amStein.every(Boolean); i++) {
    const da = await pruefe((a, b) => [a, b].map((c) => c._action === 'wander' && c._lane === 1
      && c._liveX() > c._g.rock.l && !c._el.pika.classList.contains('walking')));
    da.forEach((v, j) => { if (v) amStein[j] = true; });
    await warte(100);
  }
  if (!amStein.every(Boolean)) throw new Error('Weg hinter den Stein fehlt auf mindestens einer Karte.');
  await filter();
  await seite('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
  try {
    await erwarte('Igel auf beiden Karten', (a, b) => [a, b].every((c) => c._igel?.bereit && c._igel.dabei), 26);
    await tipp((a) => {
      const r = a._igel.weg.getBoundingClientRect();
      return [r.left + r.width * .56, r.top + r.height * .29];
    });
    await erwarte('Blatt nur links', (a, b) => a._igel?.tipp && b._igel && !b._igel.tipp);
    await filter();

    await erwarte('Regenscheibe auf beiden Karten', (a, b) => !!a._glas && !!b._glas, 52);
    await tipp((a) => {
      const r = a._glas.el.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    });
    await erwarte('Klopfen nur links', (a, b) => a._glas?.tipp != null && b._glas && b._glas.tipp == null);
    await filter();

    await erwarte('Boot im Wasser', (a, b) => !!a._ausflug?.wasser && !!b._ausflug?.wasser, 43);
    await tipp((a) => {
      const r = a._ausflug.wasser.getBoundingClientRect();
      return [r.left + r.width * .66, r.top + r.height * .6];
    });
    await erwarte('Welle nur links', (a, b) => !!a._ausflug?.tipp && !!b._ausflug && !b._ausflug.tipp);
    await filter();
  } finally {
    await seite('Emulation.setTouchEmulationEnabled', { enabled: false });
  }
  await erwarte('Heimkehr und Abschluss der Tour', (a, b) =>
    document.getElementById('runde').getAttribute('aria-pressed') === 'false'
    && [a, b].every((c) => !c._ausflug && !c._el.pika.inert && !c._el.gifts.inert && c._running
      && !c.shadowRoot.querySelector('.ausflug-h, .ausflug-v, .ausflug-busch, .regenscheibe, .igel')), 48);

  await js(`document.querySelector('[data-szene="schirm"]').click()`);
  await erwarte('Blattschirm', (a, b) => [a, b].every((c) => c._action === 'wander' && c._wx.wet
    && c._el.pika.querySelector('.brolly').getBoundingClientRect().width > 10));
  await erwarte('Abgeschlossene Regenwende', (a, b) => [a, b].every((c) => c._dir < 0 && !c._el.pika._dreht
    && !c._el.pika.querySelector('.schirm-hinten')), 4);
  await js(`document.querySelector('[data-szene="winter"]').click()`);
  await erwarte('Winterduett', (a, b) => !!a._lied && !!b._lied, 10);
  await js(`document.querySelector('pika-pet-card')._lied.taste.focus()`);
  for (const type of ['keyDown', 'keyUp']) {
    await seite('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  }
  await erwarte('Zugabe nur links', (a, b) => a._lied?.zugabe && b._lied && !b._lied.zugabe);
  await filter();

  await js(`document.querySelector('[data-szene="bett"]').click()`);
  await erwarte('Buch und Decke', (a, b) => [a, b].every((c) => {
    const p = c._el.pika;
    if (!p.classList.contains('reading') || !p.classList.contains('inbed') || p.classList.contains('bedhop')) return false;
    const r = c.getBoundingClientRect();
    const decke = c.shadowRoot.elementFromPoint(r.left + c._x, r.bottom - c._H * .17);
    const nase = p.querySelector('.nose').getBoundingClientRect();
    const kopf = c.shadowRoot.elementFromPoint(nase.left + nase.width / 2, nase.top + nase.height / 2);
    return decke?.closest('.st-bettv') && kopf?.closest('.pika');
  }), 22);
  await filter();
  // Während des ersten Wegstücks wegscrollen. Die langsame Kulisse soll
  // sofort zur Ruhe kommen, auch wenn gerade erst ein Schritt begonnen hat.
  await js(`document.querySelector('[data-szene="stein"]').click()`);
  await erwarte('Erster Schritt', (a) => a._el.pika.classList.contains('walking'));
  await js(`document.body.appendChild(document.createElement('div')).style.height = '2400px';
    window.scrollTo(0, document.documentElement.scrollHeight);`);
  await erwarte('Ruhende Karte außerhalb des Bildes', (a, b) => [a, b].every((c) => c._away() && !c._running
    && !c.shadowRoot.getAnimations().some((q) => q.playState === 'running'
      && q.effect.target.matches('.mtn, .clouds, .h0, .h1, .sun, .moon'))));
  await js('window.scrollTo(0, 0)');
  await erwarte('Wiederanlauf', (a, b) => [a, b].every((c) => !c._away() && c._running));
  await js(`document.querySelector('[data-szene="besuch"]').click()`);
  await erwarte('Freund am Ofen', (a, b) => [a, b].every((c) => c._roomPk && c._roomGast() && c._fr?.arrived), 22);
  await pruefe((a) => { a._el.feed.click(); a._el.feed.click(); });
  await erwarte('Zweite Blüte vor der Schnauze', (a, b) => [a, b].every((c) => {
    const f = c._foods[0];
    if (c._action !== 'eatFood' || c._foods.length !== 1 || !f?.napf || !f.landed) return false;
    const r = f.el.querySelector('svg').getBoundingClientRect();
    // Bei beiden Futtersorten ist die Blütenmitte bei (15, 12) im 30 × 40 großen SVG.
    return c.shadowRoot.elementFromPoint(r.left + r.width / 2, r.top + r.height * .3)?.closest('.food') === f.el;
  }), 14);
  await filter();
  await erwarte('Aufgegessen', (a, b) => [a, b].every((c) => !c._foods.length && c._action !== 'eatFood'), 26);
  // Hochformat. Beide Karten passen untereinander. Die zweite muss vor
  // Beginn der Szene bereits aus dem Ruhezustand zurückgekehrt sein.
  await seite('Emulation.setDeviceMetricsOverride', { width: 360, height: 640, deviceScaleFactor: 1, mobile: false });
  await js('window.scrollTo(0, 0)');
  await erwarte('Kleine Karte unter dem Bildrand', (a, b) => b._away() && !b._running);
  await js(`document.querySelector('[data-szene="regen"]').click()`);
  await erwarte('Zwei sichtbare Karten im Hochformat', (a, b) => [a, b].every((c) => {
    const r = c.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= innerHeight && c._running && !c._away() && c._action === 'rainWindow';
  }), 5);
  console.log('Morgentour: Stein, Blatt, Fenster, Welle, Heimkehr, Blattschirm, Zugabe, Bett, Scrollpause, Futter im Napf und Hochformat auf beiden Karten geprüft.');
}
