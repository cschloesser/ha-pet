// Haus-Signale: Mülltonne, Garderobe, Saugroboter, Haustür – lesen, zeigen, daran erinnern

import { rnd, pick, clamp } from '../logik/hilfen.js';
import { MEM_TONNE, MEM_TONNE2, pikaDay } from '../logik/tagesplan.js';
import { BOTE_FRONT_DY } from '../logik/haus-bote.js';
import { SIG, binPlan, binDone, binTap, wardrobePick, WARD_SAY, vacMode } from '../logik/signale.js';
import { SIG_BIN, SIG_VAC, SIG_WEAR } from '../grafik/signale.js';

// Garderobe: Breite je Stück (Anteil von H); die Stiefel-Grafik ist 26 × 20 (SIG_WEAR), die Sohle liegt bei 92 % der Höhe
const WEAR_W = { boots: 0.1, umbrella: 0.05, hat: 0.075, sunhat: 0.1 };
const BOOT_SOLE = (20 / 26) * 0.92;
// Breite der Gießkanne aus den Päckchen (Anteil von H), wie .gt-can in stil/paeckchen.js
const CAN_W = 0.085;
// Was der Bau links der Tür am Boden stehen hat und die Stiefel nicht verdecken sollen, je Areal in Bau-Einheiten
// [von, bis]: am Erdhügel der Fuß der Laterne (Pfad „M14.6 57 … 21.4 57Z“ in grafik/areale.js)
const WEAR_KEEP = { huegel: [[14.6, 21.4]] };

export class Signale {
  // Konfiguration `signals`: { waste: calendar.*, wardrobe: true, vacuum: vacuum.*, door: binary_sensor.*, window:
  // binary_sensor.* oder Liste (seit 0.40, karte/fenster.js) }. Alles ist
  // aus, solange nichts eingetragen ist. Was alle Geräte gleich zeigen sollen, folgt aus den Zuständen in HA; nur
  // „Tonne steht draußen“ steht im Tagesplan (Bits MEM_TONNE und MEM_TONNE2, siehe logik/signale.js).

  _sigCfg() {
    const s = this._cfg?.signals;
    return s && typeof s === 'object' && !Array.isArray(s) ? s : {};
  }

  // Bei jedem hass: nur, was sich geändert hat
  _hassSig(hass) {
    const c = this._sigCfg();
    const S = hass.states;
    this._sigDoorExpire();
    const w = c.waste ? S[c.waste] : undefined;
    if (w !== this._sigW) {
      this._sigW = w;
      this._sigBinSync();
    }
    if (c.wardrobe) this._sigFcSub(hass);
    else if (this._sigFcId) this._sigFcStop();
    const v = c.vacuum ? S[c.vacuum] : undefined;
    if (v !== this._sigV) {
      this._sigV = v;
      this._sigVacSync();
    }
    const d = c.door ? S[c.door] : undefined;
    if (d !== this._sigD) {
      const prev = this._sigD;
      this._sigD = d;
      // (nur von „zu“ aus: Kam der Kontakt einer offenen Tür nach einem Ausfall zurück, sagte er bis 0.49.2 noch
      // einmal „Hallo?“)
      if (d?.state === 'on' && prev?.state === 'off') this._sigDoorOpen(d);
    }
    this._winHass(hass);
  }

  _attachSig() {
    this._sigBinSync();
    this._sigWearSync();
    // (true: Fährt der Sauger, fährt er wieder an. _detachSig hat seinen Zeitgeber gelöscht, und der Modus ist
    // derselbe wie vorher: Bis 0.49.1 stand der Roboter nach dem Wiederkommen am Rand, bis sich etwas änderte.)
    this._sigVacSync(true);
    this._winAttach();
  }

  _detachSig() {
    this._sigFcStop();
    // Aus dem DOM entfernt läuft kein CSS mehr. Beim Wiedereinhängen gilt die inzwischen erreichte Wand.
    clearTimeout(this._sigVacT);
    this._winDetach();
  }

  _hiddenSig(hidden) {
    if (hidden) return this._sigVacPause();
    this._sigDoorExpire();
    this._sigVacSync(true);
  }

  _layoutSig() {
    this._sigBinSync(true);
    this._sigWearSync(true);
    this._sigVacSync(true);
    this._winLayoutSig();
  }

  _tickSig() {
    this._sigBinSync();
    this._sigWearSync();
    // Der Sauger meldet sich nicht: Seine Frist (SIG.vacDead) läuft ab, ohne dass HA etwas Neues schickt
    if (this._sigVac && this._sigVDead != null) this._sigVacSync();
    this._sigDoorExpire();
    this._winTick();
  }

  // Wach, zu sehen und nicht verreist: Dann erinnert er
  _sigAwake() {
    return !!this._g && !this._asleep && !this._fort && !this._urlaubOn() && !this._away();
  }

  // Zusatz-Aktionen für die Auswahl in _step
  _sigActs() {
    if (!this._sigAwake()) return [];
    const now = this._haNow();
    const acts = [];
    if (this._el.sigbin && now >= (this._sigBinAt || 0)) acts.push([6, 'sigBinNudge']);
    if (this._sigWearEls?.size && now >= (this._sigWearAt || 0)) acts.push([3, 'sigWear']);
    // (ohne Zustand fährt der Roboter noch eine Weile weiter, V.dead: Dann steigt er nicht auf und schiebt nicht an)
    const V = this._sigVac?.dead ? null : this._sigVac;
    if (V?.mode === 'drive' && !V.hold && now - (this._sigRideAt || 0) > SIG.rideGap) acts.push([4, 'sigRide']);
    if (V?.mode === 'stuck' && now - (this._sigPushAt || 0) > SIG.rideGap) acts.push([5, 'sigPush']);
    return acts;
  }

  // Bodenlinie vorn (wie die Haushaltsgeräte)
  _sigGround() {
    return this._g.gy + BOTE_FRONT_DY * this._H;
  }

  // ---------- Mülltonne ----------

  // Steht die Tonne heute da? → Abholung (binPlan) oder null. „Steht draußen“ von heute (MEM_TONNE) gilt immer, das
  // vom Vortag übernommene oder am Morgen der Abholung getippte (MEM_TONNE2) nur für die Tonne, die gestern schon
  // stand (binDone, dort die Wahrheitstafel).
  _sigBin() {
    const st = this._sigW;
    if (!st || this._urlaubOn()) return null;
    const now = this._haNow();
    const P = binPlan(st, now);
    if (!P || now < P.from) return null;
    return binDone(this._plan?.cute, pikaDay(P.from), pikaDay(P.at), MEM_TONNE | MEM_TONNE2) ? null : P;
  }

  _sigBinSync(relayout = false) {
    if (!this._el || !this._g) return;
    const P = this._sigBin();
    let el = this._el.sigbin;
    const H = this._H;
    if (P && !el) {
      el = document.createElement('div');
      el.className = 'sig-bin in';
      el.setAttribute('role', 'button');
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        this._sigBinOut();
      });
      this._keyTap(el);
      this._el.props.appendChild(el);
      this._el.sigbin = el;
      setTimeout(() => el.classList.remove('in'), 700);
      // Gerade aufgetaucht und jemand schaut zu: gleich hinhoppeln
      this._sigBinAt = this._haNow() + rnd(5000, 15000);
      relayout = true;
    } else if (!P && el) {
      this._el.sigbin = null;
      el.classList.add('out');
      setTimeout(() => el.remove(), 700);
      this._sigBinW = 0;
      this._boteLayout?.();
      return;
    }
    if (!el) return;
    if (el.dataset.k !== P.kind) {
      el.dataset.k = P.kind;
      el.innerHTML = SIG_BIN(P.color);
    }
    el.setAttribute('aria-label', `${P.name}: Tonne rausstellen (antippen, wenn sie draußen steht)`);
    el.title = `${P.name} · antippen, wenn sie draußen steht`;
    if (!relayout && el.style.width) return;
    const h = H * 0.2;
    const w = h * 0.75;
    const x = this._W - w - 0.02 * H;
    Object.assign(el.style, { width: `${w.toFixed(1)}px`, left: `${x.toFixed(1)}px`, top: `${(this._sigGround() - h * 0.97).toFixed(1)}px` });
    el._x = x + w / 2;
    // Die Haushaltsgeräte rücken nicht darunter
    this._sigBinW = w + 0.03 * H;
    this._boteLayout?.();
  }

  // Angetippt: steht draußen. Gilt auf allen Geräten (Tagesplan), bis zur Abholung. Am Vorabend merkt er sich
  // MEM_TONNE, am Morgen der Abholung MEM_TONNE2 (binTap): MEM_TONNE von heute gälte sonst am Nachmittag und, vom
  // nächsten Tag übernommen, am Morgen darauf für die Tonne des nächsten Tags.
  _sigBinOut() {
    const el = this._el?.sigbin;
    if (!el) return;
    const P = this._sigBin();
    // Die Abholung hat in diesen Sekunden begonnen (der nächste Takt räumt die Tonne weg): nichts mehr merken, es
    // gälte für die nächste Abholung
    if (!P) return void this._sigBinSync();
    const d = pikaDay(this._haNow());
    this._planOp({ t: 'mem', d, b: binTap(d, pikaDay(P.from)) });
    this._sigBinSync();
    if (this._sigAwake() && this._running) this._say(pick(['danke!', 'steht draußen!', 'super!']), 1300);
  }

  // Erinnern: hinhoppeln, die Tonne anstupsen, zum Betrachter schauen
  async _sigBinNudge() {
    const el = this._el.sigbin;
    const P = this._sigBin();
    this._sigBinAt = this._haNow() + rnd(...SIG.binNudge);
    if (!el || !P) return;
    const p = this._el.pika;
    await this._walkTo(el._x - this._g.pW * 0.75, 1.3);
    this._face(1);
    await this._wait(300);
    for (let i = 0; i < 2; i++) {
      el.classList.remove('boop');
      void el.offsetWidth;
      el.classList.add('boop');
      this._cls('hb-pat', 450, true);
      await this._wait(520);
    }
    this._face(-1);
    p.classList.add('calling');
    this._say(pick(['Tonne raus!', 'Müllabfuhr!', `${P.name}!`]), 1700);
    this._jump('hop1');
    try {
      await this._wait(1700);
    } finally {
      p.classList.remove('calling');
    }
  }

  // ---------- Garderobe ----------

  // Stündliche Vorhersage abonnieren (wie die Wetter-Karte von HA). Ohne Verbindung (Vorschau) bleibt _sigFc leer.
  // Bei jedem hass: _sigFcId ist die Entität, für die das Abo gilt, _sigFcUn das Abo (ein Promise: es steht oder die
  // Antwort steht noch aus), _sigFcT der Zeitgeber bis zum nächsten Versuch nach einer Ablehnung.
  // Die Karte führt das Abo selbst (resubscribe: false, siehe _sigFcTry): Mit der Verbindung ist es weg, und kommt
  // sie wieder (hass.connected, wie _wxConn in karte.js), abonniert sie neu. Abbestellt wird das alte dabei nicht:
  // Seine Kennung gilt auf der neuen Verbindung nicht mehr (home-assistant-js-websocket zählt dort wieder ab 1, bis
  // 9.7.1 konnte ein altes Abo so ein fremdes abbestellen).
  _sigFcSub(hass) {
    const id = this._cfg.weather_entity;
    if (this._sigFcId !== id) {
      this._sigFcStop();
      this._sigFcId = id;
    }
    const conn = hass.connected !== false && hass.connection?.connected !== false;
    const back = conn && this._sigFcConn === false;
    this._sigFcConn = conn;
    if (!conn) {
      this._sigFcUn = null;
      return;
    }
    // Wieder verbunden: sofort, und die Pausen beginnen von vorn. Sonst nur, wenn weder ein Abo noch ein Versuch läuft.
    if (back) this._sigFcN = 0;
    if (!this._sigFcUn && (back || !this._sigFcT)) this._sigFcTry();
  }

  // Ein Versuch. Lehnt HA ab (die Wetter-Entität ist beim Start von HA noch nicht geladen, die Integration lädt
  // neu), kommt der nächste nach SIG.fcRetry: nach 30 s, dann jedes Mal doppelt so spät, höchstens alle 30 Min.
  // Bis 0.43.0 blieb es bei dem einen Versuch, die Garderobe blieb bis zum Neuladen der Seite leer.
  // resubscribe: false: Sonst meldete die Bibliothek das Abo nach dem Wiederverbinden selbst wieder an. Scheitert
  // das (HA ist neu gestartet, das Wetter fehlt noch), erfährt es niemand, und die Vorhersage bliebe die alte.
  _sigFcTry() {
    clearTimeout(this._sigFcT);
    this._sigFcT = null;
    const id = this._sigFcId;
    const hass = this._hass;
    const conn = hass?.connection;
    if (!id || this._sigFcUn || typeof conn?.subscribeMessage !== 'function') return;
    // Getrennt wird nichts gesendet: Der Versuch kommt mit der Verbindung (_sigFcSub)
    if (hass.connected === false || conn.connected === false) return;
    let p = null;
    try {
      p = Promise.resolve(conn.subscribeMessage((m) => {
        if (this._sigFcUn !== p) return; // ein Abo von früher (abbestellt, getrennt)
        this._sigFc = Array.isArray(m?.forecast) ? m.forecast : [];
        this._sigWearSync();
      }, { type: 'weather/subscribe_forecast', forecast_type: 'hourly', entity_id: id }, { resubscribe: false }));
    } catch (e) {
      p = Promise.reject(e);
    }
    this._sigFcUn = p;
    p.then(() => {
      if (this._sigFcUn === p) this._sigFcN = 0;
    }, (e) => {
      console.debug('pika-pet-card: Vorhersage nicht abonnierbar', e);
      // Inzwischen abbestellt, getrennt oder neu abonniert: Diese Antwort geht niemanden mehr an
      if (this._sigFcUn !== p) return;
      this._sigFcUn = null;
      const n = this._sigFcN || 0;
      this._sigFcN = n + 1;
      this._sigFcT = setTimeout(() => this._sigFcTry(), Math.min(SIG.fcRetry[1], SIG.fcRetry[0] * 2 ** n));
    });
  }

  // Abbestellen (Garderobe aus, andere Wetter-Entität, Karte abgehängt), auch ein Abo, dessen Antwort noch aussteht.
  // Kein Versuch mehr.
  _sigFcStop() {
    const p = this._sigFcUn;
    this._sigFcUn = null;
    this._sigFcId = null;
    clearTimeout(this._sigFcT);
    this._sigFcT = null;
    this._sigFcN = 0;
    if (p) p.then((u) => typeof u === 'function' && u()).catch(() => {});
  }

  // Was heute an der Tür hängt (SIG.ward von bis), oder nichts
  _sigWearNow() {
    if (!this._sigCfg().wardrobe || this._urlaubOn()) return [];
    const now = this._haNow();
    const h = new Date(now).getHours();
    if (h < SIG.ward[0] || h >= SIG.ward[1]) return [];
    return wardrobePick(this._dbgForecast || this._sigFc, now);
  }

  _sigWearSync(relayout = false) {
    if (!this._el || !this._g) return;
    const want = this._sigWearNow();
    const E = (this._sigWearEls ??= new Map());
    for (const [k, el] of E) {
      if (want.includes(k)) continue;
      E.delete(k);
      el.classList.add('out');
      setTimeout(() => el.remove(), 700);
    }
    let fresh = false;
    for (const k of want) {
      if (E.has(k)) continue;
      const el = document.createElement('div');
      el.className = `sig-wear sig-${k} in${k === 'boots' ? '' : ' hang'}`;
      el.innerHTML = SIG_WEAR[k];
      this._el.gifts.appendChild(el);
      E.set(k, el);
      setTimeout(() => el.classList.remove('in'), 700);
      fresh = true;
    }
    if (fresh) this._sigWearAt = Math.min(this._sigWearAt || Infinity, this._haNow() + rnd(10000, 30000));
    // Die Stiefel weichen aus, wenn links der Tür etwas dazukommt oder verschwindet (Gießkanne, Festdeko): dann auch
    // ohne neue Größe neu hinstellen. Der Takt (_tickSig) und die Schätze (_giftDress) fragen hier nach.
    const boot = E.has('boots') ? this._sigBootSpot() : null;
    const bootSig = boot ? `${boot.left.toFixed(1)}:${boot.top.toFixed(1)}:${boot.w.toFixed(1)}` : '';
    const moved = bootSig !== (this._sigBootSig || '');
    this._sigBootSig = bootSig;
    if (!fresh && !relayout && !moved) return;
    // Plätze: Stiefel links neben der Tür am Boden, das andere hängt links oben am Türrahmen nebeneinander
    const { hole } = this._g;
    const H = this._H;
    let hx = hole.l - 0.01 * H;
    for (const k of ['boots', 'umbrella', 'hat', 'sunhat']) {
      const el = E.get(k);
      if (!el) continue;
      let w = H * WEAR_W[k];
      let left;
      let top;
      if (k === 'boots') {
        ({ left, top, w } = boot);
      } else {
        hx -= w;
        left = hx;
        top = hole.top + (hole.lip - hole.top) * 0.08;
        hx -= 0.01 * H;
      }
      Object.assign(el.style, { width: `${w.toFixed(1)}px`, left: `${left.toFixed(1)}px`, top: `${top.toFixed(1)}px` });
    }
  }

  // Platz der Gummistiefel (px) → { left, top, w }. Stammplatz: links an der Tür auf der Schwelle (rechte Kante knapp
  // im Türrahmen, Sohle auf hole.lip). Genau dort steht aber auch die Gießkanne aus den Päckchen (Mitte hole.l − 0,07 H,
  // 0,085 H breit; die Stiefel reichen von hole.l − 0,095 H bis hole.l + 0,005 H) und im Advent der Geburtstagskuchen
  // (Platz L in _festRender, bis hole.l − 0,145 H): Die Stiefel standen auf der Kanne.
  // Steht dort schon etwas, rücken sie links daneben, mit 0,005 H Abstand zur linken Kante des am weitesten links
  // stehenden Stücks, und stehen dann vor der Schwelle auf dem Boden (Sohle auf der Bodenlinie wie die Kanne). Rechts
  // der Kanne ist kein Platz: Dort ist der Eingang, in dem der Pika schläft. Links davon ist es eng: Die Kanne beginnt
  // bei hole.l − 0,1125 H, das sind an Felsbau, Geröllhalde und Baumstumpf 0,095 bis 0,114 H vom linken Rand (wenn der
  // Bau nicht nach rechts rückt). Am Erdhügel sind es 0,146 H, aber gleich links der Kanne steht dort die Laterne: Ihr
  // Fuß (WEAR_KEEP, Bau-Einheiten 14,6 bis 21,4, die Kanne beginnt bei 23,8) bleibt frei, die Stiefel stehen links
  // von ihr unter der Lampe, wo bis zum Rand 0,07 bis 0,10 H bleiben.
  // Passen die Stiefel (0,1 H) nicht ganz ins Bild (2 px Rand), werden sie wie die Festdeko bis auf 70 % kleiner;
  // reicht auch das nicht (schmale Karte, auf der der Bau nicht nach rechts rückt), ragen sie lieber ein, zwei Pixel
  // über den Bildrand, als etwas zu verdecken. An Baumstumpf, Felsbau und Geröllhalde stehen sie links der Kanne vor
  // den kleinen Pilzen bzw. vor einem Stein des Baus: Dort ist links davon kein Platz mehr.
  _sigBootSpot() {
    const { hole, gy, bur } = this._g;
    const H = this._H;
    const w0 = H * WEAR_W.boots;
    const r0 = hole.l + w0 * 0.05;
    // Was links der Tür am Boden steht: [linke Kante, rechte Kante]. Die Kanne zählt, solange sie zur Szene gehört
    // (_giftScene), auch während er mit ihr gießt (.away): Sonst sprängen die Stiefel hin und her.
    const blocks = [];
    if (this._gtEls?.has(6)) {
      const x = this._giftX(6);
      blocks.push([x - (H * CAN_W) / 2, x + (H * CAN_W) / 2]);
    }
    // Bodendeko mit festem Platz (wie in _boteLayout): Ostereier und Raketenstäbe sind verstreut und zählen nicht
    for (const [n, p] of Object.entries(this._festPos || {})) if (!/^(egg|stick)/.test(n)) blocks.push([p.l, p.l + p.w]);
    // … und was zum Bau gehört (am Stammplatz stört es nicht, erst wenn sie nach links rücken)
    for (const [a, b] of WEAR_KEEP[this._arealKey] || []) blocks.push([bur.l + a * bur.u, bur.l + b * bur.u]);
    let r = r0;
    for (let i = 0; i < blocks.length; i++) {
      const hit = blocks.filter(([a, b]) => a < r && b > r - w0);
      if (!hit.length) break;
      r = Math.min(...hit.map(([a]) => a)) - 0.005 * H;
    }
    if (r === r0) return { left: r0 - w0, top: hole.lip - w0 * BOOT_SOLE, w: w0 };
    const w = clamp(r - 2, w0 * 0.7, w0);
    return { left: r - w, top: gy + 1 - w * BOOT_SOLE, w };
  }


  // Probiert, was an der Tür hängt: hinhoppeln, eins hochhalten, sagen, was man heute braucht
  async _sigWear() {
    const E = this._sigWearEls;
    this._sigWearAt = this._haNow() + rnd(20, 40) * 6e4;
    if (!E?.size) return;
    const [k, el] = [...E][Math.floor(Math.random() * E.size)];
    const { hole, pW, pH, gy } = this._g;
    await this._walkTo(hole.l - pW * 0.2, 1.2);
    this._face(-1);
    await this._wait(400);
    const hold = document.createElement('div');
    hold.className = 'sig-hold';
    hold.innerHTML = SIG_WEAR[k];
    const w = this._H * 0.09;
    Object.assign(hold.style, { width: `${w.toFixed(1)}px`, left: `${(this._x - w / 2).toFixed(1)}px`, top: `${(gy - pH * 1.15 - w).toFixed(1)}px` });
    el.style.opacity = '0';
    this._el.fx.appendChild(hold);
    try {
      this._face(1);
      this._mimik('proud', 1600);
      this._say(pick(WARD_SAY[k]), 1800);
      this._jump('hop1');
      await this._wait(2200);
    } finally {
      hold.remove();
      el.style.opacity = '';
    }
  }

  // ---------- Saugroboter ----------

  // Zustand des Saugers → Roboter vorn auf der Wiese: fährt hin und her, fährt heim (aus dem Bild), steht, steckt fest.
  // Ohne Zustand (unavailable, unknown, die Entität fehlt) bleibt er zunächst, wie er war: Ein kurzer Ausfall (WLAN,
  // Neustart von HA) soll ihn nicht verschwinden und wieder aus der Station kommen lassen. Nach SIG.vacDead (15 Min)
  // ist er weg, wie die Geräte des Haus-Boten nach langem Ausfall neu gelesen werden: Bis 0.43.0 fuhr ein Roboter,
  // dessen Sauger mitten im Putzen ausfiel, bis zum Neuladen der Seite, und der Pika ritt weiter auf ihm. Die Frist
  // läuft ab dem Ausfall in HA (last_changed; fehlt die Entität, ab jetzt), nachgesehen wird im Takt (_tickSig).
  // Kommt ein echter Zustand, gilt wieder der.
  _sigVacSync(relayout = false) {
    if (!this._el || !this._g) return;
    const st = this._sigV;
    const dead = !st || ['unavailable', 'unknown'].includes(st.state);
    const now = this._haNow();
    this._sigVDead = dead ? this._sigVDead ?? Math.min(now, Date.parse(st?.last_changed) || now) : null;
    // (aus den Einstellungen entfernt: sofort weg. Bis 0.49.2 zählte das wie ein Ausfall, er fuhr noch 15 Minuten.)
    const lost = dead && (!this._sigCfg().vacuum || now - this._sigVDead >= SIG.vacDead);
    const mode = dead ? (lost ? null : this._sigVac?.mode ?? null) : vacMode(st.state);
    let V = this._sigVac;
    if (!mode) {
      if (V) {
        this._sigVac = null;
        clearTimeout(this._sigVacT);
        V.el.classList.add('out');
        setTimeout(() => V.el.remove(), 700);
        if (this._action === 'sigRide' || this._action === 'sigPush') this._interrupt();
      }
      return;
    }
    const H = this._H;
    const w = H * 0.17;
    const h = w * (18 / 44);
    if (!V) {
      const el = document.createElement('div');
      el.className = 'sig-vac';
      el.innerHTML = `<i>${SIG_VAC}</i>`;
      this._el.props.appendChild(el);
      // kommt von links aus der Station
      V = this._sigVac = { el, mode: null, x: -w, dir: 1, w, hold: false };
      this._sigVacPos(V, -w, 0);
      // (den Platz links außen einmal rechnen lassen: Ein Übergang beginnt nur von einem Stil, den der Browser schon
      // kennt. Bis 0.50.0 stand der Roboter beim ersten Erscheinen sofort am Ziel seiner ersten Fahrt und blieb dort,
      // bis sie rechnerisch zu Ende war.)
      void el.offsetWidth;
      relayout = true;
    }
    const versetzt = relayout && V.breite && (V.breite !== this._W || V.w !== w);
    if (versetzt) {
      // Wie beim Pika die sichtbare Stelle umrechnen, nicht das Ziel am alten Kartenrand.
      const mitte = (this._sigVacNow(V) + V.w / 2) * this._W / V.breite;
      this._sigVacPos(V, mitte - w / 2, 0);
    }
    V.breite = this._W;
    V.w = w;
    V.dead = dead;
    V.top = this._sigGround() - h * 0.95;
    V.el.style.width = `${w.toFixed(1)}px`;
    V.el.style.top = `${V.top.toFixed(1)}px`;
    if (versetzt) void V.el.offsetWidth; // die neue Ausgangsstelle vor dem Weiterfahren festhalten
    const changed = V.mode !== mode;
    V.mode = mode;
    if (this._ausflug && mode === 'stuck') this._interrupt();
    for (const m of ['drive', 'home', 'stop', 'stuck']) V.el.classList.toggle(m, m === mode);
    if (changed || relayout) {
      if (V.hold) this._interrupt(); // _sigRide gibt ihn an der jetzigen Stelle frei
      else this._sigVacMove();
    }
  }

  _sigVacPause() {
    clearTimeout(this._sigVacT);
    const V = this._sigVac;
    if (V) this._sigVacPos(V, V.mode === 'home' && !V.hold ? -V.w - 4 : this._sigVacNow(V), 0);
  }

  // Wo der Roboter gerade ist (mitten in einer Fahrt aus der Zeit gerechnet)
  _sigVacNow(V) {
    if (V.to == null || !V.ms) return V.x;
    const k = clamp((Date.now() - V.at) / V.ms, 0, 1);
    return V.from + (V.to - V.from) * k;
  }

  _sigVacPos(V, x, ms) {
    V.from = ms ? this._sigVacNow(V) : x;
    V.to = x;
    V.at = Date.now();
    V.ms = ms;
    V.x = x;
    // (über transform statt left: Der Browser legt die Szene dann nicht in jedem Bild neu aus, solange er fährt.
    // Gemessen bis 0.50.0: 139 statt 13 ms Rechenzeit je Sekunde.)
    V.el.style.transition = ms ? `transform ${(ms / 1000).toFixed(2)}s linear` : 'none';
    V.el.style.transform = `translateX(${x.toFixed(1)}px)`;
    V.el.classList.toggle('flip', V.dir < 0);
  }

  // Nächste Fahrt: hin und her zwischen Bau und Stein (gemächlich, ein Fünftel der Kartenhöhe je Sekunde), heim nach
  // links aus dem Bild, sonst stehen bleiben, wo er gerade ist
  _sigVacMove() {
    const V = this._sigVac;
    clearTimeout(this._sigVacT);
    if (!V || !this._g) return;
    const cur = this._sigVacNow(V);
    const speed = this._H * 0.2 / 1000;
    // Abgehängt (anderes Dashboard) fährt er nicht: Das Ende von _sigRide läuft erst nach _detachSig und stellte
    // bis 0.49.1 die Fahrt neu, die sich dann an der abgehängten Karte alle paar Sekunden wieder stellte, bis die
    // Seite neu lud. _attachSig fährt ihn wieder an.
    if (V.mode === 'drive' && !this._away() && this._attached) {
      const a = this._g.fMin * this._W * 0.5;
      const b = this._W - V.w - (this._sigBinW || 0) - 0.03 * this._H;
      let to = V.dir > 0 ? b : a;
      if (Math.abs(to - cur) < 4) {
        V.dir = -V.dir;
        to = V.dir > 0 ? b : a;
      }
      V.dir = to > cur ? 1 : -1;
      const ms = Math.abs(to - cur) / speed;
      this._sigVacPos(V, to, ms);
      // an der Wand kurz warten, dann umdrehen
      this._sigVacT = setTimeout(() => {
        V.dir = -V.dir;
        this._sigVacMove();
      }, ms + rnd(800, 2500));
    } else if (V.mode === 'home') {
      V.dir = -1;
      const to = -V.w - 4;
      this._sigVacPos(V, to, this._attached && !this._away() ? Math.abs(to - cur) / speed : 0);
    } else this._sigVacPos(V, cur, 0);
  }

  // Mitfahren: Der Roboter hält an, er hoppelt hin, springt auf, beide fahren ein Stück, er springt ab
  async _sigRide() {
    const V = this._sigVac;
    this._sigRideAt = this._haNow();
    if (!V || V.dead || V.mode !== 'drive') return;
    const p = this._el.pika;
    const { pW, gy } = this._g;
    V.hold = true;
    clearTimeout(this._sigVacT);
    let on = false;
    // Beim Anhalten der ganzen Karte kann noch vor dem finally ein neuer Weg beginnen.
    // _stop darf den Abstieg daher vorziehen. Die alte Fahrt gibt die Figur nur einmal frei.
    const absteigen = () => {
      if (this._sigAbstieg !== absteigen) return;
      this._sigAbstieg = null;
      // Unterbrochen, während er oben saß oder im Sprung war (_hopTo setzt die Höhe gleich beim Absprung, „on“ gilt
      // erst nach der Landung): auf den Boden, und zwar dort, wo er gerade wirklich ist. this._x ist während Fahrt
      // und Sprung schon das Ziel (_liveX liest die laufende Überblendung): Sonst spränge er ans Ende der Fahrt,
      // während der Roboter von seiner wirklichen Stelle weiterfährt. Blieb die Höhe stehen, stünde er mit depth
      // ein paar Pixel unter der Bodenlinie (die Scheibe liegt tiefer, _step kennt nur Höhen über null), ohne depth
      // schickte ihn _step mit hopDown von hier an den Fuß des Aussichtssteins.
      if (on || this._lift !== 0) {
        // Unter display:none bzw. nach dem Abhängen kennt der Browser nur noch das Ziel
        // der Überblendung. Auf der Scheibe ist der aktuelle Platz auch aus ihrer Uhr bekannt.
        const x = on && (this._away() || this.isConnected === false)
          ? this._sigVacNow(V) + V.w / 2 : this._liveX();
        this._reiter = false;
        this._lift = 0;
        this._setX(x, true);
      } else {
        this._reiter = false;
        this._pikaZ();
      }
      p.classList.remove('happy', 'reitet');
      V.hold = false;
      if (this._sigVac === V) this._sigVacMove();
    };
    this._sigAbstieg = absteigen;
    try {
      // Beim Einfahren ist die Scheibe noch halb außerhalb der Karte, an der rechten
      // Wand kann sie dichter wenden als der Pika landen. Erst bis zum Treffpunkt rollen.
      const mitte = this._sigVacNow(V) + V.w / 2;
      const vx = clamp(mitte, pW * 0.5, this._g.xR - pW * 0.05);
      const anfahrt = Math.abs(vx - mitte) / (this._H * 0.2 / 1000);
      if (anfahrt) V.dir = vx > mitte ? 1 : -1;
      this._sigVacPos(V, vx - V.w / 2, anfahrt);
      const side = this._x < vx ? -1 : 1;
      await this._walkTo(vx + side * pW * 0.7, 1.4);
      this._face(-side);
      const rest = anfahrt - (Date.now() - V.at);
      if (rest > 0) await this._wait(rest);
      this._say(pick(['hopp!', 'mitfahren!', 'oh!']), 1000);
      await this._wait(500);
      // Mit depth steht er vorn auf der Scheibe (Oberkante bei 7 von 18 der Grafik), vor dem Roboter und allem
      // anderen (_reiter, Rang reiter); ohne steht er wie bisher knapp über der Kuppel, hinter dem Roboter.
      this._reiter = !!this._cfg.depth;
      // Die Scheibe liegt auf dem vorderen Wiesenstreifen, unter der Bodenlinie: dann ist die Höhe negativ (er steht tiefer)
      await this._hopTo(vx, this._reiter ? gy - (V.top + V.w * (18 / 44) * (7 / 18)) : Math.max(0, gy - V.top) + this._H * 0.02);
      on = true;
      if (this._reiter) p.classList.add('reitet');
      this._say(pick(['juhu!', 'wiii!', 'brumm brumm!']), 1600);
      const to = vx < this._W / 2 ? this._W * 0.7 : this._W * 0.3;
      const ms = Math.abs(to - vx) / (this._H * 0.2 / 1000);
      V.dir = to > vx ? 1 : -1;
      this._face(V.dir);
      this._sigVacPos(V, to - V.w / 2, ms);
      p.style.transition = `transform ${(ms / 1000).toFixed(2)}s linear`;
      this._setX(to);
      p.classList.add('happy');
      await this._wait(ms);
      p.classList.remove('happy', 'reitet');
      this._bubbleRefit();
      await this._hopTo(to + V.dir * pW * 0.8, 0);
      on = false;
      // unten angekommen: zurück auf die Bühne der Bodenlinie
      this._reiter = false;
      this._pikaZ();
      this._say(pick(['nochmal!', 'lustig!', 'hihi']), 1200);
      await this._wait(900);
    } finally {
      absteigen();
    }
  }

  // Steckt fest: hinhoppeln und anschieben
  async _sigPush() {
    const V = this._sigVac;
    this._sigPushAt = this._haNow();
    if (!V || V.dead || V.mode !== 'stuck') return;
    const vx = V.x + V.w / 2;
    const side = this._x < vx ? -1 : 1;
    await this._walkTo(vx + side * this._g.pW * 0.6, 1.3);
    this._face(-side);
    for (let i = 0; i < 3; i++) {
      this._cls('hb-pat', 450, true);
      await this._wait(550);
    }
    this._say(pick(['hau ruck!', 'steckt fest!', 'na komm!']), 1500);
    await this._wait(1500);
  }

  // ---------- Haustür ----------

  // Die Haustür ging auf: Ohren spitzen, zum Bildrand schauen. Schläft er, zuckt nur ein Ohr. Höchstens alle
  // SIG.doorGap, nur bei einem frischen Öffnen, nicht im Urlaub.
  _sigDoorOpen(d) {
    const now = this._haNow();
    const t = Date.parse(d.last_changed) || now;
    if (this._urlaubOn() || this._fort || !this._g || now - t > SIG.doorFresh || now - (this._sigDoorAt || 0) < SIG.doorGap) return;
    this._sigDoorAt = now;
    if (this._away()) return;
    if (this._asleep) return void this._cls('stw', 550, true);
    if (this._running && !this._next && (this._ausflug || ['idle', 'look', 'wander', 'groom', 'squeak', 'curious', 'nibble', 'lookout'].includes(this._action))) {
      this._next = 'sigDoor';
      this._sigDoorDue = Date.now();
      this._interrupt();
    }
  }

  // Die Reaktion auf die Tür gilt nur gleich danach (SIG.doorTtl, wie TOUCH_TTL bei Berührungen): Geht _step
  // stattdessen schlafen oder Kaffee holen, bliebe _next sonst liegen, er riefe am nächsten Morgen „Hallo?“, und bis
  // dahin hielte es alles auf, was auf ein freies _next wartet (Haus-Bote, Kaffee, Päckchen, Fenster). Aufgeräumt
  // wird bei jedem hass, im Takt und beim Sichtbarwerden; _sigDoor prüft es selbst noch einmal.
  _sigDoorExpire() {
    const due = this._sigDoorDue;
    if (!due) return;
    // (kam etwas anderes in _next, etwa eine Berührung, gehört der Zeitstempel zu nichts mehr)
    if (this._next !== 'sigDoor') this._sigDoorDue = 0;
    else if (Math.abs(Date.now() - due) > SIG.doorTtl) {
      this._next = null;
      this._sigDoorDue = 0;
    }
  }

  async _sigDoor() {
    // Zu spät drangekommen: nichts mehr. Ohne Zeitstempel (Vorschau, _next von Hand) immer.
    const due = this._sigDoorDue;
    this._sigDoorDue = 0;
    if (due && Math.abs(Date.now() - due) > SIG.doorTtl) return;
    const p = this._el.pika;
    this._face(-1);
    this._cls('stw', 550, true);
    p.classList.add('look-f');
    this._say(pick(['Hallo?', '!', 'wer kommt da?']), 1500);
    try {
      await this._wait(1600);
      if (Math.random() < 0.5) {
        await this._walkTo(this._x - this._g.pW * 0.6, 1.2);
        await this._wait(700);
      }
    } finally {
      p.classList.remove('look-f');
    }
  }
}
