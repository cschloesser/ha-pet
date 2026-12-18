import { test } from 'node:test';
import assert from 'node:assert/strict';
import { welt } from './welt.mjs';

for (const name of ['Pika', 'Pino']) {
  test(name + ': Nur ein unmittelbarer Folgesprung erfordert ein Zwischenlayout', async () => {
    const W = welt();
    const c = Object.create(W.T.PikaPetCard.prototype);
    const teil = () => {
      const klassen = new Set();
      return { classList: {
        add: (k) => klassen.add(k),
        remove: (...namen) => namen.forEach((k) => klassen.delete(k)),
        contains: (k) => klassen.has(k),
      } };
    };
    const jump = teil();
    const shadow = teil();
    const el = { querySelector: (s) => s === '.shadow' ? shadow : null };
    c._el = { pika: el, jump, shadow };
    c._earSwing = () => {};
    const fr = { el, jump };
    const sprung = (k, neu) => name === 'Pika' ? c._jump(k, neu) : c._frJump(fr, k, neu);
    let gelesen = 0;
    const pruefe = (art, anzahl) => {
      assert.equal(gelesen, anzahl);
      for (const e of [jump, shadow]) {
        for (const k of ['hop1', 'binky']) assert.equal(e.classList.contains(k), art === k);
      }
    };
    Object.defineProperty(jump, 'offsetWidth', { get() {
      pruefe(null, gelesen); // Figur und Schatten müssen beide ohne Animation dastehen.
      gelesen++;
      return 100;
    } });
    sprung('hop1');
    pruefe('hop1', 0);
    await W.vor(200);
    sprung('binky'); // Noch in der Luft. Der erste Sprung läuft ungestört weiter.
    pruefe('hop1', 0);
    sprung('binky', true);
    pruefe('binky', 1);
    await W.vor(900);
    // Nach der echten Sprungdauer (900 ms) ist binky bereits aufgeräumt: kein Zwischenlayout mehr.
    sprung('binky');
    pruefe('binky', 1);
    await W.vor(400);
    sprung('hop1', true); // Während des laufenden binky erzwungen: Zwischenlayout.
    pruefe('hop1', 2);
    await W.vor(620);
    // Normale Steinsprung-Pause (620 ms > 600 ms): hop1 ist bereits fertig, kein Zwischenlayout.
    sprung('hop1', true);
    pruefe('hop1', 2);
    await W.vor(600);
    pruefe(null, 2);
  });
}
