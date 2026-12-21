# Bildtreue und Zeitsteuerung im Zwischenstand

Die Daten auf dieser Seite stammen aus dem ersten Stand mit optimierten Wolken. Der [Prüfbericht der Endfassung](../../raspberry-pi-pruefbericht.md) enthält die erneute Prüfung mit der zusätzlichen Rauchkorrektur.

[Bildfolge vom Laternenlauf bis zum Austritt](bildfolge.md) · [Daten der 53 Motive](bilder.json) · [Wenden](wenden.json) · [Schneebilder](schneebilder.json)

Alle Aufnahmen stammen vom Desktop. Auf jeder Seite beginnt dieselbe Testwelt am 17. Dezember 2026 um 15 Uhr mit derselben Zufallsfolge. Die [Fotouhr](../../../dev/pi-uhr.js) führt JavaScript, Timer und Bildanforderungen bis zur Aufnahmezeit. Chrome hält die Dokumentzeit an. Die Uhr stellt CSS-Animationen, Übergänge und Web Animations auf die zugehörigen Phasen. Der Vergleich prüft auch Posen, Wind, Niederschlag, Kreisblende, Fell, Pfoten und Licht. Die Leistungsmessung verwendet diese Uhr nicht.

## 38 bisherige Motive und 15 zusätzliche Leseaufnahmen

Pro Zeile stehen die Anzahl vollständig gleicher Bilder, das größte Kanalmaximum von 255 und der höchste mittlere absolute RGB-Abstand eines Bildes. Ausgang ist der Standard aus der gesicherten 0.67.0. Beide rechten Vergleichspartner stammen aus derselben 0.67.1. Die Tabelle zeigt die **ersten** Ergebnisse einschließlich der Warnungen.

| Reihe | Ausgang → Standard | Standard → Pi-Profil |
|---|---:|---:|
| 38 Motive · Software · DPR 1 | 34 · 5 · 0,000020 | 8 · 45 · 0,020673 |
| 38 Motive · Software · DPR 2 | 38 · 0 · 0 | 8 · 50 · 0,019821 |
| 38 Motive · RTX 4090 · DPR 1 | 10 · 38 · 0,004173 | 2 · 50 · 0,023506 |
| 38 Motive · RTX 4090 · DPR 2 | 9 · 33 · 0,000066 | 1 · 51 · 0,016732 |
| 15 Lesemotive · Software · DPR 1 | 15 · 0 · 0 | 13 · 42 · 0,003522 |
| 15 Lesemotive · Software · DPR 2 | 15 · 0 · 0 | 13 · 40 · 0,002021 |
| 15 Lesemotive · RTX 4090 · DPR 1 | 12 · 1 · 0,000007 | 10 · 39 · 0,003659 |
| 15 Lesemotive · RTX 4090 · DPR 2 | 6 · 11 · 0,038524 | 1 · 42 · 0,001947 |

Die bisherigen Grenzen bleiben bestehen. Der Standardvergleich verlangt null Pixel mit mehr als 16 Stufen und einen Mittelwert unter 0,002. Zwischen beiden Profilen sind es null Pixel über 64 Stufen und ein Mittelwert unter 0,04. Das Differenzbild verstärkt jeden Kanal achtfach.

**Im Bau** sind mit Software-Rasterung bei beiden Pixeldichten alle 13 Aufnahmen zwischen Öffnungs- und Schließblende einschließlich beider Blenden pixelgleich. Die beiden anderen Bilder zeigen die bekannten Kantenunterschiede zwischen Canvas-Rauch und SVG-Rauch. Über die Versionen hinweg stimmen bei DPR 1 auch die Pi-Bilder selbst in allen 15 Motiven [bytegenau](bildpruefsummen.json) überein. Das schließt die Regentropfen am Fenster, das Leselicht, den Dampf, das Buch, die Mütze und die Überdeckung durch die Decke ein.

Für dieselben 53 Zeitpunkte prüfte eine weitere Seitenladung die [Bühnenreihenfolge](buehne.json) über die [vorhandene DOM-Aufnahme](../../../dev/buehne-aufnahme.js). Die gemeldeten Figuren, ihre Reihenfolge, Rechtecke und Ebenen stimmten zwischen Ausgangskopie, neuem Standard und Pi-Profil überein. Hinzu kamen die Ebenen von Wetter, Rückwand, Pika und Vordergrund sowie Sichtbarkeit, Deckkraft und Tippverhalten von sieben Details im Bau.

Für den [direkten GPU-Vergleich des Pi-Profils über beide Versionen](pi-gegen-pi-gpu.json) wurden dieselben 15 Zeitpunkte auch mit dem gesicherten alten Pi-Profil aufgenommen. Bei DPR 1 waren zwölf Motive pixelgleich, der größte Abstand betrug eine Stufe. Bei DPR 2 waren vier Motive pixelgleich, der größte Abstand betrug zehn Stufen. Die höchsten Bildmittel lagen bei 0,000010 und 0,000018. Alle 30 Vergleiche lagen innerhalb der strengeren Grenzen des Versionsvergleichs.

**Wenden und Licht.** In sechs Folgen mit je 17 Aufnahmezeitpunkten sind SVG-Struktur, Blickrichtung und Nasenposition gleich. Der größte Kanalabstand betrug fünf Stufen zum Ausgangsstand und acht zwischen den Profilen. [Wenden von Pika und Pino](bilder/wende-links.png) · [Wende mit Blattschirm](bilder/wende-schirm.png). Bei [1.000 Licht- und Posenwechseln](lichtwechsel.json) stimmten alle 495 sichtbaren Referenzfilter. Zehn Gefäßfilter wichen nach Richtungswechseln um eine Einheit der sechsten Nachkommastelle ab.

## Was die Zusatzkontrollen klären

Bei der ersten Erprobung der langen Fotofolge unterschieden sich bereits zwei Ladungen der unveränderten 0.67.0 an der Unterkante der Ofenflamme. Die unabhängige Wiederholung lieferte für alle 13 Pixel über 16 Stufen an denselben Stellen den jeweils anderen RGB-Wert. Bei den Lesebildern wartet der Test daher auch mit Software-Rasterung 120 ms auf den Abschluss der Rasterung. Die angehaltene Aufnahmezeit bleibt dabei gleich.

Der eigene Wolkentest prüft Position, Größe, Rundungen, Farbe, Deckkraft, Richtung und Animationszeit sowie die Reaktion auf einen Klick. Er schaltet die Profile auch während einer dreisekündigen Überblendung um. Der Browser übernimmt eine neue Geschwindigkeit erst mit dem nächsten Bild. Ein erster GPU-Vergleich las die Wolkenzeit davor aus und fand eine Differenz von rund 0,000000000004 ms. Der Test lässt den Browser deshalb vor dem nächsten Zeitsprung den Wind übernehmen. Der exakte Gleichheitsvergleich besteht mit 186 Stichproben je Umgebung und allen drei Seitenladungen.

**GPU-Warnungen.** Bei 38 Motiven und DPR 1 markierte der Standardvergleich vier Pixel über 16 Stufen bei Flaschenpost und Schatzsuche. Beim Wechsel zum Starkregen lagen 5.573 Pixel jeweils höchstens zwei Stufen auseinander, der Bildmittelwert überschritt aber die Grenze. Die Kontrolle mit derselben 0.67.1 reproduzierte die Gegenwerte der vier markierten Einzelpixel sowie von vier Pixeln beim Regenwechsel. Bei DPR 2 bestätigte schon eine unabhängige Wiederholung die Gegenwerte aller drei markierten Einzelpixel.

**Korrektur der zusätzlichen Farbauswertung.** Im ersten Abgleich konnte bei einer Kontrolle mit zwei Ladungen derselben Datei ein RGB-Wert von seiner eigenen Version als Gegenwert zählen. Bei der erneuten Auswertung muss die jeweils andere Version oder das jeweils andere Profil den Wert an genau dieser Koordinate erreichen. Beim Regenwechsel blieben so in allen drei Durchläufen je 5.569 Pixel mit höchstens zwei Stufen Abstand ohne Gegenwert. Das betrifft die Zuordnung in der Zusatzkontrolle. Die ursprünglichen Bilder, Einzelabweichungen, Grenzwerte und Leistungsmessungen blieben erhalten.

Bei den zusätzlichen GPU-Lesebildern mit DPR 2 wichen beim Ablegen der Mütze viele Pixel geringfügig voneinander ab. Der Abstand betrug höchstens elf Stufen. Die erste Wiederholung lieferte an 243.067 der 243.088 Stellen den exakten Gegenwert, die zweite Wiederholung an den übrigen 21. Beim erneuten Öffnungsbild trat auch zwischen den Profilen einmal ein Mittelwert von 0,041321 auf. Der größte Abstand betrug acht Stufen. Ein Vergleich der 0.67.1 mit sich selbst überschritt an derselben Blende ebenfalls die Mittelwertgrenze. Von 259.925 abweichenden Pixeln des Profilvergleichs blieben zwei ohne exakten Gegenwert, beide mit einer Stufe im Grünkanal. Die dritte Serie bestand die Prüfung. [Einzelbefunde der Kontrollen](bildkontrollen.json)

## Gesonderte Schneeprobe

Hier vergleichen die Bilder das Pi-Profil aus 0.67.0 unmittelbar mit dem Pi-Profil aus 0.67.1. Die 35 Zeitpunkte enthalten beide Windrichtungen, Geschwindigkeiten bis zur maximalen Neigung von 28°, Wechsel zwischen Regen, Schnee und Mischwetter, Fenster und Blende sowie sieben Kartenformate mit unterschiedlichen Pixelkorrekturen. Vor der Aufnahme prüft der Test unter anderem die Zeiten der drei Fall- und drei Pendelanimationen und die Transformationen der Wolken, des atmenden Pikas und der Kerzen.

Beim normalen partiellen Neuzeichnen zeigten sich mit Software-Rasterung in zwei Motiven je drei Pixel über 16 Stufen am Adventskranz. Die Stelle blieb auch bei umgekehrter Versionsreihenfolge auffällig. Bei identischen Animationszeiten stimmten die Positionen und Stile der 96 Elemente im untersuchten Ausschnitt überein. Nach einer vollständigen Neuzeichnung stimmte jeder Pixel. Auf der GPU erzeugte eine erste Serie an Pikas Kontur 6.446 Pixel über 16 Stufen. Eine Gegenprobe mit zweimal 0.67.1 reproduzierte alle 6.446 Koordinaten und beide RGB-Werte exakt. Bei der unabhängigen Wiederholung des Versionsvergleichs blieb höchstens eine Stufe Abstand.

Mit `--vollbild` veranlasst nur die Fotoseite bei stehender Uhr einen Neuaufbau des ganzen Bilds. Sie setzt die Sichtbarkeit kurz aus, stellt sie wieder her und prüft vor der Aufnahme erneut, dass die Phasen und die Geometrie unverändert sind. Vor einem Sprung der Fotouhr übernimmt der Browser den Windwechsel und zeichnet auch das unmittelbar vorausgehende Bild. Die zusätzliche Prüfung nutzt dieselben strengen Grenzen wie der Standardvergleich.

Mit der abschließenden Zeitsteuerung waren bei DPR 1 und 2 mit Software alle 70 Bilder pixelgleich. Die GPU-Vergleiche bestanden ebenfalls, mit höchstens einer bzw. zehn Stufen Abstand und einem maximalen Bildmittel von 0,000261 bzw. 0,000086. In den ersten Versuchen hatte auch die Vollbildprobe auf der GPU noch bei der Blende oder im Wind die Mittelwertgrenze überschritten. Sämtliche Befunde beziehen sich auf die jeweiligen Aufnahmen. Die Sichtprüfung am Zielgerät steht aus.
