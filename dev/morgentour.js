// Nur preview.html?tour. Die vorhandenen Karten, Uhr, Knöpfe und die simulierten
// Helfer bleiben dieselben. Die Vorführung kommt nie ins Bündel der Karte.
const icon = (inhalt) => `<svg viewBox="0 0 64 52" fill="none" stroke="#58402f" stroke-width="2"
  stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${inhalt}</svg>`;

const piktogramme = {
  pika: icon(`
    <circle cx="18" cy="17" r="10" fill="#d2af8d"/><circle cx="46" cy="17" r="10" fill="#d2af8d"/>
    <circle cx="18" cy="17" r="6" fill="#e9ab9a" stroke="none"/><circle cx="46" cy="17" r="6" fill="#e9ab9a" stroke="none"/>
    <path d="M7 33C7 17 20 11 32 11S57 18 57 33C57 45 45 48 32 48S7 45 7 33Z" fill="#b68e6a" stroke-width="2.6"/>
    <ellipse cx="32" cy="37" rx="11" ry="7" fill="#f3e7d6" stroke="none"/>
    <path d="M21 27v2M43 27v2" stroke="#402e24" stroke-width="5.5"/>
    <path d="M20 26.8h.1M42 26.8h.1" stroke="#fff"/>
    <path d="M32 36l-2 -2h4Z M28 38q2 2 4 0q2 2 4 0" stroke-width="1.5"/>
    <path d="M14 34h4M46 34h4" stroke="#ef9b8d" stroke-width="3.5"/>
    <path d="M32 11Q30 2 44 3Q40 12 32 11" fill="#92b662" stroke-width="1.6"/>`),
  stein: icon(`
    <path d="M11 41Q5 36 7 27T21 15Q49 11 52 24L57 36L52 41Z" fill="#a5afa9"/>
    <path d="M11 26Q11 19 29 18" stroke="#e0e2d9" stroke-width="3"/>
    <path d="M34 22l4 6-2 5M48 38l4-7" stroke="#78827d"/>
    <path d="M14 40L9 32M15 39L15 25M15 39L22 30M44 41L50 35M45 42L42 34" stroke="#628547" stroke-width="2.8"/>
    <path d="M8 43Q14 39 22 42H55" stroke="#89a866" stroke-width="3"/>
    <circle cx="16" cy="25" r="4.3" fill="#f3c866" stroke-width="1.4"/>
    <path d="M22 42l2-5 5-2 5 7Z" fill="#bcc3be" stroke-width="1.5"/>`),
  igel: icon(`
    <path d="M16 38Q8 31 16 24L16 17L22 19L25 12L30 16L36 9L40 15L48 13L49 18L56 19L54 25L60 30L56 34L59 38Q46 45 22 42Z" fill="#896245"/>
    <path d="M7 32Q14 17 25 22Q32 24 31 31Q39 39 52 39Q47 47 28 44L21 42Q11 42 7 32Z" fill="#ebcfab"/>
    <path d="M35 21l3-2M43 25l4-3M35 29l3-2M49 32l4-3" stroke="#d7a674" stroke-width="2.7"/>
    <circle cx="19" cy="30" r="2" fill="#382922" stroke="none"/><circle cx="7" cy="32" r="3.2" fill="#483323" stroke="none"/>
    <path d="M28 17Q30 3 48 4Q42 18 28 17Z" fill="#edb452" stroke-width="1.6"/>
    <path d="M22 20L40 9M36 12L40 13" stroke-width="1.2"/>`),
  regen: icon(`
    <circle cx="32" cy="26" r="22" fill="#ba8357"/><circle cx="32" cy="26" r="18" fill="#a4cfe0"/>
    <path d="M17 25Q18 15 28 12" stroke="#d8eff7" stroke-width="3"/>
    <path d="M38 14Q46 25 38 25Q30 25 38 14Z M26 23Q36 37 26 37Q16 37 26 23Z" stroke="#587887" fill="#f1faf9" stroke-width="1.5"/>
    <path d="M37 33l5-4" stroke="#d8eff7" stroke-width="2.5"/>`),
  bach: icon(`
    <path d="M30 7V35" stroke-width="3"/><path d="M34 10l15 19H34Z" fill="#fffdf3"/>
    <path d="M29 5L17 9L29 13Z" fill="#d3684f"/>
    <path d="M11 33H54Q50 44 43 44H21Q14 42 11 33Z" fill="#d4a369"/>
    <path d="M16 37H49" stroke="#79a3c7" stroke-width="3"/>
    <path d="M6 44q6 4 13 0t13 0t13 0t13 0" stroke="#60a6b0" stroke-width="3"/>`),
};

const grundszenen = {
  stein: ['Pika hinter den Stein', 'Erst die Augen, dann das Ohr. Schau auf die Pfoten, wenn Pika um den Stein herumläuft.', 11000],
  igel: ['Igel aus dem Buch', 'Wenn beide schnuppern, tipp auf einer Karte auf den Igel. Auf der anderen fällt das Blatt von selbst.', 42000],
  regen: ['Tropfen am Fenster', 'Pika folgt dem langsameren Tropfen. Klopf an die runde Scheibe, solange du noch zwei Tropfen siehst.', 25000],
  bach: ['Mit dem Holzboot zum Bach', 'Pika holt sein Boot. Tipp aufs Wasser, sobald es schwimmt, und schau, wie die Welle es schaukeln lässt.', 42000],
  wald: ['Mit dem Specht im Wald', 'Wenn Pika die Ohren spitzt, tipp auf einer Karte an den Stamm. Wer bringt wem den neuen Takt bei?'],
  waldsee: ['Das Spiegelbild im Waldsee', 'Tipp beim Winken auf ein Spiegelbild. Auf der anderen Karte gibt es Grimassen. Schau auch nach „Bis bald!“ noch auf den See.'],
  schirm: ['Unter dem Blatt', 'Achte am rechten Rand auf die Blattspitze. Beim Wenden kommt der Stiel zwischen den Ohren zum Vorschein.'],
  winter: ['Duett im Schnee', 'Wenn die ersten Töne in der kalten Luft stehen, bitte das Rotkehlchen mit einem Tipp um eine Zugabe.'],
  hallo: ['Wiedersehen', 'Pika schaut über den Kartenrand. Streichle ihn, wenn er ganz nah ist.'],
  fangen: ['Fangen', 'Beim Kreuzen laufen die beiden auf getrennten Spuren. Wenn es eng wird, wechseln sie die Rollen.'],
  reiten: ['Mitfahren vorn', 'Schau beim Aufsteigen auf die Pfoten. Pika sitzt auf dem fahrenden Sauger vor dem Gras und den Blumen.'],
  heu: ['Pika hinter das Heu', 'Am Felsen führt der Weg hinter den Heuhaufen. Probier, was beim Tippen auf die Halme passiert.'],
  spaet: ['Igel schon da', 'Ein später Einstieg in denselben Besuch. Der Igel sitzt schon im Gras.'],
  lesen: ['Igel beim Lesen', 'Pika liest noch. Puste das Blatt mit einem Tipp auf den Igel weg und schau, wo es diesmal landet.'],
  werk: ['Holzboot zeigen', 'In der Werkstatt baut Pika das Boot für den Bach. Halte den Blick auf seiner Pfote, wenn er es ans Licht hebt.'],
  topf: ['Am Herd', 'Er pflückt die Zutaten, rührt um und kostet die Suppe. Auch beim Streicheln bleibt die Pfote am Griff.'],
  bett: ['Lesen im Bett', 'Achte beim Sprung auf die Bettdecke. Gleich danach schlägt Pika das Buch mit dem Igel auf.'],
  besuch: ['Kirby zu Besuch', 'Kirby wartet an der Tür, bis Pika ihm Platz macht. Auch auf der schmalen Karte bleibt sein Gesicht zu sehen.'],
};
const tour = ['stein', 'igel', 'regen', 'bach'];
const ausloeser = {
  stein: '[data-tief="stein"]', igel: '[data-igel="abend"]', regen: '#regenscheibe', bach: '#holzboot', wald: '#wald', waldsee: '#waldsee',
  schirm: '[data-tief="stein"]', winter: '#winterlied', hallo: '[data-cute="wieder"]', fangen: '[data-tief="fangen"]', heu: '[data-tief="heu"]',
  spaet: '[data-igel="spaet"]', lesen: '[data-igel="lesen"]', werk: '[data-hob="craft"]',
  topf: '[data-hob="cook"]', bett: '[data-hob="bedread"]', besuch: '[data-frdrin="kirby"]',
};
const klick = (sel) => document.querySelector(sel).click();

export function morgentour(karten, wetter) {
  const feld = document.querySelector('.wrap');
  // Dieselben Titel, Hinweise und Direktlinks wie in der Vorschau. „Verkehrte Welt“ steht dort ganz vorn.
  const seeVarianten = {};
  for (const b of document.querySelectorAll('#bar-waldsee button:enabled')) {
    const hilfe = document.getElementById(b.getAttribute('aria-describedby'));
    seeVarianten[b.id] = [b.textContent, hilfe.textContent];
  }
  const szenen = { ...seeVarianten, ...grundszenen };
  for (const b of document.querySelectorAll('#briefkasten:enabled, #schatz:enabled')) {
    szenen[b.id] = [b.textContent, document.getElementById(b.getAttribute('aria-describedby')).textContent];
    ausloeser[b.id] = '#' + b.id;
  }
  const amSee = (k) => k === 'waldsee' || Object.hasOwn(seeVarianten, k);
  const knopf = (k) => `<button data-szene="${k}" aria-pressed="false">${piktogramme[k] || ''}<span>${szenen[k][0]}</span></button>`;
  document.title = 'Pika · Morgentour';
  feld.insertAdjacentHTML('beforebegin', `
    <header>
      <div class="signet">${piktogramme.pika}<strong>Pika</strong><span>Morgentour</span></div>
      <nav aria-label="Vorschau"><a href="areale.html">Vier Areale</a><a href="preview.html">Alle Knöpfe <span aria-hidden="true">↗</span></a></nav>
    </header>
    <div class="auftakt">
      <div aria-live="polite" aria-atomic="true"><h1 id="ort"></h1><p id="hinweis"></p></div>
      <button id="runde" aria-pressed="false">
        <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 3Q4 1 6 2L16 8Q18 9 16 10L6 16Q4 17 4 15Z"/></svg>
        <span>Tour starten</span><small>2 min</small>
      </button>
    </div>
    <div class="stationen" role="group" aria-label="Vier Stationen der Tour">${tour.map(knopf).join('')}</div>
  `);
  feld.insertAdjacentHTML('afterend', `
    <section class="mehr">
      <h2>Weitere Szenen</h2>
      <div>${Object.keys(szenen).filter((k) => !tour.includes(k)).map(knopf).join('')}</div>
    </section>
    <footer><span>Ein Klick auf eine Szene startet sie neu.</span><span>Lokale Vorschau mit simulierten Daten</span></footer>
  `);
  const knoepfe = [...document.querySelectorAll('[data-szene]')];
  const runde = document.getElementById('runde');
  const titel = document.getElementById('ort');
  const hinweis = document.getElementById('hinweis');
  const namen = ['Große Karte', 'Kleine Karte'];
  const mass = new ResizeObserver(() => karten.forEach((c, i) => {
    const platz = c.parentElement;
    platz.dataset.mass = namen[i] + '  ·  ' + platz.clientWidth + ' × ' + platz.clientHeight;
  }));
  for (const c of karten) mass.observe(c.parentElement);

  let timer, sauger, automatisch = false, wartet = false;
  function lauf(an) {
    clearTimeout(timer);
    automatisch = an;
    if (!an) {
      runde.querySelector('small').textContent = '2 min';
      if (wartet) hinweis.textContent = 'Wähle die nächste Szene, wenn Pika bereit ist.';
      wartet = false;
    }
    runde.setAttribute('aria-pressed', String(an));
    runde.querySelector('span').textContent = an ? 'Tour stoppen' : 'Tour starten';
    runde.querySelector('path').setAttribute('d', an ? 'M3 3h12v12H3Z' : 'M4 3Q4 1 6 2L16 8Q18 9 16 10L6 16Q4 17 4 15Z');
  }

  // Freie Minute vor dem nächsten Besuch. Die beiden Karten laufen in ihrem
  // eigenen Takt, ohne dass gerade zufällig eine andere Beschäftigung anfängt.
  function bereit(k) {
    clearTimeout(sauger);
    klick('[data-sun="180,28,0"]');
    klick('[data-sig="vac-docked"]');
    const areal = k === 'heu' ? 'fels' : 'huegel';
    if (karten.some((c) => c._arealKey !== areal)) klick(`[data-areal="${areal}"]`);
    for (const c of karten) {
      c._stop();
      // Die Navigation kann die Scrollleiste einblenden. Die erste Bewegung
      // braucht die neue Breite schon vor der nächsten ResizeObserver-Meldung.
      c._layout();
      c._stopCritters();
      c._friendStop();
      c._diaryClose();
      c._next = c._dbgSee = c._dbgLied = c._dbgIgel = c._igelMerk = c._dbgSnow = c._dbgWeather = null;
      c._dbgPlanMs = c._dbgShiftMs = Date.parse('2026-07-19T11:26:30Z') - c._haNow();
      c._greetDue = false;
      c._critLast = {};
      c._wxLog = [];
      c._dbgWerk = k === 'werk' ? 'boot' : null;
      c._laneNext = c._laneX = null;
      clearTimeout(c._sayT);
      c._bubble(c._el.say, false);
      c._sleepNow(false);
      c._face(1, true);
      c._setX(k === 'stein' ? c._g.rock.cx : k === 'schirm' ? c._g.xR : c._W * .52, true);
      // Zusatzweg und Kurzfassung sind nur für diesen Durchlauf der Vorschau.
      delete c._wander;
      delete c._slotFor;
      if (k === 'stein' || k === 'schirm') {
        const hin = c._wander;
        c._wander = async function () {
          delete this._wander;
          await hin.call(this);
          await this._walkTo(this._g.rock.cx);
        };
      }
      if (k === 'werk') {
        const fenster = c._slotFor;
        c._slotFor = function (name) {
          const s = fenster.call(this, name);
          if (name === 'craft') {
            s.end = s.start + 23500;
            delete this._slotFor;
          }
          return s;
        };
      }
    }
    // Am See stellt der Vorschauknopf das ruhige Wetter für das Spiegelbild ein.
    if (!amSee(k)) {
      wetter([[k === 'schirm' ? 'rainy' : 'partlycloudy', 60, { temperature: 18, cloud_coverage: 32, wind_speed: 9 }]]);
    }
    if (['werk', 'bett', 'besuch'].includes(k)) klick('[data-tief="daemmerung"]');
  }

  function zeig(k, begruessung = false, seit = performance.now()) {
    if (!karten.every((c) => c._g)) {
      timer = setTimeout(() => zeig(k, begruessung), 80);
      return;
    }
    const [name, tipp, dauer] = szenen[k];
    const nr = tour.indexOf(k);
    // Futter und Päckchen gehören beiden Karten. Nach dem Aufessen bzw.
    // Auspacken gemeinsam beginnen, auch beim automatischen Stationswechsel.
    const frei = karten.every((c) => !c._running || c._away()
      || (!c._foods.length && !c._gb && !['eatFood', 'giftOpen'].includes(c._action)));
    if (!begruessung && !frei) {
      if (!wartet) {
        clearTimeout(sauger);
        wartet = true;
        titel.textContent = karten.some((c) => c._gb) ? 'Erst das Päckchen' : 'Pika isst noch';
        hinweis.textContent = `Danach startet „${name}“ auf beiden Karten.`;
        for (const b of knoepfe) b.setAttribute('aria-pressed', String(b.dataset.szene === k));
      }
      if (performance.now() - seit < 60000) timer = setTimeout(() => zeig(k, false, seit), 400);
      else lauf(false);
      return;
    }
    wartet = false;
    titel.textContent = begruessung ? 'Guten Morgen, Pika!' : name;
    hinweis.textContent = begruessung
      ? 'Vier Stationen in zwei Minuten. Probier auf einer Karte aus, was ein Tipp verändert, und schau auf der anderen einfach zu.'
      : tipp + (amSee(k) ? ' ' + document.getElementById('spieltasten').textContent : '');
    for (const b of knoepfe) b.setAttribute('aria-pressed', String(!begruessung && b.dataset.szene === k));
    runde.querySelector('small').textContent = automatisch ? `${nr + 1} / 4` : '2 min';
    const ort = feld.getBoundingClientRect();
    // Im Hochformat stehen die Karten untereinander. Passen beide ins Bild,
    // soll auch die untere von Anfang an mitspielen.
    const unten = ort.height <= innerHeight ? ort.bottom : ort.top + 180;
    if (!begruessung && (ort.top < 0 || unten > innerHeight)) feld.scrollIntoView({ block: 'center' });
    // Nach dem Scrollen zuerst das Sichtbarkeitssignal beider Karten abwarten.
    // Sonst begrüßt eine noch, während die andere schon die Szene zeigt.
    if (!document.hidden && performance.now() - seit < 900 && karten.some((c) => {
      const r = c.getBoundingClientRect();
      return r.top < innerHeight && r.bottom > 0 && c._away();
    })) {
      timer = setTimeout(() => zeig(k, begruessung, seit), 70);
      return;
    }
    bereit(k);
    if (k === 'reiten') {
      klick('[data-sig="vac-cleaning"]');
      sauger = setTimeout(() => {
        for (const c of karten) c._sigRideAt = 0;
        klick('[data-sig="vac-ride"]');
      }, 400);
    } else klick(Object.hasOwn(seeVarianten, k) ? '#' + k : ausloeser[k]);
    for (const c of karten) {
      c._startCritters();
      c._friendPlan();
      c._start();
    }
    if (automatisch) timer = setTimeout(() => {
      if (nr + 1 < tour.length) zeig(tour[nr + 1]);
      else {
        lauf(false);
        hinweis.textContent = 'Wieder zu Hause. Jede Station lässt sich einzeln wiederholen.';
      }
    }, dauer);
  }

  for (const b of knoepfe) b.addEventListener('click', () => {
    lauf(false);
    zeig(b.dataset.szene);
  });
  runde.addEventListener('click', () => {
    lauf(!automatisch);
    if (automatisch) zeig(tour[0]);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (automatisch || wartet)) lauf(false);
  });
  const start = new URLSearchParams(location.search).get('tour') ?? location.hash.slice(1);
  if (start === 'runde') lauf(true);
  if (automatisch) zeig(tour[0]);
  else if (Object.hasOwn(szenen, start)) zeig(start);
  else zeig('hallo', true);
}
