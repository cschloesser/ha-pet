import assert from 'node:assert/strict';
import test from 'node:test';
import { Messung, messwerte } from '../src/karte/messung.js';

test('48 von 60 Takten, jeder fünfte fehlt, aber kein Abstand über 34 ms', () => {
  const t = Array.from({ length: 61 }, (_, i) => i).filter((i) => i % 5 !== 4).map((i) => i * 1000 / 60);
  assert.deepEqual(messwerte(t), {
    fps: 48, med: 16.7, p95: 33.3, lang: 0, max: 33, bilder: 49, verpasst60: 12,
  });
});

test('Lange Hänger zählen mehrere Takte, bei 120 Hz und fehlenden Daten keine erfundenen Verluste', () => {
  assert.equal(messwerte([0, 50, 150]).verpasst60, 7);
  assert.equal(messwerte([0, 50, 150]).lang, 2);
  assert.equal(messwerte([0, 8.3, 16.7, 25, 33.3]).verpasst60, 0);
  for (const t of [[], [10], [10, 10]]) {
    assert.equal(messwerte(t).fps, 0);
    assert.equal(messwerte(t).verpasst60, 0);
  }
});

test('Die Dashboardmessung nennt alle beobachteten Aktivitäten einer Phase in ihrer Reihenfolge', async () => {
  const m = new Messung();
  const bilder = [];
  const vorher = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = (f) => bilder.push(f);
  try {
    const ende = m._messRaf(100);
    for (const [ms, akt] of [[0, 'wander'], [16.7, 'wander'], [50, null], [66.7, 'a2LanternRun'], [100, 'wander']]) {
      m._action = akt;
      bilder.shift()(ms);
    }
    const r = await ende;
    assert.equal(r.akt, 'wander → Pause → a2LanternRun → wander');
    assert.equal(r.verpasst60, 2);
    assert.equal(bilder.length, 0);
  } finally {
    if (vorher) globalThis.requestAnimationFrame = vorher;
    else delete globalThis.requestAnimationFrame;
  }
});
