// Spurwechsel in der echten Schrittfolge. Die CSS-Übergänge der beiden Hüllen sind linear:
// Beim Umschalten muss die Figur schon links an Stein und Geröll vorbei sein.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { welt } from './welt.mjs';
import { drehung } from '../src/grafik/schuechtern.js';

test('Wende: keine Zwischenpose mit Breite null, Kontur und Bauchmaske laufen zusammen', () => {
  const teile = new Map();
  const el = (name) => {
    if (!teile.has(name)) teile.set(name, {
      setAttribute(k, v) { this[k] = v; },
      style: { removeProperty(k) { delete this[k]; } },
    });
    return teile.get(name);
  };
  const root = { classList: { contains: (k) => k === 'cool' }, querySelector: el, querySelectorAll: () => [0, 1, 2].map(el) };
  for (const ganz of [false, true]) {
    for (const dir of [-1, 1]) {
      teile.clear();
      const bild = drehung(root, dir, ganz, false);
      for (let t = 0; t <= 260; t += 2) {
        bild.draw(t);
        const x = Number(el('.flip').style.transform.match(/scale\(([^,]+)/)[1]);
        assert.equal(Math.sign(x), t < 130 ? -dir : dir);
        assert.ok(Math.abs(x) >= 0.85);
        if (ganz) {
          assert.ok(el('.body > path').d.startsWith('M'));
          assert.equal(el('.shades').style.translate, el('.face').style.translate);
          assert.equal(el('.body > path').d, el('#bodyclip path').d);
          if (t === 130) {
            assert.equal(el('.face').style.translate, '-31px');
            assert.equal(el(0).style.opacity, '0');
            assert.equal(82 + parseFloat(el(1).style.translate) + 97 + parseFloat(el(2).style.translate), 120);
          }
        } else assert.equal(teile.size, 1);
      }
      bild.clear();
      assert.ok([...teile.values()].every((o) => !o.style.translate && !o.style.transform && !o.style.opacity));
    }
  }
});

const ort = (W, H) => {
  const pW = H * 0.48;
  const w = W === 372 ? 101 : H * 0.6;
  const l = W - w - (W === 372 ? 0 : 10);
  return { pW, xR: W - pW * 0.45, home: H * 0.36, hayR: H * 0.87, stash: true, rock: { l, w, cx: l + w / 2 } };
};

const szene = (gast, W, H, g, start, vor, depth = true) => {
  const uhr = welt();
  const el = () => uhr.dok.createElement();
  const c = Object.create(uhr.T.PikaPetCard.prototype);
  const fr = { x: start, lift: 0, lane: vor, el: el(), sw: el(), say: el(), dir: 1, kind: 'pino' };
  const punkte = [[start, vor]];
  const wege = [[], []];
  Object.assign(c, {
    _g: g, _W: W, _H: H, _x: start, _lane: vor, _lift: 0, _cfg: { depth }, _ac: new AbortController(),
    _el: { pika: el(), psay: el(), scene: el() }, _fr: fr, _bubbleRefit() {}, _cls() {},
  });
  const set = c._setX;
  c._setX = function (x, ...a) {
    punkte.push([x, this._lane]);
    wege[0].push({ t: uhr.jetzt(), x, spur: this._lane, ms: parseFloat(this._el.pika.style.transition?.split(' ')[1]) * 1000 || 0 });
    set.call(this, x, ...a);
  };
  const fs = c._frSetX;
  c._frSetX = function (f, x, ...a) {
    fs.call(this, f, x, ...a);
    punkte.push([x, f.lane]);
    wege[1].push({ t: uhr.jetzt(), x, spur: f.lane, ms: a[0] || 0 });
  };
  const lauf = (x, lane, speed) => gast
    ? c._friendWalkTo(fr, x, speed, (ms) => c._wait(ms), true, lane)
    : c._walkTo(x, speed, true, lane);
  return { c, fr, punkte, wege, uhr, lauf, w: gast ? g.pW * c._frSc() : g.pW };
};

// Am rechten Rand bleibt dem Läufer keine ganze Körperlänge zum Ausweichen. Dazu die
// Positionen beider Figuren alle 10 ms aus ihren tatsächlichen linearen CSS-Wegen auslesen.
const bei = (weg, t) => {
  const i = weg.findLastIndex((s) => s.t <= t);
  const b = weg[i];
  if (!b.ms || t >= b.t + b.ms) return b;
  const a = weg[i - 1];
  const f = (t - b.t) / b.ms;
  return { x: a.x + f * (b.x - a.x), spur: a.spur + f * (b.spur - a.spur) };
};
test('Fangen am Rand: nur auf getrennten Bahnen kreuzen, anschließend wieder beide vorn', async (t) => {
  t.mock.method(Math, 'random', () => 0.5);
  for (const [W, H, depth, spur = 0, x = W * 0.697, fx = W * 0.875] of [
    [600, 248, true], [380, 184, true], [372, 248, true], [600, 248, false],
    [600, 248, true, 1, 546, 510], [600, 248, true, 1, 510, 546],
  ]) {
    const g = ort(W, H);
    const { c, fr, wege, uhr } = szene(false, W, H, g, x, spur, depth);
    const start = uhr.jetzt();
    fr.x = fx;
    wege[0].push({ t: start, x: c._x, spur });
    wege[1].push({ t: start, x: fr.x, spur });
    const leer = () => {};
    Object.assign(c, {
      _withFriend: (fn) => fn(fr, (ms) => c._wait(ms)), _puff: leer,
      _say: leer, _jump: leer, _hearts: leer, _frSay: leer, _frJump: leer, _frHearts: leer,
    });
    const lauf = c._chaseFriend();
    await uhr.vor(40000);
    await lauf;
    let gekreuzt = false;
    for (let ms = 0; ms <= 40000; ms += 10) {
      const [a, b] = wege.map((weg) => bei(weg, start + ms));
      if (spur && ms === 1220) {
        assert.equal(Math.sign(a.x - b.x), Math.sign(x - fx), 'hinten rechts beim Anlauf nicht durch den anderen laufen');
        assert.equal(Math.max(a.x, b.x), 546);
      }
      if (Math.abs(a.x - b.x) < g.pW * 0.1) {
        gekreuzt = true;
        assert.ok(Math.abs(a.spur - b.spur) > 0.9, `${W}×${H} Tiefe ${depth}, nach ${ms} ms: ${JSON.stringify([a, b])}`);
      }
    }
    assert.equal(gekreuzt, W === 600 && depth);
    assert.deepEqual([c._lane, fr.lane], [0, 0]);
    assert.ok(Math.abs(c._x - fr.x) > g.pW * 0.5);
  }
});

test('Fangen vor dem Heu auf der schmalen Karte: Platz für beide Gesichter und für den Haufen', async (t) => {
  t.mock.method(Math, 'random', () => 0.5);
  for (const [home, hay] of [[77.38, 173.85], [81.5, 177]]) {
    for (const pinoLinks of [false, true]) {
      const g = { ...ort(372, 248), home, hay, stash: false };
      const { c, fr, wege, uhr } = szene(true, 372, 248, g, pinoLinks ? 315 : 170, 0);
      fr.x = pinoLinks ? 244 : 310;
      const leer = () => {};
      Object.assign(c, {
        _withFriend: (fn) => fn(fr, (ms) => c._wait(ms)), _puff: leer,
        _say: leer, _jump: leer, _hearts: leer, _frSay: leer, _frJump: leer, _frHearts: leer,
      });
      const lauf = c._chaseFriend();
      await uhr.vor(40000);
      await lauf;
      assert.ok(wege[1].length >= 2 && wege[1].every((p) => p.x >= c._frRange()[0] - 0.01));
      assert.ok(Math.abs(c._x - fr.x) > g.pW * 0.5);
    }
  }
});

test('Beim Abbruch von Pinos Sprung gilt die Zeitkurve der Bewegung, keine Gerade', async () => {
  const { c, fr } = szene(true, 600, 248, ort(600, 248), 310, 0);
  c._frJump = () => {};
  await c._frHop(fr, 510, 48, async () => {});
  const { mv } = fr;
  // Mitten im Sprung. Die lang gesetzte Dauer macht den Prüfpunkt unempfindlich gegen die Laufzeit des Tests.
  mv.ms = 100000;
  mv.t0 = performance.now() - mv.ms / 2;
  c._friendSettle(fr);
  assert.ok(fr.x > 464 && fr.x < 480, `x = ${fr.x}`);
  assert.ok(Math.abs((fr.x - 310) * 48 / 200 - fr.lift) < 0.01);
  assert.equal(fr.mv, null);
});

test('Vor dem Loshoppeln schaut er zum ersten Wegstück, auch wenn er schon an der Kehre steht', async () => {
  const g = ort(600, 248);
  for (const [x, ziel, spur, dir] of [[306, g.rock.cx, 1, 1], [g.rock.cx, g.rock.cx, 1, -1], [350, 190, 0, -1], [190, 350, 0, 1]]) {
    const { c, uhr, punkte } = szene(false, 600, 248, g, x, 0);
    c._dir = -dir;
    c._action = 'wander';
    const p = c._walkTo(ziel, 1, false, spur);
    await uhr.vor(320);
    assert.equal(c._dir, -dir);
    assert.equal(punkte.length, 1);
    await uhr.vor(110);
    assert.equal(c._dir, dir, 'erst drehen');
    assert.equal(punkte.length, 1);
    await uhr.vor(140);
    assert.ok(punkte.length > 1, 'dann los');
    await uhr.vor(8000);
    await p;
  }
});

test('Größenwechsel beim Lauschen und beim Wenden: kein Schritt zum alten Ziel außerhalb der Karte', async () => {
  for (const ms of [150, 425]) {
    const g = ort(600, 248);
    const { c, uhr, punkte } = szene(false, 600, 248, g, g.rock.cx, 0);
    Object.assign(c, { _action: 'wander', _dir: 1 });
    const weg = c._walkTo(g.rock.cx, 1, false, 1);
    await uhr.vor(ms);
    c._g = ort(372, 248);
    c._W = 372;
    c._x = 312;
    await uhr.vor(6000);
    await weg;
    assert.equal(punkte.length, 1);
    assert.equal(c._x, 312);
  }
});

test('Pino hält beim Vergrößern auf der Spur, der er vor dem Wechsel näher war', () => {
  const g = ort(600, 150);
  const { c, fr } = szene(true, 600, 150, g, 275, 0);
  c._frSetX(fr, 370, 100000, 'linear', 0, 1);
  fr.mv.t0 = performance.now() - 80000;
  c._H = 300;
  c._friendSettle(fr);
  assert.equal(fr.lane, 1);
});

test('Tiefe aus mitten im Lauf: am sichtbaren Ort abbrechen und die hintere Spur aller Figuren auflösen', () => {
  const W = welt();
  const { c } = W.karte('A', { depth: true });
  let gestoppt = false;
  let neu = false;
  const fr = { x: 360, lift: 0, lane: 1, el: W.dok.createElement(), sw: W.dok.createElement(), say: W.dok.createElement(),
    kind: 'pino', arrived: true };
  Object.assign(c, {
    _g: ort(600, 248), _W: 600, _H: 248, _lane: 1, _x: 375, _fr: fr, _mouse: { lane: 1 },
    _liveX: () => 267, _liveLift: () => 3, _bubbleRefit() {}, _frTake() {},
    _interrupt() { gestoppt = true; }, _restartCritters() { neu = true; },
  });
  c._el.pika.classList.contains = (k) => k === 'walking';
  c.setConfig({ ...c._cfg, depth: false });
  assert.equal(c._x, 267);
  assert.equal(c._lane, 0);
  assert.equal(fr.lane, 0);
  assert.equal(fr.el.style.zIndex, String(W.T.BZ.pino));
  assert.ok(gestoppt && neu);
});

for (const gast of [false, true]) {
  const wer = gast ? 'Pino' : 'Pika';
  for (const [W, H] of [[600, 248], [380, 184], [372, 248]]) {
    for (const vor of [0, 1]) {
      test(`${wer} geht am Stein vorbei, ${W}×${H}, von ${vor} nach ${1 - vor}`, async () => {
        const g = ort(W, H);
        const { rock } = g;
        for (const [start, ziel] of [[rock.cx, rock.cx], [rock.cx, rock.l - 10], [rock.l - 10, rock.cx], [g.xR, rock.cx]]) {
          const { uhr, lauf, punkte, w } = szene(gast, W, H, g, start, vor);
          const p = lauf(ziel, 1 - vor, 1);
          await uhr.vor(8000);
          await p;
          assert.equal(punkte.at(-1)[1], 1 - vor);
          assert.ok(Math.abs(punkte.at(-1)[0] - ziel) < 4);
          let wechsel = 0;
          for (let i = 1; i < punkte.length; i++) {
            const [a, l] = punkte[i - 1];
            const [b, r] = punkte[i];
            assert.ok(b >= g.home + w * 0.48 && b <= W - w * 0.45, 'neben dem Bau und im Bild');
            if (l === r) continue;
            wechsel++;
            const mitte = (a + b) / 2;
            assert.ok(mitte + w * 0.44 <= rock.l, `Wechsel mitten im Stein: ${JSON.stringify(punkte)}`);
            assert.ok(Math.abs(a - b) <= w * 1.45, 'kurzer Bogen um das Geröll');
          }
          assert.equal(wechsel, 1);
        }
      });
    }
  }

  test(wer + ' wechselt auf freier Wiese weiter mittig und macht auf derselben Spur keinen Umweg', async () => {
    const g = ort(600, 248);
    const { uhr, lauf, punkte, c, fr } = szene(gast, 600, 248, g, 267, 0);
    const figur = gast ? fr.el : c._el.pika;
    const p = lauf(342, 1, 1);
    const [, dauer, einheit] = figur.style.transition.match(/([.\d]+)(m?s)/);
    const ms = Number(dauer) * (einheit === 's' ? 1000 : 1);
    await uhr.vor(ms / 2 - 1);
    const z = (f) => String(uhr.T.buehneZ(f, gast ? 'pino' : 'pika'));
    assert.equal(figur.style.zIndex, z(0));
    await uhr.vor(2);
    assert.equal(figur.style.zIndex, z(uhr.T.REIHE.hinten));
    await uhr.vor(ms);
    await p;
    const q = lauf(g.rock.cx, 1, 1.3);
    await uhr.vor(5000);
    await q;
    assert.deepEqual(punkte, [[267, 0], [342, 1], [g.rock.cx, 1]]);
  });

  test(wer + ' bleibt ohne Tiefe vorn und hält bei einem Abbruch ohne weitere Wegstücke an', async () => {
    const g = ort(600, 248);
    const a = szene(gast, 600, 248, g, 245, 0, false);
    const p = a.lauf(g.rock.cx, 1, 1);
    await a.uhr.vor(6000);
    await p;
    assert.deepEqual(a.punkte, [[245, 0], [g.rock.cx, 0]]);
    const b = szene(gast, 600, 248, g, g.rock.cx, 0);
    const q = b.lauf(g.rock.cx, 1, 1);
    await b.uhr.vor(150);
    b.c._ac.abort();
    await assert.rejects(q);
    await b.uhr.vor(6000);
    assert.equal(b.punkte.length, 2);
    assert.equal(b.punkte[1][1], 0);
  });
}

for (const drin of [true, false]) {
  test(`Beim Begrüßen bleiben beide Gesichter sichtbar (${drin ? 'am Ofen' : 'auf der Wiese'})`, async () => {
    const { c, fr } = szene(false, 600, 248, ort(600, 248), 310, 0);
    c._walkTo = async (x) => { c._x = x; };
    c._face = c._frFace = () => {};
    c._frRange = () => [0, 550];
    for (const kind of ['pino', 'kirby', 'rufus', 'katzumi']) {
      for (const schmal of [false, true]) {
        c._roomG = schmal ? { spots: { craft: { x: 87 } }, pw: 119 } : null;
        Object.assign(fr, { kind, drin, x: drin ? 49 : 425 });
        c._x = 275;
        await c._frMeet(fr, () => {}, 1.3);
        // Außenseite der Wangen jeweils gut 0,42 Breiten vor der Mitte. In Ruhe
        // nebeneinander, beim Vorlehnen nah genug für einen kurzen Stupser.
        const beide = c._g.pW * (1 + c._frSc(fr));
        const anteil = Math.abs(fr.x - c._x) / beide;
        assert.ok(anteil >= .42 && anteil <= .48, kind + ' · ' + anteil);
      }
    }
  });
}

test('Ankunft: Der erste Gruß kommt neben Pika, auch wenn er genau auf dem geplanten Platz sitzt', async (t) => {
  t.mock.method(Math, 'random', () => 0.5);
  for (const [W, H] of [[600, 248], [380, 184], [372, 248]]) {
    for (const seite of [-1, 1]) {
      const { c, fr } = szene(false, W, H, ort(W, H), 250, 0);
      fr.side = seite;
      const [lo, hi] = c._frRange();
      c._x = seite < 0 ? lo : hi;
      const gruss = [];
      Object.assign(c, {
        _frSetX(f, x) { f.x = x; }, _frFace() {}, _fw() {}, _giftBell() {},
        async _friendWalkTo(f, x) { f.x = x; },
        _frCall(f) { gruss.push(f.x); },
      });
      await c._friendArrive(fr);
      assert.ok(fr.arrived && fr.x >= lo && fr.x <= hi);
      assert.equal(gruss.length, 1);
      const abstand = 0.42 * c._g.pW * (1 + c._frSc(fr));
      assert.ok(Math.abs(gruss[0] - c._x) >= abstand, `${W}×${H} · ${seite} · Gast ${fr.x}, Pika ${c._x}`);
    }
  }
});

test('Beim Eintreffen zu eng: erst auseinanderrücken, dann rufen und hüpfen', async () => {
  const { c, fr } = szene(false, 372, 248, ort(372, 248), 245, 0);
  fr.arrived = true;
  fr.x = c._x;
  const rufe = [];
  Object.assign(c, {
    _withFriend: (fn) => fn(fr, async () => {}), _memo() {}, _frFace() {}, _face() {}, _frCall() {}, _jump() {}, _frJump() {}, _frNuzzle() {},
    _say() { rufe.push(Math.abs(this._x - fr.x)); }, _walkTo: async (x) => { c._x = x; },
  });
  await c._greetFriend();
  assert.ok(fr.greeted && rufe[0] >= 0.42 * c._g.pW * (1 + c._frSc(fr)));
});

test('Begrüßung aus der Deckung: vom Stein nur hinter Pino kreuzen', async () => {
  const g = ort(600, 248);
  const { c, fr, uhr, punkte } = szene(false, 600, 248, g, g.rock.cx, 1);
  fr.x = 400;
  const lauf = c._frMeet(fr, (ms) => c._wait(ms), 1.3);
  await uhr.vor(12000);
  await lauf;
  assert.ok(c._x < fr.x);
  for (let i = 1; i < punkte.length; i++) {
    const [x, l] = punkte[i - 1];
    const [y, r] = punkte[i];
    if ((x - fr.x) * (y - fr.x) >= 0) continue;
    const an = (fr.x - x) / (y - x);
    assert.ok(l === 1 && (r === 1 || an < 0.5), JSON.stringify(punkte));
  }
});
