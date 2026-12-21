# Pika 0.67.1 · Lokale Prüfung des Hybrid-Renderers

[Getestete Kartendatei](../pika-pet-card.js) · [Alle 15 Szenen](raspberry-pi/lesen/abschluss/vergleich.md) · [Leseaktion in Bildern](raspberry-pi/lesen/bildfolge.md) · [Garten und Schornstein](raspberry-pi/lesen/abschluss/rauch.md) · [Prüfung wiederholen](raspberry-pi/lesen/wiederholen.md)

**Der Mehrbedarf beim Lesen nach der vollständigen Vorgeschichte ist auf diesem Desktop behoben.** Bei 60 Hz brauchte das Pi-Profil der Endfassung im Mittel **54,73 statt 75,25 ms/s** auf dem Hauptthread. Das sind 27,3 % weniger. Alle vier freien Paare zeigten den Vorteil, unabhängig vom Startprofil. Beide Profile erreichten beim Lesen 60,0 Browseraufrufe/s, höchstens 16,8 ms p95, 17 ms Maximum und null verpasste Takte.

**Sämtliche Ergebnisse stammen vom Windows-Desktop.** Es gibt keine neuen Messwerte vom Raspberry Pi 4B. Home Assistant, Kiosk, Gerät und Nachbarprojekt blieben unverändert. Während der lokalen Prüfung gab es weder Deployment noch Commit oder Push.

## Lesen bei 60 Hz

Chrome 159.0.8154.113, AMD Ryzen 9 7950X3D, Software-Rasterung, 1024 × 600, DPR 1, `pixel_aspect: 1.07421875`, `large_controls: true`, `depth: true`, normale Bewegung. Für die neu gemessenen Fassungen liefen jeweils vier freie Paare und zwei weitere Paare mit Chrome-Spur. Pro Paar lud Chrome nacheinander zwei Seiten mit derselben Kartendatei und unterschiedlichen Profilen. Das erste Profil wechselte je Runde.

| Hauptthread beim Lesen | Standard ms/s | Pi-Profil ms/s | Gegenüber Standard |
|---|---:|---:|---:|
| [Historische 0.67.0](raspberry-pi/desktop-60hz.md) | 77,5 | 90,2 | +16,5 % |
| [Gesicherte 0.67.0 erneut gemessen](raspberry-pi/lesen/vorher-60hz.md) | 81,41 | 92,34 | +13,4 % |
| [Zwischenstand mit Wolkenhüllen](raspberry-pi/lesen/desktop-60hz.md) | 88,75 | 71,51 | −19,4 % |
| [Endfassung mit beiden Änderungen](raspberry-pi/lesen/abschluss/desktop-60hz.md) | **75,25** | **54,73** | **−27,3 %** |

Die Mittel der einzelnen Reihen schwanken auch im Standardprofil. Für den Vergleich zählen deshalb vor allem die unmittelbar aufeinanderfolgenden Seitenladungen eines Paars und die getrennten Versuche auf derselben Karte. Der alte Mehrbedarf wiederholte sich in allen vier Paaren. In der Endfassung sparte das Pi-Profil in den [einzelnen Paaren](raspberry-pi/lesen/abschluss/desktop-60hz.json) 20,26, 23,39, 19,82 und 18,58 ms/s. Von 20,52 ms/s Unterschied im Mittel entfallen 20,05 ms/s auf die Stilberechnung. Sie sank von 35,67 auf 15,62 ms/s. Paint lag bei 6,78 → 6,73 ms/s. Beide Profile erreichten einen maximalen JS-Heap von rund 6,6 MiB an den Messgrenzen der Leseaktion.

## Die anderen Szenen bei 60 Hz

Die [vollständige Tabelle](raspberry-pi/lesen/abschluss/desktop-60hz.md) enthält pro Szene Aufrufe/s, p95, Maximum, verpasste Takte/s, Hauptthread, Paint und JS-Heap. In der Endfassung war die mittlere Hauptthread-Zeit des Pi-Profils in allen 15 Szenen niedriger. In 59 von 60 Einzelvergleichen war der Wert günstiger. Die Ausnahme war ein Sprung aus dem Bau.

| Szene | Hauptthread Standard → Pi, ms/s | Änderung | Paint Standard → Pi, ms/s |
|---|---:|---:|---:|
| Kalter Tag | 49,14 → 34,18 | −30,5 % | 5,04 → 1,64 |
| Nacht | 61,54 → 44,52 | −27,7 % | 4,96 → 1,39 |
| Tür und Bau öffnen | 116,02 → 106,43 | −8,3 % | 8,87 → 8,01 |
| Bau schließen | 131,23 → 114,16 | −13,0 % | 10,66 → 9,66 |
| Starkregen | 78,69 → 51,38 | −34,7 % | 6,21 → 1,24 |
| Schneefall | 60,06 → 39,23 | −34,7 % | 5,36 → 1,37 |

Bei Kälte, Nacht und Starkregen entfielen in den zwei Spuren jeweils 722 von 722 Paint-Ereignissen der Lichtebene. Beim Öffnen lag der längste Bildabstand im Standard bei 50 ms und im Pi-Profil bei 33 ms. Beim Schließen waren es jeweils 33 ms. In der warmen Ruhephase stieg Paint leicht von 1,21 auf 1,54 ms/s.

**Schneefall bleibt eine Grenze.** Die mittlere Rate fiel bei Software-Rasterung von 55,14 auf 52,76 Aufrufe/s. Die geschätzten verpassten Takte stiegen von 4,86 auf 7,24 pro Sekunde. Der höchste p95 blieb bei 33,4 ms, der größte Abstand betrug 50 → 34 ms. Die vier Pi-Läufe erreichten einzeln 60,0, 48,0, 58,8 und 44,2 Aufrufe/s. In dieser Serie war bei Schnee in jedem Paar die zweite Seite flüssiger, zweimal je Profil. Das Muster trat in den früheren Serien nicht durchgehend auf.

Bei [24 weiteren Paaren](raspberry-pi/lesen/schneefall.md) auf jeweils derselben Karte mit wechselnder Anbindung der Wolkenkuppen lagen die Mittel bei 56,74 → 55,72 Aufrufen/s. Ein kleiner Nachteil bleibt möglich. Drei schnellere Varianten des Schneeausschnitts veränderten die Flockenkanten und blieben im Entwicklungsversuch. Die Endfassung behält den bisherigen Niederschlag und die volle Bewegung.

## Warum die lange Folge anders ausfiel

Nach dem Laternenlauf und dem Wetterwechsel ziehen sechs Wolken durch den Himmel hinter dem Fenster. In 0.67.0 berechnete Chrome bei jedem Schritt von `drift` auch den geerbten Hintergrund ihrer zwölf Rundungen neu. Im ersten langen Pi-Lauf waren das 6.678 Stilauflösungen für die Wolken und 13.356 für ihre Kuppen. Der Zeitbedarf je Schritt wuchs häufig bis zur nächsten Speicherbereinigung. Bei identischer Szene lag der Median zwischen der ersten und der sechsten Wolkenmarke vor und nach einer solchen Bereinigung bei 954,5 bzw. 148,5 µs.

Der Effekt trat in **beiden** alten Profilen auf. Die teuren Zeitabschnitte fielen je nach Vorlauf und Seitenladung anders aus. Die [Vergleiche von Direkteintritt, isoliertem Lesen, Wetterfolge und vollständigem Vorlauf](raspberry-pi/lesen/ursache.md) erklären, weshalb eine Einzelprobe den Befund verfehlen konnte. Die Spuren belegen den teuren Zeichenweg. Sie erklären keinen unveränderlichen Aufschlag von 16,5 % und erlauben keine Aussage über eine bestimmte interne Cache-Implementierung von Chrome.

![Zeitabstände der Wolkenmarken vor und nach der ersten Änderung](raspberry-pi/lesen/stilzeit.svg)

Die beiden Eingriffe wurden getrennt geprüft. Bei jeder Gegenprobe blieb jeweils eine Karte im selben Raum geöffnet. Wegen der unterschiedlichen Messzeitpunkte lassen sich die Einsparungen nicht addieren.

1. **Wolken.** Die [gemeinsame Form](../src/stil/szene.js) erhält ihre dreisekündige Farbüberblendung auf der Wolke. Nur der [Pi-Renderer](../src/grafik/hybrid.js) hängt je Wolke eine kleine, für Eingaben durchlässige Hülle für die beiden Kuppen ein. Sie fährt exakt mit der Wolke mit. In der [Gegenprobe](raspberry-pi/lesen/wolkenkontrolle.json) blieben Wetter, Rauch, Beobachter und Lesebewegung gleich. Mit den sechs Hüllen sank die Hauptthread-Zeit von 92,27 auf 67,69 ms/s, die Stilzeit von 41,57 auf 17,74 ms/s.
2. **Pausierte Rauchflächen.** Die Rauchbewegungen ruhten im Bau schon vorher. Die drei Canvas-Flächen hinter der Rückwand konnten den Browser trotzdem Zeit kosten. Bei vollständig geöffneter Stube und auf Ausflügen blendet das Pi-Profil sie jetzt zusätzlich aus. Beim Schließen und bei der Rückkehr bewegen sich dieselben Rauchkringel an ihrer bisherigen Position weiter. Die [Kontrolle mit unveränderten Wolken](raspberry-pi/lesen/abschluss/rauch.md) ergab beim Lesen 60,85 → 54,95 ms/s bei 60 Hz und 155,57 → 149,13 ms/s mit GPU. Die Richtung stimmte in allen acht Vergleichen überein.

Die 41 zusätzlichen Knoten nach dem Laternenlauf gehören zur abgestellten Laterne, ihrem Schein und der zwischengespeicherten Tragegrafik. Dort lief keine Animation mehr. Ein [Versuch ohne diese Teile](raspberry-pi/lesen/laterne.json) entlastete den Browser nicht. Es blieb genau eine Regengruppe. Beim Lesen war Pino schon weg, die Kreisblende abgebaut und die Gefäßfilter waren zur Ruhe gekommen. Die [Einzelversuche](raspberry-pi/lesen/einzelversuche.json) unterscheiden den Aufwand für Ofenflamme, Topfdampf, Atmung und Mimik. Alle Effekte und Bewegungen bleiben erhalten. Die Karte begrenzt die Bildrate nicht.

### Gegenprüfung mit der endgültigen Datei

Zwei weitere [Detailspurpaare und eine getrennte Zustandsprobe](raspberry-pi/lesen/abschluss/lesespuren.json) liefen mit der endgültigen Datei bei 60 Hz. In den zwei Pi-Spuren zählte Chrome für die bewegten Wolken 6.678 bzw. 6.684 Stilauflösungen, für ihre direkten Kinder jeweils nur **18**. Im Standard waren es bei derselben Wolkenbewegung 13.368 bzw. 13.356 für die Kuppen. Der Median zwischen den Stilmarken der ersten und sechsten Wolke betrug mit Standard 293,5 bzw. 351 µs, im Pi-Profil jeweils 37 µs.

Während der Lesehaltung bei 8,4 Sekunden zeigten beide Profile denselben rund 86,7 × 93,1 CSS-Pixel großen Fensterausschnitt, sechs ziehende Himmelswolken, drei Regenbewegungen und 95 Tropfen mit ihrer Wiederholung. Ofenflamme, die drei Dampfschleier, Atmung, Lesemimik und Kichern liefen weiter. Im Pi-Profil waren die drei pausierten Rauchflächen verborgen. Der `MutationObserver` reagierte im Lesezeitraum 45-mal, ohne Filter oder Renderer neu abzugleichen. Die beiden Intervalle blieben unverändert. Die einzelne Bildanforderung der Messung war danach abgebaut.

| Arbeit in den beiden zusätzlichen Detailspuren | Standard ms/s | Pi-Profil ms/s |
|---|---:|---:|
| Stilabgleich | 39,77 | 17,18 |
| Layout | 2,90 | 2,93 |
| Vorbereitung des Zeichnens | 6,12 | 5,95 |
| Paint | 6,74 | 6,53 |
| Rasteraufgaben | 7,34 | 7,36 |
| Ebenenaufteilung | 6,58 | 6,47 |
| Übergabe an den Compositor | 3,67 | 3,45 |

Die Detailaufzeichnung kostet selbst Zeit. Ihre Werte stehen hier zur Ursachenprüfung. Die Leistungstabellen verwenden die freien Läufe und die beiden separaten, leichteren Paint-Spuren.

## Desktop mit GPU

Die [GPU-Hauptfolge der Endfassung](raspberry-pi/lesen/abschluss/desktop-gpu.md) lief auf einer RTX 4090 mit aktiver GPU-Rasterung und aktivem GPU-Compositing. Beim Lesen lieferte Chrome im Mittel 182,3 → 182,5 Aufrufe/s. Die Hauptthread-Zeit sank von 185,06 auf 105,05 ms/s, also um **43,2 %**. Die Stilzeit sank von 107,39 auf 29,19 ms/s. Paint stieg leicht von 14,93 auf 15,17 ms/s. Der höchste p95 betrug beidseits 6,0 ms. Der größte Abstand lag bei 16 → 7 ms, ohne verpassten 60-Hz-Takt.

Das Pi-Profil brauchte in allen vier Paaren bei jeder der 15 Szenen weniger Hauptthread-Zeit. Die [Paare der Endfassung](raspberry-pi/lesen/abschluss/desktop-gpu.json) sind für sich zu lesen. Die [Ausgangskopie](raspberry-pi/lesen/vorher-gpu.md) und der [Zwischenstand](raspberry-pi/lesen/desktop-gpu.md) liefen meist bei rund 240 Aufrufen/s. Wegen dieser Unterschiede lassen sich die Zeiten in ms/s nur innerhalb der jeweiligen GPU-Serie direkt vergleichen.

**Der erste Besuch einer Szene kann stocken.** Im ersten Standardlauf der Endfassung traten 123 ms beim Fangen mit Pino, 165 ms beim Laternenlauf und 154 ms beim Öffnen auf. Bei den späteren Wiederholungen im selben Browser blieben die Abstände dieser Szenen unter 20 ms. Im [Zwischenstand](raspberry-pi-pruefbericht-wolken.md) traten vergleichbare Lücken bei vertauschter Startreihenfolge auch im ersten Pi-Lauf auf. Damit ist der Unterschied der Maxima kein belastbarer Profilvorteil.

Zwei [gesonderte Startspuren des Zwischenstands](raspberry-pi/lesen/gpu-start.json) zeigten beim Öffnen Aufrufe von `RasterDecoderImpl::DoEndRasterCHROMIUM::Flush` im GPU-Prozess von bis zu 192 bzw. 182 ms. Der längste Auftrag auf dem Renderer-Hauptthread dauerte im selben Abschnitt 10,2 bzw. 12,4 ms. Die Spur zeigt, an welcher Stelle der Browser wartete. Die interne Treiberursache und die Übertragbarkeit auf die V3D des Pi bleiben offen.

## Ergänzende Messungen mit der Endfassung

Für jede zusätzliche Szene liefen je Desktopumgebung vier freie Paare und zwei weitere Paare mit Chrome-Spur. In der Tabelle stehen Standard → Pi-Profil. Der letzte Wert bezieht die Hauptthread-Zeit der GPU-Reihe auf die Zahl der Aufrufe im Browser. So bleibt der Aufwand pro Aufruf auch bei unterschiedlichen Raten sichtbar.

| Szene | Software ms/s | GPU ms/s | GPU-Aufrufe/s | GPU ms je Aufruf |
|---|---:|---:|---:|---:|
| Warmer Tag | 44,2 → 28,2 | 164,8 → 67,3 | 225,4 → 239,9 | 0,731 → 0,281 |
| Kalter Tag | 53,5 → 32,4 | 161,9 → 75,3 | 225,5 → 240,0 | 0,718 → 0,314 |
| Nacht | 67,2 → 45,2 | 201,1 → 109,7 | 225,5 → 240,0 | 0,892 → 0,457 |
| Briefkasten mit Tipp | 61,2 → 42,6 | 124,2 → 76,9 | 182,7 → 183,0 | 0,680 → 0,420 |
| Erdbeere ohne Tipp | 56,3 → 39,1 | 118,9 → 65,6 | 183,2 → 183,0 | 0,649 → 0,359 |
| Flaschenpost mit Tipp | 44,1 → 43,1 | 83,4 → 85,6 | 182,9 → 182,9 | 0,456 → 0,468 |
| Schatzsuche mit Tipp | 62,0 → 44,6 | 129,2 → 80,1 | 182,6 → 182,8 | 0,707 → 0,438 |
| Verkehrte Welt ohne Tipp | 40,2 → 39,3 | 83,9 → 81,6 | 183,0 → 182,6 | 0,458 → 0,447 |

**Je 15 Sekunden auf der Wiese.** Die [längere Ruheprobe bei 60 Hz](raspberry-pi/lesen/abschluss/ruhe-60hz.md) bestätigt den Vorteil in allen zwölf freien Vergleichen. Die Hauptthread-Zeit sank bei Wärme um 36,2 %, bei Kälte um 39,3 % und nachts um 32,8 %. In beiden Profilen blieben die Bildabstände unter 18 ms, ohne verpassten Takt. [Einzelläufe bei 60 Hz](raspberry-pi/lesen/abschluss/ruhe-60hz-einzeln.json)

In der [GPU-Ruheprobe](raspberry-pi/lesen/abschluss/ruhe-gpu.md) erreichten die ersten drei freien Paare rund 240 Aufrufe/s. Zwischen den Seiten des vierten Paars wechselte die Rate von rund 240 auf 182. Das Paar bleibt in der Tabelle enthalten. Die beiden Paint-Spurpaare liefen bei rund 182 Aufrufen/s. In [zwei zusätzlichen freien Paaren](raspberry-pi/lesen/abschluss/ruhe-gpu-zusatz.json) mit ebenfalls rund 182 Aufrufen/s sank die Hauptthread-Zeit bei Wärme von 121,80 auf 45,66 ms/s, bei Kälte von 109,11 auf 49,64 und nachts von 139,78 auf 72,63. Auch bei gleicher Rate zeigte sich in jedem dieser Paare ein Vorteil. [Ursprüngliche GPU-Einzelläufe](raspberry-pi/lesen/abschluss/ruhe-gpu-einzeln.json)

**Geschichten.** Die fünf Messfenster beginnen mit der Entscheidung und dauern je zehn Sekunden. Bei den drei Geschichten der Pfotenpost erfolgte nach einer Sekunde ein Tipp. Bei der Erdbeere und bei „Verkehrte Welt“ blieb die Eingabe aus. Die [Softwareläufe](raspberry-pi/lesen/abschluss/geschichten-60hz.md) und die [GPU-Läufe](raspberry-pi/lesen/abschluss/geschichten-gpu.md) erreichten in allen 80 freien Messfenstern höchstens 17 ms und null verpasste 60-Hz-Takte. Die Abbruchkontrollen liefen gesondert.

Bei Briefkasten, Schatzsuche und Erdbeere sank die Hauptthread-Zeit mit Software in jedem Paar, im Mittel je Geschichte um 28 bis 31 %. Am Waldsee war der Unterschied nach der Rauchkorrektur klein. Die Flaschenpost lag bei 60 Hz 2,3 % unter Standard und auf der GPU 2,6 % darüber. In beiden Umgebungen zeigte je die Hälfte der Paare einen Vorteil. Bei „Verkehrte Welt“ waren jeweils drei Paare günstiger. Die GPU-Paint-Zeit war bei den beiden Seegeschichten im Pi-Profil etwas höher, mit 24,07 → 28,51 und 21,15 → 24,67 ms/s. Am See ist kein stabiler Geschwindigkeitsvorteil nachgewiesen. [Einzelläufe bei 60 Hz](raspberry-pi/lesen/abschluss/geschichten-60hz-einzeln.json) · [Einzelläufe mit GPU](raspberry-pi/lesen/abschluss/geschichten-gpu-einzeln.json) · [Gegenproben vor der Rauchkorrektur](raspberry-pi/lesen/waldsee.md)

## Bilder und Bedienung

Die [Bildprüfung der Endfassung](raspberry-pi/lesen/abschluss/bildpruefung.md) umfasst 38 bisherige Motive, 15 zusätzliche Leseaufnahmen und zwölf Zeitpunkte eines Gartenbesuchs. Die Fotouhr synchronisiert JavaScript, CSS und Web Animations. Der [Bühnenvergleich](raspberry-pi/lesen/abschluss/buehne.json) bestätigt die Reihenfolge der Ebenen, Positionen und Posen in allen 65 Motiven.

**Lesen.** Bei Software-Rasterung und DPR 1 sind alle 15 Leseaufnahmen pro Profil zwischen 0.67.0 und der Endfassung [bytegleich](raspberry-pi/lesen/abschluss/bildpruefsummen.json). Zwischen den beiden Profilen sind mit Software bei DPR 1 und 2 alle 13 Innen- und Übergangsbilder pixelgleich. Das gilt auch beim Sprung unter die Decke, Umblättern und beim Blick zur Lampe. Draußen gibt es die schon bekannten Unterschiede an den Rauchkanten.

[![Standard und Pi-Profil beim Umblättern mit achtfach verstärkter Differenz](raspberry-pi/lesen/abschluss/bilder/blatt-pi.png)](raspberry-pi/lesen/bildfolge.md)

**Garten.** Die zusätzlichen Bilder zeigten im Pi-Profil Rauch neben dem Baum, obwohl der Schornstein verschwunden war. Die neue Regel behebt diesen sichtbaren Fehler. Auf dem Software-Desktop sind die vier Aufnahmen von Garten und Beet bei Tag und bei Nacht in beiden Pixeldichten zwischen den Profilen pixelgleich. [Vorher, nachher und Gegenprobe in 128 Bildern](raspberry-pi/lesen/abschluss/rauch.md)

**Grenzen.** Die ersten Vergleiche der beiden Profile bestanden bei allen 65 Motiven in beiden Umgebungen und beiden Pixeldichten. Beim Versionsvergleich auf der RTX 4090 gab es Warnungen bei einzelnen der 38 bisherigen Motive und bei einer separaten Aufnahme der Schneeblende. In einer Zusatzkontrolle überschritt auch der Profilvergleich nach dem Tipp auf die Flaschenpost einmal die Mittelwertgrenze. Die Nachprüfung korrigiert eine fehlerhafte Zuordnung in der zusätzlichen Farbauswertung des Zwischenstands. Beim GPU-Regenwechsel blieben trotz Wiederholungen und vollständigem Neuzeichnen 274 Pixel ohne exakten Gegenwert, jeweils mit einer Stufe Abstand. Die [Erstbefunde](raspberry-pi/lesen/abschluss/bilder.json), die [Kontrolldaten](raspberry-pi/lesen/abschluss/bildkontrollen.json) und alle bisherigen Grenzwerte bleiben erhalten.

| Prüfung | Lokaler Befund |
|---|---|
| [Build und Rauchtests](raspberry-pi/lesen/abschluss/pruefungen.json) | `npm run build` und `node dev/build.mjs --pruefen` erfolgreich. `npm test` mit 1.144 bestandenen Tests, keine übersprungen. `npm run rauch` und `npm run rauch -- --renderer raspberry_pi` bedienten jeweils 392 Vorschauknöpfe und sechs Kartenknöpfe. Auch die 30 Minuten Zeitraffer pro Grundtest blieben fehlerfrei. |
| [Funktionen mit Software](raspberry-pi/lesen/abschluss/funktionen-software.json) und [mit GPU](raspberry-pi/lesen/abschluss/funktionen-gpu.json) | Je Umgebung 61 Prüfungen einschließlich 186 Wolkenstichproben. Darunter Tasten, Touch, Fokus im Tagebuch, Füttern, Streicheln, Kaffee, Rauchring, die Rauchphase bei Blende und Ausflug, Wind, Profilwechsel, Tipp auf eine Wolke und reduzierte Bewegung. |
| [Wenden](raspberry-pi/lesen/abschluss/wenden.json) und [Licht](raspberry-pi/lesen/abschluss/lichtwechsel.json) | 102 Zeitpunkte mit gleicher SVG-Struktur, Blickrichtung und Nasenlage. 1.000 Licht- und Posenwechsel mit 495 sichtbaren Filterproben bestanden. |
| Gemeinsamer Zustand | Zwei Karten mit simulierten Helfern erzeugten bei gemischten Profilen dieselben sechs Schreibvorgänge einschließlich Zeit und Wert wie zwei Standardkarten. Die Spiellogik und die Kommunikation mit Home Assistant sind unverändert. |
| Geschichten und Bedienung | Die acht erweiterten Rauchläufe bestanden in beiden Profilen. Darunter sind alle sechs Ausgänge der Pfotenpost, Morgentour mit Bach, Bett und Blattschirm, beide Spechtrhythmen im Wald, Waldsee und Flaschenpost, fünf Freundesgeschichten und die Gartenfolge bis zum Marmeladenbrot. Beide Kartengrößen, Touch, Enter und Leertaste wurden geprüft. |
| [Abbruch und Heimkehr](raspberry-pi/lesen/abschluss/geschichten.json) | Bei Briefkasten, Schatzsuche und Flaschenpost je Profil drei Abbruchstellen und drei abgeschlossene Durchgänge mit Tipp. Alle 36 Kontrollen danach fanden null übrige Szenenknoten und null laufende Szenenanimationen. Erdbeere und „Verkehrte Welt“ zusätzlich ohne Tipp. |
| [Freigabe mit Software](raspberry-pi/lesen/abschluss/abbau-software.json) und [mit GPU](raspberry-pi/lesen/abschluss/abbau-gpu.json) | Größen-, DPR- und Profilwechsel sowie erzwungene Kontextfehler bestanden. Bei 40 Abbauproben je Umgebung waren die Puffer sofort geleert. Leere Canvas-Hüllen waren bei 27 Software- und einer GPU-Probe kurz erreichbar. Nach einem vollständigen Browserbild blieben jeweils null. |

## Dauerbetrieb mit der Endfassung

Die [durchgehend sichtbare Karte](raspberry-pi/lesen/abschluss/dauer-sichtbar.json) lief mit dem Pi-Profil bei 60 Hz und Software-Rasterung **31 min 0,54 s** ohne Unterbrechung. Die Browseruhr lief in Echtzeit. Pika wählte die Aktionen selbst. Auch die Besuchsplanung und die kleinen Tiere liefen mit der normalen Spiellogik. Der Test verwendete lokale simulierte Helfer, einen kühlen Tag und die Zielmaße.

Sichtbarkeit und Laufkennung blieben erhalten. Die 63 Stichproben lagen 30,000 bis 30,017 s auseinander. Sie erfassten 19 verschiedene Aktionen, darunter Fangen mit Pino, die Erdbeere, das Duett und Seilspringen. In jeder Stichprobe waren sechs Wolkenhüllen und drei Rauchflächen mit zusammen 30.000 Byte aktiv. Der JS-Heap lag ohne erzwungene Speicherbereinigung zwischen 3,99 und 10,51 MiB. Es gab keinen Kartenfehler und keinen Rückfall. Die Zeitraffer der Rauchtests zählen hier nicht mit.

Der [zusätzliche Belastungstest](raspberry-pi/lesen/abschluss/dauer-software.json) lief mit derselben Datei und echter Uhr **31 min 20,90 s**. In 39 Runden wechselte die Karte unter anderem die Spur, spielte mit Pino, zeigte den Rauchring, wechselte Wetter und Kartengröße, öffnete den Bau, las im Bett und kehrte wieder nach draußen zurück. Hinzu kamen Profilwechsel und Standby. In jeder dritten Runde wurde die Karte aus- und wieder eingehängt.

Die Runden dauerten jeweils 47,92 bis 48,65 s. Alle 39 Messpunkte ergaben einen Renderer, eine Rauchschicht, drei Canvas-Objekte, sechs Wolkenhüllen, 35 Listener und zwei Intervalle. Die Zahl der einmaligen Zeitgeber lag zwischen 9 und 11, die der Animationen zwischen 23 und 27. Ohne die wechselnde Zahl der Glühwürmchen blieben es 1.374 Szenenknoten. Es blieb keine alte Wettergruppe zurück. Der JS-Heap nach Speicherbereinigung lag bei 4,23 bis 4,74 MiB, in den letzten zehn Runden bei 4,58 bis 4,59 MiB. Nach dem letzten Entfernen lagen Bildpuffer, erreichbare Canvas-Objekte, Wolkenhüllen, Zeitgeber und ausstehende Bildanforderungen bei null. Diese beiden Dauerläufe der Endfassung nutzten Software-Rasterung. Der [zusätzliche GPU-Dauerlauf](raspberry-pi/lesen/dauer-gpu.json) gehört zum Zwischenstand.

## Messverfahren und Grenzen

Die [Übersicht der Messdateien](raspberry-pi/lesen/README.md) ordnet die Ergebnisse den drei geprüften Dateien zu. Die Einzelläufe der Hauptfolge liegen für [Software](raspberry-pi/lesen/abschluss/desktop-60hz-einzeln.json) und [GPU](raspberry-pi/lesen/abschluss/desktop-gpu-einzeln.json) in tatsächlicher Reihenfolge vor. Sie enthalten die Messdauern mit drei Nachkommastellen in Millisekunden, Bildzählungen, Abstände, Heap-Stichproben, Puffer und Ereignisse aus den Spuren.

Die [Messseite](../dev/pi-messung.html) fährt zwölf reguläre Szenen und drei Zusatzproben ab. Dazu gehören die warme Wiese und echte Wenden beider Figuren mit Gegenwende und Abbruch durch Enter. In den Leistungsläufen gibt es eine Karte, eine freie Uhr, keine Screenshots und keine fortlaufenden DOM-Abfragen. Nur die gesonderten Diagnosen zählen Ressourcen und halten ausgewählte Zustände fest. Die [Auswertung](../dev/pi-auswertung.mjs) trennt freie Paare von den Spuren. Sie weist unter anderem verschiedene Bündel, unvollständige Paare und unerwartete Rückfälle zurück.

- Die Bildabstände stammen aus `requestAnimationFrame`. Die Tabellen enthalten jeweils den höchsten p95 der einzelnen freien Läufe sowie den längsten Einzelabstand. Die Schätzung verpasster 60-Hz-Takte nutzt die [gemeinsame Berechnung](../src/karte/messung.js). Sie gibt keinen Aufschluss über die tatsächliche Zahl am Display gezeigter Bilder.
- Die Hauptthread-Zeit kommt aus der Differenz von `TaskDuration` an den Szenengrenzen. Zeiten und Raten pro Sekunde sind nach Dauer gewichtet. Paint summiert die protokollierten Zeichenereignisse der getrennten Spuren. Rasteraufgaben können parallel laufen, und mehrere Ereignisse können ineinander liegen. Die Zahlen lassen sich daher nicht zu einer Gesamtzeit addieren.
- Heap ist die höchste Stichprobe des JS-Heaps zu Beginn oder Ende einer Szene. Im Belastungstest wurde am gleichen Punkt jeder Runde nach Speicherbereinigung gemessen. Die drei Rauchflächen belegen bei den Zielmaßen zusammen 30.000 Byte. Die Rechnung umfasst die eigenen RGBA-Puffer. Speicherbedarf von Chrome und Grafikkarte, Energieaufnahme, Temperatur und Drosselung am Pi sind offen.

## Einbau und Rückschaltung

Die Prüfung begann auf `main` bei `7faa97838be822625f6537a11ff253fa4b54760e` mit dem tatsächlich vorhandenen, noch nicht eingecheckten Stand. Vor dem ersten Build wurden 336 Dateien einschließlich Bündel, Messseite, Vorschau, Pfotenpost und Hybridprofil außerhalb des Projektordners gesichert und einzeln per SHA-256 abgeglichen. Der [bisherige Bericht](raspberry-pi-pruefbericht-0.67.0.md) wurde bytegenau archiviert. Die zugehörigen Messdateien blieben an ihren bisherigen Orten.

| Lokale Fassung | Bytes | SHA-256 |
|---|---:|---|
| Gesicherte 0.67.0 | 2.093.899 | `23be679e65287de19464451b84084cd220234da081dcad9982067a5446294387` |
| [0.67.1 nach der Wolkenoptimierung](raspberry-pi-pruefbericht-wolken.md) | 2.094.962 | `41cfd796af11c6942c2aa09b3615f467afce38d66c7fccfdc0e7636a7ba021c4` |
| **0.67.1 mit beiden Änderungen** | **2.095.265** | `344679671273348a1bc2baf035cedc115cf58f614e1ff6f7c97219f2fbfe67ce` |

Es gibt weiterhin genau eine [gemeinsame Kartendatei](../pika-pet-card.js). Ohne Einstellung, bei `standard` oder einem unbekannten Wert bleibt **Standard** aktiv. Erst `renderer: raspberry_pi` oder die Auswahl **Raspberry Pi** im Editor schaltet eine einzelne Karte um. Bei fehlendem oder verlorenem 2D-Kontext, einem Zeichenfehler oder überschrittener Puffergrenze übernimmt das vorhandene SVG den Rauch. Fehlt die nötige Animationsschnittstelle, belässt die Karte die Gefäßfilter im Standardzustand. Die Diagnose nennt die aktiven Komponenten und den Grund eines Rückfalls. Entfernen der Zeile oder die Wahl von Standard genügt zum Zurückschalten.

Pika und Pino, Interaktionen, Beleuchtung, Wetter, Erzählabläufe und Spielstände bleiben gemeinsam. Eine neue Geschichte benötigt weiterhin nur eine Implementierung. Die beiden Änderungen fügen weder eine weitere Spieluhr noch eine eigene Zeichenschleife oder Schreibzugriffe auf Home Assistant hinzu.

## Empfehlung für die Geräteprüfung

Nach getrennter Freigabe am Pi 4B beide Profile abwechselnd aus derselben Datei bei 1024 × 600, 60 Hz und gleicher Kühlung prüfen. Den ersten Besuch von Pino, den ersten Laternenlauf und die erste Blende festhalten. Je Profil mindestens 30 Minuten aufwärmen, die ganze Folge mehrfach abspielen und besonders Lesen nach der Nacht, Schließen, Schnee, den Waldsee, den Garten und die erste Eingabe nach Standby beobachten. Temperatur, ARM- und V3D-Takt, Statusbits und sichtbare Gleichmäßigkeit mitprotokollieren. Für den Ablauf und die Rückschaltung gilt die [Kiosk-Anleitung](raspberry-pi-kiosk.md). Der Kiosk wurde in diesem Lauf weder umgestellt noch am Gerät geprüft.
