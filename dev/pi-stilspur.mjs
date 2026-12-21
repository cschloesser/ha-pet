// Nur für die Detailspur. Die Zeit zwischen der ersten und sechsten Wolke
// begrenzt einen Abschnitt im Stilabgleich. Sie ist keine exklusive CPU-Zeit.
// Die normalen A/B-Zeiten kommen weiterhin aus Performance.getMetrics.
const median = a => {
  const sortiert = a.slice().sort((x, y) => x - y);
  const m = Math.floor(a.length / 2);
  return a.length ? (a.length % 2 ? sortiert[m] : (sortiert[m - 1] + sortiert[m]) / 2) : null;
};

export class Stilspur {
  constructor() {
    this.wolken = new Set();
    this.ereignisse = [];
  }

  aufnehmen(e) {
    const daten = e.args?.data;
    if (e.name === 'StyleRecalcInvalidationTracking' && daten?.nodeName === "DIV class='cloud on'") {
      this.wolken.add(e.pid + '/' + daten.nodeId);
    }
    if (e.name === 'StyleResolver::ResolveStyle' || e.name === 'UpdateLayoutTree' || e.name === 'MajorGC') {
      this.ereignisse.push({ name: e.name, zeit: e.ts, dauer: e.dur, id: daten?.nodeId,
        eltern: daten?.parentNodeId, pid: e.pid, tid: e.tid });
    }
  }

  auswerten(start, ende) {
    const werte = this.ereignisse.filter(e => e.zeit >= start.zeit && e.zeit < ende &&
      e.pid === start.pid && e.tid === start.tid).sort((a,b) => a.zeit - b.zeit);
    const gc = [], bilder = [];
    let wolken = 0, kinder = 0, stil = 0, bis = 0, block;
    for (const e of werte) {
      if (e.name === 'MajorGC') {
        gc.push(e.zeit);
      } else if (e.name === 'UpdateLayoutTree') {
        bis = e.zeit + e.dauer;
        block = new Map();
      } else {
        stil++;
        if (this.wolken.has(e.pid + '/' + e.eltern)) kinder++;
        if (!this.wolken.has(e.pid + '/' + e.id)) continue;
        wolken++;
        if (e.zeit >= bis || block.has(e.id)) continue;
        block.set(e.id, e.zeit);
        if (block.size === 6) {
          const zeit = block.values().next().value;
          bilder.push({ zeit, dauer: e.zeit - zeit });
        }
      }
    }
    const mitte = (von, bis) => median(bilder.filter(b => b.zeit >= von && b.zeit < bis).map(b => b.dauer));
    return {
      stil, wolken, kinder, sechsWolken: bilder.length,
      medianUs: mitte(start.zeit, ende),
      halbsekundenUs: Array.from({ length: Math.floor((ende - start.zeit) / 500000) }, (_, i) =>
        mitte(start.zeit + i * 500000, start.zeit + (i + 1) * 500000)),
      vorNachGC: gc.map(t => ({ ms: Math.round((t - start.zeit) / 1000),
        davorUs: mitte(t - 300000, t), danachUs: mitte(t, t + 300000) })),
    };
  }
}
