// Der Bau von innen (seit 0.51): Grafik des Raums in Raum-Einheiten (RU je Größeneinheit, siehe src/logik/stube.js).
// roomBack: alles hinter dem Pika (Erde, Höhle, Tür, Haken, Ofen, Werkbank, Fenster, Bett), roomFront: was vor ihm
// liegt (Bettdecke und Fußende, Werkzeug in der Pfote, Lampenschein). Die Möbel sind auf eine Bodenlinie von 218
// gezeichnet und stehen um DY tiefer (Bodenlinie des Pikas: ROOM_GY).

import { OUT } from './pika.js';
import { DREAM } from './momente.js';
import { GIFT_ITEMS } from './paeckchen.js';
import { A2_ITEMS } from './album2.js';
import { ST_MARMELADE } from './stube-marmelade.js';
import { RU, ROOM_GY, ROOM_SHELF_W } from '../logik/stube.js';

const O = OUT;
const DY = Math.round(ROOM_GY - 218);
const r1 = (v) => Math.round(v * 10) / 10;

// Höhle: Umriss in Möbel-Koordinaten (vor DY)
const hoehle = (Wu) => `M12 224 V100 Q12 54 58 54 H${Wu - 58} Q${Wu - 12} 54 ${Wu - 12} 100 V224Z`;

const tuer = (cx) => `
  <path d="M${r1(cx - 26)} 216 V182 A26 26 0 0 1 ${r1(cx + 26)} 182 V216Z" fill="url(#st-tun)"/>
  <path d="M${r1(cx - 27)} 218 V182 A27 27 0 0 1 ${r1(cx + 27)} 182 V218" fill="none" stroke="#5e3d26" stroke-width="8"/>
  <path d="M${r1(cx - 27)} 218 V182 A27 27 0 0 1 ${r1(cx + 27)} 182 V218" fill="none" stroke="#9a6a45" stroke-width="5.4"/>
  <ellipse cx="${r1(cx)}" cy="219" rx="30" ry="4.5" fill="#8d9b62" stroke="${O}" stroke-width="1.1"/>`;

// Fernseher auf einem Brett über der Tür (seit er im Raum fernsieht): Holzkasten mit Bildschirm (.st-tvbild, aus:
// dunkel; an: Farbe --tvc, die _tvOn wechselt), zwei Knöpfen und Antenne
const fernseher = ([cx, cy]) => `<g transform="translate(${r1(cx)} ${cy})">
  <path d="M-22 17 l-4 7 M22 17 l4 7" stroke="${O}" stroke-width="2" stroke-linecap="round"/>
  <rect x="-27" y="15" width="54" height="4" rx="1.5" fill="#b8834f" stroke="${O}" stroke-width="1.1"/>
  <path d="M-2 -15 L-10 -27 M2 -15 L10 -27" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>
  <rect x="-21" y="-15" width="42" height="30" rx="5" fill="#a0703f" stroke="${O}" stroke-width="1.5"/>
  <rect class="st-tvbild" x="-17" y="-11" width="25" height="22" rx="3.5" stroke="${O}" stroke-width="1.1"/>
  <path class="st-tvglanz" d="M-14 -7 q4 -3 9 -2" stroke="#fff" stroke-opacity=".5" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <circle cx="14.5" cy="-5" r="2.6" fill="#f6c945" stroke="${O}" stroke-width=".9"/><circle cx="14.5" cy="4" r="2.6" fill="#f6c945" stroke="${O}" stroke-width=".9"/></g>`;
// Sitzkissen vor dem Fernseher (nur beim Fernsehen, .st-kissen)
const kissen = (x, pw) => `<g class="st-kissen"><ellipse cx="${r1(x)}" cy="216" rx="${r1(pw * 0.44)}" ry="6.5" fill="#b58ad6" stroke="${O}" stroke-width="1.3"/>
  <path d="M${r1(x - pw * 0.3)} 215 q${r1(pw * 0.3)} -4 ${r1(pw * 0.6)} 0" stroke="#fff" stroke-opacity=".45" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;

// Haken (seit 0.53 hängt daran, was er drinnen ablegt): der Schal, wenn es kalt ist (.st-schal), sein Blattschirm, wenn
// es regnet (.st-blatt). Der Stil zeigt sie mit denselben Klassen, die ihm draußen Schal und Blatt geben (.pika.cold,
// .pika.wet): Was am Haken hängt, trägt er nicht, und umgekehrt. x: Mitte des Hakens in der Gruppe.
const schal = (x) => `<g class="st-schal"><path d="M${x - 4} 136 q4 -3 8 0 l2 26 q-5 3 -9 0z" fill="#d9534f" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M${x - 3} 150 h8 M${x - 3} 156 h9" stroke="#fff" stroke-opacity=".5" stroke-width="1.4"/></g>`;
const blatt = (x) => `<g class="st-blatt"><path d="M${x} 134 v9" stroke="#4f8a3a" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M${x} 141 q-10 9 -2 25 q12 -10 2 -25z" fill="#5fae4a" stroke="#3f7f31" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M${x - 0.4} 145 q-2 9 -1 18" stroke="#8fd16f" stroke-width=".9" fill="none"/></g>`;
// Leiste mit zwei Haken neben der Tür (breite Karten): links der Schal, rechts das Blatt
const haken = (x) => `<g transform="translate(${r1(x)} 0)">
  <rect x="0" y="126" width="40" height="6" rx="2" fill="#b8834f" stroke="${O}" stroke-width="1.2"/>
  <path d="M9 131 v5 M30 131 v5" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
  ${schal(9)}${blatt(30)}</g>`;
// Ein einzelner Haken (schmale Karten, .st-hk1): Hängt beides, zeigt der Stil nur den Schal
const einzelhaken = (P) => `<g class="st-hk1" transform="translate(${r1(P.x)} ${P.y})">
  <rect x="-7" y="126" width="14" height="6" rx="2" fill="#b8834f" stroke="${O}" stroke-width="1.2"/>
  <path d="M0 131 v5" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
  ${schal(0)}${blatt(0)}</g>`;

// Ofen mit Rohr durch die Decke, Topf (Suppe in --suppe) und Dampf; darüber ein Brett mit drei Gläsern (leer gezeichnet:
// Den Blütenvorrat darin setzt _roomMemSync, siehe glasInhalt)
const GLAS_X = [23, 37, 51]; // linke Kanten der drei Gläser ab dem Ofen
const ofen = (x) => `<g transform="translate(${r1(x)} 0)">
  <rect x="8" y="${-DY - 2}" width="10" height="${184 + DY}" fill="#6f757b" stroke="${O}" stroke-width="1.2"/>
  <rect x="6" y="150" width="14" height="4" rx="1" fill="#5a6066" stroke="${O}" stroke-width="1"/>
  <path d="M5 211 v5 M53 211 v5" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
  <rect x="0" y="184" width="58" height="28" rx="6" fill="#5c6268" stroke="${O}" stroke-width="1.5"/>
  <rect x="-3" y="180" width="64" height="7" rx="2.5" fill="#757b82" stroke="${O}" stroke-width="1.4"/>
  <rect x="8" y="191" width="24" height="16" rx="4" fill="#2a1d16" stroke="${O}" stroke-width="1.2"/>
  <circle cx="44" cy="199" r="2.6" fill="#8a9097" stroke="${O}" stroke-width="1"/>
  <path d="M30 180 v-13 h26 v13z" fill="#cfd5da" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
  <ellipse class="st-suppe" cx="43" cy="167" rx="13" ry="3.4" stroke="${O}" stroke-width="1.2"/>
  <path d="M30 172 h-4 M56 172 h4" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
  <rect x="20" y="124" width="44" height="4" rx="1.5" fill="#b8834f" stroke="${O}" stroke-width="1.1"/>
  ${GLAS_X.map((d) => `
  <rect x="${d}" y="111" width="10" height="13" rx="2.5" fill="#e6f1f3" stroke="${O}" stroke-width="1"/>
  <rect x="${d - 0.6}" y="109" width="11.2" height="3.4" rx="1" fill="#c79a68" stroke="${O}" stroke-width=".9"/>`).join('')}
  ${ST_MARMELADE}</g>`;

// Werkbank mit Werkstück und Leimflasche; der Hammer liegt darauf (.st-liegt), solange er ihn nicht in der Pfote hat.
// Drei Werkstücke liegen übereinander, der Stil zeigt eins (ohne Zustand das Vogelhäuschen, w-boot das Holzboot,
// w-stern den Strohstern) und davon so viel, wie fertig ist: .st-ab1 ab w-s1, .st-ab2 ab w-s2, .st-dach1 mit w-dach
// (der letzte Handgriff); .st-bis2 und .st-dach0 sind die gestrichelten Umrisse dessen, was noch fehlt. Alle drei
// haben links oben bei −2/−18 etwas, auf das er klopft (Dachkante, Bug, Zacke): Dorthin zielt das Werkzeug (hammer).
const halm = (d, c = '#f6d77a', b = 2) => `<path d="${d}" stroke="${O}" stroke-width="${b + 1.4}" stroke-linecap="round"/>
      <path d="${d}" stroke="${c}" stroke-width="${b}" stroke-linecap="round"/>`;
// Die drei Werkstücke (Ursprung: links unten auf der Werkbank). Auf der Bank zeigt der Stil eins und davon so viel, wie
// fertig ist; werkBild zeichnet eins fertig und für sich (er hält es in der Nahaufnahme hoch, seit 0.54).
const HOLZBOOT = `<path d="M-3 -17 H25 Q23.5 -7 18 -5 H5 Q-1 -7 -3 -17Z" fill="#d2a46c" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>
    <g class="st-ab1">${halm('M11 -17 V-39', '#b8834f', 1.8)}</g>
    <path class="st-ab2" d="M13 -37 L24 -20 H13Z" fill="#fffaf0" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <g class="st-dach1"><path d="M-1.5 -13 H23.5" stroke="#7fb3d5" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M11 -39.5 l-7.5 2.6 l7.5 2.6z" fill="#d9534f" stroke="${O}" stroke-width="1" stroke-linejoin="round"/></g>`;
const WERK = {
  haus: `<rect x="0" y="-19" width="22" height="19" fill="#ecd3a6" stroke="${O}" stroke-width="1.3"/>
    <g class="st-ab1"><circle cx="11" cy="-10.5" r="4" fill="#3a2a1e"/>
      <path d="M11 -4.2 v.1" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M11 -4.2 v.1" stroke="#b8834f" stroke-width="1.6" stroke-linecap="round"/></g>
    <path class="st-bis2" d="M-3 -18 L11 -30" stroke="${O}" stroke-width="1.2" stroke-dasharray="2.5 2.5"/>
    <path class="st-ab2" d="M-3 -18 L11 -30" stroke="#c9534a" stroke-width="4.4" stroke-linecap="round"/>
    <path class="st-dach0" d="M11 -30 L25 -18" stroke="${O}" stroke-width="1.2" stroke-dasharray="2.5 2.5"/>
    <path class="st-dach1" d="M11 -30 L25 -18" stroke="#c9534a" stroke-width="4.4" stroke-linecap="round"/>`,
  boot: `<path d="M4 0 v-5 h4 v5z M15 0 v-5 h4 v5z" fill="#b8834f" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>
    ${HOLZBOOT}`,
  stern: `<rect x="5" y="-5" width="12" height="5" rx="1" fill="#b8834f" stroke="${O}" stroke-width="1"/>
    ${halm('M-1 -18 H23')}${halm('M11 -30 V-6')}
    <g class="st-ab1">${halm('M2.5 -26.5 L19.5 -9.5')}${halm('M19.5 -26.5 L2.5 -9.5')}</g>
    <g class="st-ab2"><circle cx="11" cy="-18" r="6.2" fill="none" stroke="#d9534f" stroke-width="1.4"/>
      <circle cx="11" cy="-18" r="3.2" fill="#d9534f" stroke="${O}" stroke-width="1"/></g>
    <path class="st-dach1" d="M11 -30 q-4.5 -6.5 0 -7.5 q4.5 1 0 7.5" fill="none" stroke="#d9534f" stroke-width="1.5" stroke-linecap="round"/>`,
};
// Maße des Bilds in Einheiten des Raums: Ausschnitt um den Ursprung des Werkstücks (x, y, Breite, Höhe)
const WERK_BOX = [-6, -43, 34, 45];
const werkBild = (k) => `<svg viewBox="${WERK_BOX.join(' ')}" aria-hidden="true"><g>${WERK[k] || WERK.haus}</g></svg>`;
const bank = (x, w) => `<g transform="translate(${r1(x)} 0)">
  <path d="M7 192 V214 M${w - 7} 192 V214" stroke="${O}" stroke-width="6.4" stroke-linecap="round"/>
  <path d="M7 192 V214 M${w - 7} 192 V214" stroke="#b8834f" stroke-width="4" stroke-linecap="round"/>
  <rect x="5" y="203" width="${w - 10}" height="4" fill="#a9763f" stroke="${O}" stroke-width="1"/>
  <rect x="0" y="186" width="${w}" height="8" rx="2" fill="#d2a46c" stroke="${O}" stroke-width="1.4"/>
  <g class="st-werk" transform="translate(${r1(w * 0.56)} 186)">
    <g class="st-w-haus">${WERK.haus}</g>
    <g class="st-w-boot">${WERK.boot}</g>
    <g class="st-w-stern">${WERK.stern}</g>
  </g>
  <g class="st-leimst" transform="translate(${r1(Math.min(w * 0.56 + 28, w - 9))} 186)">
    <rect x="0" y="-9" width="7" height="9" rx="1.8" fill="#fffaf0" stroke="${O}" stroke-width="1"/>
    <path d="M2 -9 l1.5 -4 l1.5 4z" fill="#d9534f" stroke="${O}" stroke-width=".9" stroke-linejoin="round"/></g>
  <g class="st-liegt" transform="translate(10 184)"><path d="M0 0 h20" stroke="${O}" stroke-width="4.6" stroke-linecap="round"/>
    <path d="M0 0 h20" stroke="#d2a46c" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="18" y="-4" width="6" height="8" rx="1" fill="#7c838a" stroke="${O}" stroke-width="1"/></g></g>`;

// Werkzeug in der vorderen Pfote (in der Schicht vor dem Pika): Hammer (.st-hm), Leimflasche (.st-fl), Zollstock
// (.st-zs) und der rote Faden für den Strohstern (.st-fd); der Stil zeigt eins davon (t-leim, t-mass, t-bind, sonst
// der Hammer). Beim Basteln streckt er die Pfoten um HAND_VOR auf die Werkbank. Gezeichnet ist jedes Werkzeug so,
// wie es am Werkstück anliegt (Ziel: dessen Ecke links oben, siehe bank), Länge und Winkel folgen aus den Maßen: Auf
// schmalen Karten ist die Werkbank schmaler und das Werkstück näher. Der Stil hebt den Hammer zum Ausholen an.
const HAND_VOR = 13;
const hammer = (G, h) => {
  const [hx, hy] = [h[0] + HAND_VOR, h[1] - 1];
  const wx = G.bench + G.benchW * 0.56;
  const zu = (x, y) => [Math.hypot(x - hx, y - hy), (Math.atan2(y - hy, x - hx) * 180) / Math.PI];
  const lage = (grad) => `transform="translate(${r1(hx)} ${r1(hy)}) rotate(${r1(grad)})"`;
  // Hammer: Die Bahn (untere Stirn des Kopfs) trifft das Ziel, der Stiel zeigt darum etwas darüber
  const [R, a] = zu(wx - 2, 186 + DY - 18);
  const L = Math.sqrt(Math.max(R * R - 49, 100));
  const aS = a - (Math.atan2(7, L) * 180) / Math.PI;
  // Zollstock: quer vor dem Werkstück; Faden: zur Mitte des Sterns
  const [Rz, az] = zu(wx + 22, 186 + DY - 9);
  const [Rf, af] = zu(wx + 11, 186 + DY - 18);
  return `<g class="st-hammer" style="transform-origin:${r1(hx)}px ${r1(hy)}px">
    <g class="st-hm" style="transform-origin:${r1(hx)}px ${r1(hy)}px"><g ${lage(aS)}>
      ${halm(`M-4 0 H${r1(L - 2)}`, '#d2a46c', 2.8)}
      <rect x="${r1(L - 4.5)}" y="-7" width="9" height="14" rx="2" fill="#7c838a" stroke="${O}" stroke-width="1.3"/></g></g>
    <g class="st-fl" style="transform-origin:${r1(hx)}px ${r1(hy)}px"><g ${lage(a)}>
      <rect x="2" y="-4" width="${r1(R * 0.56)}" height="8" rx="2.4" fill="#fffaf0" stroke="${O}" stroke-width="1.2"/>
      <path d="M${r1(R * 0.3)} -3.4 v6.8" stroke="#7fb3d5" stroke-width="3"/>
      <path d="M${r1(R * 0.56 + 2)} -2.6 L${r1(R * 0.92)} 0 L${r1(R * 0.56 + 2)} 2.6Z" fill="#d9534f" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>
      <circle class="st-tropf" cx="${r1(R * 0.92 + 1.5)}" cy="0" r="1.5" fill="#fffaf0" stroke="${O}" stroke-width=".8"/></g></g>
    <g class="st-zs"><g ${lage(az)}>
      ${halm(`M-4 0 H${r1(Rz)}`, '#f4c95d', 3.4)}
      <path d="${Array.from({ length: Math.floor(Rz / 5) }, (_, i) => `M${i * 5 + 3} -1.7 v${i % 2 ? 1.6 : 2.6}`).join(' ')}" stroke="${O}" stroke-width=".8"/></g></g>
    <g class="st-fd" style="transform-origin:${r1(hx)}px ${r1(hy)}px"><g ${lage(af)}>
      <path d="M0 0 Q${r1(Rf * 0.5)} 5 ${r1(Rf)} 0" fill="none" stroke="#d9534f" stroke-width="1.5" stroke-linecap="round"/></g></g>
  </g>`;
};

// (Die Maske liegt nur auf Erde, Wand und Boden: Was sich bewegt, Flamme und Dampf am Ofen, steht außerhalb der
// maskierten Gruppe, sonst malte Safari sie bei jedem Bild neu. Kein Möbel reicht in die Scheibe.)
// Rundes Fenster: Die Scheibe ist ein Loch im Raum (Maske st-loch), dahinter liegt die echte Szene mit Himmel und
// Wetter. rahmen: zwei Ringe ohne Füllung (unter der Dunkelheit; sie stehen außerhalb der Maske und dürfen die Scheibe
// nicht zumalen), sprossen: Kreuz und Vorhänge darüber.
const FEN_R = 18;
const fensterRahmen = ([cx, cy]) => `
  <circle cx="${r1(cx)}" cy="${cy}" r="22.55" fill="none" stroke="#5e3d26" stroke-width="1.9"/>
  <circle cx="${r1(cx)}" cy="${cy}" r="${(FEN_R + 21.6) / 2}" fill="none" stroke="#9a6a45" stroke-width="${21.6 - FEN_R}"/>`;
const fensterSprossen = ([cx, cy]) => `<g transform="translate(${r1(cx)} ${cy})">
  <path d="M0 -18 V18 M-18 0 H18" stroke="#9a6a45" stroke-width="2.6"/>
  <path d="M-17 -7 q9 -1 11 15 h-11z M17 -7 q-9 -1 -11 15 h11z" fill="#e58a7a" opacity=".9"/>
  <circle r="${FEN_R}" fill="none" stroke="${O}" stroke-opacity=".35" stroke-width="1"/></g>`;

// Gekippter Flügel (seit 0.55): Ist im Haus ein Fenster offen, steht auch dieses offen (der Stil zeigt ihn mit
// .fen-auf an der Szene, statt Kreuz und Vorhängen). Er bleibt in der Fläche des Fensters: Auf schmalen Karten hängt
// gleich links daneben der Haken, rechts das Bücherbrett.
const fensterKipp = ([cx, cy]) => `<g class="st-kipp" transform="translate(${r1(cx)} ${cy})">
  <ellipse cx="-7" cy="0" rx="10" ry="17" fill="#eaf5fb" fill-opacity=".5" stroke="#9a6a45" stroke-width="2.6"/>
  <path d="M-7 -17 V17 M-17 0 H3" stroke="#9a6a45" stroke-width="1.3"/>
  <path d="M7 -9 q5 -3 9 0 M6 0 q6 -3 11 0 M7 9 q5 -3 9 0" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>
  <circle r="${FEN_R}" fill="none" stroke="${O}" stroke-opacity=".35" stroke-width="1"/></g>`;
// Napf (seit 0.55): vorn auf dem Boden, in der Schicht vor dem Pika. Was darin liegt, sind die Futterstücke der Karte
// (.food.napf), sie stecken hinter dem vorderen Rand.
const napf = (x) => `<g class="st-napf" transform="translate(${r1(x - 12)} ${205 + DY})">
  <path d="M1 3 H23 L20 12 Q12 14 4 12 Z" fill="#c9785a" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>
  <path d="M1.5 3.2 H22.5" stroke="#e7a184" stroke-width="2" stroke-linecap="round"/>
  <path d="M.6 3 H23.4" stroke="${O}" stroke-width="1" stroke-linecap="round" fill="none"/></g>`;
// Bilder für die Denkblase (seit 0.55, 24 × 24): offenes Fenster, fertiges Gerät. Tonne und Garderobe haben ihre
// eigenen Bilder (SIG_BIN, SIG_WEAR in src/grafik/signale.js).
const DENK = {
  fenster: `<svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="1.5" fill="#bfe0f5" stroke="${O}" stroke-width="1.4"/>
    <path d="M12 3 V21" stroke="${O}" stroke-width="1.2"/>
    <path d="M12 3.6 L20.4 6 V18 L12 20.4 Z" fill="#fffaf0" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M5 9 q2.5 -1.6 5 0 M5 13 q2.5 -1.6 5 0" fill="none" stroke="#7fb3d5" stroke-width="1.3" stroke-linecap="round"/></svg>`,
  geraet: `<svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="4" y="2.5" width="16" height="19" rx="2" fill="#f4f1ea" stroke="${O}" stroke-width="1.4"/>
    <path d="M4 7 H20" stroke="${O}" stroke-width="1"/><circle cx="7" cy="4.8" r=".9" fill="#7fb3d5"/>
    <circle cx="12" cy="14" r="4.6" fill="#cfe6f4" stroke="${O}" stroke-width="1.2"/>
    <path d="M9.6 14 l1.8 1.9 l3.2 -3.6" fill="none" stroke="#3f9a52" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

// Bild des Tages (seit 0.53): Rahmen an einem Nagel über dem Gläserbrett, auf jeder Karte an derselben Stelle. Der
// Inhalt (.st-m-bild, 29 × 22 ab 2,5/2,5 im Rahmen) wechselt mit dem, was er heute erlebt hat (bildInhalt); ohne
// Erlebnis hängt das Blumenbild, das bis 0.52 immer dort hing.
const BLUMENBILD = `<rect x="2.5" y="2.5" width="29" height="13" fill="#bfe0f5"/><circle cx="25" cy="8" r="3.4" fill="#f6c945"/>
  <path d="M2.5 24.5 V16 q14 -6 29 0 V24.5z" fill="#9fd07a"/>
  <path d="M14 22 v-7" stroke="#4f8a3a" stroke-width="1.4"/><circle cx="14" cy="13" r="3.2" fill="#f07a95"/><circle cx="14" cy="13" r="1.1" fill="#f6c945"/>`;
const rahmen = ([x, y]) => `<g transform="translate(${r1(x)} ${y})">
  <path d="M17 -5 l-6 5 M17 -5 l6 5" stroke="${O}" stroke-width=".8"/><circle cx="17" cy="-5" r="1.2" fill="${O}"/>
  <rect x="0" y="0" width="34" height="27" rx="1.5" fill="#fffaf0" stroke="#8a5a3b" stroke-width="3"/>
  <g class="st-m-bild">${BLUMENBILD}</g></g>`;

// ---------- Erinnerungen im Raum (seit 0.53): was _roomMemSync in die Plätze setzt ----------
// Ein Bild der Karte (ein <svg> mit eigener viewBox, meist 0 0 24 24; der Schmetterling 20 × 16 steht mittig) an eine
// Stelle im Raum setzen, w breit und hoch. Die Größe steht auch im Stil: Der Raum selbst ist ein <svg class="st">, und
// die Regel der Statusleiste (.st svg: 14 px) träfe sonst jedes Bild darin. Chromium zeichnet trotzdem nach den
// Attributen; ein Browser, der die CSS-Größe an verschachtelten <svg> auswertet, zeichnete sie zu klein.
const setz = (svg, x, y, w) => svg.replace(/^\s*<svg\b/, `<svg x="${r1(x)}" y="${r1(y)}" width="${w}" height="${w}" style="width:${w}px;height:${w}px"`);
// Gold (Stufe 3) glänzt: ein Lichtstern rechts oben. Gezeichnet, nicht gefiltert: Ein CSS-Filter auf Gruppen im SVG
// wirkt in Safari womöglich nicht (WebKit-Bug 246106), und der Raum wird mit Flamme und Dampf ständig neu gemalt.
const glanz = (x, y) => `<path d="M${r1(x)} ${r1(y - 4)} l1.1 2.9 l2.9 1.1 l-2.9 1.1 l-1.1 2.9 l-1.1 -2.9 l-2.9 -1.1 l2.9 -1.1z" fill="#fff7d6" stroke="#e0a032" stroke-width=".6" stroke-linejoin="round"/>`;
// Bild des Tages: das Motiv groß auf hellem Papier; Vogel, Schmetterling und Flugzeug vor Himmel
const BILD_HIMMEL = ['bird', 'bfly', 'plane'];
const bildInhalt = (pic) => (!pic || !DREAM[pic] ? BLUMENBILD
  : `<rect x="2.5" y="2.5" width="29" height="22" fill="${BILD_HIMMEL.includes(pic) ? '#bfe0f5' : '#fbefd2'}"/>${setz(DREAM[pic], 7.5, 4, 19)}`);
// Blütenvorrat: je Glas bis vier Schichten in den Farben der Blüten, die älteste unten (jars aus roomJars)
const glasInhalt = (G, jars) => jars.map((farben, k) => farben.map((c, i) =>
  `<rect x="${r1(G.stove + GLAS_X[k] + 1.2)}" y="${r1(123.3 - 2.65 * (i + 1))}" width="7.6" height="2.65" rx="${i ? 0.3 : 1}" fill="${c}" stroke="rgba(0,0,0,.22)" stroke-width=".3"/>`).join('')).join('');
// So viel tiefer sitzt ein Bild auf dem Schatzbrett ([Album]/[Nummer]): Sonnenbrille, Fernrohr und Kamera füllen ihr
// Bild nach unten nicht aus und schwebten sonst über dem Brett
const BRETT_TIEF = { '1/3': 6, '1/4': 2.2, '2/3': 2.2 };
// Schatzbrett: so lang, wie Schätze darauf stehen; goldene auf einem goldenen Untersetzer und mit Lichtstern
const brettInhalt = (G, shelf) => {
  if (!shelf.length) return '';
  const x0 = G.brett.x;
  const w = shelf.length * ROOM_SHELF_W + 4;
  return `<path d="M${r1(x0 + 6)} 103 v5 M${r1(x0 + w - 6)} 103 v5" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="${r1(x0)}" y="100" width="${w}" height="4" rx="1.5" fill="#b8834f" stroke="${O}" stroke-width="1.1"/>
    ${shelf.map(({ a, t, gold }, i) => {
      const x = x0 + 3.5 + i * ROOM_SHELF_W;
      // (jedes Bild so tief, dass seine Zeichnung auf dem Brett steht: Sie endet verschieden weit über dem Rand ihres Bilds)
      const y = 79.6 + (BRETT_TIEF[`${a}/${t}`] || 0);
      return `${gold ? `<rect x="${r1(x + 2)}" y="98.2" width="16" height="2.4" rx="1.2" fill="#f2c230" stroke="#b8860b" stroke-width=".5"/>` : ''}${
        setz(a === 1 ? GIFT_ITEMS[t].svg : A2_ITEMS[t].icon, x, y, 20)}${gold ? glanz(x + 18, y + 2.4) : ''}`;
    }).join('')}`;
};
// Plüsch-Pino (Album 1, Schatz 2): auf dem Kissen und, in der Schicht vor dem Pika, am Fußende. Dort liegt dieselbe
// Dunkelheit wie im Raum auf ihm (.st-dunkel in der Form seines Umrisses: Körper und Ohren), und der Lichtstern des
// goldenen sitzt links (rechts läge er auf der Pfote, mit der der Pika sein Buch hält).
const PLUESCH_W = 21;
const pluesch = ([x, y], lv, vorn = false) => (!lv ? '' : `${setz(GIFT_ITEMS[2].svg, x, y, PLUESCH_W)}${lv >= 3 ? glanz(x + (vorn ? 1 : PLUESCH_W - 1), y + 3) : ''}${vorn
  ? `<g class="st-dunkel"><ellipse cx="${r1(x + 10.5)}" cy="${r1(y + 12.4)}" rx="7.6" ry="7"/><circle cx="${r1(x + 5.95)}" cy="${r1(y + 6.5)}" r="3.3"/><circle cx="${r1(x + 15.05)}" cy="${r1(y + 6.5)}" r="3.3"/></g>` : ''}`);
// G: Maße aus roomGeo, M: roomMem → Inhalt je Platz (Schlüssel = Klasse des Platzes ohne „st-m-“)
const roomMemSvg = (G, M) => ({
  bild: bildInhalt(M.pic),
  glas: glasInhalt(G, M.jars),
  brett: brettInhalt(G, M.shelf),
  pl: pluesch(G.pl, M.plush),
  plv: pluesch(G.plv, M.plush, true),
});

// Bett, Kopfende rechts. hinten: Gestell, Matratze, Kissen, Lampe (mit Zugschnur; .st-birne2: ihr Leuchten, wenn das
// Leselicht an ist), Bücherbrett (Oberkante 102: über seiner Mütze, wenn er im Bett sitzt; .st-buch: das rote Buch,
// das er liest), Decke und Fußende. vorn (.st-bettv): Decke und Fußende ein zweites Mal, vor dem Pika; zu sehen nur,
// solange er im Bett sitzt (Stil), sonst geht und steht er vor dem Bett wie vor Ofen und Werkbank. Darauf dieselbe
// Dunkelheit wie im Raum (.st-dunkel) und der Schein des Leselichts auf Kopf und Buch (.st-lese).
const bettHinten = (x, w) => `<g transform="translate(${r1(x)} 0)">
  <path d="M4 208 v8 M${w - 6} 208 v8" stroke="${O}" stroke-width="4.4" stroke-linecap="round"/>
  <rect x="${w - 13}" y="152" width="13" height="60" rx="6" fill="#b8834f" stroke="${O}" stroke-width="1.5"/>
  <rect x="3" y="197" width="${w - 14}" height="14" rx="3" fill="#f3ead8" stroke="${O}" stroke-width="1.3"/>
  <ellipse cx="${w - 36}" cy="192" rx="21" ry="8.5" fill="#fff" stroke="${O}" stroke-width="1.3"/>
  <path d="M${w - 6} 150 v-22 h-9" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>
  <circle class="st-birne2" cx="${w - 15}" cy="130" r="6.5" fill="#fff3b0"/>
  <g class="st-zug"><path d="M${w - 9.5} 128 v6.5" stroke="${O}" stroke-width=".9" stroke-linecap="round"/>
    <circle cx="${w - 9.5}" cy="135.6" r="1.4" fill="#d9534f" stroke="${O}" stroke-width=".7"/></g>
  <path d="M${w - 24} 128 l4 -9 h10 l4 9z" fill="#f4c95d" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
  <circle class="st-birne" cx="${w - 15}" cy="130" r="2.6" fill="#fff7c9"/>
  <rect x="8" y="102" width="50" height="4" rx="1.5" fill="#b8834f" stroke="${O}" stroke-width="1.1"/>
  <path d="M14 106 v4 M52 106 v4" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>
  ${[['#d9534f', 5, 14], ['#6a9c78', 5, 17], ['#f4c95d', 4, 13], ['#7fb3d5', 6, 16], ['#b58ad6', 4, 12]].reduce((a, [c, bw, bh]) => {
    a.s += `<rect${a.x ? '' : ' class="st-buch"'} x="${12 + a.x}" y="${102 - bh}" width="${bw}" height="${bh}" rx=".8" fill="${c}" stroke="${O}" stroke-width=".9"/>`;
    a.x += bw + 1;
    return a;
  }, { s: '', x: 0 }).s}
  <path d="M44 102 l3 -15 l5 1 l-3 15z" fill="#e58a7a" stroke="${O}" stroke-width=".9"/>
  ${bettVorn(0, w, false)}</g>`;
const bettVorn = (x, w, vorn = true) => `<g${vorn ? ' class="st-bettv"' : ''} transform="translate(${r1(x)} 0)">
  <path d="M4 213 V198 Q4 190 13 190 H${w - 24} Q${w - 15} 190 ${w - 15} 198 V213Z" fill="#7fb3d5" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M6 199 H${w - 16}" stroke="#fff" stroke-opacity=".55" stroke-width="2.6"/>
  <g fill="#f4c95d" opacity=".9"><rect x="22" y="203" width="8" height="8" rx="1.5"/><rect x="64" y="203" width="8" height="8" rx="1.5"/></g>
  <g fill="#e58a7a" opacity=".9"><rect x="43" y="203" width="8" height="8" rx="1.5"/><rect x="85" y="203" width="8" height="8" rx="1.5"/></g>
  <rect x="-3" y="174" width="11" height="42" rx="5" fill="#b8834f" stroke="${O}" stroke-width="1.5"/>${vorn ? `
  <path class="st-dunkel" d="M4 213 V198 Q4 190 13 190 H${w - 24} Q${w - 15} 190 ${w - 15} 198 V213Z M2 174 h1 a5 5 0 0 1 5 5 v32 a5 5 0 0 1 -5 5 h-1 a5 5 0 0 1 -5 -5 v-32 a5 5 0 0 1 5 -5z"/>
  <ellipse class="st-lese" cx="40" cy="164" rx="54" ry="42" fill="url(#st-lampe)"/>` : ''}</g>`;

const erde = (Wu) => {
  const st = [[0.08, 30, 7, 4], [0.22, 22, 5, 3], [0.36, 36, 8, 4.5], [0.55, 26, 6, 3.4], [0.7, 38, 7, 4], [0.86, 24, 6, 3.5], [0.95, 44, 5, 3],
    [0.12, 240, 8, 4], [0.33, 242, 6, 3], [0.6, 239, 9, 4.4], [0.82, 242, 6, 3.4]];
  return `<rect x="0" y="0" width="${Wu}" height="${RU}" fill="#7c5b3f"/>
  <rect x="0" y="0" width="${Wu}" height="9" fill="#8fc56e"/>
  <path d="M0 9 H${Wu}" stroke="#5f8f45" stroke-width="1.5"/>
  <g fill="#6b4c33">${[0.05, 0.18, 0.31, 0.47, 0.62, 0.78, 0.9].map((p, i) => `<ellipse cx="${r1(p * Wu)}" cy="${18 + (i % 3) * 9}" rx="${22 + (i % 2) * 10}" ry="5"/>`).join('')}</g>
  <g fill="#a3a9ae" stroke="#5c6166" stroke-width="1">${st.map(([p, y, rx, ry]) => `<ellipse cx="${r1(p * Wu)}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join('')}</g>`;
};
// (Eine Wurzel, die hinter dem Bild des Tages herabhinge, entfällt: Sie stünde dicht neben dessen Nagel.)
const wurzeln = (xs) => `<g fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round">${xs.map((x, i) =>
  `<path d="M${r1(x)} 54 q${i % 2 ? 5 : -5} 8 ${i % 2 ? -2 : 3} 15 q${i % 2 ? -4 : 4} 5 ${i % 2 ? 1 : -1} 10"/>`).join('')}</g>`;

const kopf = (G, cls) => `<svg class="${cls}" viewBox="0 0 ${G.Wu} ${RU}" aria-hidden="true">`;

// Rechteck der Bühne minus rundes Fensterloch (evenodd): reiner Geometrie-Clip statt teurer Luminanz-Maske.
const lochPfad = (Wu, [cx, cy]) => {
  const x = r1(cx);
  const y = cy + DY;
  const r = FEN_R;
  return `M0 0 H${Wu} V${RU} H0 Z M${r1(x - r)} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
};

// Animierte Ofenflamme und Topfdampf als winzige eigene SVGs über der statischen Rückwand, damit das große
// Raum-SVG nicht bei jedem Bild neu gerastert werden muss.
const roomBackFx = (G) => {
  const { Wu, stove } = G;
  const pct = (v, max) => `${((v * 100) / max).toFixed(4)}%`;
  const fx = (cls, x, y, w, h, body) => `<svg class="st-fx ${cls}" viewBox="${x} ${y} ${w} ${h}" style="left:${pct(stove + x, Wu)};top:${pct(y + DY, RU)};width:${pct(w, Wu)};height:${pct(h, RU)}" aria-hidden="true">${body}</svg>`;
  return fx('st-fx-flamme', 10, 190, 18, 18, '<g class="st-flamme"><path d="M13 206 q-2 -8 4 -12 q1 5 4 3 q5 4 3 9z" fill="#ff8a3c"/><path d="M17 206 q-1 -5 3 -7 q3 3 1 7z" fill="#ffd66a"/></g>')
    + fx('st-fx-dampf', 32, 128, 23, 38, '<g class="st-dampf" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M37 160 q-3 -4 0 -8 q3 -4 0 -8"/><path d="M44 158 q3 -4 0 -8 q-3 -4 0 -8"/><path d="M50 160 q-3 -4 0 -8 q3 -4 0 -8"/></g>');
};

// G: Maße aus roomGeo
const roomBack = (G) => {
  const { Wu } = G;
  const fen = [G.fenster[0], G.fenster[1]];
  const loch = lochPfad(Wu, fen);
  return `${kopf(G, 'st st-h')}
  <defs>
    <linearGradient id="st-wand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1dcb6"/><stop offset="1" stop-color="#dcbd8e"/></linearGradient>
    <linearGradient id="st-tun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140d09"/><stop offset="1" stop-color="#3a2a1e"/></linearGradient>
    <radialGradient id="st-glut"><stop offset="0" stop-color="#ffb65c" stop-opacity=".7"/><stop offset="1" stop-color="#ffb65c" stop-opacity="0"/></radialGradient>
    <clipPath id="st-hk"><path d="${hoehle(Wu)}" transform="translate(0 ${DY})"/></clipPath>
    <clipPath id="st-loch" clipPathUnits="userSpaceOnUse"><path clip-rule="evenodd" d="${loch}"/></clipPath>
  </defs>
  <g clip-path="url(#st-loch)">
    ${erde(Wu)}
    <g transform="translate(0 ${DY})">
      <path d="${hoehle(Wu)}" fill="url(#st-wand)"/>
      <g clip-path="url(#st-hk)" transform="translate(0 ${-DY})"><g transform="translate(0 ${DY})">
        <rect x="0" y="202" width="${Wu}" height="24" fill="#bd8e5e"/>
        <path d="M0 202 H${Wu}" stroke="${O}" stroke-opacity=".5" stroke-width="1.2"/>
        <path d="M0 210 H${Wu} M0 218 H${Wu}" stroke="#8f6842" stroke-opacity=".45" stroke-width="1"/>
        ${wurzeln([Wu * 0.3, Wu * 0.66, Wu * 0.9].filter((x) => x < G.bild[0] - 6 || x > G.bild[0] + 40))}
      </g></g>
      <path d="${hoehle(Wu)}" fill="none" stroke="${O}" stroke-width="1.6"/>
    </g>
  </g>
  <g>
    <g transform="translate(0 ${DY})">
      <ellipse cx="${r1(G.bench + G.benchW * 0.35)}" cy="214" rx="${G.free > 120 ? 74 : 52}" ry="6.5" fill="#c9705f" stroke="${O}" stroke-width="1.2"/>
      <ellipse cx="${r1(G.bench + G.benchW * 0.35)}" cy="214" rx="${G.free > 120 ? 58 : 38}" ry="4.2" fill="none" stroke="#f1d9a8" stroke-width="1.4"/>
      ${tuer(G.door)}
      ${fernseher(G.tv)}
      ${kissen(G.spots.tv.x, G.pw)}
      ${G.haken != null ? haken(G.haken) : ''}
      ${G.peg ? einzelhaken(G.peg) : ''}
      ${rahmen(G.bild)}
      ${fensterRahmen(fen)}
      ${bank(G.bench, G.benchW)}
      ${ofen(G.stove)}
      ${bettHinten(G.bed, G.bedW)}
      <g class="st-m-glas"></g><g class="st-m-brett"></g><g class="st-m-pl"></g>
    </g>
  </g>
  <g transform="translate(0 ${DY})"><g class="st-sprossen">${fensterSprossen(fen)}</g>${fensterKipp(fen)}</g>
  <g clip-path="url(#st-hk)">
    <path class="st-dunkel" fill-rule="evenodd" d="${loch}"/>
    <circle class="st-glut" cx="${r1(G.stove + 20)}" cy="${200 + DY}" r="46" fill="url(#st-glut)"/>
  </g></svg>`;
};

const roomFront = (G) => {
  const c = G.spots.cook.hand;
  const [lx, ly] = G.loeffel.laffe;
  const h = G.spots.craft.hand;
  const lampX = G.bed + G.bedW - 15;
  return `${kopf(G, 'st st-v')}
  <defs>
    <radialGradient id="st-lampe"><stop offset="0" stop-color="#ffe9a6" stop-opacity=".8"/><stop offset="1" stop-color="#ffe9a6" stop-opacity="0"/></radialGradient>
    <radialGradient id="st-tvg"><stop class="st-tvfarbe" offset="0" stop-opacity=".38"/><stop class="st-tvfarbe" offset="1" stop-opacity="0"/></radialGradient>
    <clipPath id="st-hkv"><path d="${hoehle(G.Wu)}" transform="translate(0 ${DY})"/></clipPath>
  </defs>
  <g transform="translate(0 ${DY})">${bettVorn(G.bed, G.bedW)}<g class="st-m-plv"></g></g>
  ${napf(G.napf)}
  <g class="st-ablage" style="transform-origin:${r1(lx)}px ${ly}px">
  <g class="st-loeffel" style="transform-origin:${r1(c[0])}px ${r1(c[1])}px">
    <g class="st-gelenk" style="transform-origin:${r1(c[0])}px ${r1(c[1])}px">
    <g class="st-ruehr" style="transform-origin:${r1(c[0])}px ${r1(c[1])}px">
    <path d="M${r1(c[0] + 4)} ${r1(c[1] + 3)} L${r1(lx)} ${ly}" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
    <path d="M${r1(c[0] + 4)} ${r1(c[1] + 3)} L${r1(lx)} ${ly}" stroke="#d2a46c" stroke-width="2.8" stroke-linecap="round"/>
    <ellipse cx="${r1(lx)}" cy="${ly}" rx="4.3" ry="3" fill="#d2a46c" stroke="${O}" stroke-width="1.3"/>
    </g>
    </g>
    <path class="st-griff" d="M${r1(c[0] - 3)} ${r1(c[1] + 1)} q.5 4 4 3.2 q3-.6 2-4.1 q-3-3-6 .9" fill="#ecdcc6" stroke="${O}" stroke-width="1.2"/>
  </g></g>
  ${hammer(G, h)}
  <g clip-path="url(#st-hkv)">
    <circle class="st-lampe" cx="${r1(lampX)}" cy="${132 + DY}" r="62" fill="url(#st-lampe)"/>
    <circle class="st-tvschein" cx="${r1(G.tv[0])}" cy="${G.tv[1] + DY}" r="${r1(Math.max(120, G.spots.tv.x - G.tv[0] + 20))}" fill="url(#st-tvg)"/>
  </g></svg>`;
};

export { roomBack, roomBackFx, roomFront, roomMemSvg, werkBild, WERK_BOX, HOLZBOOT, DENK, FEN_R, DY };
