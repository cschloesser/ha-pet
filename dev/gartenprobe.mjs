// Nur die Vorführung wird angestoßen. Auf den beiden Karten gibt es
// weder einen Wegweiser noch einen Knopf, der Pika die Arbeit abnimmt.
export async function gartenProbe({ js, warte, geschluckt }) {
  const klick = (id) => js(`document.getElementById('${id}').click()`);
  const blick = () => js(`[...document.querySelectorAll('pika-pet-card')].map((c) => {
    const root = c.shadowRoot;
    const beet = root.querySelector('.garden');
    const bild = beet?.getBoundingClientRect();
    const szene = c._el.scene.getBoundingClientRect();
    const korb = c._el.mfood.querySelector('.beet-tragekorb');
    const raum = c._el.raumkreis;
    const tuch = root.querySelector('.jam-tuch');
    const fuellung = tuch?.querySelector('.glas-fuellung')?.getBoundingClientRect();
    return {
      essen: c._action, spruch: c._el.say.textContent, gast: c._fr?.kind, rest: PIKA.gardenPortions(c._gardenState),
      tuch: tuch?.dataset.portions, brote: tuch?.querySelectorAll('.jam-brot').length,
      fuellung: fuellung?.height, herd: raum.dataset.portions,
      stufe: beet?.dataset.stufe, arbeit: c._gardenJob?.aktion || '',
      schritt: c._gardenState?.schritt, id: c._gardenState?.id,
      saat: c._gardenState?.saat, pause: c._gardenPause,
      drin: !!c._gardenVisit?.drin,
      tragen: c._gardenVisit?.stufe === 'getragen' && c._el.pika.classList.contains('carry') && !!korb?.getBoundingClientRect().width,
      kueche: !!c._gardenKitchen && !c._gardenVisit && !!c._roomPk && !korb && !bild?.width,
      kocht: raum.classList.contains('marmelade-kocht') && c._el.pika.classList.contains('cooking')
        && !!raum.querySelector('.st-erdbeeren')?.getBoundingClientRect().width,
      glas: raum.classList.contains('marmelade-glas') && !!raum.querySelector('.st-konfituere')?.getBoundingClientRect().width,
      wiese: !c._gardenVisit && !c._gardenKitchen && !c._roomOn && !korb && !root.querySelector('.garten-h,.garten-v,.ausflug-busch')
        && !c._el.gifts.inert && !c._el.pika.inert && c._running && !bild?.width,
      sichtbar: !!bild?.width && !!beet.querySelector('svg') && getComputedStyle(beet).display !== 'none',
      boden: Math.abs(bild.bottom - szene.top - c._g.gy) <= c._H * .025 && bild.width <= c._H * .57,
      pfote: c._el.pika.classList.contains('beet-arbeit'),
      steuerung: !!root.querySelector('button.garden, .garden-enter, .garden-home, .garden-action, .garden-info'),
      fehler: c._gardenProblem || '',
    };
  })`);
  const erwarte = async (beschreibung, passt, ms = 9500) => {
    const bis = Date.now() + ms;
    let karten;
    do {
      karten = await blick();
      if (karten.length === 2 && karten.every((k) => !k.steuerung && passt(k))) return karten;
      await warte(90);
    } while (Date.now() < bis);
    throw new Error(`${beschreibung} fehlt. Zu sehen war ${JSON.stringify(karten)}.`);
  };
  const arbeit = (stufe, aktion) => erwarte(stufe + ' / ' + aktion,
    (k) => k.sichtbar && k.boden && k.drin && k.stufe === stufe && k.pfote && k.arbeit === aktion);
  // Beide Vorschaukarten haben eine Küche im Erdhügel. Der volle Korb
  // bleibt gespeichert, bis Pika die Marmelade am Herd fertig gekocht hat.
  const einkochen = async () => {
    await erwarte('Erntekorb am Beet',
      (k) => k.sichtbar && k.drin && k.stufe === 'ernte' && k.schritt === 'ernte' && !k.arbeit);
    await erwarte('Korb auf dem Heimweg', (k) => k.tragen && k.schritt === 'ernte');
    await erwarte('Erdbeeren am Herd',
      (k) => k.kueche && k.kocht && k.arbeit === 'kochen' && k.schritt === 'ernte', 18000);
    const karten = await erwarte('Erdbeermarmelade im Glas',
      (k) => k.kueche && k.glas && k.schritt === 'glas' && !k.kocht && !k.arbeit);
    await erwarte('Selbstständige Rückkehr auf die Wiese', (k) => k.wiese && k.schritt === 'glas', 15000);
    return karten;
  };

  // Selbst beim ersten Klick im leeren Garten ist der Sprung sichtbar.
  await klick('garten-6');
  await arbeit('keim', 'giessen');
  const gegossen = await erwarte('Heimkehr nach dem Gießen', (k) => k.wiese && k.schritt === 'saat', 16000);
  const frist = Math.max(...gegossen.map((k) => k.pause));
  await klick('act-reload');
  const [, neu] = await erwarte('Aussaat nach Neuladen', (k) => k.id === gegossen[0].id && k.saat === gegossen[0].saat && k.wiese);
  const [rest, bis] = await js(`(() => {
    const c = document.getElementById('b'), jetzt = c._gardenNow();
    return [${frist} - jetzt, c._gardenPauseLesen(jetzt)];
  })()`);
  if (neu.arbeit || rest < 3 * 36e5 - 30000 || rest > 3 * 36e5 || bis !== frist) throw new Error('Besuchspause nach dem Gießen verloren.');
  await klick('garten-24');
  await arbeit('bluete', 'giessen');
  await klick('garten-neu');
  await arbeit('leer', 'saeen');
  await arbeit('saat', 'giessen');
  const vorher = await js('hist[GARTEN_ID]?.length ?? 0');
  await klick('garten-48');
  await arbeit('reif', 'ernten');
  const [a, b] = await einkochen();
  if (a.id !== b.id || await js('hist[GARTEN_ID].length') !== vorher + 2) throw new Error('Doppelte oder fehlende Ernte.');
  await geschluckt();
  await klick('act-reload');
  await erwarte('Marmelade nach Neuladen', (k) => k.schritt === 'glas' && k.id === a.id);
  await klick('garten-ernte');
  await arbeit('reif', 'ernten');
  const vorKorb = await js('hist[GARTEN_ID].length');
  await klick('garten-marmelade');
  await einkochen();
  if (await js('hist[GARTEN_ID].length') !== vorKorb + 1) throw new Error('Der vorbereitete Korb muss genau ein Glas ergeben.');
  // Ein Glas, zwei Tage. Zwischen den Mahlzeiten wird das Beet neu bestellt.
  for (const rest of [4, 3, 2, 1]) {
    const teilen = rest % 2 === 1;
    const name = teilen ? 'jamFriend' : 'jamBreakfast';
    if (rest === 2) {
      const [alt] = await blick();
      await klick('garten-neusaat');
      await arbeit('leer', 'saeen');
      await arbeit('saat', 'giessen');
      await erwarte('Neues Beet mit dem bisherigen Glas', (k) => k.id === alt.id + 1 && k.schritt === 'saat' && k.rest === rest);
      if (!await js(`document.getElementById('garten-portionen').value.startsWith('2 von 4')`)) {
        throw new Error('Bei der Aussaat fehlt das halbe Glas.');
      }
    }
    await klick(teilen ? 'garten-teilen' : rest === 2 ? 'garten-brot' : 'garten-fruehstueck');
    const vorher = await erwarte('Glas vor dem Bestreichen', (k) => k.essen === name
      && k.tuch === String(rest) && k.fuellung > 0 && (!teilen || k.gast === 'pino')
      && (rest !== 2 || (k.spruch === 'Marmeladenbrot!' && k.schritt === 'saat')), 14000);
    await erwarte('Marmeladenbrot auf dem Teller', (k) => k.brote === (teilen ? 2 : 1)
      && k.rest === rest - 1 && k.tuch === String(rest - 1));
    await warte(850);
    const nachher = await blick();
    if (!nachher.every((k, i) => k.fuellung < vorher[i].fuellung)) throw new Error('Das Glas wird nicht leerer.');
    await erwarte('Decke abgeräumt', (k) => k.tuch == null && k.rest === rest - 1
      && (teilen || k.herd === String(rest - 1)), 13500);
    if (!await js(`document.getElementById('garten-portionen').value.startsWith('${rest - 1} von 4')`)) {
      throw new Error('Die Anzeige der Portionen ist veraltet.');
    }
  }
  // Zwei nahezu gleichzeitige Aussaaten dürfen sich im Zeitstempel unterscheiden.
  const entnahmen = await js(`hist[GARTEN_ID].slice(${vorKorb}).map((e) => PIKA.gardenPortions(PIKA.gardenParse(e.s)))`);
  const folge = entnahmen.filter((rest, i) => !i || rest !== entnahmen[i - 1]);
  if (folge.join() !== '4,3,2,1,0') throw new Error('Falscher Vorrat über die Aussaat hinweg: ' + entnahmen.join());
  console.log('Grüner Daumen auf zwei Karten geprüft. Frühstück, Teilen, neue Saat mit halbem Glas und ein spätes Marmeladenbrot.');
}
