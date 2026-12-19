import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLAN, ZUSTAND } from './welt.mjs';
import { ausflugswelt, zuhause } from './ausflugswelt.mjs';
import { SEE_VARIANTEN, seeVariante, waldseeGeo, waldseeWetter } from '../src/logik/waldsee.js';
import { waldseeHinten, waldseeVorn } from '../src/grafik/waldsee.js';
import { PIKA_SVG, spiegelPika } from '../src/grafik/pika.js';
import { BRIEFKASTEN, PFOTENSIEGEL } from '../src/grafik/pfotenpost.js';
import { FLASCHENPOST } from '../src/grafik/see-post.js';
import { AUSFLUEGE } from '../src/logik/ausfluege.js';
import { sceneUnit } from '../src/logik/hilfen.js';

test('Alle fünf Seevarianten haben dieselbe Chance, die vorige fällt für eine Runde aus', () => {
  assert.deepEqual(SEE_VARIANTEN, ['verkehrt', 'niesen', 'grummeln', 'seerose', 'flaschenpost']);
  for (const letzte of [null, ...SEE_VARIANTEN]) {
    const offen = SEE_VARIANTEN.filter((v) => v !== letzte);
    const anzahl = new Map(offen.map((v) => [v, 0]));
    // 120 gleichmäßig verteilte Punkte teilen sich durch vier und durch fünf.
    for (let i = 0; i < 120; i++) {
      const v = seeVariante(letzte, (i + .5) / 120);
      assert.ok(anzahl.has(v));
      anzahl.set(v, anzahl.get(v) + 1);
    }
    for (const n of anzahl.values()) assert.equal(n, 120 / offen.length);
    for (const r of [0, 1 - Number.EPSILON]) assert.ok(anzahl.has(seeVariante(letzte, r)));
  }
});

const bis = async (W, ziel) => {
  for (let i = 0; i < 900 && !ziel(); i++) await W.vor(50);
  assert.ok(ziel(), 'Spielphase im Zeitfenster des Seeausflugs erreicht');
};

test('Auch bei gleichem Zufall wechselt die Szene beim nächsten Besuch, eine Vorgabe gilt einmal', async (t) => {
  t.mock.method(Math, 'random', () => .5);
  const { W, A } = await ausflugswelt('waldsee');
  const c = A.c;
  for (const [i, vorgabe] of [null, null, 'seerose', null].entries()) {
    const letzte = c._seeLetzte;
    if (i > 0) {
      if (vorgabe) c._dbgSee = vorgabe;
      c._next = 'waldseeAusflug';
      A.zeigen();
    }
    const s = c._ausflug;
    await bis(W, () => s.variante);
    assert.equal(s.variante, vorgabe || seeVariante(letzte, .5));
    assert.equal(c._seeLetzte, s.variante);
    assert.ok(!c._dbgSee);
    A.verstecken();
    zuhause(c, s);
  }
});

// Gerät A verschwindet mitten in der besonderen Szene. Auf B läuft
// derselbe Besuch mit einem Tipp bis zur Rückkehr auf die Wiese.
for (const [variante, spruch] of [
  ['niesen', 'Hatschi!'], ['grummeln', 'Was ist denn?'], ['seerose', 'Da bin ich!'], ['verkehrt', 'Kommst du?'],
]) {
  test('Seevariante „' + variante + '“ bei Abbruch und bei vollständiger Rückkehr', async () => {
    const { W, A, B } = await ausflugswelt('waldsee', false, undefined, variante);
    const a = A.c._ausflug;
    const b = B.c._ausflug;
    await bis(W, () => a.bild && b.bild);
    assert.equal(a.variante, variante);
    assert.equal(b.variante, variante);
    const bild = a.bild;
    const pika = A.c._el.pika;
    assert.equal(bild.parentElement, pika);
    if (variante === 'verkehrt') {
      await bis(W, () => b.taste);
      b.taste.events.click({ stopPropagation() {} });
      await bis(W, () => a.sitz);
      assert.ok(A.c.worte.includes('Bis bald!'));
      assert.equal(a.sitz.parentElement, a.h);
      assert.ok(a.sitz.classList.contains('see-sitz'));
      assert.equal(bild.parentElement, a.sitz);
      const amSteg = pika.style.transform;
      assert.equal(a.sitz.style.transform, amSteg);
      await bis(W, () => bild.classList.contains('see-schaut-nach'));
      assert.ok(!pika.teile.includes(bild) && bild.classList.contains('left'));
      assert.notEqual(a.ruf.textContent, 'Ich bleib noch!');
      await bis(W, () => a.ruf.textContent === 'Ich bleib noch!');
      assert.equal(a.sitz.style.transform, amSteg);
      assert.notEqual(pika.style.transform, amSteg, 'Pika ist schon ein Stück gegangen');
    } else if (variante === 'niesen') {
      await bis(W, () => pika.classList.contains('see-niest'));
      assert.ok(pika.gezeigt.has('see-kitzelt'));
      assert.ok(!bild.gezeigt.has('see-niest'));
    } else if (variante === 'grummeln') {
      await bis(W, () => bild.classList.contains('see-grummelt'));
      assert.ok(pika.classList.contains('see-lacht'));
      assert.equal(a.ruf.textContent, 'Hmpf!');
    } else {
      await bis(W, () => bild.classList.contains('see-zwinkert'));
      assert.ok(!a.taste && !a.tipp && !A.c.worte.includes('Du winkst?!'));
      assert.ok(bild.gezeigt.has('see-fehlt') && bild.classList.contains('see-lugt'));
      assert.ok(a.seerose.classList.contains('see-seerose'));
      assert.equal(a.seerose.parentElement, a.v);
      assert.ok(A.c.worte.includes('Wo bin ich?'));
    }
    const extra = a.sitz || a.seerose;
    A.verstecken();
    zuhause(A.c, a);
    assert.ok(!bild.parentElement && !extra?.parentElement);
    if (variante !== 'verkehrt') {
      await bis(W, () => b.taste);
      assert.ok(!b.seerose);
      b.taste.events.click({ stopPropagation() {} });
    }
    await W.vor(48000);
    zuhause(A.c, a);
    zuhause(B.c, b);
    assert.ok(B.c.worte.includes(spruch) && B.c.worte.includes('Ich auch!') && B.c.worte.includes('Bis bald!'));
    if (variante === 'niesen') assert.ok(!b.bild.gezeigt.has('see-niest'), 'das Spiegelbild niest nie mit');
    for (const K of [A, B]) {
      assert.deepEqual(K.geschrieben(PLAN), []);
      assert.deepEqual(K.geschrieben(ZUSTAND), []);
    }
  });
}

test('Dasselbe Siegel auf beiden Briefen, keine Figur und keine Pfote als Aufsatz', () => {
  for (const svg of [BRIEFKASTEN, FLASCHENPOST]) {
    assert.ok(svg.includes(PFOTENSIEGEL));
    assert.doesNotMatch(svg, /class="(?:pk|ffoot|feet|paws|eye)"/);
  }
  for (const klasse of ['fl-glas', 'fl-korken', 'fl-rolle', 'fl-blatt']) assert.ok(FLASCHENPOST.includes(klasse));
});

for (const ruhig of [false, true]) {
  test('Flaschenpost über die reguläre Auswahl, eine Entscheidung und beide Heimwege' + (ruhig ? ' (ruhig)' : ''), async (t) => {
    t.mock.method(Math, 'random', () => .96);
    const { W, A, B } = await ausflugswelt('waldsee', ruhig);
    const start = W.jetzt() - 40;
    const a = A.c._ausflug, b = B.c._ausflug;
    Object.assign(A.c._cfg, { friend: true, friend_name: 'Pepper' });
    A.c._el.pika.classList.add('cool');
    const tasten = [];
    for (const c of [A.c, B.c]) {
      const taste = c._ausflugTaste;
      c._ausflugTaste = function (...args) {
        const el = taste.call(this, ...args);
        tasten.push(el);
        return el;
      };
    }
    await bis(W, () => a.taste && b.taste);
    for (const [c, s] of [[A.c, a], [B.c, b]]) {
      assert.equal(s.variante, 'flaschenpost');
      assert.ok(!c._forced && !c._fr && !c._dbgSee);
      assert.ok(s.brief.k.contains('fl-liest') && !s.brief.k.contains('fl-gruss'));
      assert.ok(s.spiegelbrief.k.contains('fl-gruss'), 'nur das Bild hat das Blatt schon umgedreht');
      assert.ok(s.bild.classList.contains('see-winkt') && !c._el.pika.classList.contains('see-winkt'));
      assert.ok(s.taste.classList.contains('see-wasser'));
      assert.match(s.taste['aria-label'], /Brief/);
    }
    const taste = a.taste;
    const klick = taste.events.click;
    A.c.shadowRoot = { activeElement: taste };
    A.c._el.pika.focus = () => { A.c.shadowRoot.activeElement = A.c._el.pika; };
    klick({ stopPropagation() {} });
    klick({ stopPropagation() {} }); // auch ein bereits zugestellter zweiter Klick
    assert.equal(A.c.shadowRoot.activeElement, A.c._el.pika);
    assert.ok(a.tipp && !a.taste && !taste.events.click && !b.tipp && b.taste);
    await bis(W, () => a.spiegelbrief.k.contains('fl-zeigt'));
    assert.ok(!a.brief.k.contains('fl-gruss'));
    await bis(W, () => a.brief.k.contains('fl-versteckt'));
    assert.ok(a.brief.k.contains('fl-gruss') && !a.brief.k.contains('fl-auge'));
    await bis(W, () => a.spiegelbrief.k.contains('fl-auge'));
    assert.ok(a.brief.k.contains('fl-auge'));
    assert.ok(A.c._el.pika.classList.contains('shup'), 'Sonnenbrille auf der Stirn');
    await bis(W, () => b.brief.k.contains('fl-hoeher'));
    assert.ok(B.c._el.pika.classList.contains('see-schief') && !b.brief.k.contains('fl-gruss'));
    await bis(W, () => b.bild.classList.contains('see-zunge'));
    assert.ok(b.brief.k.contains('fl-gruss') && !b.brief.k.contains('fl-versteckt'));
    await bis(W, () => !A.c._ausflug && !B.c._ausflug);
    assert.equal(AUSFLUEGE.waldsee.reserve, 60000);
    assert.ok(W.jetzt() - start < AUSFLUEGE.waldsee.reserve);
    assert.equal(tasten.length, 2);
    assert.ok(tasten.every((el) => el.weg && !el.events.click));
    assert.ok(A.c.worte.includes('Pepper!') && A.c.worte.includes('Kuckuck!'));
    assert.ok(B.c.worte.includes('Ein Gruß!') && B.c.worte.includes('Von unten?'));
    assert.doesNotMatch(B.c.worte.join(' '), /Pino|Pepper/);
    for (const [K, s] of [[A, a], [B, b]]) {
      zuhause(K.c, s);
      assert.ok(K.c.worte.includes('Bis bald!'));
      assert.equal(K.c.aktionen.filter((k) => k === 'waldseeAusflug').length, 1);
      assert.deepEqual(K.geschrieben(PLAN), []);
      assert.deepEqual(K.geschrieben(ZUSTAND), []);
    }
    assert.deepEqual(W.warnungen, []);
  });
}

for (const [phase, a, b] of [
  ['Aufheben', 'Wind', 'Schlaf'],
  ['Winken', 'Futter', 'Ausblenden'],
  ['Verstecken', 'Größe', 'Besuch'],
  ['Abschied', 'Ausblenden', 'Größe'],
]) {
  test('Flaschenpost beim ' + phase + ' abbrechen durch ' + a + ' und ' + b, async () => {
    const { W, A, B } = await ausflugswelt('waldsee', false, undefined, 'flaschenpost');
    const geraete = [[A, a], [B, b]].map(([K, grund]) => ({ K, grund, c: K.c, s: K.c._ausflug }));
    if (phase === 'Aufheben') await bis(W, () => geraete.every(({ s }) => s.brief?.k.contains('fl-hebt')));
    else {
      await bis(W, () => geraete.every(({ s }) => s.taste));
      for (const g of geraete) g.taste = g.s.taste;
      if (phase === 'Verstecken') {
        for (const g of geraete) g.taste.events.click({ stopPropagation() {} });
        await bis(W, () => geraete.every(({ s }) => s.brief.k.contains('fl-auge')));
      }
      if (phase === 'Abschied') await bis(W, () => geraete.every(({ c, s }) => s.brief.k.contains('fl-traegt') && c.worte.includes('Bis bald!')));
    }
    for (const { K, c, s, grund } of geraete) {
      if (grund === 'Wind') {
        c._el.clouds = [];
        Object.assign(c, { _setPrecip() {}, _light() {}, _bowSync() {}, _cloudWind() {} });
        c._wxRaw.wind = 5.01;
        c._applyWeather();
      } else if (grund === 'Futter') c._onFeed();
      else if (grund === 'Schlaf') {
        c._sleepTime = () => true;
        c._tickCore();
      } else if (grund === 'Besuch') {
        c._cfg.friend = true;
        c._friendVisit = (fr) => { fr.arrived = true; };
        c._friendCome(1, 60000, false, 'pino');
      } else if (grund === 'Größe') {
        Object.assign(c._el.scene, { clientWidth: 315, clientHeight: 250 });
        Object.assign(c, { _layoutSky() {}, _layoutFest() {}, _layoutFriend() {}, _layoutBote() {}, _layoutSig() {}, _layoutGift() {}, _placePiles() {} });
        W.T.PikaPetCard.prototype._layout.call(c);
        zuhause(c, s);
      } else {
        K.verstecken();
        zuhause(c, s);
        K.zeigen();
      }
    }
    await W.vor(350);
    for (const { c, s, taste, grund } of geraete) {
      zuhause(c, s);
      if (taste) assert.ok(taste.weg && !taste.events.click);
      assert.ok(c._running);
      if (grund === 'Futter') assert.equal(c._foods.length, 1);
      if (grund === 'Schlaf') assert.equal(c._action, 'goSleep');
      if (grund === 'Besuch') assert.equal(c._action, 'greetFriend');
    }
    assert.deepEqual(W.warnungen, []);
  });
}

test('Am See braucht das Spiegelbild Licht und wenig Wind, aber keinen Temperatursensor', () => {
  assert.ok(waldseeWetter(8, {}, 4, 5));
  assert.ok(waldseeWetter(null, {}, null));
  assert.ok(waldseeWetter(8, {}, undefined));
  assert.ok(!waldseeWetter(7.99, {}, 18, 0));
  assert.ok(!waldseeWetter(8, {}, 3.99, 0));
  assert.ok(!waldseeWetter(8, {}, 18, 5.01));
  for (const k of ['wet', 'snow', 'snowcover', 'hail', 'windy', 'storm', 'shelter', 'flash', 'fog']) {
    assert.ok(!waldseeWetter(28, { [k]: true }, 18, 0), k);
  }
});

test('Spiegelbild nutzt Pikas Gesicht und Fell, die SVG-Verweise bleiben im eigenen Bild', () => {
  const bild = spiegelPika();
  const ids = (svg) => [...svg.matchAll(/\bid="([^"]+)"/g)].map((t) => t[1]);
  const original = ids(PIKA_SVG);
  const gespiegelt = ids(bild);
  assert.ok(gespiegelt.length && gespiegelt.every((id) => !original.includes(id)));
  for (const [, ziel] of bild.matchAll(/url\(#([^)]+)\)/g)) assert.ok(gespiegelt.includes(ziel), ziel);
  const normal = bild.replaceAll('see-', '');
  const figur = PIKA_SVG.slice(PIKA_SVG.indexOf('<g class="all">'), PIKA_SVG.indexOf('<g class="mfood">'));
  assert.ok(figur.includes('class="face"') && normal.includes(figur.trim()));
  assert.doesNotMatch(bild, /class="(book|gb|tab|mfood)"/);
});

test('Hochformat bis breite Wiese: Der Steg trägt Pika, darunter bleibt Platz für sein Spiegelbild', () => {
  for (const [w, h] of [[320, 580], [320, 248], [380, 184], [600, 248], [720, 120], [1200, 800]]) {
    const H = sceneUnit(w, h);
    const pw = Math.min(170, Math.max(48, H * .4)) * 1.2;
    const g = waldseeGeo(w, H, pw, h);
    assert.ok(Math.abs((248 + g.oben) * g.u - h) < 1e-5);
    assert.ok(g.links < g.platz && g.platz < g.rechts);
    assert.ok(g.platz < g.kante && g.kante < g.platz + g.pw / 2);
    assert.ok(g.weg < g.spiegel && g.spiegel < 248);
  }
});

test('Der See wechselt die Jahreszeit, Steg und Wasserlinie bleiben an ihrem Platz', () => {
  for (const [w, h] of [[320, 580], [600, 248]]) {
    const H = sceneUnit(w, h);
    const motive = new Set();
    const steg = new Set();
    for (const zeit of ['spring', 'summer', 'autumn', 'winter']) {
      const g = waldseeGeo(w, H, H * .48, h, zeit);
      const hinten = waldseeHinten(g);
      const vorn = waldseeVorn(g);
      assert.doesNotMatch(hinten + vorn, /NaN|Infinity|undefined/);
      motive.add(hinten);
      steg.add([g.kante, g.weg, g.spiegel].join(','));
    }
    assert.equal(motive.size, 4);
    assert.equal(steg.size, 1);
  }
});

// Beobachte die sichtbaren Haltungen beider Figuren auf der simulierten Uhr.
// Die Karten sind verschieden breit und erreichen den Steg zu unterschiedlichen Zeiten.
const amSee = async (ruhig = false) => {
  const { W, A, B } = await ausflugswelt('waldsee', ruhig, undefined, 'niesen');
  const karte = (K) => ({ K, c: K.c, s: K.c._ausflug });
  const a = karte(A);
  const b = karte(B);
  const schritt = async () => {
    await W.vor(80);
    for (const k of [a, b]) {
      const p = k.c._el.pika.classList;
      const s = k.s.bild?.classList;
      if (s?.contains('see-winkt')) {
        k.spiegelWinkt ??= W.jetzt();
        if (s.contains('see-lugt')) k.nebenSteg ??= W.jetzt();
        k.spiegelZuletzt = W.jetzt();
      }
      if (p.contains('see-winkt')) {
        k.pikaWinkt ??= W.jetzt();
        k.pikaZuletzt = W.jetzt();
      }
      if (s?.contains('see-duckt')) k.spiegelDuckt ??= W.jetzt();
      if (p.contains('see-duckt')) k.pikaDuckt ??= W.jetzt();
      if (s?.contains('see-zunge')) k.spiegelZunge ??= W.jetzt();
      if (p.contains('see-zunge')) k.pikaZunge ??= W.jetzt();
    }
  };
  for (let i = 0; i < 300 && !(a.s.taste && b.s.taste); i++) await schritt();
  for (const { c, s } of [a, b]) {
    assert.equal(s.variante, 'niesen');
    assert.ok(c._el.scene.classList.contains('am-waldsee') && c._el.scene.classList.contains('auf-ausflug'));
    assert.ok(c._el.gifts.inert && !c._el.pika.inert);
    assert.ok(s.taste?.classList.contains('see-wasser'));
    assert.equal(s.taste.tagName, 'BUTTON');
    assert.ok(s.taste['aria-label']);
    assert.ok(s.h.teile.includes(s.taste));
    assert.ok(s.bild?.classList.contains('see-spiegel') && c._el.pika.teile.includes(s.bild));
    assert.equal(s.bild.tagName, 'DIV');
    assert.equal(s.bild['aria-hidden'], 'true');
    // Beim ersten Winken sind genau die beiden ursprünglichen Vorderpfoten
    // im Bild. Weder am Steg noch im Wasser kommt ein Arm als Aufsatz dazu.
    assert.deepEqual(c._el.pika.teile.filter((el) => !el.weg), [s.bild]);
    assert.equal(s.bild.innerHTML.match(/<svg\b/g)?.length, 1);
    assert.equal(s.bild.innerHTML.match(/class="ffoot"/g)?.length, 2);
    assert.ok(!s.bild.events.click && !s.bild.events.keydown);
    const abstand = parseFloat(s.bild.style['--see-abstand']) * .9;
    assert.ok(Math.abs(abstand - (s.g.spiegel - s.g.weg) * s.g.u) < .01, 'Spiegelung an der Wasserlinie');
  }
  return { W, a, b, schritt };
};

for (const ruhig of [false, true]) {
  test('Das Spiegelbild winkt zuerst. Nur ein Gerät tippt aufs Wasser' + (ruhig ? ' (ruhig)' : ''), async () => {
    const { W, a, b, schritt } = await amSee(ruhig);
    const taste = a.s.taste;
    a.c.shadowRoot = { activeElement: taste };
    a.c._el.pika.focus = () => { a.c.shadowRoot.activeElement = a.c._el.pika; };
    let gestoppt = false;
    taste.events.click({ stopPropagation() { gestoppt = true; } });
    assert.ok(gestoppt && a.s.tipp && !b.s.tipp);
    assert.ok(!a.s.taste && taste.weg && !taste.events.click);
    assert.equal(a.c.shadowRoot.activeElement, a.c._el.pika);
    for (let i = 0; i < 450 && (a.c._ausflug || b.c._ausflug); i++) await schritt();
    await W.vor(800);
    // Abtastung alle 80 ms. Beim Versteckspiel antwortet die Spiegelung
    // erst 830 ms später, bei den Grimassen streckt sie verzögert die Zunge heraus.
    assert.ok(a.spiegelDuckt < a.pikaDuckt && a.pikaDuckt < a.pikaWinkt);
    assert.ok(Math.abs(a.nebenSteg - a.pikaWinkt - 830) <= 80);
    assert.ok(!b.spiegelDuckt && b.pikaZunge < b.spiegelZunge);
    for (const k of [a, b]) {
      assert.ok(k.spiegelWinkt < k.pikaWinkt, 'das Spiegelbild winkt zuerst');
      assert.ok(Math.abs(k.spiegelZuletzt - k.pikaZuletzt - 700) <= 80, 'das Spiegelbild winkt länger');
    }
    for (const { c, s, K } of [a, b]) {
      zuhause(c, s);
      assert.equal(c._arealKey, K === a.K ? 'huegel' : 'alpin');
      assert.ok(c.worte.includes('Du winkst?!') && c.worte.includes('Bis bald!'));
      assert.equal(c.worte.includes('Ich auch!'), K === a.K);
      assert.equal(c.worte.includes('Bist du ich?'), K === b.K);
      assert.equal(c.aktionen.filter((k) => k === 'waldseeAusflug').length, 1);
      assert.equal(s.animationen.length === 0, ruhig);
      assert.deepEqual(K.geschrieben(PLAN), []);
      assert.deepEqual(K.geschrieben(ZUSTAND), []);
    }
    assert.deepEqual(W.warnungen, []);
  });
}

test('Auch eine kleine Windänderung von 5 auf 5,01 km/h beendet die Spiegelung', async () => {
  const { W, a, b } = await amSee();
  const { c, s } = a;
  const taste = s.taste;
  c._el.clouds = [];
  Object.assign(c, { _setPrecip() {}, _light() {}, _bowSync() {}, _cloudWind() {} });
  c._wxRaw.wind = 5;
  c._applyWeather();
  await W.vor(100);
  assert.equal(c._ausflug, s);
  // Beide Werte gehören zur selben Stufe der Wolkenanimation.
  c._wxRaw.wind = 5.01;
  c._applyWeather();
  await W.vor(100);
  zuhause(c, s);
  assert.ok(taste.weg && !taste.events.click);
  assert.equal(b.c._ausflug, b.s, 'auf der anderen Karte bleibt der See ruhig');
});

test('Beim Ausblenden und beim Füttern bleibt kein zweiter Pika an der Figur hängen', async () => {
  const { W, a, b } = await amSee();
  const taste = a.s.taste;
  a.K.verstecken();
  zuhause(a.c, a.s);
  assert.ok(taste.weg && !taste.events.click);
  a.K.zeigen();
  b.s.taste.events.click({ stopPropagation() {} });
  await W.vor(500);
  b.c._onFeed();
  await W.vor(490);
  zuhause(b.c, b.s);
  assert.equal(b.c._foods.length, 1);
  assert.ok(!a.c._ausflug && !a.s.tipp && a.c._running);
});

test('Nach der Vorführung am See folgt im selben Zeitfenster kein zweiter Aufbruch', async () => {
  const { W, A } = await ausflugswelt('waldsee', false, undefined, 'grummeln');
  const c = A.c;
  A.verstecken();
  assert.ok(!c._seeLetzte, 'ein Abbruch auf dem Hinweg verbraucht keine Variante');
  c._ausflugTage = {};
  c._ausflugFenster = null;
  c._next = 'waldseeAusflug';
  c._dbgSee = 'niesen';
  A.zeigen();
  const s = c._ausflug;
  assert.equal(s.ort, 'waldsee');
  await W.vor(48000);
  zuhause(c, s);
  assert.equal(c._ausflugTage.waldsee, undefined);
  assert.equal(c._ausflugDran(), null);
  c._ausflugFenster = null;
  assert.equal(c._ausflugDran(), 'waldseeAusflug', 'der See hätte jetzt seinen regulären Termin');
});
