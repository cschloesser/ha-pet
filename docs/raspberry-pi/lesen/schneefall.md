# Schnee und Bildabstände

[Prüfbericht](../../raspberry-pi-pruefbericht.md) · [Kontrollmessungen](schneekontrolle.json) · [Bildergebnisse](schneebilder.json)

Die Gegenproben auf dieser Seite verwenden die erste Fassung mit optimierten Wolken. Der [abschließende Vergleich](abschluss/vergleich.md) und die [Bildkontrollen der Endfassung](abschluss/bildpruefung.md) enthalten die Wiederholung mit der zusätzlichen Rauchkorrektur.

Im ersten [60-Hz-Vergleich der 0.67.1](desktop-60hz.md) fiel unter Schnee die Hauptthread-Zeit von 63,2 auf 43,8 ms/s. Gleichzeitig kam der Browser mit dem Pi-Profil auf 51,5 statt 52,0 Aufrufe/s. In der [ersten Referenzmessung](vorher-60hz.md) mit 0.67.0 waren es 52,5 und 56,9 Aufrufe/s. Dieser Unterschied war Anlass für eine weitere Prüfung.

Beim [direkten Wechsel der Versionen](versionswechsel.md) streuten die Werte auch ohne den neuen Zeichenweg. Im Standard änderte sich die Rate von 48,0 auf 56,1, im Pi-Profil von 56,0 auf 54,0 Aufrufe/s. Auf der RTX 4090 erreichte das neue Pi-Profil 239,4 Aufrufe/s, der Standard 240,0. Die Desktopwerte erlauben keine Aussage über die Gleichmäßigkeit am Pi.

## Nur die Wolken wechseln

Die Prüfkarte blieb für sechs Messfenster von je zehn Sekunden bei unverändertem Schnee und Wind 8 geöffnet. Die sechs laufenden Fall- und Pendelanimationen und die Zahl der Flocken wurden kontrolliert. Zwischen den Fenstern wechselte ausschließlich die Anbindung der Wolkenkuppen. Vier Seitenladungen mit wechselnder Startreihenfolge und eine Wiederholung ergaben insgesamt 24 Paare.

| Software-Rasterung | Aufrufe/s | Hauptthread ms/s | Stil ms/s | Verpasste Takte/s | Höchster p95 / Max. |
|---|---:|---:|---:|---:|---:|
| Kuppen direkt an der Wolke | 56,74 | 61,47 | 34,79 | 3,26 | 33,4 / 50 ms |
| Kuppen auf innerer Hülle | 55,72 | 41,45 | 14,70 | 4,28 | 33,4 / 50 ms |

In allen 24 Paaren sank die Hauptthread-Zeit. Die Bildrate war mit Hülle in 14 Paaren niedriger und in neun höher, in einem bis auf die zweite Nachkommastelle gleich. Die einzelnen Differenzen lagen zwischen −9,0 und +4,1 Aufrufen/s, der Median bei −0,5. Ein kleiner Nachteil bei Software-Rasterung bleibt möglich. Am Gerät sollte man bei dieser Szene besonders auf kurze wiederkehrende Aussetzer achten.

## Warum beide Schneeausschnitte erhalten bleiben

Drei Gruppen fallen unterschiedlich schnell. Innerhalb jeder Gruppe pendelt eine Hülle seitlich. Beide Bewegungen haben einen eigenen rechteckigen Ausschnitt. Bei Wind ist das gesamte Muster schräg gestellt. Der Versuch änderte nur die Art, wie diese Ausschnitte zusammengesetzt werden. Alle 55 Flocken, die Wiederholung, der Wind, die Transparenz und die Phasen blieben erhalten.

Eine reine Beschränkung auf den inneren Ausschnitt, zusätzliche Isolation und eine gemeinsame äußere Begrenzung am Niederschlagsbehälter erreichten im kontrollierten Versuch jeweils 60,0 Aufrufe/s und maximal 17 ms. Die unveränderten Kontrollen erreichten hier im Mittel 57,4 Aufrufe/s. Andere Versuche mit zusätzlichen Ebenen oder geänderten Clipping-Eigenschaften ergaben keinen vergleichbar stabilen Gewinn.

Die [35 Bildzeitpunkte](bildpruefung.md#gesonderte-schneeprobe) prüfen auch wechselnde Windrichtungen, die Überblendung, das Fenster und die Grenze zum Hochformat. Ohne den äußeren Ausschnitt änderte sich bei Wind die Rasterung an den Flockenkanten. Ein Vergleich bei identischer Zeit und identischem Muster zeigte also trotz gleichbleibender Bahn andere Pixel. Die drei schnelleren Varianten blieben im [Entwicklungsversuch](../../../dev/pi-wetterversuch.js). Die gemeinsame Kartendatei zeichnet den Niederschlag unverändert.

Die Sichtkontrolle wiederholte jeden Versuch mit vollständig neu gezeichneten Bildern bei DPR 1. Die unveränderte Schneegrafik ist in allen 35 Motiven mit dem Ausgangsstand pixelgleich. Für die Maskenversuche galten genau dieselben Grenzen von 16 Stufen und einem mittleren Abstand unter 0,002.

| Aufbau | Pixelgleiche Motive | Pixel über 16 Stufen in 35 Bildern | Größter Kanalabstand | Höchster mittlerer Abstand |
|---|---:|---:|---:|---:|
| Unverändert | 35 | 0 | 0 | 0 |
| Innerer Ausschnitt allein | 9 | 221 | 56 | 0,021358 |
| Mit Isolation | 9 | 221 | 56 | 0,021358 |
| Mit gemeinsamer Außenbegrenzung | 9 | 158 | 60 | 0,015457 |

Beim gleichen Motiv 4,2 Sekunden nach dem Wetterwechsel zeigt der [Vergleich der ausgelieferten Grafik](bilder/schnee.png) eine schwarze Differenzfläche. Im [Versuch mit nur einem Ausschnitt](bilder/schnee-versuch.png) weichen 615 Pixel voneinander ab, davon neun um mehr als 16 Stufen. Die rechte Spalte verstärkt die RGB-Differenz achtfach.
