# Vom Laternenlauf bis zum Austritt

[Prüfbericht](../../raspberry-pi-pruefbericht.md) · [Prüfsummen der Endfassung](abschluss/bildpruefsummen.json) · [Prüfsummen des Zwischenstands](bildpruefsummen.json) · [Fotouhr](../../../dev/pi-uhr.js)

Die Bilder entstanden **am Windows-Desktop** mit Software-Rasterung, 1024 × 600 Pixeln und DPR 1. Jedes PNG enthält links Standard, in der Mitte das Pi-Profil und rechts den achtfach verstärkten absoluten Unterschied je RGB-Kanal. Schwarz bedeutet Übereinstimmung. Die Zahlen beziehen sich auf die Originalpixel vor der Verstärkung.

Für jedes Profil sind die 15 Einzelbilder der Endfassung im Vergleich mit dem gleichen Profil der gesicherten 0.67.0 bytegleich. Die 15 verlinkten Dreifachbilder stimmen ebenfalls bytegenau mit den erneut aufgenommenen Vergleichen der Endfassung überein.

Die Zeitmarke null ist der Beginn der Leseaktion nach dem Eintritt. JavaScript, Timer, CSS und Web Animations stehen für jede Aufnahme still. Die Zeitwerte gehören zur Fotouhr. Der Leistungstest läuft separat in Echtzeit.

| Zeit in ms | Motiv und Vergleichsbild | Abweichende Pixel | Max. Kanalabstand |
|---:|---|---:|---:|
| -3.270 | [Starkregen nach dem Laternenlauf](bilder/vor-bau-pi.png) | 684 | 28 |
| -1.700 | [Kreisblende beim Öffnen](bilder/blick-hinein-pi.png) | 0 | 0 |
| 0 | [An der Zimmertür](bilder/an-der-tuer-pi.png) | 0 | 0 |
| 3.680 | [Bettsprung vor der Drehung](bilder/bettsprung-pi.png) | 0 | 0 |
| 3.840 | [Decke vor den Pfoten](bilder/bettdecke-pi.png) | 0 | 0 |
| 5.090 | [Das Leselicht geht an](bilder/leselicht-pi.png) | 0 | 0 |
| 5.805 | [Das Buch kommt zum Vorschein](bilder/buch-auf-pi.png) | 0 | 0 |
| 8.400 | [Pika kichert](bilder/im-bett-pi.png) | 0 | 0 |
| 9.550 | [Beim Umblättern](bilder/blatt-pi.png) | 0 | 0 |
| 10.160 | [Blick zur flackernden Lampe](bilder/flackern-pi.png) | 0 | 0 |
| 13.750 | [Weiterlesen](bilder/weiterlesen-pi.png) | 0 | 0 |
| 17.560 | [Die Mütze hebt ab](bilder/muetze-ab-pi.png) | 0 | 0 |
| 18.075 | [Sprung aus dem Bett](bilder/aus-dem-bett-pi.png) | 0 | 0 |
| 21.800 | [Kreisblende beim Schließen](bilder/blick-hinaus-pi.png) | 0 | 0 |
| 23.275 | [Wieder vor dem Bau](bilder/wieder-draussen-pi.png) | 666 | 42 |

Beim Vergleich von 0.67.0 mit 0.67.1 ist jede der 15 PNG-Dateien je Profil bytegleich mit ihrem Gegenstück. Die Unterschiede zwischen den Profilen vor und nach dem Besuch betreffen den bereits in 0.67.0 anders gerasterten Schornsteinrauch.

Eine vollständige Galerie mit Einzelbildern und Schieberegler erzeugt der [Bildlauf](wiederholen.md#bild-verhalten-und-dauerlauf) im jeweiligen Ausgabeordner.
