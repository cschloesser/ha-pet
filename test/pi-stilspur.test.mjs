import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Stilspur } from '../dev/pi-stilspur.mjs';

test('Wolken in der Detailspur nur innerhalb eines Stilabgleichs und auf dem richtigen Thread messen', () => {
  const spur = new Stilspur();
  const start = { zeit: 1000, pid: 3, tid: 4 };
  const ereignis = (name, ts, data, tid = 4) => spur.aufnehmen({ name, ts, args: { data }, pid: 3, tid, dur: 1000 });
  const gruppe = (t, anzahl, dt, tid) => {
    ereignis('UpdateLayoutTree', t, null, tid);
    for (let i = 0; i < anzahl; i++) {
      ereignis('StyleResolver::ResolveStyle', t + 5 + i * dt, { nodeId: i + 1 }, tid);
      ereignis('StyleResolver::ResolveStyle', t + 6 + i * dt, { nodeId: 10 + i, parentNodeId: i + 1 }, tid);
    }
  };
  // Spurpuffer können außer Reihenfolge eintreffen. Zeiten in Mikrosekunden.
  gruppe(510000, 6, 8);
  gruppe(200000, 6, 80);
  gruppe(220000, 5, 40);
  gruppe(230000, 1, 60);
  gruppe(100, 6, 30);
  gruppe(210000, 6, 20, 7);
  ereignis('MajorGC', 501000);
  for (let i = 1; i <= 6; i++) {
    ereignis('StyleRecalcInvalidationTracking', i, { nodeName: "DIV class='cloud on'", nodeId: i });
  }
  assert.deepEqual(spur.auswerten(start, 600000), {
    stil: 36, wolken: 18, kinder: 18, sechsWolken: 2, medianUs: 220,
    halbsekundenUs: [400],
    vorNachGC: [{ ms: 500, davorUs: null, danachUs: 40 }],
  });
});
