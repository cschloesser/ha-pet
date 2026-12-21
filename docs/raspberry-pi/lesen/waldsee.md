# Verdeckter Rauch am Waldsee

[Prüfbericht](../../raspberry-pi-pruefbericht.md) · [Vergleich beider Versionen](waldsee-wechsel.json) · [Einzelversuche](waldsee-teile.json)

Die hier untersuchte 0.67.1 ist der Zwischenstand vor dem Ausblenden der pausierten Rauchflächen. Die [zusätzliche Änderung](abschluss/rauch.md) und die Ergebnisse der Endfassung bei [60 Hz](abschluss/geschichten-60hz.md) und [mit GPU](abschluss/geschichten-gpu.md) sind getrennt dokumentiert.

Die beiden Ausflüge am See haben in der [ersten 60-Hz-Reihe](geschichten-60hz.md) höhere Hauptthread-Zeiten im Pi-Profil als im Standard. Beide Profile hielten 60 Hz. Hier ist der Unterschied zwischen den Profilen von der Änderung seit 0.67.0 zu trennen.

## Versionen und Reihenfolge

Für jede Geschichte und Umgebung liefen noch einmal vier freie und zwei instrumentierte Messpaare **je Version**. Jedes Profilpaar verwendete einen eigenen Browser. Bei den freien Paaren begann die gesicherte Version in Runde 1 und 4. In Runde 2 und 3 begann die neue Karte. Auch das erste Profil wechselte. Die [Anleitung](wiederholen.md#versionswechsel-am-waldsee) enthält die Aufrufe.

In der Tabelle stehen Hauptthread und Paint in Millisekunden je Sekunde. Die [Einzelwerte](waldsee-wechsel.json) enthalten zusätzlich Bildabstände, verpasste Takte, Heap und Zeit je Browseraufruf. Die Werte der getrennten Detailprüfung gehen in keine der Spalten ein.

| Desktop und Szene | 0.67.0 Standard → Pi | 0.67.1 Standard → Pi | Paint 0.67.0 Standard → Pi | Paint 0.67.1 Standard → Pi |
|---|---:|---:|---:|---:|
| Software · Flaschenpost | 58,7 → 60,5 | 55,8 → 61,2 | 15,35 → 16,80 | 15,35 → 16,11 |
| Software · Verkehrte Welt | 52,3 → 55,6 | 53,2 → 58,6 | 14,11 → 17,28 | 13,60 → 14,01 |
| GPU · Flaschenpost | 154,2 → 159,7 | 155,9 → 155,6 | 67,95 → 64,75 | 67,21 → 70,27 |
| GPU · Verkehrte Welt | 213,7 → 208,2 | 208,5 → 220,6 | 62,89 → 69,91 | 66,40 → 64,95 |

In den 32 freien Softwareläufen betrug der höchste p95 16,8 ms. Es gab keinen Abstand über 17 ms und keinen verpassten Takt. Der Mehraufwand gegenüber Standard trat schon mit der gesicherten Version auf. Im Pi-Profil lag die neue Fassung bei der Flaschenpost im Mittel 0,7 und bei „Verkehrte Welt“ 3,0 ms/s höher als die gesicherte Fassung. Die Version mit dem günstigeren Einzelwert wechselte in beiden Geschichten.

Die **GPU** erreichte während der freien Flaschenpost-Paare beider Versionen etwa 179 Aufrufe/s. Der Unterschied zwischen den zwei neuen Profilen war hier kleiner als 1 ms/s. Bei „Verkehrte Welt“ lieferte Chrome während aller freien Paare rund 240 Aufrufe/s. Hier lag das Pi-Profil in der neuen Version 12,2 ms/s über dem Standard und 12,5 ms/s über dem älteren Pi-Profil. Der längste Abstand betrug bei der Flaschenpost 16 ms, bei „Verkehrte Welt“ 13 ms.

Beim ersten GPU-Spurpaar der Flaschenpost wechselte die rAF-Rate zwischen beiden Profilen von 178,7 auf 240,0 Aufrufe/s. Das ursprüngliche Paint-Mittel ist daher für diesen Vergleich ungeeignet. Es bleibt in den Rohdaten erhalten. Beide Versionen erhielten je ein zusätzliches Spurpaar. Nur für diese Tabellenzeile stammt Paint aus den [Spurpaaren 2 und 3](waldsee-paint-gpu.json) mit 239,8 bis 240,0 Aufrufen/s. Dort stehen auch die einzelnen Zeiten pro Aufruf. Die freien Messungen bleiben unverändert.

## Was während der Entscheidung läuft

Am See ruht der [Wolkenzug](../../../src/stil/ausfluege.js). Die Wolken sind in der Spur vor und nach dem Messfenster wiederzufinden. In einer eigenen Chrome-Detailspur je Geschichte und Profil wurden die drei eingeschalteten Wolken über `StyleRecalcInvalidationTracking` zugeordnet. Während der zehn Sekunden gab es in allen vier Fällen **null** Stilauflösungen der zugeordneten Wolken oder ihrer direkten Kinder. Beim Lesen im Bett zogen die Wolken am Fenster vorbei.

Die [Rauchbewegungen](../../../src/stil/stube.js) pausieren am See ebenfalls. Den aufwendigen Teil der Landschaft zeichnet das SVG `waldsee-bild`. In allen vier Detailspuren erfasste Chrome je 601 Paint-Ereignisse für dieses SVG, für die Lichtebene der Wiese jeweils null. Beim Übergeben der Zeichnung an den Compositor war das Pi-Profil in den beiden Spuren etwa 1,0 und 1,4 ms/s teurer. Die Summe der erfassten Rasterzeiten war etwas kleiner. Die Spuren weisen keinen einzelnen durchlaufenden Effekt der verdeckten Wiese als Erklärung für die ganze Differenz aus.

## Jeweils nur einen Teil im Pi-Profil wechseln

Vier Karten liefen nacheinander. Auf jeder spielte Pika „Verkehrte Welt“ viermal. Jede Variante stand einmal an jeder Position. In zwei Durchgängen blieben Standard und das Pi-Profil unverändert. In den beiden anderen wurde auf der Testseite jeweils nur ein Teil des Pi-Profils gewechselt. Einmal saßen die Wolkenkuppen wieder direkt an der bewegten Wolke. Einmal übernahm das vorhandene SVG den Rauch, die Wolkenhüllen blieben in der Karte. Die Probe kontrollierte die Zeichenwege an den Grenzen jedes Messfensters.

| Variante | Software · Hauptthread ms/s | Software · Stil ms/s | GPU · Hauptthread ms/s | GPU · Stil ms/s |
|---|---:|---:|---:|---:|
| Standard | 48,96 | 10,45 | 151,64 | 31,47 |
| Pi-Profil | 54,53 | 10,71 | 156,10 | 31,84 |
| Pi-Profil mit direkten Kuppen | 52,98 | 10,52 | 154,13 | 32,05 |
| Pi-Profil mit SVG-Rauch | 48,74 | 10,30 | 152,01 | 31,89 |

Die [Kontrolle auf derselben Karte](waldsee-teile.json) weist auf die drei pausierten Canvas-Flächen hin. Der Wechsel zurück zu SVG sparte bei Software-Rasterung in vier von vier Durchläufen Zeit, auf der GPU in drei von vier. Der Effekt der Wolkenhüllen war kleiner und wechselte das Vorzeichen. Bei Software-Rasterung liefen alle Varianten mit 60 Aufrufen/s, auf der RTX 4090 mit etwa 178 bis 179 Aufrufen/s.
