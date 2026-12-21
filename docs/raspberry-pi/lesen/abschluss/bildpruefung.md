# Bildtreue der Endfassung

[Prüfbericht](../../../raspberry-pi-pruefbericht.md) · [Leseaktion](../bildfolge.md) · [Garten und Rauch](rauch.md) · [Messergebnisse](bilder.json)

Die 65 Motive der Endfassung wurden bei einfacher und doppelter Pixeldichte jeweils mit Software-Rasterung und mit einer RTX 4090 am Windows-Desktop aufgenommen. Jeder Durchgang verwendet drei nacheinander geladene Karten. Die erste zeigt den Standard aus der vor dem Build gesicherten 0.67.0. Die anderen beiden verwenden Standard und Pi-Profil der endgültigen 0.67.1 mit Prüfsumme `34467967…67ce`. Für die Leistungstests gab es keine Aufnahmen.

Die [Fotouhr](../../../../dev/pi-uhr.js) führt JavaScript, Timer und Bildanforderungen ab demselben Ausgangsdatum und mit derselben Zufallsfolge bis zum festgelegten Zeitpunkt. Die Dokumentzeit in Chrome bleibt stehen. CSS-Animationen, Übergänge und Web Animations werden auf ihre zugehörige Zeit gestellt. Die [Aufnahmeprüfung](../../../../dev/pi-labor.mjs) vergleicht unter anderem Posen, Wind, Niederschlag, Kreisblende, Fell, Pfoten, Licht und Rauchphasen.

## Erste Aufnahme je Umgebung

Pro Vergleich stehen in der Tabelle die **Zahl pixelgleicher Bilder**, der **größte Kanalabstand** von 255 und der **höchste mittlere RGB-Abstand** eines Bildes. Die Werte stammen aus dem ersten Lauf, einschließlich aller Warnungen.

| Motive | Desktop | DPR | 0.67.0 → Standard | Standard → Pi-Profil |
|---|---|---:|---:|---:|
| 15 Lesen | Software | 1 | 15 · 0 · 0,000000 | 13 · 42 · 0,003522 |
| 15 Lesen | Software | 2 | 15 · 0 · 0,000000 | 13 · 40 · 0,002021 |
| 15 Lesen | RTX 4090 | 1 | 9 · 1 · 0,000040 | 11 · 39 · 0,003666 |
| 15 Lesen | RTX 4090 | 2 | 6 · 10 · 0,000014 | 1 · 42 · 0,001947 |
| 12 Garten | Software | 1 | 12 · 0 · 0,000000 | 7 · 34 · 0,011181 |
| 12 Garten | Software | 2 | 12 · 0 · 0,000000 | 7 · 41 · 0,014178 |
| 12 Garten | RTX 4090 | 1 | 11 · 1 · 0,000001 | 6 · 27 · 0,013845 |
| 12 Garten | RTX 4090 | 2 | 8 · 1 · 0,000005 | 1 · 30 · 0,012207 |
| 38 bisherige | Software | 1 | 37 · 1 · 0,000002 | 7 · 45 · 0,020673 |
| 38 bisherige | Software | 2 | 38 · 0 · 0,000000 | 8 · 50 · 0,019821 |
| 38 bisherige | RTX 4090 | 1 | 9 · 38 · 0,008264 | 2 · 50 · 0,023506 |
| 38 bisherige | RTX 4090 | 2 | 16 · 33 · 0,000039 | 1 · 51 · 0,016732 |

Die strengen Grenzen zwischen den Versionen verlangen null Pixel über 16 Stufen und einen Mittelwert unter 0,002. Für die zwei Profile derselben Datei gelten null Pixel über 64 Stufen und ein Mittelwert unter 0,04. **Alle ersten Profilvergleiche** bestanden diese Grenzen. Die Versionsvergleiche der Lese- und Gartenbilder bestanden ebenfalls in allen vier Umgebungen. Auf der RTX 4090 gibt es im Versionsvergleich der 38 bisherigen Motive Warnungen. Sie sind unten einzeln aufgeführt.

- Beim [Lesen nach dem Laternenlauf](../bildfolge.md) sind die 13 Bilder von der Öffnungsblende bis zur Schließblende mit Software-Rasterung bei DPR 1 und 2 zwischen beiden Profilen identisch. Draußen sieht man die bekannten Kantenunterschiede zwischen Canvas und SVG am Rauch. Gegenüber dem jeweils gleichen Profil der 0.67.0 sind alle [30 Einzelaufnahmen bei DPR 1](bildpruefsummen.json) bytegleich.
- Am [Gartenzaun und am Beet](rauch.md) hat die Prüfung eine sichtbare Abweichung im Zwischenstand gefunden. Sie ist in der Endfassung behoben. Beide Tageszeiten und die Rückkehr sind in der Bildfolge enthalten.
- Für alle [65 Bühnenzustände](buehne.json) stimmten die von der [DOM-Aufnahme](../../../../dev/buehne-aufnahme.js) gemeldeten Figuren, ihre Reihenfolge, Rechtecke und Ebenen zwischen Ausgangskopie, Standard und Pi-Profil überein. Das gilt auch für die Reihenfolge von Wetter, Rückwand, Pika und Vordergrund sowie sieben zusätzliche Details der Einrichtung im Bau.
- Bei [102 Wendezeitpunkten](wenden.json) beider Figuren waren SVG-Struktur, Blickrichtung und Nasenlage identisch. Der größte Kanalabstand betrug drei Stufen zum Ausgangsstand und acht zwischen den Profilen. Bei [1.000 Licht- und Posenwechseln](lichtwechsel.json) stimmten alle 495 sichtbaren Referenzfilter. Nach Richtungswechseln wichen zehn Gefäßfilter um eine Einheit der sechsten Nachkommastelle ab.

## Kontrolle der GPU-Warnungen

Die [Kontrolldaten](bildkontrollen.json) enthalten die erste Aufnahme, unabhängige Wiederholungen, Vergleichsläufe mit derselben Datei sowie Proben mit getauschter Reihenfolge und vollständigem Neuzeichnen. Bei Überschreitung der Mittelwertgrenze wurden **alle** abweichenden Pixel berücksichtigt. Sonst wurden alle Stellen über der jeweiligen Kanalgrenze geprüft. Eine Bestätigung verlangt den exakten RGB-Gegenwert an derselben Koordinate bei identischer Zeit auf der jeweils anderen Version oder im jeweils anderen Profil.

Bei der Nachprüfung fiel ein Fehler im zusätzlichen Vergleichsskript für den Zwischenstand auf. Bei zwei Ladungen derselben Datei konnte ein wiederholter Wert auf seiner eigenen Version als Gegenwert gelten. Die [Auswertung des Zwischenstands](../bildkontrollen.json) ist korrigiert. Die aufgenommenen Bilder, die ursprünglichen Prüfergebnisse der Bildtests, ihre Grenzwerte und alle Leistungsmessungen blieben unangetastet.

**38 Motive bei DPR 1.** Der Rohvergleich der Standards meldete beim Wechsel zu Starkregen 5.573 Pixel mit höchstens zwei Stufen Abstand und einem Bildmittel von 0,004173. Beim Lichtwechsel mit der Tasse waren es 8.304 Pixel mit höchstens zwei Stufen und einem Mittel von 0,008264. Hinzu kamen bei Flaschenpost und Schatzsuche insgesamt vier einzelne Pixel über 16 Stufen. Die Gegenwerte der vier Einzelpixel und aller 8.304 Stellen am Tassenbild wurden an denselben Koordinaten bestätigt.

Beim Regenwechsel wiederholte sich das Muster auch bei umgekehrter Versionsreihenfolge. Für eine Zusatzprobe zeichnete der Browser das ganze Bild bei unveränderter Zeit noch einmal. Der Test kontrollierte dabei auch Animationszeiten, Pose, Fellfarben und Transformationen. Der direkte Versionsvergleich dieses neu gezeichneten Motivs ergab einen einzigen Pixel mit einer Stufe Abstand. Von den ursprünglichen 5.573 Stellen fanden sich mit allen Kontrollen an 5.299 die exakten Gegenwerte. **274 Pixel blieben ohne exakten Gegenwert, jeweils mit einer Stufe Unterschied.** Der Befund ist vom Rasterzustand abhängig. Er rechtfertigt keine pauschale Zuordnung aller Abweichungen zur Messstreuung.

**38 Motive bei DPR 2.** Im ersten Standardvergleich überschritt je ein Pixel bei Kaffee, Buch, Flaschenpost, Schatzsuche und dem später eingeblendeten Buch die 16-Stufen-Grenze. Das Maximum war 33. Die Kontrollen bestätigten alle fünf Gegenwerte. Beim zusätzlichen Versuch mit zwei Ladungen der Endfassung meldete der Profilvergleich nach dem Tipp auf die Flaschenpost einen Bildmittelwert von 0,059731 und höchstens 29 Stufen. Für alle 365.648 abweichenden Pixel fand eine andere Seitenladung den exakten Gegenwert des jeweils anderen Profils. Auch diese Warnung ist in den Kontrolldaten enthalten.

**Schneebilder.** Je 35 [Aufnahmen](bilder.json) prüfen Wind, gemischten Niederschlag, Fensterausschnitt, Kreisblende und sieben zusätzliche Kartenformate. Hier liefen beide Versionen im Pi-Profil. Der [Test](../../../../dev/pi-schnee.mjs) kontrollierte die Phasen auch beim vollständigen Neuzeichnen. Bei Software-Rasterung waren alle 70 Bilder in beiden Pixeldichten identisch. Bei DPR 2 mit der RTX 4090 bestand die erste Serie mit einem Maximum von zehn Stufen und einem höchsten Mittelwert von 0,000082.

Bei DPR 1 mit der RTX 4090 überschritt die Schneeblende zweimal die Mittelwertgrenze. Die ersten beiden Aufnahmen hatten 841 bzw. 635 abweichende Pixel, jeweils höchstens zehn Stufen, und einen Mittelwert von 0,006430 bzw. 0,004993. Alle Stellen hatten in den unabhängigen Kontrollen einen exakten Gegenwert. Die dritte Aufnahme der Blende lag mit einem Maximum von einer Stufe und einem Mittelwert von 0,000149 innerhalb der Grenze.

Die Warnungen der ersten Läufe bleiben ausgewiesen. Bei der Sichtkontrolle der Leseaktion gab es keinen erkennbaren Qualitätsverlust. Die Aussagen gelten für die geprüften Zeitpunkte auf diesem Desktop. Die Sichtprüfung auf dem Raspberry Pi steht aus.
