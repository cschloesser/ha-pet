import { test } from 'node:test';
import assert from 'node:assert/strict';
import { welt, ZUSTAND, PLAN } from './welt.mjs';
import { Editor } from '../src/karte/editor.js';

function paar(renderer) {
  const w = welt();
  const t = w.jetzt();
  w.ha.setze(ZUSTAND, w.T.serialize({ ...w.T.freshStats(t), s: 45, g: 55 }), 'Start', { max: 100 });
  w.ha.setze(PLAN, w.T.planSer(w.T.planBlank(t)), 'Start', { max: 255 });
  const a = w.karte('A');
  const b = w.karte('B', { renderer });
  return { w, a, b };
}

test('Nur die einzelne Karte mit renderer: raspberry_pi wählt das Profil', () => {
  const { a, b } = paar('raspberry_pi');
  assert.equal(a.c.rendererStatus().profil, 'standard');
  assert.equal(b.c.rendererStatus().profil, 'raspberry_pi');
  const f = Editor.getConfigForm();
  const r = f.schema.flatMap(g => g.schema || []).find(g => g.name === 'renderer');
  assert.equal(r.default, 'standard');
  assert.deepEqual(r.selector.select.options.map(o => o.value), ['standard', 'raspberry_pi']);
  assert.ok(f.computeLabel(r) && f.computeHelper(r));
  for (const wert of ['pi', 'RASPBERRY_PI', 'raspberry_pi ', '', true, null, {}, ['raspberry_pi']]) {
    a.c.setConfig({ ...a.c._cfg, renderer: wert });
    assert.equal(a.c._cfg.renderer, 'standard');
    assert.equal(a.c.rendererStatus().rueckfaelle.length, 1);
    assert.equal(b.c.rendererStatus().profil, 'raspberry_pi');
  }
  a.c.setConfig({ ...a.c._cfg, renderer: 'standard' });
  assert.equal(a.c.rendererStatus().rueckfaelle.length, 0);
});

test('Dieselben Eingaben und Uhrzeiten ergeben denselben Zustand und genau dieselben HA-Aufrufe', async () => {
  async function lauf(profil) {
    const { w, a, b } = paar(profil);
    const wechsel = (k, renderer) => k.c.setConfig({ ...k.c._cfg, renderer });
    await w.vor(200);
    a.streicheln(8);
    await w.vor(10);
    b.fuettern();
    await w.vor(200);
    wechsel(b, 'standard'); // während ungesendeter Änderungen
    wechsel(b, profil);
    await w.vor(6000);
    b.streicheln(4);
    await w.vor(6000);
    a.verstecken();
    b.abhaengen();
    await w.vor(2000);
    a.zeigen();
    b.einhaengen();
    await w.vor(3000);
    assert.deepEqual(a.werte(), b.werte());
    assert.deepEqual(a.plan(), b.plan());
    assert.ok(a.geschrieben(ZUSTAND).length && b.geschrieben(ZUSTAND).length);
    assert.ok(a.geschrieben(PLAN).length && b.geschrieben(PLAN).length);
    return [a, b].map(k => ({ stand: k.werte(), plan: k.plan(), aufrufe: k.aufrufe.map(({ id, s, t }) => [id, s, t]) }));
  }
  assert.deepEqual(await lauf('raspberry_pi'), await lauf('standard'));
});

test('Alle drei Ebenen behalten Geschwindigkeit, Phase, Größen und vorhandene Tropfen beim Wetterwechsel', async () => {
  const { fallEbenen, fallHtml } = await import('../src/grafik/niederschlag.js');
  const t = 1736842832.25;
  for (const [art, n, dauer, schaukeln] of [
    ['r', 95, [.65, .53, .44], [0, 0, 0]], ['s', 55, [8.6, 7.1, 5.7], [7.7, 6.3, 5.3]],
  ]) {
    const wenig = fallEbenen(art, 25, t);
    const viel = fallEbenen(art, n, t);
    assert.deepEqual(viel.map(e => e.dauer), dauer);
    assert.deepEqual(viel.map(e => e.pendel), schaukeln);
    for (const [l, e] of viel.entries()) {
      assert.equal(e.phase, wenig[l].phase);
      assert.equal(e.versatz, wenig[l].versatz);
      assert.deepEqual(e.teilchen.slice(0, wenig[l].teilchen.length), wenig[l].teilchen);
      for (const p of e.teilchen) {
        assert.ok(Math.abs((p.y2 - p.y) - 50) < 1e-8);
        assert.ok(p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 50);
        assert.ok(p.deckkraft >= .45 && p.deckkraft <= 1);
        assert.ok(art === 's' ? p.groesse >= 2.5 && p.groesse <= 5 : p.groesse === null);
      }
    }
    assert.equal(fallHtml(art, viel).match(/<i /g).length, 2 * n);
  }
});
