# Pika 0.67.1 · Zwischenstand nach der Wolkenoptimierung

**Dieser Bericht dokumentiert die erste Fassung vom 20. Dezember vor der zusätzlichen Korrektur des verdeckten Rauchs.** Die Tabellen und Bilder hier gehören zu SHA-256 41cfd796…021c4. Der [aktuelle Prüfbericht](raspberry-pi-pruefbericht.md) enthält die Ergebnisse des ausgelieferten Bündels.

[Ursache und Gegenproben](raspberry-pi/lesen/ursache.md) · [Bildfolge](raspberry-pi/lesen/bildfolge.md) · [Prüfung wiederholen](raspberry-pi/lesen/wiederholen.md) · [Archiv 0.67.0](raspberry-pi-pruefbericht-0.67.0.md)

**Der Mehrbedarf beim Lesen ist im lokalen Vergleich behoben.** Bei 60 Hz sank die Hauptthread-Zeit im Pi-Profil im Vergleich zum neuen Standard um 19,4 %. Vor der Änderung hatte das Pi-Profil in derselben Prüfung 13,4 % mehr gebraucht. In allen vier neuen Messpaaren war es günstiger. Beide Profile erreichten beim Lesen 60,0 Browseraufrufe/s, höchstens 16,8 ms p95, 17 ms Maximum und null verpasste Takte.

**Alle Messungen stammen vom Windows-Desktop.** Es gibt keine neuen Messwerte vom Raspberry Pi 4B. Home Assistant, Kiosk, Gerät und Nachbarprojekt blieben unverändert. Während der lokalen Prüfung gab es weder Deployment noch Commit oder Push.

## Ergebnis bei 60 Hz

Chrome 159.0.8154.113, AMD Ryzen 9 7950X3D, Software-Rasterung, 1024 × 600, DPR 1, `pixel_aspect: 1.07421875`, `large_controls: true`, `depth: true`, normale Bewegung. Pro Version liefen vier freie Paare und zwei weitere Paare mit Chrome-Spur. In jeder Runde lud der Browser die beiden Profile nacheinander aus derselben Datei. Das startende Profil wechselte je Runde.

| Szene | Hauptthread 0.67.0 Standard → Pi, ms/s | Hauptthread 0.67.1 Standard → Pi, ms/s | Unterschied in 0.67.1 | Paint 0.67.1 Standard → Pi, ms/s |
|---|---:|---:|---:|---:|
| Kalter Tag | 53,9 → 49,2 | 57,8 → 41,5 | −28,2 % | 5,72 → 1,81 |
| Nacht | 62,9 → 63,5 | 76,4 → 49,8 | −34,9 % | 5,70 → 1,68 |
| Tür und Bau öffnen | 123,2 → 128,8 | 130,5 → 121,9 | −6,6 % | 10,69 → 8,08 |
| **Lesen im Bett** | **81,4 → 92,3** | **88,7 → 71,5** | **−19,4 %** | **7,76 → 8,40** |
| Bau schließen | 138,8 → 135,2 | 139,4 → 131,8 | −5,5 % | 12,68 → 10,64 |
| Starkregen | 86,0 → 80,2 | 97,4 → 60,7 | −37,6 % | 7,24 → 1,65 |
| Schneefall | 60,6 → 68,9 | 63,2 → 43,8 | −30,7 % | 5,39 → 0,88 |

Die Tabellen für [0.67.0](raspberry-pi/lesen/vorher-60hz.md) und [0.67.1](raspberry-pi/lesen/desktop-60hz.md) enthalten **alle 15 Szenen** mit Bildrate, p95, Maximum, verpassten Takten/s, Hauptthread, Paint und JS-Heap. In den Messdaten [vorher](raspberry-pi/lesen/vorher-60hz.json) und [nachher](raspberry-pi/lesen/desktop-60hz.json) stehen auch die einzelnen Paare und aktiven Zeichenwege. Die [historische Messung](raspberry-pi/desktop-60hz.md) mit 77,5 → 90,2 ms/s bleibt separat erhalten.

- Im Pi-Profil sank der Aufwand beim Lesen über die beiden ersten Messreihen von 92,34 auf 71,51 ms/s. Auch die Zeiten im Standard schwanken zwischen Läufen. Zwei zusätzliche [Durchgänge mit wechselnden Bündelversionen](raspberry-pi/lesen/versionswechsel.md) ergaben im Pi-Profil 90,3 → 67,8 ms/s. In der Endfassung lag die mittlere Hauptthread-Zeit des Pi-Profils in allen 15 Szenen unter der des Standards.
- Der Gewinn beim Lesen kommt aus der Stilberechnung. Sie sank im neuen Bündel von 43,34 auf 20,09 ms/s. Die Paint-Zeit stieg um 0,64 ms/s. Auf der kalten Wiese, nachts und im Starkregen entfielen in beiden Spuren zusammen jeweils 722 von 722 Paint-Ereignissen der Lichtebene.
- Beim Öffnen sank der höchste p95 von 33,3 auf 16,8 ms. Beim Schließen lagen die Werte bei 33,4 bzw. 33,3 ms. In beiden Profilen traten bei beiden Übergängen einzelne Abstände bis 50 ms auf. Auch bei Schnee bleibt die Ausgabe auf diesem Desktop mit Software-Rasterung ungleichmäßig.
- Beim [Schneefall](raspberry-pi/lesen/schneefall.md) ergaben 24 weitere Wechselpaare im selben Pi-Profil mit den neuen Wolken im Mittel 55,72 statt 56,74 Aufrufe/s. Dabei sank die Hauptthread-Zeit von 61,47 auf 41,45 ms/s. p95 und Maximum blieben bei 33,4 und 50 ms. Drei Varianten mit 60 Aufrufen/s veränderten die Flockenkanten. Der bisherige Niederschlag bleibt erhalten.

### Je 15 Sekunden auf der Wiese

Eine eigene [Ruheprobe bei 60 Hz](raspberry-pi/lesen/ruhe-60hz.md) wiederholt die drei längeren Wetterphasen der [früheren Messung](raspberry-pi/ruhe.json). Im Pi-Profil sank die Hauptthread-Zeit in allen zwölf freien Vergleichen. Die Mittel betrugen bei Wärme 54,0 → 32,0 ms/s, bei Kälte 75,6 → 38,9 und nachts 77,7 → 49,2. Bei Kälte und Nacht gab es im Pi-Profil jeweils null statt 1.802 Paint-Ereignissen der Lichtebene in den beiden Spuren. Bei Wärme stieg die Paint-Zeit etwas, von 1,58 auf 1,94 ms/s.

Der zweite kalte Standardlauf benötigte 122,2 ms/s, darunter 91,9 für die Stilberechnung. Die drei übrigen Standardläufe lagen zwischen 58,3 und 61,2 ms/s. Der hohe Wert bleibt in der Tabelle enthalten. Der Median der vier [Paardifferenzen](raspberry-pi/lesen/ruhe-60hz.json) betrug bei Kälte −22,3 ms/s. Beide Profile erreichten in allen drei Phasen 60,0 Aufrufe/s und höchstens 17 ms Bildabstand.

## Ursache und Änderung

Bei Starkregen ziehen sechs Himmelswolken am Fenster vorbei. Chrome berechnete mit jedem Schritt auch den geerbten Hintergrund ihrer zwölf Rundungen neu. Die Zeit dafür wuchs häufig bis zur nächsten Speicherbereinigung. Die Zeitpunkte waren je nach Vorgeschichte und Seitenladung anders. Der Schornsteinrauch war in beiden Profilen korrekt pausiert. Es gab keinen zweiten Regensatz, keinen verbliebenen Pino und keinen erneuten Start der Gefäßfilter während des Lesens.

[Die Detailspuren und Einzelversuche](raspberry-pi/lesen/ursache.md) trennen diesen Engpass von der übrigen Streuung. Beim [Wechsel im selben offenen Raum](raspberry-pi/lesen/wolkenkontrolle.json) blieben Karte, Wetter, Rauch und Gefäßfilter gleich. Nur die beiden Rundungen je Wolke wechselten ihre Anbindung. Der Aufwand sank von 92,27 auf 67,69 ms/s, davon entfielen 23,84 ms/s auf die Stilberechnung.

![Zeit zwischen den Stilmarken der ersten und sechsten Wolke](raspberry-pi/lesen/stilzeit.svg)

Die [gemeinsame Zeichnung](../src/stil/szene.js) verwendet eine einzige dreisekündige Farbüberblendung je Wolke. Nur der [Pi-Renderer](../src/grafik/hybrid.js) setzt je Wolke eine innere HTML-Hülle für die beiden Rundungen ein. Die Hüllen sind für Eingaben und Hilfstechniken durchlässig. Die vorhandene Animation bewegt weiterhin die ganze Wolke. Es gibt keine neue Spieluhr, keine zusätzliche Zeichenschleife und keinen weiteren Pixelpuffer. Pika und Pino, alle Posen, Fenster, Dampf, Buch, Licht, Bettdecke und Handlung blieben in ihren vorhandenen Ebenen.

## Desktop mit GPU

Die RTX 4090 meldete in beiden Versionen aktives GPU-Compositing und aktive GPU-Rasterung. Der Browser lief meist mit **240 Aufrufen pro Sekunde**. Deshalb gibt es eigene Tabellen für [0.67.0](raspberry-pi/lesen/vorher-gpu.md) und [0.67.1](raspberry-pi/lesen/desktop-gpu.md) mit jeweils vier freien und zwei instrumentierten Paaren. Die Werte der [früheren GPU-Reihe](raspberry-pi/desktop-gpu.md) bei rund 183 Aufrufen/s wurden nicht dazugemischt.

Beim Lesen ergaben sich mit 0.67.1 im Standard 347,7 und im Pi-Profil 174,5 ms/s Hauptthread-Zeit. Die Stilzeit sank von 223,4 auf 49,2 ms/s. Paint lag bei 24,49 → 25,91 ms/s. Der höchste p95 betrug in beiden Profilen 4,3 ms, das Maximum 21 → 5 ms. Die beiden Profile verpassten dabei keinen geschätzten 60-Hz-Takt. Mit der gesicherten 0.67.0 waren es bei ebenfalls rund 240 Browseraufrufen/s 358,4 → 311,8 ms/s. [Daten vorher](raspberry-pi/lesen/vorher-gpu.json) · [Daten nachher](raspberry-pi/lesen/desktop-gpu.json)

Auch die [längere Ruheprobe mit GPU](raspberry-pi/lesen/ruhe-gpu.md) erreichte rund 240 Aufrufe/s. Die Hauptthread-Zeit sank in allen zwölf [freien Vergleichen](raspberry-pi/lesen/ruhe-gpu.json). Bei Wärme waren es im Mittel 301,8 → 119,2 ms/s, bei Kälte 336,8 → 131,4 und nachts 379,9 → 185,2. Der höchste p95 betrug jeweils 4,3 ms. Ein kalter Standardlauf verpasste einen geschätzten 60-Hz-Takt.

**Der erste Besuch einer Szene kann stocken.** Im ersten Standardlauf traten 163 ms beim Fangen und 196 ms bei Laterne und Öffnen auf. Bei einer frischen Instanz mit dem Pi-Profil zuerst waren es 158, 192 und 167 ms. In der zweiten Seite dieser Instanz blieb das Öffnen mit Standard unter 25 ms. Der große Unterschied beim Maximum der Hauptreihe lässt sich deshalb nicht als Vorteil des Profils auslegen.

In zwei [zusätzlichen Startspuren](raspberry-pi/lesen/gpu-start.json) mit je einem neuen Browser fielen die Lücken mit langen Aufrufen von `RasterDecoderImpl::DoEndRasterCHROMIUM::Flush` im GPU-Prozess zusammen. Beim Öffnen dauerten diese bis zu 192 ms mit Standard bzw. 182 ms mit dem Pi-Profil. Der längste erfasste Auftrag des Renderer-Hauptthreads dauerte im selben Abschnitt 10,2 bzw. 12,4 ms. Die Spur zeigt, an welcher Stelle der Browser wartete. Sie klärt keine interne Treiberursache und sagt nichts über die V3D des Pi aus.

## Zusätzliche Geschichten

Für fünf Geschichten lief auf jeweils einer eigenen Seite ein Messfenster von zehn Sekunden ab Beginn der Entscheidung. Bei den drei Geschichten der Pfotenpost erfolgte nach einer Sekunde ein Tipp. Bei der Erdbeere und bei „Verkehrte Welt“ blieb die Eingabe aus. Für jede Geschichte gab es vier freie und zwei weitere Paare mit Chrome-Spur. Die Abbruchtests und die 15 Szenen der Hauptfolge blieben davon getrennt.

Mit [Software-Rasterung bei 60 Hz](raspberry-pi/lesen/geschichten-60hz.md) betrug der höchste p95 der fünf Geschichten 16,8 ms. Es gab in den 40 freien Läufen keinen Abstand über 17 ms und keinen verpassten Takt. Bei Briefkasten, Schatzsuche und Erdbeere sank die mittlere Hauptthread-Zeit im Pi-Profil um 25 bis 34 %. Bei den beiden Ausflügen an den Waldsee stieg sie in der ersten Reihe, bei Flaschenpost von 51,6 auf 55,6 ms/s und bei „Verkehrte Welt“ von 57,7 auf 68,3 ms/s. [Einzelwerte bei 60 Hz](raspberry-pi/lesen/geschichten-60hz.json)

In der [GPU-Reihe der Geschichten](raspberry-pi/lesen/geschichten-gpu.md) lieferte Chrome in den freien Läufen 178,7 bis 180,6 Aufrufe/s. Diese Reihe bleibt deshalb getrennt von der GPU-Hauptfolge. Bei der Flaschenpost waren es 115,1 → 132,6 ms/s, bei „Verkehrte Welt“ 112,6 → 131,9 ms/s. Bei allen fünf Geschichten lag der höchste p95 beider Profile bei 6,1 ms. Der längste Abstand betrug 22 ms im Standard und 7 ms im Pi-Profil. [Einzelwerte mit GPU](raspberry-pi/lesen/geschichten-gpu.json)

Der [Versionswechsel am Waldsee](raspberry-pi/lesen/waldsee.md) zeigt den Mehraufwand bei Software-Rasterung schon in 0.67.0. In 0.67.1 lagen die Mittel des Pi-Profils gegenüber seinem Vorgänger um 0,7 bzw. 3,0 ms/s höher. Am See pausieren alle Wolken. Bei „Verkehrte Welt“ kostete das Pi-Profil auf derselben Karte 54,5 ms/s. Ohne die neuen Wolkenhüllen waren es 53,0 ms/s, mit den Hüllen und dem alten SVG-Rauch 48,7 ms/s. Die drei verdeckten Rauchflächen sind hier der auffälligere Unterschied.

## Bilder und Bedienung

Die [Bildprüfung](raspberry-pi/lesen/bildpruefung.md) vergleicht die gesicherte Version mit dem neuen Standard und beide neuen Profile miteinander. Bei Software-Rasterung, DPR 1 und 2 sind alle 13 Innen- und Übergangsbilder der [zusätzlichen Leseaktion](raspberry-pi/lesen/bildfolge.md) zwischen beiden Profilen pixelgleich. Nur draußen unterscheiden sich die Kanten der bereits vorhandenen Rauchdarstellungen. Bei gleicher Profilwahl sind alle 15 Leseaufnahmen von 0.67.0 und 0.67.1 bei DPR 1 sogar bytegleich.

[![Standard und Pi-Profil beim Umblättern mit achtfach verstärkter Differenz](raspberry-pi/lesen/bilder/blatt-pi.png)](raspberry-pi/lesen/bildfolge.md)

**Grenzen der Bildmessung.** Beide Software-Reihen bestanden die bisherigen Grenzwerte. Auf der RTX 4090 meldete der Rohvergleich einzelner Bilder Warnungen, auch bei zwei Ladungen derselben Datei. Die [Kontrollen](raspberry-pi/lesen/bildkontrollen.json) enthalten die ursprünglichen Befunde sowie unabhängige Wiederholungen. Bei der Hauptaufnahme der Leseaktion waren die Unterschiede beim Ablegen der Mütze mit DPR 2 an allen markierten Stellen auch zwischen wiederholten Ladungen erklärbar. In einer Wiederholung der Öffnungsblende blieben zwei Pixel mit je einer Farbstufe Unterschied ohne exakten Gegenwert. Die Grenzen wurden nicht angehoben. Die Prüfung deckt die aufgenommenen Zeitpunkte ab.

| Prüfung | Lokaler Befund |
|---|---|
| [Build und Rauchtests](raspberry-pi/lesen/pruefungen.json) | `npm run build` und `node dev/build.mjs --pruefen` erfolgreich. `npm test` mit 1.144 bestandenen Tests, keine übersprungen. Beide Rauchtests bedienten 392 Vorschauknöpfe und sechs Kartenknöpfe und prüften zusätzlich 30 Minuten Zeitraffer ohne Fehler. |
| [Wolken und Interaktionen](raspberry-pi/lesen/funktionen.json) | Je Umgebung 60 Browserprüfungen und 186 Wolkenstichproben gegen 0.67.0. Darunter Tasten, Touch, Fokus im Tagebuch, Füttern, Streicheln, Kaffee, Rauchring, Wind, Profilwechsel, Tipp auf eine Wolke und reduzierte Bewegung. |
| [Wenden](raspberry-pi/lesen/wenden.json) und [Licht](raspberry-pi/lesen/lichtwechsel.json) | 102 Positionen beider Figuren mit identischer SVG-Struktur, Blickrichtung und Nasenlage. 1.000 Licht- und Posenwechsel mit 495 sichtbaren Filterproben bestanden. |
| Geschichten und Bedienung | Beide Profile bestanden die vollständige Pfotenpost mit allen sechs Ausgängen, die Morgentour mit Bach, Bett und Blattschirm, beide Spechtrhythmen im Wald, Waldsee und Flaschenpost, fünf Freundesgeschichten und die Gartenfolge bis zum Marmeladenbrot. Geprüft wurden beide Kartengrößen sowie Touch und Tastatur. |
| [Abbruch und Heimkehr](raspberry-pi/lesen/geschichten.json) | Bei Briefkasten, Schatzsuche und Flaschenpost je Profil drei Abbruchstellen und drei abgeschlossene Durchgänge mit Tipp. Alle 36 Kontrollen danach fanden null übrige Szenenknoten und null laufende Szenenanimationen. Erdbeere und „Verkehrte Welt“ zusätzlich ohne Tipp. |
| Gemeinsamer Zustand | Zwei Karten mit simulierten Helfern erzeugten bei gemischten Profilen dieselben sechs Schreibvorgänge einschließlich Zeit und Wert wie zwei Standardkarten. Keine Änderung der Spiellogik oder der Kommunikation mit Home Assistant. |
| [Freigabe der Ressourcen](raspberry-pi/lesen/abbau.json) | Größen-, DPR- und Profilwechsel sowie erzwungene Kontextfehler bestanden. Bei 40 Abbauproben je Umgebung waren die Puffer sofort geleert. Leere Canvas-Hüllen waren bei 31 Software- und einer GPU-Probe kurz erreichbar. Nach einem vollständigen Browserbild blieben jeweils null. |

## Dauerbetrieb mit dem Zwischenstand

Beim [durchgehend sichtbaren Test](raspberry-pi/lesen/dauer-sichtbar.json) lief die Karte mit Software-Rasterung **31 min 0,57 s** am Stück. Pika wählte die Aktionen selbst. Die Uhr lief in Echtzeit. Weder Sichtbarkeit noch Laufkennung wechselten. Die 63 Stichproben lagen jeweils 30,001 bis 30,017 s auseinander. Sie erfassten 24 verschiedene Aktionen, darunter Fangen mit Pino, Duett, Malen, Jonglieren und Seilspringen. Das Pi-Profil behielt sechs Wolkenhüllen und drei Rauchflächen mit 30.000 Byte. Es gab keinen Fehler und keinen Rückfall. Die Heap-Stichproben von 3,99 bis 10,51 MiB entstanden ohne erzwungene Speicherbereinigung.

Die beiden zusätzlichen Belastungstests verwendeten ebenfalls das Pi-Profil und die echte Uhr. Jede Runde umfasste Spurwechsel, Stein, Pino, Rauchring, Wetterwechsel, Eintritt, Lesen, Austritt, Schnee, Resize, Profilwechsel und Standby. In jeder dritten Runde wurde die Karte aus- und wieder eingehängt.

| Desktop | Laufzeit | Runden | Sekunden je Runde | JS-Heap nach Speicherbereinigung |
|---|---:|---:|---:|---:|
| [Software](raspberry-pi/lesen/dauer-software.json) | 31 min 20,76 s | 39 | 47,86–48,76 | 4,23–4,74 MiB |
| [RTX 4090](raspberry-pi/lesen/dauer-gpu.json) | 31 min 16,08 s | 39 | 47,70–48,57 | 4,23–4,74 MiB |

Bei allen 78 Stichproben waren ein Renderer, drei erreichbare Canvas-Objekte, eine Rauchschicht, sechs Wolkenhüllen, 35 Listener und zwei Intervalle vorhanden. Es blieb keine alte Wettergruppe zurück. Ohne die wechselnde Zahl der Glühwürmchen waren es jeweils 1.374 Szenenknoten, genau sechs mehr als bei 0.67.0. Es gab 9 bis 12 einmalige Zeitgeber und 23 bis 29 Animationen. Nach dem letzten Entfernen lagen alle Zähler für Bildpuffer, Canvas-Objekte, Wolkenhüllen, Timer und angeforderte Animationsbilder bei null.

## Messverfahren und Grenzen

Die [Messseite](../dev/pi-messung.html) liefert zwölf reguläre Szenen und drei Zusatzproben. Dazu gehören die warme Wiese und echte Wenden beider Figuren mit Gegenwende und Abbruch durch Enter. In den Leistungsläufen gibt es eine Karte, eine freie Uhr, keine Screenshots und keine fortlaufenden DOM-Abfragen. Nur die gesonderten Diagnosen zählen Ressourcen und halten ausgewählte Zustände fest. Die [Auswertung](../dev/pi-auswertung.mjs) trennt freie Paare von den Spuren und weist unter anderem verschiedene Bündel, unvollständige Paare und unerwartete Rückfälle zurück.

- Die Bildabstände stammen aus `requestAnimationFrame`. Der höchste p95 der einzelnen freien Läufe und der längste Einzelabstand stehen jeweils getrennt in den Tabellen. Die Schätzung verpasster 60-Hz-Takte nutzt die [gemeinsame Berechnung](../src/karte/messung.js). Sie gibt keinen Aufschluss über die tatsächliche Zahl am Display gezeigter Bilder.
- Die Hauptthread-Zeit kommt aus der Differenz von `TaskDuration` an den Szenengrenzen. Zeiten und Raten pro Sekunde sind nach Dauer gewichtet. Paint summiert die protokollierten Zeichenereignisse der getrennten Spuren. Rasteraufgaben können parallel laufen, und mehrere Ereignisse können ineinander liegen. Die Zahlen lassen sich daher nicht zu einer Gesamtzeit addieren.
- Heap ist die höchste Stichprobe des JS-Heaps zu Beginn oder Ende einer Szene. Im Dauerlauf wurde stattdessen am gleichen Punkt jeder Runde nach Speicherbereinigung gemessen. Die drei Rauchflächen belegen bei den Zielmaßen zusammen 30.000 Byte. Die Rechnung umfasst die eigenen RGBA-Puffer. Speicherbedarf von Chrome und Grafikkarte, Energieaufnahme, Temperatur und Drosselung am Pi sind offen.

## Einbau und Geräteprüfung

Ausgangspunkt war der tatsächlich vorhandene Arbeitsstand auf `main` bei `7faa97838be822625f6537a11ff253fa4b54760e` einschließlich der noch nicht eingecheckten Hybrid-Fassung. Vor dem ersten Build wurden 336 Arbeitsdateien einschließlich der Vorschau, Pfotenpost, Messseite und des Bündels außerhalb des Projektordners gesichert und einzeln per SHA-256 abgeglichen. Der [historische Bericht](raspberry-pi-pruefbericht-0.67.0.md) und die damaligen Messdateien blieben unverändert.

Dieser Zwischenstand der gemeinsam gebauten Kartendatei hat 2.094.962 Byte und die SHA-256-Prüfsumme `41cfd796af11c6942c2aa09b3615f467afce38d66c7fccfdc0e7636a7ba021c4`. Die vor dem ersten Build gesicherte 0.67.0 hatte 2.093.899 Byte und `23be679e65287de19464451b84084cd220234da081dcad9982067a5446294387`.

Ohne Angabe, mit `standard` oder einem unbekannten Wert bleibt **Standard** aktiv. Erst `renderer: raspberry_pi` bzw. die Auswahl **Raspberry Pi** im Editor schaltet diese einzelne Karte um. Die Diagnose nennt bei aktivem Profil die Wolkenkuppen, den Gefäßfilter und bei sichtbarem Rauch Canvas 2D. Fällt der Kontext aus, zeichnet das vorhandene SVG den Rauch. Zurückschalten geht durch Entfernen der Zeile oder durch die Wahl von Standard. Spielstände und Helfer bleiben erhalten. Eine neue Geschichte nutzt wie die Pfotenpost weiterhin die gemeinsame Spiellogik, Zeichnung und Bedienung.

**Nächster Schritt am Pi 4B nach getrennter Freigabe.** Beide Profile abwechselnd aus derselben Datei bei 1024 × 600, 60 Hz und gleicher Kühlung prüfen. Den ersten Besuch von Pino, den ersten Laternenlauf und die erste Blende nach dem Start eigens beobachten. Jedes Profil mindestens 30 Minuten aufwärmen, die komplette Folge mehrfach ausführen und besonders Lesen nach der Nacht, Schnee, Schließen und die erste Eingabe nach Standby vergleichen. Temperatur, ARM- und V3D-Takt, Statusbits und sichtbare Gleichmäßigkeit mitprotokollieren. Für den Ablauf und die Rückschaltung gilt die [Kiosk-Anleitung](raspberry-pi-kiosk.md). Der Kiosk wurde in diesem Lauf weder umgestellt noch am Gerät geprüft.
