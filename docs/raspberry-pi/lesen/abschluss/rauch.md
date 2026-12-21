# Wenn der Schornstein aus dem Bild verschwindet

[Prüfbericht](../../../raspberry-pi-pruefbericht.md) · [Vorherige Messungen am See](../waldsee.md) · [Zeitmessungen der Varianten](../rauch-verdeckt.json) · [Bild- und Phasenkontrolle](deckung-vorher.json)

## Befund am Gartenzaun

Die Wiese verschwindet beim [Gartenbesuch](../../../../src/stil/beet.js) mit dem Bau und seiner Lichtebene. Der Himmel bleibt sichtbar. Im Standard hängen die Rauchkreise im SVG der Lichtebene. Der [Pi-Renderer](../../../../src/grafik/hybrid.js) setzt seine drei kleinen Canvas-Flächen daneben. Deshalb konnten die pausierten Rauchkringel ohne Schornstein vor der Baumkrone stehen bleiben.

Eine neue [Fotofolge](../../../../dev/pi-fotos.js) geht mit Pika bei Tag und bei Nacht in den Garten und wieder zurück. Sie hält je sechs Zeitpunkte auf der Wiese, unter dem Busch, bei der Ankunft, am Beet, auf dem Rückweg und nach der Heimkehr fest. Die vorhandenen Grenzen gelten auch hier. Die erste Serie mit dem Zwischenstand `41cfd796…021c4` fiel bei vier Motiven durch. Die [Ergebnisse vor der Korrektur](garten-vorher.json) sind erhalten.

| Auf dem Windows-Desktop bei DPR 1 und Software-Rasterung | Größter Kanalabstand vor der Korrektur | Pixel über 64 Stufen | Mittlerer RGB-Abstand vorher | Abweichende Pixel nachher |
|---|---:|---:|---:|---:|
| Ankunft am Tag | 51 | 0 | 0,051234 | 0 |
| Beet am Tag | 51 | 0 | 0,051215 | 0 |
| Ankunft bei Nacht | 71 | 78 | 0,114439 | 0 |
| Beet bei Nacht | 71 | 78 | 0,114412 | 0 |

Links steht jeweils Standard, in der Mitte das Pi-Profil und rechts der achtfach verstärkte RGB-Abstand. Vor der Korrektur sind die Kreise am rechten Rand der Baumkrone und daneben im Himmel zu sehen.

![Garten vor der Korrektur mit isolierten Rauchkringeln](bilder/vorher-beet-hell-pi.png)

![Garten nach der Korrektur mit schwarzem Differenzbild](bilder/beet-hell-pi.png)

[Beet bei Nacht vorher](bilder/vorher-beet-dunkel-pi.png) · [Beet bei Nacht nachher](bilder/beet-dunkel-pi.png) · [Rauch nach der Heimkehr](bilder/heimkehr-hell-pi.png)

Die vier Garten- und Beetbilder der Endfassung waren auch bei doppelter Pixeldichte mit Software und bei DPR 1 mit der RTX 4090 zwischen beiden Profilen identisch. Bei DPR 2 mit der RTX 4090 lagen die größten Abstände pro Bild bei einer bis drei Farbstufen. Der höchste Bildmittelwert betrug 0,000017. [Alle zwölf Zeitpunkte pro Umgebung](bilder.json)

## Was das Ausblenden kostet

Am Waldsee war die Wiese zwar vollständig überdeckt, aber die drei pausierten Rauchflächen kosteten noch Zeit. Bei der [Einzelkontrolle](../waldsee-teile.json) sank der Aufwand auf derselben Pi-Karte mit dem ursprünglichen SVG-Rauch in allen vier Softwaredurchläufen, auf der GPU in drei von vier. Ein Tausch der Rauchdarstellung bei jedem Besuch wäre ein zusätzlicher Eingriff in die laufende Animation.

Deshalb verglich eine zweite Kontrolle auf der Testseite drei Zustände derselben Pi-Karte. Die drei Rauchflächen blieben mit ihren ursprünglichen Animationen und Puffern erhalten. Bei voller Überdeckung wurden sie entweder wie bisher nur pausiert oder zusätzlich mit `visibility: hidden` bzw. `opacity: 0` ausgeblendet. In jeder Leseprobe ging die komplette Folge von der kalten Wiese bis zum Laternenlauf und dem Eintritt voraus. Anschließend begann Pika auf zwei Seiten jeweils sechsmal an der Zimmertür. Am See liefen auf vier Seiten je vier Besuche, darunter jeweils einer mit dem Standardprofil. Die Position der Varianten in der Folge wechselte.

Die [56 Messfenster](../rauch-verdeckt.json) verwenden die echte Uhr. Die Tabelle zeigt das arithmetische Mittel von je vier Hauptthread-Zeiten in ms/s. Die beiden Desktopumgebungen sind getrennt ausgewertet.

| Szene | Browseraufrufe/s | Pi-Profil mit pausiertem Rauch | Zusätzlich `visibility: hidden` | Zusätzlich `opacity: 0` |
|---|---:|---:|---:|---:|
| Lesen im Bett · Software | 60 | 60,85 | **54,95** | 58,63 |
| Lesen im Bett · GPU | 240 | 155,57 | **149,13** | 153,52 |
| Verkehrte Welt · Software | 60 | 50,38 | **46,28** | 52,60 |
| Verkehrte Welt · GPU | 240 | 147,41 | 151,84 | 151,76 |

Beim Lesen sank die Zeit mit `visibility: hidden` in allen acht Vergleichen. Die Mittelwertdifferenz betrug −9,7 % mit Software und −4,1 % auf der RTX 4090. Am See ergab sich in drei von vier Softwarevergleichen ein Vorteil. **Auf der GPU ist am See kein stabiler Gewinn nachgewiesen.** In zwei Durchläufen war der Wert höher und in zwei niedriger. Das Mittel stieg um 4,4 ms/s. Der höchste p95 und der längste Abstand blieben dort für beide Pi-Varianten bei 4,3 und 5 ms. Die Ergebnisse sind Desktopwerte.

## Warum die Rauchphase erhalten bleibt

Die [neue CSS-Regel](../../../../src/stil/szene.js) gilt nur für `.pi-rauch` bei `.raum-offen` oder `.auf-ausflug`. Beide Klassen hielten die drei Bewegungen schon vorher an. Der [Bau](../../../../src/karte/stube.js) setzt die erste Klasse erst nach der Öffnungsblende und entfernt sie vor dem Schließen. Beim [Ausflug](../../../../src/karte/ausfluege.js) wechseln die Klassen unter dem Busch zusammen mit der Kulisse. Die Flächen bleiben im DOM und bekommen beim Zurückkehren die vorherige Sichtbarkeit. Die bestehenden Animationsobjekte laufen mit derselben Phase weiter. An der Himmelsebene, am antippbaren Rauchring und am Fenster ändert die Regel nichts.

Für den Erdhügel ist der Raum mindestens 372 Einheiten breit und 248 Einheiten hoch. Aus der [Position des Baus](../../../../src/karte/aufbau.js), dem [Kreisradius](../../../../src/grafik/areale.js), dem maximalen Windversatz von 14 Einheiten der Bauzeichnung und der Vergrößerung um den Faktor 2,3 ergibt sich in Raumeinheiten eine äußerste rechte Rauchkante von 164,85. Die linke Kante der [Fensteröffnung](../../../../src/grafik/stube.js) liegt selbst im schmalsten [Raum](../../../../src/logik/stube.js) bei 171,8. Mit einer halben Einheit Reserve für das Einpassen bleiben mehr als sechs Einheiten Abstand, bei den Zielmaßen mehr als 67.

Bei acht Kartenformaten wurden auf der Testseite [32 Bilder mit angehaltener Uhr](deckung-vorher.json) mit dem ursprünglichen Zustand verglichen. Dazu gehören die beiden maximalen Windrichtungen im Bau, Wald und Waldsee. Bei `visibility: hidden` waren 28 Bilder genau gleich, der größte Abstand betrug zwei Stufen. Nach der Heimkehr liefen dieselben drei Animationen in 100 ms um jeweils 100 ms weiter. Vier weitere Proben prüften den warmen Bachbesuch ohne Rauch. Der Bach setzt mindestens 12 °C voraus. Beim ersten Versuch mit einem Temperatursturz unter 12 °C beendete die Karte den Ausflug wie vorgesehen.

Die [Browserprüfung](../../../../dev/pi-funktion.mjs) kontrolliert zusätzlich die Sichtbarkeit, die Identität und die Zeit der drei Animationen für die Blende, die offene Stube, den Wald, den See, den Garten und die Rückkehr.

## Gegenprobe mit der Endfassung

Für den [erneuten Vergleich](deckung.json) wurden die Rauchflächen bei angehaltener Uhr vorübergehend sichtbar geschaltet. Die Aufnahme mit der normalen Sichtbarkeit der Endfassung musste bei identischer Zeit, Pose und Geometrie dieselben strengen Bildgrenzen einhalten. In allen 128 Proben war die normale Sichtbarkeit `hidden`. Nach der Rückkehr liefen dieselben drei Animationen weiter. In 16 zusätzlichen warmen Bachproben gab es wie vorgesehen keine Rauchpuffer.

| Desktop | DPR | Pixelgleiche Bilder von 32 | Größter Kanalabstand | Höchster Bildmittelwert |
|---|---:|---:|---:|---:|
| Software | 1 | 28 | 2 | 0,000021 |
| Software | 2 | 30 | 2 | 0,000009 |
| RTX 4090 | 1 | 29 | 2 | 0,000005 |
| RTX 4090 | 2 | 11 | 11 | 0,000246 |

Alle vier Reihen bestanden die strengere Prüfung für den Versionsvergleich. Für den Garten gilt der Vergleich mit dem ursprünglichen Standard oben. Dort wäre der zusätzlich sichtbare Rauch ein Bildfehler.
