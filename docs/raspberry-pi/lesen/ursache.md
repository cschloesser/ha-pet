# Warum die Wolken beim Lesen Zeit kosten

[Prüfbericht](../../raspberry-pi-pruefbericht.md) · [Messseite](../../../dev/pi-messung.html) · [Diagnoseversuche](../../../dev/pi-lesen.js)

Hier geht es um die erste Änderung der 0.67.1, die Anbindung der Wolkenkuppen. Die [gesonderte Rauchprüfung](abschluss/rauch.md) und die [Detailspuren der endgültigen Datei](abschluss/lesespuren.json) ergänzen diese Gegenproben.

Alle Zahlen auf dieser Seite stammen aus Chrome 159 auf dem Windows-Desktop mit Software-Rasterung. Die folgenden Einzelversuche erklären den Aufwand. Für die Geschwindigkeiten im Normalbetrieb zählen die freien Läufe im Prüfbericht.

## Reproduktion mit 0.67.0

Im [historischen Lauf](../desktop-60hz.md) brauchte der Standard beim Lesen 77,5 ms/s und das Pi-Profil 90,2 ms/s. Mit derselben Datei und vier neuen Paaren über alle 15 Szenen trat der Mehrbedarf in beiden Reihenfolgen auf. Die [Einzelwerte](vorher-60hz.json) liegen in der Reihenfolge der Runden vor.

| Paar | Erstes Profil | Standard ms/s | Pi-Profil ms/s | Pi minus Standard ms/s |
|---|---|---:|---:|---:|
| 1 | Standard | 74,79 | 81,76 | +6,97 |
| 2 | Pi-Profil | 88,55 | 99,39 | +10,84 |
| 3 | Standard | 74,46 | 96,93 | +22,47 |
| 4 | Pi-Profil | 87,86 | 91,28 | +3,42 |

Nach Dauer gewichtet waren es **81,41 → 92,34 ms/s**. Davon entfielen 38,44 → 44,51 auf Stilberechnungen, 2,22 → 2,34 auf Layout und 0,85 → 0,61 auf Skripte. Beide Profile erreichten durchgehend 60,0 Browseraufrufe/s, höchstens 16,8 ms p95 und 17 ms Maximum. Die erste separate Paint-Spur zählte je Profil 1.120 Stil- und 1.119 Layoutdurchläufe. Bei 1.112 Bildern gab es 3.206 bzw. 3.208 Paint-Ereignisse. Mehr als die Anzahl unterschied sich die Zeit je Durchlauf.

## Der Zustand beim Eintritt und am Bett

Die [Zustandsproben](zustand-vorher.json) laufen getrennt von den freien Messungen und den Spuren. Pro Seite gibt es fünf Stichproben, vor Eintritt, vor dem Lesen, nach 8,4 und 13,1 Sekunden sowie nach dem Aufräumen. Für die lange Folge spielt die Messseite denselben Vorlauf bis einschließlich Fangen, Nacht und Laternenlauf ab. Die Wetterkontrolle übernimmt nur Tag, Nacht und Starkregen. Beim direkten Eintritt beginnt die Seite mit Starkregen. Die isolierte Probe stellt Pika nach dem Öffnen nochmals an die Zimmertür und wartet 4,2 Sekunden.

| Vorlauf | Unmittelbar vor dem Lesen | Bei 8,4 Sekunden, Standard / Pi | Nach dem Lesen |
|---|---|---|---|
| Direkt | Eintrittsklasse `rin`, 26 / 0 laufende Gefäßfilter | 1.572 / 1.576 Knoten, 20 / 20 laufende Animationen | 7 einmalige Zeitgeber |
| Isoliert | Eintritt abgeschlossen, 0 / 0 laufende Gefäßfilter | 1.572 / 1.576 Knoten, 22 / 22 laufende Animationen | 8 einmalige Zeitgeber |
| Wetterwechsel | Wie direkt, zusätzlich gleitet die Sonne | 1.572 / 1.576 Knoten, 21 / 21 laufende Animationen | 7 einmalige Zeitgeber |
| Ganze Folge | Eintritt, Sonnenbewegung und abgestellte Laterne | 1.613 / 1.617 Knoten, 23 / 23 laufende Animationen | 8 einmalige Zeitgeber |

Die Tabelle beschreibt die erste Stichprobe je Vorlauf. Blinzeln, Nase und Ohrzucken können bei freier Uhr in verschiedene Bilder fallen. Bei 8,4 Sekunden trägt Pika in beiden Profilen die Mütze, sitzt unter der Decke, liest und kichert. Pino ist weg, die beiden Web Animations der Kreisblende sind abgebaut. Die abgestellte Laterne und ihr Schein sind Teil der vorherigen Aktion. Die Sonne gleitet nach dem Sprung des Sonnenstands noch weiter, hat im Sturm aber Deckkraft null. Auch die Wetterkontrolle zeigt dieses Gleiten ohne die vorigen Spiele.

Die **41 zusätzlichen Knoten** nach dem Laternenlauf lassen sich vollständig zuordnen. 19 gehören zur [abgestellten Laterne](../../../src/karte/album2-lantern.js), zwei zu ihrem Schein und 20 zur [zwischengespeicherten Tragegrafik](../../../src/karte/bausteine.js) in Pikas Maul. Das Maul ist an dieser Stelle ausgeblendet. In den drei Teilen liefen bei allen acht [Laternentests](laterne.json) null Animationen. Mit unverändertem Aufbau kostete das Lesen im Mittel 77,6 ms/s, ohne Tragegrafik 78,3 und mit vollständig ausgeblendeter Außenlaterne samt Schein 79,2. Der Test entnimmt die Tragegrafik nur vorübergehend. Die reguläre Karte behält die Wiederverwendung und die vier Minuten Standzeit der Laterne.

- Das Fenster zeigt denselben Wetterausschnitt von etwa 86,7 × 93,1 CSS-Pixeln. Es gibt genau einen Regensatz, drei laufende Fallbewegungen, 95 Tropfen mit ihrer Wiederholung und keine alte Wettergruppe. Alle sechs Himmelswolken ziehen weiter.
- Im langen Lauf sind 18 von 35 SVG-Wurzeln nach der CSS-Sichtbarkeitsprüfung verborgen, beim direkten Einstieg 17 von 34. Das zählt keine Überdeckung durch die Rückwand. Die drei Rauchbewegungen sind im Raum pausiert. Das Pi-Profil hält die drei Canvas-Flächen mit zusammen 30.000 Byte und blendet die SVG-Wolken am Schornstein aus. In beiden normalen Spurpaaren gibt es beim Lesen null Paint-Ereignisse der Lichtebene.
- Bei beiden Stichproben im Bett laufen keine Gefäßfilter mehr. In der ersten langen Probe reagierte der Pi-Beobachter 45-mal zwischen den Marken vor und nach dem Lesen. Es gab dabei weder einen Aufruf von `filterSync` noch einen erneuten Aufruf von `sync`. Die einmaligen Zeitgeber schwanken mit der Pose. Beide Karten haben je zwei Intervalle. Die eine ausstehende Bildanforderung während der Probe gehört zur Messung und ist danach weg.

## Einzelversuche

Nach dem langen Vorlauf begann jede Wiederholung an derselben Zimmertür. Bei gleicher Pi-Karte wechselte jeweils nur eine Komponente. Die arithmetischen Mittel der [beiden Reihenfolgen](einzelversuche.json) betrugen 88,7 ms/s mit allen Komponenten, 86,0 ohne Beobachter, 89,7 ohne Gefäßoptimierung und 85,4 mit SVG-Rauch. Schon die vier vollständigen Kontrollen reichten von 85,0 bis 91,5 ms/s. Die kleinen Unterschiede erklären den ursprünglichen Aufschlag nicht verlässlich.

Eine zweite Kontrolle hält nur auf der Testseite jeweils eine Bewegung für vier Sekunden in der Lesehaltung an. Zu Beginn und am Ende jeder der zwei entgegengesetzten Reihenfolgen laufen alle Bewegungen. Die folgenden Mittelwerte enthalten die Detailinstrumentierung.

| Kurzzeitig angehalten | Hauptthread ms/s | Stil ms/s | Paint-Ereignisse/s |
|---|---:|---:|---:|
| Nichts | 85,1 | 37,9 | 180 |
| Ofenflamme | 90,1 | 42,7 | 180 |
| Topfdampf | 84,3 | 40,1 | 120 |
| Regen | 84,1 | 41,0 | 180 |
| Himmelswolken | **55,3** | **10,8** | 180 |
| Lesebewegung des Gesichts | 80,7 | 38,5 | 133 |
| Atmung | 86,3 | 39,1 | 180 |

Der Dampf erklärt ein Paint-Ereignis je Bild. Das Anhalten des Wolkenzugs änderte die Paint-Anzahl kaum, senkte aber in beiden Reihenfolgen die Stilzeit erheblich. Die kurze Probe kann kleine Unterschiede nicht auflösen. In der ausgelieferten Karte läuft jede dieser Bewegungen weiter.

## Was die Detailspuren zeigen

In 0.67.0 saßen die beiden runden Kuppen als `::before` und `::after` direkt auf jeder bewegten `.cloud` und bezogen ihren Hintergrund über `background: inherit`. Chrome löste die Stile der sechs Wolken und ihrer zwölf Kuppen bei jedem Schritt von `drift` neu auf. Im ersten langen Pi-Lauf waren das 6.678 Auflösungen für die Wolken und 13.356 für ihre Kuppen. Im Standard waren es 6.684 und 13.368.

Die [Spurauswertung](../../../dev/pi-stilspur.mjs) ordnet die Knoten über `StyleRecalcInvalidationTracking` zu. Innerhalb eines `UpdateLayoutTree` auf dem markierten Renderer-Hauptthread misst sie die Zeit zwischen dem ersten und sechsten unterschiedlichen Wolkenknoten in `StyleResolver::ResolveStyle`. Der Abstand erfasst einen Teil des Stilabgleichs. Darin können auch andere Arbeiten liegen. Proben mit weniger als sechs Wolken bleiben für diesen Abstand leer.

![Zeit zwischen den Wolkenmarken in zwei Detailspuren vor und nach der Änderung](stilzeit.svg)

Vor der letzten großen Speicherbereinigung des ersten langen Pi-Laufs betrug dieser Abstand im Median 954,5 µs, danach 148,5 µs. Verglichen werden die 300 ms unmittelbar davor und danach. Der Effekt kommt in **beiden** alten Profilen vor. Die Bereinigung selbst dauerte in dieser Spur nur 1,3 ms. Entscheidend ist, wie lange die Stilberechnung zwischen den Bereinigungen teuer bleibt. Die Zeitpunkte variieren mit Vorlauf und Seitenladung.

In den [alten Detailspuren](spuren-vorher.json) lag die Stilzeit nach dem langen Vorlauf im ersten Paar bei 45,1 → 52,0 ms/s und in umgekehrter Reihenfolge bei 46,4 → 41,7 ms/s. Direkt waren es 44,9 → 41,3, nach der zusätzlichen Ruhezeit 42,0 → 41,5 und bei reiner Wetterfolge 43,8 → 45,2 ms/s. Die Aufzeichnungen belegen einen variablen, teuren Zeichenweg. Sie belegen weder eine feste Zusatzlast des Pi-Profils noch eine bestimmte interne Cache-Implementierung von Chrome. Auch die restliche Differenz außerhalb der Stilzeit variiert.

## Änderung in 0.67.1

Die [Wolkenform](../../../src/stil/szene.js) bleibt einmal definiert. Ihre eine Farbe läuft über `color` und `currentColor` in den bisherigen drei Sekunden. Beim Standard liegen beide Kuppen weiterhin direkt auf der Wolke. Nur der [Pi-Renderer](../../../src/grafik/hybrid.js) hängt je Wolke eine unbewegte, durchlässige Hülle für die beiden Kuppen ein. Sie fährt als Kind exakt mit. Beim Umschalten muss die Karte weder eine Bewegung noch einen Farbübergang neu starten. Standby, Profilwechsel und Aushängen entfernen die sechs Hüllen.

Zwei echte Kindelemente mit weiterhin ausdrücklich geerbtem Hintergrund beseitigten den Anstieg der Stilzeit nicht. Auch das Beschränken auf `background-color: inherit` reichte nicht. Der direkte Farbwert allein verringerte die Zeiten, ließ aber die zwölf wiederholten Stilauflösungen je Bild bestehen. Mit der inneren Hülle blieb der Aufwand auch zwischen den Speicherbereinigungen niedrig. Der Versuch mit vorgerasterter Rückwand und die breitere Abschaltung unsichtbarer Filter aus der [ersten Prüfung](../../raspberry-pi-pruefbericht-0.67.0.md) blieben wegen der dort dokumentierten Bildfehler verworfen.

In den [neuen Detailspuren](spuren-nachher.json) erreichten die sechs Wolken in beiden langen Pi-Läufen je 6.678 Stilauflösungen. Für ihre direkten Kinder blieben jeweils **18**. Der Zeitabstand betrug im Median 47 und 49 µs. Die Stilzeit sank von 43,6 und 51,2 im neuen Standard auf 20,1 und 20,5 ms/s im Pi-Profil.

Auch in den drei kürzeren Kontrollfolgen waren es im Pi-Profil jeweils nur 18 Stilauflösungen der direkten Kinder. Beim direkten Eintritt fiel die Stilzeit von 43,5 auf 17,1 ms/s, nach der zusätzlichen Ruhezeit von 38,4 auf 17,3 und nach den reinen Wetterwechseln von 44,0 auf 19,9. In der langen Folge blieben die [Zustände vor und während des Lesens](zustand-nachher.json) erhalten.

**Zeichenarbeit der langen Folge.** Die Tabelle summiert je Ereignis die Mikrosekunden aus beiden Detailspuren und teilt durch die gesamte Lesezeit. Angegeben sind ms/s. In der Haupttabelle des Prüfberichts stammt Paint aus den leichteren, separaten Chrome-Spuren. Die zusätzliche Protokollierung verändert das Zeitprofil.

| Chrome-Ereignis | 0.67.0 Standard → Pi | 0.67.1 Standard → Pi |
|---|---:|---:|
| Stilabgleich `UpdateLayoutTree` | 45,81 → 46,80 | 47,39 → 20,26 |
| Layout | 3,18 → 3,47 | 3,47 → 3,39 |
| PrePaint | 6,65 → 7,15 | 7,02 → 7,01 |
| Paint | 7,29 → 7,97 | 8,04 → 8,03 |
| Rasteraufgaben `RasterTask` | 7,60 → 7,83 | 7,86 → 7,65 |
| Ebenenaufteilung `Layerize` | 7,03 → 7,43 | 7,92 → 7,55 |
| Übergabe an den Compositor `Commit` | 4,00 → 5,70 | 4,20 → 5,53 |

Die Übergabe an den Compositor bleibt im Pi-Profil etwas teurer. Die neue Fassung verzeichnete 2.025 → 2.063 Rasteraufgaben und 2.228 → 2.227 Übergaben. Die Daten liefern keine vollständige GPU-Zeit. Insbesondere können Rasteraufgaben auf mehreren Threads gleichzeitig laufen.

## Gegenprobe mit demselben geöffneten Raum

Für die [Gegenprobe](wolkenkontrolle.json) blieb das Pi-Profil nach der vollständigen Vorgeschichte aktiv. Nur die sechs inneren Hüllen wurden abwechselnd entfernt und wieder eingesetzt. Die CSS-Bewegung der Wolken, die drei Rauchflächen mit ihren 30.000 Byte, der Beobachter und das Wetter liefen durchgehend mit ihrer normalen Logik. Pika begann jeden Lesevorgang an der Tür. Die zweite Seite begann mit der jeweils anderen Variante. Beide Seiten liefen ohne Chrome-Spur.

| Zeichnung der Kuppen | Vier Messungen des Hauptthreads in ms/s | Mittel ms/s | Stil ms/s | Layout ms/s | Skript ms/s |
|---|---|---:|---:|---:|---:|
| Direkt an der Wolke | 90,05 · 94,32 · 91,16 · 93,55 | 92,27 | 41,57 | 2,45 | 0,90 |
| Auf der inneren Hülle | 69,05 · 66,64 · 68,64 · 66,43 | 67,69 | 17,74 | 2,44 | 0,90 |

Alle vier Wechselpaare sparten Zeit. Von 24,58 ms/s Differenz entfallen 23,84 ms/s auf die Stilberechnung. Alle acht Lesevorgänge erreichten 60,0 Aufrufe/s und höchstens 17 ms Bildabstand. Damit ist der Vorteil der Hülle unabhängig von einem Wechsel des gesamten Profils oder einer neu geladenen Karte messbar.

## Gegenprobe im Standardprofil

Weil sich die Standardzeiten zwischen den vollständigen Durchläufen unterschieden, wechselte eine weitere [Kontrollreihe](standardkontrolle.json) nur die Wolkenregeln derselben Standardkarte. Die Seite verwendete die Regeln aus 0.67.0, nur die neue Farbangabe, nur die neuen Selektoren und beides zusammen. Bei vier verschiedenen Reihenfolgen stand jede Variante einmal an jeder Stelle. Der Test prüfte vor den zehn Sekunden Messzeit, dass die Wolken dieselbe Farbe hatten und ihre ursprünglichen Bewegungen durchliefen.

| Wetter | Software 60 Hz, bisher → neu in ms/s | RTX 4090, bisher → neu in ms/s |
|---|---:|---:|
| Warm | 43,1 → 42,9 | 157,3 → 155,4 |
| Nacht | 56,5 → 58,2 | 199,0 → 206,3 |
| Starkregen | 72,9 → 74,7 | 303,3 → 311,6 |

Die Mittel lagen nachts und bei Regen etwas höher. Die einzelnen Differenzen wechselten das Vorzeichen. Mit Software blieben es 60,0 Aufrufe/s und höchstens 17 ms Abstand. Auch mit der GPU war der höchste Einzelabstand der neuen Regeln in diesen drei Kontrollen jeweils gleich oder kleiner. Ein kleiner Mehraufwand der gemeinsamen Farbregel im Standard lässt sich mit diesen Messungen nicht ausschließen.
