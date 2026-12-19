// Zwei Karten sehen denselben Freund. Der Tipp ändert nur auf einer den Verlauf.
// Die Testwelt stellt die Uhr und beide HA-Helfer, die Karte spielt jede Szene selbst.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { welt, PLAN, ZUSTAND } from './welt.mjs';
import { FRIEND_TOY, STICK } from '../src/grafik/freunde.js';
import { PFOTENSIEGEL } from '../src/grafik/pfotenpost.js';

class Teil {
  constructor(tag = 'div') {
    this.tagName = tag.toUpperCase();
    this.children = [];
    this.events = {};
    this.teile = {};
    this.style = { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } };
    const kl = new Set();
    this.classList = {
      contains: (k) => kl.has(k),
      add: (...ks) => ks.forEach((k) => kl.add(k)),
      remove: (...ks) => ks.forEach((k) => kl.delete(k)),
      toggle: (k, an) => an ? kl.add(k) : kl.delete(k),
    };
  }
  set className(v) { this.classList.add(...v.split(/\s+/)); }
  setAttribute(k, v) { this[k] = v; }
  removeAttribute(k) { delete this[k]; }
  addEventListener(k, fn) { this.events[k] = fn; }
  removeEventListener(k, fn) { if (this.events[k] === fn) delete this.events[k]; }
  querySelector(k) { return this.teile[k] ??= new Teil(); }
  querySelectorAll() { return []; }
  getBoundingClientRect() { return {}; }
  append(...els) { for (const el of els) this.appendChild(el); }
  appendChild(el) { el.remove(); el.parentElement = this; this.children.push(el); return el; }
  remove() {
    if (this.parentElement) this.parentElement.children.splice(this.parentElement.children.indexOf(this), 1);
    this.parentElement = null;
  }
  focus() {
    let el = this;
    while (el.parentElement) el = el.parentElement;
    if (!this.disabled && !this.inert) el.wurzel.activeElement = this;
  }
  click() {
    if (this.disabled) return;
    let gestoppt = false;
    this.events.click({ stopPropagation() { gestoppt = true; } });
    assert.ok(gestoppt, 'der Tipp erreicht die Wiese nicht');
  }
}

const besuch = (ruhig = false, glas = null) => {
  const W = welt({ ruhig, stil: () => ({ pointerEvents: 'auto', transform: 'none' }) });
  // Unterhalb der Grenze für selbst gefressene Blumen würde auch ein kleiner Bissen auffallen.
  W.ha.setze(ZUSTAND, W.T.serialize({ ...W.T.freshStats(W.jetzt()), s: 10 }));
  W.ha.setze(PLAN, W.T.planSer(W.T.planBlank(W.jetzt())), 'anfang', { max: 255 });
  if (glas) W.ha.setze('input_text.beet', W.T.gardenSer(glas), 'anfang', { max: 64 });
  W.dok.createElement = (tag) => new Teil(tag);
  const spiel = (name, { w = 600, h = 248, links = false, gifts = true, gast = 'pino', aktion = 'berryFriend' } = {}) => {
    const K = W.karte(name, { gifts, friend_name: 'Pepper', garden_entity: glas ? 'input_text.beet' : null });
    const c = K.c;
    const pika = [];
    const freund = [];
    const teilt = [];
    delete c._interrupt;
    Object.assign(c, {
      _W: w, _H: h, _Hs: h, _lane: 0, _x: w * (links ? .8 : .35), _running: true, _ac: new AbortController(),
      _g: { home: h * .38, stash: true, pW: h * .48, pH: h * .4, gy: h * .9, xR: w - h * .216 },
      _walkTo(x) { this._x = x; return this._wait(500); },
      _bubbleFit() {}, _bubbleRefit() {}, _bubble() {},
      _say(t) { pika.push(t); if (t === 'Wir teilen!') teilt.push('pika'); },
      _frSay(fr, t) { freund.push(t); if (t === 'Wir teilen!') teilt.push(fr.kind); },
    });
    c.shadowRoot = { activeElement: null };
    for (const k of ['pika', 'friends', 'fx', 'mfood']) c._el[k] = Object.assign(new Teil(), { wurzel: c.shadowRoot });
    const fr = c._fr = c._friendBuild(gast);
    const pfoten = new Map();
    for (const figur of [c._el.pika, fr.el]) {
      const fuesse = figur.querySelector('.feet');
      fuesse.append(new Teil('ellipse'), new Teil('ellipse'), fuesse.querySelector('.ffoot:last-child'));
      pfoten.set(figur, fuesse.children.at(-1));
    }
    Object.assign(fr, { arrived: true, greeted: true, until: W.jetzt() + 180000, x: w * (links ? .45 : .67) });
    if (glas) {
      c._sicht = true;
      c._slotNext = W.jetzt() + 120000;
      c._wakeLeft = () => 120000;
    }
    const fx = (k) => c._el.fx.children.find((e) => e.classList.contains(k));
    const teller = () => fx('fr-beerenteller');
    const beere = () => teller()?.children.find((e) => e.classList.contains('fr-erdbeere'));
    const lauf = aktion ? c._run(aktion).finally(() => c._cleanup()) : null;
    return { K, c, fr, fx, teller, beere, teilt, pika, freund, pfoten, lauf };
  };
  return { W, spiel };
};

const bis = async (W, ziel) => {
  for (let i = 0; i < 200 && !ziel(); i++) await W.vor(100);
  assert.ok(ziel(), 'Spielphase rechtzeitig erreicht');
};
const fokus = (c, knopf) => {
  assert.equal(knopf.tagName, 'BUTTON');
  assert.ok(knopf['aria-label']);
  knopf.focus();
  assert.equal(c.shadowRoot.activeElement, knopf);
};
const fertig = ({ c, fr, K, fx, pfoten }) => {
  for (const k of ['fr-beerenteller', 'fr-rufus', 'rufus-spritzer', 'fr-karton', 'fr-schachtel', 'fr-post', 'fr-briefkasten', 'fr-fund', 'fr-schatz']) assert.ok(!fx(k), k);
  assert.ok(!c._el.friends.children.some((el) => el.classList.contains('karton-hinten')), 'Rückwand abgeräumt');
  for (const el of [c._el.pika, fr.el]) {
    const fuesse = el.querySelector('.feet');
    assert.equal(fuesse.children.length, 3);
    assert.equal(fuesse.children.at(-1), pfoten.get(el), 'dieselbe Pfote steht wieder am Boden');
    const teile = el.querySelector('.br').children;
    for (const k of ['rufus-tropft', 'rufus-schild']) assert.ok(!teile.some((e) => e.classList.contains(k)), k);
    for (const k of ['beere-teilen', 'beere-rot', 'beere-greift', 'beere-schiebt', 'beere-schaut', 'beere-leckt', 'carry', 'eating',
      'post-blick', 'post-reicht', 'post-spaeht', 'post-staunt', 'post-lugt', 'post-liest', 'post-laechelt',
      'fund-blick', 'fund-nase', 'fund-buddelt', 'fund-schaut', 'fund-greift', 'fund-faengt', 'fund-stolz',
      'rufus-feucht', 'rufus-schuettelt', 'rufus-blatt', 'rufus-nass', 'rufus-staunt', 'rufus-duckt', 'rufus-holt-luft', 'rufus-flauschig',
      'karton-lugt', 'karton-versteckt', 'karton-oben', 'karton-schlaf', 'karton-hinein', 'karton-heraus', 'karton-sucht', 'karton-lauscht']) {
      assert.ok(!el.classList.contains(k), k);
    }
  }
  if (c._fr === fr) assert.ok(!fr.busy);
  assert.ok(!fr.el.inert && !fr.sw.classList.contains('karton-stimme'));
  assert.equal(fr.ohneSprung, false, 'Streicheln darf wieder einen Sprung auslösen');
  assert.ok(!c._el.pika.classList.contains('shup'));
  assert.equal(c._foods.length, 0);
  assert.notEqual(c._el.mfood.querySelector('.mf-item')._svg, FRIEND_TOY.stickPika);
  assert.deepEqual(K.plan().fd, []);
};

const marmelade = { id: 8, sorte: 'erdbeere', saat: 1, schritt: 'glas', portionen: 3 };

test('Pino bekommt das größere Marmeladenbrot, beide Karten nehmen zusammen eine Portion', async () => {
  const { W, spiel } = besuch(false, marmelade);
  const a = spiel('A', { aktion: 'jamFriend' });
  const b = spiel('B', { aktion: 'jamFriend', links: true, w: 320, h: 184 });
  await bis(W, () => [a, b].every((s) => s.fx('jam-tuch')?.children.length === 2));
  for (const s of [a, b]) {
    const tuch = s.fx('jam-tuch');
    assert.equal(tuch['data-portions'], '2');
    assert.ok(tuch.children[1].classList.contains('gross'));
    assert.equal(tuch.children[1].style.left, s.c._dir > 0 ? '81%' : '19%');
  }
  await W.vor(14000);
  await Promise.all([a.lauf, b.lauf]);
  assert.equal(W.ha.zeilen('input_text.beet').length, 2);
  for (const s of [a, b]) {
    assert.equal(s.c._gardenState.portionen, 2);
    assert.ok(s.pika.includes('Das große für dich!') && s.freund.includes('Für mich?'));
    assert.ok(!s.fx('jam-tuch') && !s.c._jamSzene);
    fertig(s);
    s.c._jamPause = 0;
    assert.equal(s.c._jamDran(), null, 'heute schon mit Pino geteilt');
  }
});

test('Nur Pino nach der Begrüßung und vor dem Abschied. Abbruch räumt den Tisch ohne Verbrauch.', async () => {
  const { W, spiel } = besuch(true, marmelade);
  const { c, fr } = spiel('A', { aktion: null });
  assert.equal(c._jamDran(), 'jamFriend');
  for (const [k, v] of [['kind', 'kirby'], ['kind', 'katzumi'], ['kind', 'rufus'], ['greeted', false], ['leaving', true], ['until', W.jetzt() + 20000]]) {
    const vorher = fr[k];
    fr[k] = v;
    assert.equal(c._jamDran(), null);
    fr[k] = vorher;
  }
  fr.drin = c._roomOn = c._roomPk = true;
  assert.equal(c._roomNext({}), 'jamFriend');
  fr.drin = c._roomOn = c._roomPk = false;
  const lauf = c._run('jamFriend');
  const abbruch = assert.rejects(lauf);
  await bis(W, () => c._jamSzene?.tuch);
  c._friendGone(fr);
  await W.vor(100);
  await abbruch;
  assert.equal(c._gardenState.portionen, 3);
  assert.ok(!c._jamSzene);
  assert.equal(c._el.fx.children.length, 0);
});

for (const ruhig of [false, true]) {
  test('Mit Tipp teilt Pika, beim Zuschauen Pino. Die Beere ist kein Futter' + (ruhig ? ' (ruhig)' : ''), async () => {
    const { W, spiel } = besuch(ruhig);
    // Pino kommt einmal von jeder Seite. Der Tipp geht immer an die größere Karte.
    const a = spiel('A', { links: ruhig });
    const b = spiel('B', { w: 320, h: 184, links: !ruhig, gifts: false });
    await bis(W, () => [a, b].every((s) => s.beere() && !s.beere().disabled));
    const teller = [a.teller(), b.teller()];
    const knopf = a.beere();
    fokus(a.c, knopf);
    assert.match(knopf['aria-label'], /Pika.*Erdbeere.*Pepper/);
    knopf.click();
    assert.ok(knopf.disabled);
    assert.equal(a.c.shadowRoot.activeElement, a.c._el.pika);
    await bis(W, () => b.teilt.length);
    for (const s of [a, b]) assert.ok(!s.beere() || s.beere().disabled, 'die Entscheidung ist gefallen');
    assert.ok(!knopf.events.click, 'die Wahl hat ihren Klickhandler entfernt');
    await bis(W, () => [b.c._el.pika, b.fr.el].every((el) => el.classList.contains('beere-rot')));
    assert.equal(a.c._dir, ruhig ? -1 : 1);
    assert.equal(b.c._dir, -a.c._dir);
    assert.equal(teller[0].style['--hin'], a.c._dir);
    assert.equal(teller[1].style['--hin'], -b.c._dir);
    await W.vor(20000);
    await Promise.all([a.lauf, b.lauf]);
    assert.ok(teller.every((el) => el.classList.contains('geteilt')));
    assert.deepEqual(a.teilt, ['pika']);
    assert.deepEqual(b.teilt, ['pino']);
    for (const s of [a, b]) {
      fertig(s);
      assert.equal(s.fr.last, 'berryFriend');
      assert.ok(s.fr.sig, 'Pinos eigenes Spiel zählt für die nächste Auswahl');
      assert.deepEqual(s.K.geschrieben(PLAN), []);
      assert.deepEqual(s.K.geschrieben(ZUSTAND), []);
    }
    assert.deepEqual(W.warnungen, []);
  });
}

test('Beide lassen sich beim Teilen streicheln, ohne der Beere davonzuhüpfen', async () => {
  const { W, spiel } = besuch();
  const s = spiel('A');
  const { c, fr } = s;
  await bis(W, () => [c._el.pika, fr.el].every((el) => el.classList.contains('beere-teilen')));
  const sprung = fr.jumpOn;
  const pikaSprung = c._jumpOn;
  fr.el.click();
  assert.equal(fr.jumpOn, sprung);
  assert.ok(fr.el.classList.contains('happy'));
  c._onPet(null);
  assert.equal(c._jumpOn, pikaSprung);
  assert.ok(c._el.pika.classList.contains('happy'));
  assert.equal(c._cuteToday().n, 1, 'Pikas Streicheleinheit zählt ganz normal');
  await W.vor(20000);
  await s.lauf;
  assert.deepEqual(s.teilt, ['pino']);
  fertig(s);
  assert.equal(s.K.plan().cute.n, 1);
  assert.ok(s.K.werte().g > 80);
});

test('Abbruch, Besuchsende und Verschwinden räumen die Szene in jeder Phase auf', async () => {
  for (const phase of ['Wahl', 'Teilen', 'Essen', 'Nase']) {
    const { W, spiel } = besuch();
    const s = spiel('A');
    await bis(W, () => s.beere() && !s.beere().disabled);
    if (phase === 'Wahl') {
      fokus(s.c, s.beere());
      s.c._interrupt();
    } else {
      s.beere().click();
      if (phase === 'Teilen') {
        await bis(W, () => s.teilt.length);
        s.c._friendGone(s.fr);
      } else if (phase === 'Essen') {
        await bis(W, () => [s.c._el.pika, s.fr.el].every((el) => el.classList.contains('eating')));
        s.c._friendLeave();
      } else {
        await bis(W, () => s.fr.el.classList.contains('beere-rot'));
        s.c._interrupt();
      }
    }
    await assert.rejects(s.lauf, (e) => e.constructor.name === 'Cancel');
    if (phase === 'Wahl') assert.equal(s.c.shadowRoot.activeElement, s.c._el.pika);
    await W.vor(20000);
    fertig(s);
    assert.deepEqual(s.teilt, phase === 'Wahl' ? [] : ['pika']);
    assert.deepEqual(W.warnungen, []);
  }
});

const geschichten = [
  {
    gast: 'rufus', aktion: 'treasureFriend', taste: 'fr-schatz',
    titel: 'Rufus findet ein Bild seines Stocks in der Dose, mit Tipp entdeckt Pika das Original zuerst',
    bereit: (s) => s.fx('fr-fund')?.classList.contains('fund-da'),
    antwort: (s) => s.fx('fr-fund')?.classList.contains('fund-im-maul'),
    pruefen(s, tipp) {
      const fund = s.fx('fr-fund');
      assert.ok(fund.innerHTML.includes(PFOTENSIEGEL));
      assert.equal(fund.innerHTML.split(STICK).length - 1, 2, 'derselbe Stock auf dem Bild und in der Erde');
      for (const k of ['fund-graben', 'fund-auf', 'fund-seite', 'fund-entdeckt', 'fund-hebt']) assert.ok(fund.classList.contains(k));
      assert.equal(fund.classList.contains('fund-tipp'), tipp);
      assert.equal(s.c._el.pika.classList.contains('carry'), tipp);
      assert.equal(s.fr.el.classList.contains('carry'), !tipp);
    },
    worte(s, tipp) {
      assert.ok(s.freund.includes('Mein Stöckchen!') && s.freund.includes('Mein Schatz!'));
      assert.equal(s.pika.includes('Hier unten!'), tipp);
      assert.equal(s.freund.includes('Da drunter!'), !tipp);
      assert.equal(s.pika.includes('Fang!'), tipp);
    },
  },
  {
    gast: 'pino', aktion: 'mailFriend', taste: 'fr-briefkasten',
    titel: 'Pinos Brief zeigt mit Tipp die Zeichnung, sonst lugen die beiden unter dem Papier hervor',
    bereit: (s) => s.fx('fr-post')?.classList.contains('post-bereit'),
    antwort: (s) => s.fx('fr-post')?.classList.contains('post-glatt') || s.fr.el.classList.contains('post-lugt'),
    pruefen(s, tipp) {
      const post = s.fx('fr-post');
      assert.match(post.innerHTML, /pfotensiegel/);
      assert.equal((post.innerHTML.match(/class="post-falte /g) || []).length, 3);
      assert.ok(post.classList.contains('post-offen'));
      assert.equal(post.classList.contains('post-glatt'), tipp);
      assert.equal(post.classList.contains('post-dach'), !tipp);
      assert.equal(s.c._el.pika.classList.contains('post-lugt'), !tipp);
      for (const [el, griff] of [[s.c._el.pika, 'p'], [s.fr.el, 'f']]) {
        const fuesse = el.querySelector('.feet');
        assert.equal(fuesse.children.length, 2);
        assert.equal(post.querySelector('.post-griff-' + griff).children[0], s.pfoten.get(el));
      }
    },
    worte(s, tipp) {
      assert.ok(s.freund.includes('Für dich!'));
      assert.equal(s.pika.includes('Das sind wir!'), tipp);
      assert.equal(s.pika.includes('Kurz?!'), !tipp);
    },
  },
  {
    gast: 'rufus', aktion: 'shakeFriend', taste: 'fr-rufus',
    titel: 'Rufus schüttelt sich, ein Tipp schützt Pika mit dem Blatt',
    bereit: (s) => s.fr.el.classList.contains('rufus-feucht'),
    // Nach den ersten Spritzern duckt sich Pika. Erst jetzt trifft ihn das Wasser.
    antwort: (s) => s.fr.el.classList.contains('rufus-schuettelt') && s.c._el.pika.classList.contains('rufus-duckt'),
    pruefen(s, tipp, ruhig) {
      const p = s.c._el.pika.classList;
      const teile = s.c._el.pika.querySelector('.br').children;
      assert.equal(p.contains('rufus-blatt'), tipp);
      assert.equal(p.contains('rufus-nass'), !tipp);
      assert.equal(teile.some((e) => e.classList.contains('rufus-schild')), tipp);
      assert.equal(teile.some((e) => e.classList.contains('rufus-tropft')), !tipp);
      assert.equal(!!s.fx('rufus-spritzer'), !ruhig);
    },
    worte(s, tipp) {
      assert.equal(s.pika.includes('Hinterm Blatt!'), tipp);
      assert.equal(s.pika.includes('Pitschnass!'), !tipp);
      assert.equal(s.freund.includes('Huch!'), !tipp, 'Pika schüttelt das Wasser zurück');
    },
  },
  {
    gast: 'katzumi', aktion: 'boxFriend', taste: 'fr-karton',
    titel: 'Katzumi versteckt sich, Klopfen und Zuschauen ergeben verschiedene Enden',
    bereit: (s) => s.fr.el.inert && s.fr.el.classList.contains('karton-versteckt'),
    antwort: (s) => ['geklopft', 'schlummert'].some((k) => s.fx('fr-schachtel')?.classList.contains(k)),
    pruefen(s, tipp) {
      const vorn = s.fx('fr-schachtel');
      const hinten = s.c._el.friends.children.find((el) => el.classList.contains('karton-hinten'));
      assert.deepEqual([hinten.style.left, hinten.style.top, hinten.style.width], [vorn.style.left, vorn.style.top, vorn.style.width]);
      assert.match(vorn.innerHTML, /karton-pfoetchen/);
      assert.doesNotMatch(vorn.innerHTML + hinten.innerHTML, /karton-(kopf|katze|schwanz)/);
      assert.equal(vorn.classList.contains('geklopft'), tipp);
      assert.equal(vorn.classList.contains('schlummert'), !tipp);
      assert.equal(s.fr.el.classList.contains('karton-oben'), tipp);
      assert.equal(s.fr.el.classList.contains('karton-schlaf'), !tipp);
    },
    worte(s, tipp) {
      assert.ok(s.pika.includes('Wo ist Katzumi?'));
      assert.equal(s.pika.includes('Erwischt!'), tipp);
      assert.equal(s.pika.includes('Ein Katzenbett!'), !tipp);
      assert.equal(s.freund.includes('Kuckuck!'), tipp);
      assert.equal(s.freund.includes('mrrr…'), !tipp);
    },
  },
];

for (const g of geschichten) {
  const offen = (s) => s.fx(g.taste) && !s.fx(g.taste).disabled;
  for (const ruhig of [false, true]) {
    test(g.titel + (ruhig ? ' (ruhig)' : ''), async () => {
      const { W, spiel } = besuch(ruhig);
      const a = spiel('A', { ...g, links: ruhig });
      const b = spiel('B', { ...g, links: !ruhig, w: 320, h: 184, gifts: false });
      if (g.gast === 'katzumi') b.fr.el.focus();
      await bis(W, () => offen(a) && offen(b));
      if (g.gast === 'katzumi') assert.equal(b.c.shadowRoot.activeElement, b.fx(g.taste), 'Fokus wandert mit in den Karton');
      for (const s of [a, b]) {
        assert.ok(g.bereit(s));
        assert.ok(s.fr.ohneSprung);
        assert.equal(s.c._dir, Math.sign(s.fr.x - s.c._x), 'Pika schaut zum Gast');
        const [l, r] = s.c._frRange();
        assert.ok(s.fr.x >= l && s.fr.x <= r);
        fokus(s.c, s.fx(g.taste));
        if (g.aktion === 'mailFriend') assert.match(s.fx(g.taste)['aria-label'], /Fahne.*Pika.*Pepper/);
      }
      assert.equal(a.c._dir, -b.c._dir);
      a.fx(g.taste).click();
      assert.ok(!offen(a) && offen(b));
      a.fx(g.taste).click(); // Noch ein Tipp in derselben Viertelsekunde bleibt wirkungslos.
      // Auf A reagiert der Gast auf den Tipp, auf B erst nach Ablauf der Wartezeit.
      for (const s of [a, b]) {
        await bis(W, () => g.antwort(s));
        assert.ok(!offen(s));
        assert.equal(s.c.shadowRoot.activeElement, s.c._el.pika);
        g.pruefen(s, s === a, ruhig);
      }
      await W.vor(20000);
      await Promise.all([a.lauf, b.lauf]);
      for (const s of [a, b]) {
        g.worte(s, s === a);
        fertig(s);
        assert.equal(s.fr.last, g.aktion);
        assert.ok(s.fr.sig);
        assert.deepEqual(s.K.geschrieben(PLAN), []);
        assert.deepEqual(s.K.geschrieben(ZUSTAND), []);
      }
      assert.deepEqual(W.warnungen, []);
    });
  }

  test(g.aktion + ' räumt bei Abbruch der Wahl und Abschied mitten in der Antwort auf', async () => {
    for (const tipp of [false, true]) {
      const { W, spiel } = besuch();
      const s = spiel('A', g);
      await bis(W, () => offen(s));
      const knopf = s.fx(g.taste);
      fokus(s.c, knopf);
      if (tipp) {
        knopf.click();
        await bis(W, () => g.antwort(s));
        s.c._friendLeave();
      } else s.c._interrupt();
      await assert.rejects(s.lauf, (e) => e.constructor.name === 'Cancel');
      fertig(s);
      assert.ok(!knopf.events.click);
      assert.equal(s.c.shadowRoot.activeElement, s.c._el.pika);
      await W.vor(20000);
      fertig(s);
      assert.deepEqual(s.K.geschrieben(PLAN), []);
      assert.deepEqual(s.K.geschrieben(ZUSTAND), []);
      assert.deepEqual(W.warnungen, []);
    }
  });
}

test('Ohne Bewegung sind die aufgestellte Fahne und die ausgegrabene Dose sofort bedienbar', async () => {
  for (const [gast, aktion, element, bereit, knopf] of [
    ['pino', 'mailFriend', 'fr-post', 'post-bereit', 'fr-briefkasten'],
    ['rufus', 'treasureFriend', 'fr-fund', 'fund-da', 'fr-schatz'],
  ]) {
    const { W, spiel } = besuch(true);
    const s = spiel('A', { gast, aktion });
    await bis(W, () => s.fx(element)?.classList.contains(bereit));
    const taste = s.fx(knopf);
    fokus(s.c, taste);
    taste.click();
    assert.ok(taste.disabled);
    await W.vor(20000);
    await s.lauf;
    fertig(s);
  }
});

test('Rufus behält beim Abbruch weder die Dose noch das Stöckchen im Maul', async () => {
  for (const phase of ['fund-graben', 'fund-auf', 'fund-entdeckt', 'fund-wurf', 'fund-ende']) {
    const { W, spiel } = besuch();
    const s = spiel('A', { gast: 'rufus', aktion: 'treasureFriend', w: 380, h: 184 });
    if (phase !== 'fund-graben') {
      await bis(W, () => s.fx('fr-schatz'));
      s.fx('fr-schatz').click();
    }
    await bis(W, () => s.fx('fr-fund')?.classList.contains(phase));
    const abbruch = assert.rejects(s.lauf, (e) => e.constructor.name === 'Cancel');
    s.c._interrupt();
    await abbruch;
    await W.vor(20000);
    assert.ok(!s.fr.mfood.querySelector('.mf-item').innerHTML);
    fertig(s);
    assert.deepEqual(W.warnungen, []);
  }
});

test('Am Rand rückt der Brief schon beim Losgehen mit, der Kasten bleibt stehen', async () => {
  const { W, spiel } = besuch();
  const s = spiel('A', { w: 380, h: 184, aktion: null });
  const { c, fr } = s;
  c._frRange = () => [245, 335]; // Pino bleibt am Heu, nur Pika macht den letzten Schritt.
  const lauf = c._run('mailFriend').finally(() => c._cleanup());
  await bis(W, () => s.fx('fr-briefkasten'));
  const post = s.fx('fr-post');
  const ort = post.style.left;
  await bis(W, () => post.classList.contains('post-dach'));
  const versatz = (c._x + fr.x) / 2 - parseFloat(ort);
  assert.ok(versatz > 10);
  const weg = post.querySelector('.post-halt').style.transform;
  assert.equal(weg, 'translateX(' + versatz * 100 / c._g.pH + 'px)');
  await W.vor(1200);
  assert.equal(post.style.left, ort);
  await W.vor(5000);
  await lauf;
  fertig(s);
});

test('Briefkasten aufbauen, öffnen und hochheben lässt sich ohne Spuren abbrechen', async () => {
  for (const phase of ['post-schickt', 'post-zieht', 'post-offen', 'post-ecke', 'post-dach', 'post-ende']) {
    const { W, spiel } = besuch();
    const s = spiel('A', { aktion: 'mailFriend' });
    await bis(W, () => s.fx('fr-post')?.classList.contains(phase));
    const abbruch = assert.rejects(s.lauf, (e) => e.constructor.name === 'Cancel');
    if (phase === 'post-offen') s.c._friendGone(s.fr);
    else s.c._interrupt();
    await abbruch;
    await W.vor(20000);
    fertig(s);
    assert.deepEqual(s.K.geschrieben(PLAN), []);
    assert.deepEqual(s.K.geschrieben(ZUSTAND), []);
    assert.deepEqual(W.warnungen, []);
  }
});
