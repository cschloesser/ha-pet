import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Flugzeuge } from '../src/karte/flugzeuge.js';
import { PLANE_OLD, PLANE_STEP } from '../src/logik/flugzeuge.js';

// Nur DOM und Uhr ersetzen. Meldungen, Platzvergabe, Ausaltern und der zweite
// Durchlauf beim Einblenden laufen durch die Methoden der Karte.
function himmel(t, radius = 15) {
  let jetzt = Date.UTC(2026, 11, 25, 12);
  t.mock.method(Date, 'now', () => jetzt);
  const teil = () => ({
    style: { setProperty(k, v) { this[k] = v; } },
    classList: { toggle(k, an) { this[k] = an; } },
    setAttribute() {}, remove() {},
  });
  const c = Object.assign(new Flugzeuge(), {
    _hass: { config: { latitude: 0, longitude: 0 } }, _clockOff: 0,
    _cfg: { max_flights: 1, flight_radius: radius }, _planes: new Map(), _el: { planes: {} },
    _W: 500, _H: 300, _Hs: 300, _g: {}, _wx: {}, _attached: true,
    _away: () => false, _viewN: () => false, _noticeCritter() {},
    _planeLoop() { this._planeTick(); },
    _newPlane(id, f) {
      const p = { id, f, fresh: true, size: 1, el: teil(), tag: teil(), hit: teil(), s: { ...teil(), firstElementChild: teil() } };
      this._planes.set(id, p);
      return p;
    },
  });
  return {
    melden(flights, alter = 0) {
      c._readFlights({ last_updated: new Date(jetzt - alter * 1000).toISOString(), attributes: { flights } });
    },
    vor(s) { jetzt += 1000 * s; c._planeTick(); },
    flug: () => c._planes.get('A'),
    sichtbar: (id = 'A') => !!c._planes.get(id)?.el.classList.on,
  };
}

const jet = { id: 'A', latitude: 0, longitude: 0, altitude: 32000, ground_speed: 140, heading: 90 };
const amRand = { ...jet, latitude: 13.6 / 110.57, ground_speed: 470, heading: 0 };

test('Eine kurz vor dem Ablauf eingelesene Position blitzt nicht auf', t => {
  const h = himmel(t);
  h.melden([jet], PLANE_OLD - 1);
  assert.equal(h.sichtbar(), false);
  h.vor(2);
  h.melden([jet]);
  assert.equal(h.sichtbar(), false);
  h.melden([{ ...jet, longitude: 0.02 }]);
  assert.equal(h.sichtbar(), true);
});

test('Ein Flieger kurz vor dem Ausflug erscheint auch bei wiederholter Meldung nicht', t => {
  const h = himmel(t);
  h.melden([amRand]);
  assert.equal(h.sichtbar(), false);
  h.vor(0.8);
  h.melden([amRand]);
  assert.equal(h.sichtbar(), false);
});

test('Ein einfliegender Jet erhält den freien Platz vor dem etwas näheren Ausflieger', t => {
  const h = himmel(t);
  h.melden([amRand, { ...amRand, id: 'B', latitude: 13.61 / 110.57, heading: 180 }]);
  assert.equal(h.sichtbar('B'), true);
  h.vor(PLANE_STEP);
  assert.equal(h.sichtbar('B'), true);
});

test('Auch bei einem Kilometer Radius bleibt ein schneller Durchflug möglich', t => {
  const h = himmel(t, 1);
  h.melden([{ ...amRand, latitude: -0.9 / 110.57 }]);
  assert.equal(h.sichtbar(), true);
});

test('Eine verspätete Meldung zählt am hochgerechneten Ort, ein sichtbarer Abflug gleitet weiter', t => {
  const abflug = { ...amRand, latitude: 11 / 110.57 };
  const spaet = himmel(t);
  spaet.melden([abflug], 10);
  assert.equal(spaet.sichtbar(), false);
  const live = himmel(t);
  live.melden([abflug]);
  const vorher = live.flug();
  live.vor(10);
  live.melden([amRand]);
  assert.equal(live.flug(), vorher);
  assert.equal(live.sichtbar(), true);
  live.vor(PLANE_STEP);
  assert.equal(live.sichtbar(), false);
});

test('Eine leere Meldung holt eine ausgealterte Position nicht zurück, eine neue Position schon', t => {
  const h = himmel(t);
  h.melden([jet]);
  assert.equal(h.sichtbar(), true);
  h.vor(PLANE_OLD + PLANE_STEP);
  h.vor(PLANE_STEP);
  assert.equal(h.flug(), undefined);
  h.melden([]);
  h.vor(10);
  h.melden([jet]);
  assert.equal(h.sichtbar(), false);
  h.melden([{ ...jet, longitude: 0.06 }]);
  assert.equal(h.sichtbar(), true);
});

test('Ein verfolgter Jet fliegt bei wiederholter Position weiter und behält seinen Platz', t => {
  const h = himmel(t);
  h.melden([jet]);
  const p = h.flug();
  const x = p.x;
  h.vor(15);
  h.melden([jet]);
  assert.ok(p.x < x);
  h.vor(15);
  h.melden([{ ...jet, longitude: 0.02 }]);
  assert.equal(h.flug(), p);
  assert.equal(h.sichtbar(), true);
});

test('Nach dem letzten Weiterflug kommt eine alte Position auch nach Meldeausfall nicht zurück', t => {
  const h = himmel(t);
  h.melden([jet]);
  h.vor(20);
  h.melden([]);
  h.vor(50);
  h.vor(PLANE_STEP);
  assert.equal(h.flug(), undefined);
  h.melden([jet]);
  assert.equal(h.sichtbar(), false);
  h.vor(PLANE_OLD + 1);
  h.melden([]);
  h.melden([jet]);
  assert.equal(h.sichtbar(), true, 'nach langer Abwesenheit ist die Kennung wieder frei');
});

test('Ein schwebender Hubschrauber bleibt bei frischen Meldungen sichtbar', t => {
  const h = himmel(t);
  const heli = { ...jet, aircraft_model: 'Robinson', altitude: 900, ground_speed: 0 };
  h.melden([heli]);
  for (let i = 0; i < 4; i++) {
    h.vor(30);
    h.melden([heli]);
    assert.equal(h.sichtbar(), true);
  }
});
