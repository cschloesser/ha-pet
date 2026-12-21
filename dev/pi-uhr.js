// Ausschließlich auf der Fotoseite. Chromium hält die Dokument-Zeitachse an.
// JS, CSS-Übergänge und Web Animations werden gemeinsam zum Motiv gefahren.
// Keine Änderung an der Karte, kein virtueller Takt im Leistungs- oder Dauerlauf.
const Datum = Date;
const browserbild = window.requestAnimationFrame.bind(window);
const epoch = new Datum(2026, 11, 17, 15).getTime();
let jetzt = 0, id = 0;
const wecker = new Map(), bilder = new Map();
window.Date = class extends Datum {
  constructor(...args) { super(...(args.length ? args : [epoch + Math.floor(jetzt)])); }
  static now() { return epoch + Math.floor(jetzt); }
};
performance.now = () => jetzt;
function stellen(fn, ms, alle = 0) {
  wecker.set(++id, { fn, zeit: jetzt + Math.max(.01, Number(ms) || 0), alle });
  return id;
}
window.setTimeout = (fn, ms, ...args) => stellen(() => fn(...args), ms);
window.setInterval = (fn, ms, ...args) => stellen(() => fn(...args), ms, Math.max(1, ms || 0));
window.clearTimeout = window.clearInterval = (n) => wecker.delete(n);
window.requestAnimationFrame = (fn) => { bilder.set(++id, fn); return id; };
window.cancelAnimationFrame = (n) => bilder.delete(n);
window.requestIdleCallback = (fn) => stellen(() => fn({ didTimeout: false, timeRemaining: () => 10 }), 1);
window.cancelIdleCallback = clearTimeout;

function stellenCSS(dt) {
  const root = window.piLabor.c.shadowRoot;
  for (const a of root.getAnimations()) {
    // Eine neu angelegte Animation beginnt an dieser Marke. Der Browser kennt
    // negative Verzögerungen, Endzustände und das Pausieren bei verdeckter Wiese.
    const t = a.currentTime || 0;
    // updatePlaybackRate wird erst mit dem nächsten Browserbild wirksam.
    // Auf der angehaltenen Zeitachse gilt bereits das von _cloudWind
    // gesetzte Tempo, unabhängig davon, wann der Browser die Änderung bestätigt.
    const tempo = a.animationName === 'drift' ? a._rate ?? a.playbackRate : a.playbackRate;
    a.currentTime = t + (a.playState === 'running' ? dt * tempo : 0);
  }
}
async function nachziehen(dt) {
  for (let i = 0; i < 12; i++) await Promise.resolve();
  stellenCSS(dt);
}
async function vor(ms) {
  const ziel = jetzt + ms;
  await nachziehen(0);
  for (let schutz = 0; jetzt < ziel; schutz++) {
    if (schutz > 10000) throw new Error('Fotouhr hängt');
    const bild = bilder.size ? (Math.floor(jetzt * .06 + .00001) + 1) / .06 : Infinity;
    let t = Math.min(ziel, bild);
    for (const w of wecker.values()) t = Math.min(t, w.zeit);
    const dt = t - jetzt;
    jetzt = t;
    stellenCSS(dt);
    for (const [n, w] of wecker) if (w.zeit <= t) {
      if (w.alle) w.zeit += w.alle;
      else wecker.delete(n);
      w.fn();
      await nachziehen(0);
    }
    if (bild <= t) {
      for (const [n, fn] of [...bilder]) if (bilder.delete(n)) fn(t);
      await nachziehen(0);
    }
  }
  await nachziehen(0);
}
// Bei großen Zeitsprüngen kann die Bildprobe auch das vorhergehende Bild
// tatsächlich zeichnen lassen. Die Dokumentuhr bleibt währenddessen stehen.
const zeichnen = () => new Promise(ok => browserbild(() => browserbild(ok)));
window.foto = { vor, jetzt: () => jetzt, zeichnen };
