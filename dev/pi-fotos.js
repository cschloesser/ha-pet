// Generator hält die Testwelt genau an den Aufnahmezeitpunkten an.
// Anders als in den Messläufen läuft hier nur die explizit vorgestellte Uhr.
import { messgeschichte } from './pi-geschichten.js';
import { pinoDazu } from './pi-wenden.js';

export async function* motive() {
  const { c } = window.piLabor;
  const { vor } = window.foto;
  const p = c._el.pika;
  const pruefe = (ok, text) => { if (!ok) throw new Error(text); };
  const wetter = (elev, temp, wind, cond = 'partlycloudy', bearing = 270) => {
    c._dbgElev = elev;
    c._dbgAz = elev > 4 ? 180 : 260;
    c._dbgWeather = { cond, temp, wind, bearing, precip: 4 };
    c._dbgSnow = cond === 'snowy' ? 1 : 0;
    c._applyWeather();
    c._updateSky();
  };
  delete c._start;
  c._step = () => c._wait(120000);
  c._start();
  c._setX(c._W * .43, true);
  c._face(1, true);
  wetter(28, 19, 8);
  await vor(4250);
  yield 'tag';
  wetter(28, 8, 8);
  await vor(1700);
  yield 'kalt';
  c._smokeRing(false);
  await vor(560);
  yield 'rauchring';
  wetter(3, 8, 40, 'partlycloudy', 90);
  await vor(4030);
  yield 'abendwind';
  wetter(-12, 8, 0);
  await vor(4240);
  yield 'nacht';
  wetter(28, 8, 8);
  await vor(4140);
  const fr = pinoDazu(c);
  c._frSetX(fr, c._W * .57, 0, 'linear', 0, 1);
  c._frZ(fr);
  c._frFace(fr, -1);
  await vor(400);
  const drehen = (dir) => { c._face(dir); c._frFace(fr, -dir); };
  drehen(-1);
  await vor(80);
  pruefe(p._dreht?.zeit > 0 && fr.el._dreht?.zeit > 0, 'Drehung fehlt');
  yield 'wende-anlauf';
  await vor(58);
  pruefe(p._dreht?.dx < -30 && fr.el._dreht?.dx < -30, 'Frontansicht fehlt');
  yield 'wende-front';
  await vor(77);
  yield 'wende-ziel';
  await vor(120);
  drehen(1);
  await vor(95);
  drehen(-1);
  await vor(30);
  yield 'gegenwende';
  await vor(330);
  c._friendStop();
  const sprung = c._hopTo(c._g.rock.cx, c._g.rock.lift);
  await vor(420);
  yield 'sprung';
  await vor(430);
  await sprung;
  const ab = c._hopTo(c._footX(-1), 0);
  await vor(850);
  await ab;
  wetter(3, 6, 14, 'rainy');
  await vor(4250);
  yield 'regen';
  wetter(3, 6, 30, 'pouring');
  await vor(1220);
  yield 'regenwechsel';
  await vor(1800);
  yield 'starkregen';
  c._face(-c._dir);
  await vor(135);
  yield 'blattschirm';
  await vor(380);
  c._setX(c._g.home, true);
  const ein = c._roomIn({ k: -1 });
  await vor(375);
  yield 'tuer';
  await vor(870);
  pruefe(c._roomAnim, 'Öffnen fehlt');
  yield 'oeffnen';
  await vor(370);
  yield 'oeffnen-spaet';
  await vor(900);
  await ein;
  pruefe(c._roomPk && c._roomAuf, 'Kein geöffneter Bau');
  c._slot = { ...c._slotFor('bedread'), end: c._planNow() + 15000, r: () => .6 };
  const lesen = c._run('bedread');
  await vor(8400);
  pruefe(p.classList.contains('inbed'), 'Bett nicht erreicht');
  yield 'lesen';
  await vor(14500);
  await lesen;
  c._slot = null;
  c._cleanup();
  c._setX(c._roomPx(c._roomG.spots.door.x), true);
  const zu = c._run('roomLeave');
  await vor(620);
  pruefe(c._roomAnim, 'Schließen fehlt');
  yield 'schliessen';
  await vor(220);
  yield 'schliessen-spaet';
  await vor(240);
  await zu;
  c._cleanup();
  const aus = c._comeOut();
  await vor(655);
  yield 'austritt';
  await vor(1650);
  await aus;
  wetter(28, -2, 8, 'snowy');
  await vor(1370);
  yield 'schneeregen';
  await vor(3090);
  yield 'schnee';
  wetter(28, -2, 40, 'snowy', 90);
  await vor(1400);
  yield 'schneewind';
  c.style.width = '364px';
  c.style.height = '248px';
  c._layout();
  await vor(4100);
  yield 'schmal';
  c.style.width = '1024px';
  c.style.height = '600px';
  c._layout();
  wetter(28, 8, 8);
  c._setX(c._W * .53, true);
  c._face(1, true);
  await vor(4600);
  // Die Gefäße, ihre Pfoten und das Buch müssen auch bei einem laufenden
  // Lichtwechsel mit allen Farbverläufen und Filtern gezeichnet werden.
  p.style.setProperty('--lv', '.72');
  p.classList.add('coffee', 'ck-capp', 'hot');
  await vor(1300);
  wetter(-12, 8, 8);
  p.classList.add('sip');
  await vor(395);
  yield 'kaffee';
  await vor(1750);
  p.classList.remove('coffee', 'ck-capp', 'hot', 'sip');
  c._propOn('reading');
  await vor(450);
  wetter(28, 8, 8);
  await vor(410);
  yield 'buch';
  const weg = c._propOff('reading');
  await vor(350);
  await weg;
  c._propOn('music');
  await vor(200);
  yield 'ukulele';
  c._stop();
  wetter(28, 8, 0);
  await vor(4600);

  // Die vorhandene Pfotenpost-Probe öffnet das echte Tippfenster und
  // entscheidet nach 1000 ms.
  for (const szene of ['briefkasten', 'flaschenpost', 'schatz']) {
    let marke, fertig = false, gestartet = false, fehler;
    const bis = async (test) => {
      for (let i = 0; i < 900 && !test() && !fehler; i++) await vor(80);
      if (fehler) throw fehler;
      pruefe(test(), 'Zeitüberschreitung bei ' + szene);
    };
    c._step = async () => {
      if (gestartet) return c._wait(120000);
      gestartet = true;
      try {
        await messgeschichte(c, new URLSearchParams({ szene, tipp: '1' }), (name, aktion) => {
          marke = window.foto.jetzt();
          return aktion();
        });
        fertig = true;
      } catch (e) { fehler = e; }
    };
    c._start();
    await bis(() => marke != null);
    await vor(marke + 830 - window.foto.jetzt());
    yield szene + '-wahl';
    await vor(2620);
    yield szene + '-tipp';
    await bis(() => fertig);
    c._stop();
    await vor(1800);
  }
  // Ein Gegenstand kann erst mitten im bereits laufenden Lichtwechsel
  // hervorkommen. Der sichtbare Farbverlauf muss auch dann derselbe sein.
  c._setX(c._W * .53, true);
  c._face(1, true);
  wetter(28, 8, 8);
  await vor(4500);
  wetter(-12, 8, 8);
  await vor(85);
  p.classList.add('coffee', 'ck-capp', 'hot');
  await vor(245);
  yield 'tasse-spaet';
  wetter(28, 8, 8);
  await vor(120);
  yield 'tasse-umkehr';
  p.classList.remove('coffee', 'ck-capp', 'hot');
  await vor(4500);
  wetter(-12, 8, 8);
  await vor(85);
  p.classList.add('rcap');
  await vor(245);
  yield 'muetze-spaet';
  p.classList.remove('rcap');
  c._propOn('reading');
  await vor(250);
  yield 'buch-spaet';
}

// Im Garten bleibt der Himmel sichtbar, der Bau mit dem Schornstein ist weg.
// Die kühle Wiese davor und danach muss den Rauch in derselben Phase zeigen.
export async function* gartenbilder() {
  const { c } = window.piLabor;
  const { vor, jetzt, zeichnen } = window.foto;
  for (const [phase, licht] of [['hell', 28], ['dunkel', -12]]) {
    c._dbgElev = licht;
    c._dbgAz = 180;
    c._dbgWeather = { cond: 'partlycloudy', temp: 8, wind: 8, bearing: 270 };
    c._applyWeather();
    c._updateSky();
    c._ac = new AbortController();
    c._setX(c._g.home + c._g.pW, true);
    c._face(-1, true);
    await zeichnen();
    await vor(4250);
    yield 'wiese-' + phase;
    let fertig, fehler;
    c._gardenDemo = { stand: c._gardenState };
    c._run('gardenTrip').then(() => { fertig = true; }, e => { fehler = e; });
    const bis = async (test, text) => {
      const ende = jetzt() + 60000;
      while (!test() && !fehler && jetzt() < ende) await vor(50);
      if (fehler) throw fehler;
      if (!test()) throw new Error('Gartenbesuch unvollständig bei ' + text);
    };
    await bis(() => c._gardenVisit?.busch, 'Hinweg');
    await vor(215);
    yield 'hinweg-' + phase;
    await bis(() => c._gardenVisit?.h, 'Ankunft');
    await vor(950);
    yield 'garten-' + phase;
    await bis(() => c._gardenVisit?.drin, 'Beet');
    await vor(390);
    if (c._gardenUi.beet.hidden || getComputedStyle(c._el.lights).visibility !== 'hidden')
      throw new Error('Beet oder Kulisse fehlt');
    yield 'beet-' + phase;
    await bis(() => !c._gardenVisit?.h, 'Rückweg');
    await vor(265);
    yield 'rueckweg-' + phase;
    await bis(() => fertig, 'Heimkehr');
    c._cleanup();
    await vor(650);
    if (c._ausflug || getComputedStyle(c._el.lights).visibility !== 'visible') throw new Error('Bau fehlt');
    yield 'heimkehr-' + phase;
  }
}
