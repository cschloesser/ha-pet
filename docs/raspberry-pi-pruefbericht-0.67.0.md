# Pika 0.67.0 · Lokale Prüfung des Hybrid-Renderers

[Gemeinsame Kartendatei](../pika-pet-card.js) · [Kiosk und Rückschaltung](raspberry-pi-kiosk.md) · [Arbeitsplan](raspberry-pi-hybrid-renderer.md)

**Nur auf dem Desktop geprüft.** Beide Profile laufen aus derselben Datei. Standard bleibt voreingestellt. Nur `renderer: raspberry_pi` aktiviert die Änderungen auf der jeweiligen Karte. Die Prüfung verwendete simulierte Helfer. Der Pi, Home Assistant und die Kiosk-Installation blieben unverändert. Es gab keinen Push.

Im 60-Hz-Desktoplauf sparte die Karte auf der kalten Wiese 5,1 % und nachts 8,0 % Hauptthread-Zeit. Beim Lesen im Bett nahm die Last in der langen Szenenfolge zu. Für eine Freigabe am Pi sind die [Geräteprüfungen](#ausstehende-geräteprüfung) noch offen.

## Leistung auf dem Desktop

**Messumgebung.** Windows, AMD Ryzen 9 7950X3D, Chrome 159.0.8154.113 ohne Fenster, 1024 × 600, DPR 1, `pixel_aspect: 1.07421875`, `large_controls: true`, `depth: true`, normale Bewegung. Beide Profile verwenden dasselbe 2.093.899 Byte große [Bündel](../pika-pet-card.js). Seine SHA-256-Prüfsumme ist `23be679e65287de19464451b84084cd220234da081dcad9982067a5446294387`.

Die folgenden Zahlen stammen aus dem 60-Hz-Lauf mit Software-Rasterung. Die vollständige [Tabelle mit 15 Szenen](raspberry-pi/desktop-60hz.md) enthält auch Maxima, Hauptthread-Zeit, Paint-Aufwand und JS-Heap. Die [zugehörigen Messdaten](raspberry-pi/desktop-60hz.json) nennen die aktiven Komponenten. Pro Profil gab es vier freie Durchläufe und zwei separate Chrome-Aufzeichnungen, jeweils in wechselnder Reihenfolge. Jede Messung lief in einer eigenen Seitenladung, ohne zweite Karte oder Screenshots.

| 60-Hz-Lauf | Hauptthread Standard → Pi, ms/s | Paint Standard → Pi, ms/s | Geschätzte verpasste Takte/s Standard → Pi |
|---|---:|---:|---:|
| Kalter Tag | 51,6 → 48,9 | 4,89 → 1,67 | 0 → 0 |
| Nacht | 60,2 → 55,4 | 5,00 → 1,43 | 0 → 0 |
| Warmer Tag ohne Rauch | 43,6 → 41,9 | 1,38 → 1,49 | 0 → 0 |
| Eintritt und Öffnen | 115,2 → 114,8 | 9,74 → 8,54 | 0,52 → 0,62 |
| Lesen im Bett | 77,5 → 90,2 | 7,08 → 7,63 | 0 → 0 |
| Schließen | 132,5 → 131,7 | 11,03 → 10,60 | 1,68 → 1,20 |
| Austritt | 111,9 → 111,8 | 9,60 → 6,82 | 0 → 0 |
| Starkregen | 82,9 → 77,2 | 6,25 → 1,24 | 0 → 0 |
| Schnee | 59,0 → 65,4 | 5,47 → 1,45 | 4,70 → 2,00 |

- Auf der kalten Wiese sank die gemessene Hauptthread-Zeit um 5,1 %, nachts um 8,0 %. In den zwei Aufzeichnungen pro Profil entfielen bei beiden Lichtlagen jeweils 722 von 722 Paint-Ereignissen der Lichtebene. Der warme Kontrollfall hat in beiden Profilen null solcher Ereignisse. Dort lässt sich kein belastbarer Rauchvorteil ableiten.
- Bei den Wenden beider Figuren, am Stein, beim Fangen und beim Laternenlauf erreichten beide Profile 60,0 Browseraufrufe pro Sekunde, höchstens 16,8 ms p95 und 17 ms Maximum. Die Wenden sparten keine relevante Hauptthread-Zeit. Beim Schließen verbesserte sich der höchste p95 von 33,3 auf 16,8 ms. Ein einzelner langer Abstand von 50 ms blieb sowohl beim Öffnen als auch beim Schließen im Pi-Profil messbar. Im Standard waren es jeweils höchstens 33 ms.
- Unter Schnee stieg die Rate von 55,3 auf 58,0 Aufrufe/s, der höchste p95 blieb bei 33,4 ms. Die höhere Hauptthread-Zeit fällt mit mehr bearbeiteten Bildern zusammen. Die Teilchenzahlen und die drei Bewegungsebenen blieben identisch.
- Beim Lesen stieg die Hauptthread-Zeit in der kompletten Sequenz um 16,5 %. Bei vier Lesevorgängen pro Profil, abwechselnd im selben offenen Raum, ergaben sich dagegen 77,4 → 75,2 ms/s. Direkt nach einem separat gestarteten Eintritt waren es 72,6 → 73,9 ms/s. Bei allen diesen Leseproben blieben 60,0 Aufrufe/s und ein Maximum von 17 ms erhalten. Der Mehrbedarf der langen Szenenfolge bleibt ein Prüfschwerpunkt am Gerät.
- Im isolierten [Vergleich der Gefäßfilter](raspberry-pi/kontrollreihen.json) blieb der Rauchpfad gleich. Bei je sechs Durchgängen mit und ohne Filteroptimierung lagen die Mediane der Hauptthread-Zeit beim Öffnen bei 109,4 → 95,2 ms/s, beim Schließen bei 138,6 → 133,7 und beim Austritt bei 111,3 → 102,9. Die gesamte Szene enthält weitere Kosten und zeigt kleinere Unterschiede.

**Lesart.** Gemessen werden die Zeitstempel von `requestAnimationFrame`, keine physisch am Display gezählten Bilder. Der p95 je Szene ist der höchste der einzelnen p95-Werte, das Maximum der längste gemessene Abstand. Die Schätzung verpasster 60-Hz-Takte nutzt die [vorhandene Auswertung](../src/karte/messung.js). Die Hauptthread-Zeit kommt aus der Differenz des Chrome-Zählers `TaskDuration` an den Szenengrenzen. Paint ist die Summe der protokollierten Zeichenereignisse pro Sekunde. Darin ist nicht die vollständige Arbeit der GPU enthalten. Heap ist das größte abgelesene JS-Heap-Volumen an einer Szenengrenze. Browserinterne Ebenen, GPU-Speicher und Stromverbrauch wurden nicht direkt gemessen. Die Werte sind Beobachtungen dieses Rechners, keine garantierten Einsparungen.

### Weitere Leerlauf- und GPU-Messungen

In der [zusätzlichen Leerlaufprobe](raspberry-pi/ruhe.json) standen beide Profile je Wetterlage zweimal für 15 Sekunden auf der Wiese. Alle diese Werte stammen aus Läufen mit Chrome-Spur. Auch hier sind Standard und Pi-Profil im selben Bündel enthalten.

| Desktop und Licht | Hauptthread ms/s | Paint ms/s | Paint-Ereignisse der Lichtebene |
|---|---:|---:|---:|
| Software, kalt | 48,5 → 44,4 | 4,22 → 0,84 | 1.802 → 0 |
| Software, Nacht | 61,7 → 60,9 | 4,70 → 1,25 | 1.802 → 0 |
| RTX 4090, kalt | 108,4 → 101,3 | 9,02 → 1,76 | 5.498 → 0 |
| RTX 4090, Nacht | 150,5 → 142,5 | 10,16 → 2,67 | 5.499 → 0 |

Mit Grafikbeschleunigung waren es meist rund 183 Browseraufrufe pro Sekunde. Die [separate GPU-Tabelle](raspberry-pi/desktop-gpu.md) und die [GPU-Messwerte](raspberry-pi/desktop-gpu.json) enthalten zwei freie und zwei instrumentierte Läufe pro Profil. Das geringere Paint-Aufkommen ist in beiden Umgebungen reproduzierbar. Die gesamte Hauptthread-Zeit schwankte stärker. In der kurzen Nachtphase der vollständigen GPU-Sequenz stieg sie von 119,7 auf 141,1 ms/s, im warmen Kontrollfall von 85,6 auf 108,5 ms/s. In der längeren Nachtprobe war sie geringer, im warmen Kontrollfall mit 92,1 → 95,6 ms/s etwas höher. Beim Lesen lagen beide Profile mit 174,6 → 173,8 ms/s nahe beieinander. Einzelne lange Abstände von 128 bis 149 ms beim Fangen, Laternenlauf und Eintritt im ersten Standardlauf wiederholten sich in der zweiten Runde nicht. Diese Ausreißer reichen nicht aus, um einen Vorteil der Bewegungen auf dem Pi zu behaupten.

### Ausstehende Geräteprüfung

Es gibt noch keine Messung zu Temperatur, ARM- oder V3D-Takt, Statusbits oder zur sichtbaren Gleichmäßigkeit des warmen Pi 4B. Die [Kiosk-Anleitung](raspberry-pi-kiosk.md) beschreibt den abwechselnden Test nach jeweils mindestens 30 Minuten Aufwärmzeit und die Rückschaltung. Besonders prüfen sollte man das Öffnen und Schließen, das Lesen nach längerem Betrieb, den Schneefall, die nächtliche Last und die erste Berührung nach Standby. Die Ziele von 60 Bildern/s im Alltag, mindestens 50 bei aufwendigen Abläufen und weniger als 75 °C bleiben am Gerät zu prüfen.

## Was die Karte zeichnet

- **Schornstein.** Drei kleine, transparente Canvas-Flächen übernehmen die Kreise aus dem eingesetzten Bau-SVG. Radius, Mittelpunkt und Füllfarbe stammen aus der vorhandenen Zeichnung und ihren Stilen. Die CSS-Animationen behalten sechs Sekunden Laufzeit, zwei Sekunden Versatz, Windrichtung, Vergrößerung und Deckkraft. Das alte SVG wird nur für die Wolken und erst nach vollständigem Zeichnen ausgeblendet. Licht, Fenster und Rauchring bleiben im SVG. In der warmen Tagesszene ohne Rauch benötigt das Profil keinen Canvas-Puffer.
- **Übergänge.** Beim Öffnen und Schließen des Baus berechnete Chromium Filter für alle vier Kaffeegefäße, selbst wenn Pika keines davon hielt. Nur diese unsichtbaren Filter ruhen im Pi-Profil. Wird ein Gefäß mitten im Farbwechsel sichtbar, übernimmt es Startwert, Zeit und Dauer des identischen Lichtfilters am Schal. Pfoten, Mütze, Buch und andere Requisiten behalten ihre eigenen Übergänge. Raum, Fensteröffnung, Gast, Decke, Erinnerungen und Lichteffekte liegen weiter in den ursprünglichen Ebenen.
- **Figuren.** Pika und Pino verwenden immer die vorhandene Zeichnung. Auch die 260-ms-Wende läuft über die echte Frontansicht mit Blick, Füßen und Zubehör. Neue oder unbekannte Haltungen brauchen keinen Eintrag in einer Posentabelle. Auflösung, Anzahl der Teilchen, Tiefenbewegung und Bildtakt bleiben erhalten.
- **Rückfall.** Fehlt der 2D-Kontext, geht er verloren oder schlägt das Zeichnen fehl, übernimmt das vorhandene SVG. Die CSS-Phase wird beim Austausch übertragen. Veraltete Kontextmeldungen werden verworfen. Mehr als 1 MiB eigene RGBA-Puffer pro Karte einschließlich Austausch führen ebenfalls zum SVG. Das ist eine Obergrenze für die eigenen Pixelpuffer, keine Aussage zum Gesamtverbrauch von Chromium.
- **Lebensdauer.** Die Karte verwendet ihren vorhandenen Sichtbarkeits- und Layoutablauf. Bei Standby, Profilwechsel und Aushängen werden die Flächen entfernt und auf null gesetzt. Ein Wechsel der Pixeldichte löst über `matchMedia` einen Neuaufbau aus. Meldet der Browser die Änderung ohne Ereignis, greift der vorhandene 20-Sekunden-Takt. Eine zusätzliche Zeichenschleife ist nicht nötig.

**Eine neue Geschichte** erhält wie bisher eine gemeinsame Handlung und ihre Zeichnung, Stile und Interaktionen. Als Beispiel laufen die drei Pfotenpost-Geschichten ohne Änderung ihrer Quellen mit beiden Profilen. Es gibt keine zweite Spieluhr, keinen zweiten Spielstand und keinen besonderen Pi-Build. Für eine neue Grafik ist der bestehende DOM- oder SVG-Weg vollständig. Erst nach einem nachgewiesenen Engpass lohnt sich eine zusätzliche, begrenzte Ausgabe wie beim [Schornstein](../src/grafik/hybrid.js).

## Synchronisierte Bilder

Die [Fotouhr](../dev/pi-uhr.js) stellt JavaScript-Zeit, Timer, Animationsbilder, CSS und Web Animations auf denselben Zeitpunkt. Für jede der drei Seitenladungen gelten dieselbe Zufallsfolge, Uhrzeit, Lage und Eingaben. Die Startzeit der simulierten Welt ist der 17. Dezember 2026 um 15 Uhr. Der Test kontrolliert Zeitmarken, Posen, Wende, Kreisblende, Fell- und Pfotenfarben, Lichtphasen und Wetter. Das dritte Feld jeder Vergleichsdatei zeigt den achtfach verstärkten absoluten Unterschied pro RGB-Kanal. Schwarz bedeutet Übereinstimmung.

| Desktoplauf mit 38 Motiven | Pixelgleiche Bilder | Größter Kanalabstand von 255 | Größter mittlerer Kanalabstand pro Bild |
|---|---:|---:|---:|
| Software · DPR 1 · 0.66.0 gegen Standard | 34 | 3 | 0,000020 |
| Software · DPR 1 · Standard gegen Pi-Profil | 6 | 45 | 0,020673 |
| RTX 4090 · DPR 1 · 0.66.0 gegen Standard | 10 | 38 | 0,000105 |
| RTX 4090 · DPR 1 · Standard gegen Pi-Profil | 2 | 50 | 0,023506 |
| Software · DPR 2 · 0.66.0 gegen Standard | 38 | 0 | 0,000000 |
| Software · DPR 2 · Standard gegen Pi-Profil | 8 | 50 | 0,019821 |
| RTX 4090 · DPR 2 · 0.66.0 gegen Standard | 9 | 41 | 0,000069 |
| RTX 4090 · DPR 2 · Standard gegen Pi-Profil | 2 | 51 | 0,016732 |

Bei DPR 1 und Software-Rasterung wichen vom Ausgangsstand insgesamt 50 Pixel in vier Aufnahmen ab, davon 19 bei der [Wende mit Blattschirm](raspberry-pi/blattschirm-stand.png). Zwischen den Profilen sind vor allem die Kantenglättung der kleinen Wolken und die Zusammensetzung des [nächtlichen Fensterlichts](raspberry-pi/nacht-pi.png) zu sehen. Die geprüften Positionen und Deckkräfte stimmen überein. Beim Lesen, beim späteren Öffnungsbild und beim ersten Bild der Schließbewegung ergab sich kein Unterschied. In den beiden anderen Aufnahmen der Blende lag der größte Abstand bei zwei Farbstufen. Der Vergleich gilt für die aufgenommenen Zeitpunkte.

[Frontansicht beider Figuren](raspberry-pi/wende-front-pi.png) · [Kreisblende](raspberry-pi/oeffnen-pi.png) · [Lesen bei Regen](raspberry-pi/lesen-pi.png) · [Pinos Briefkasten](raspberry-pi/briefkasten-tipp-pi.png) · [Messwerte aller Bilder](raspberry-pi/bilder.json)

**Unabhängige Kontrolle der GPU-Bilder.** Die Software-Vergleiche bestanden bei beiden Pixeldichten. Die GPU-Prüfung markierte zwischen Ausgangsstand und neuem Standard vier Pixel in drei Motiven bei DPR 1 und drei Pixel in drei Motiven bei DPR 2. Der Test meldet bereits einen einzigen Pixel mit mehr als 16 Stufen Abstand. Bei Wiederholungen mit identischen Versionen und Phasen entstanden an allen sieben Stellen genau die RGB-Werte der jeweils anderen Seite. Bei DPR 2 war dafür eine zweite Wiederholung nötig. Der Rohvergleich der Ausgangskopie gegen Standard bleibt als Warnung dokumentiert. Die Grenzen wurden nicht angehoben. Der Vergleich Standard gegen Pi-Profil bestand bei beiden Pixeldichten. [Koordinaten und RGB-Werte](raspberry-pi/dpr2-kontrolle.json)

Die Galerie im Ausgabeordner des Bildtests enthält alle 38 Motive, beide Vergleichspaare, Einzel-PNGs in Originalgröße, Differenzbilder, Schieberegler und die Zeitmarken. Darunter sind auch die beiden Spuren, Gegenwenden, Sprung, Eintritt, Austritt, Rauchring, Wind, Intensitätswechsel, Schneefall, schmale Karte, [Cappuccino im laufenden Lichtwechsel](raspberry-pi/tasse-spaet-pi.png), Buch, Mütze, Ukulele sowie alle drei Pfotenpost-Geschichten jeweils vor und nach dem Tipp.

## Bewegungen und Bedienung

![Wende von Pika und Pino mit fünf der 17 geprüften Zeitpunkte](raspberry-pi/wende.png)

Der [Wendetest](../dev/pi-wenden.js) überlässt `_start` die echte Laufkennung und das Abbruchsignal. Nur die Auswahl der nächsten Handlung wird vorgegeben. Er prüft beide Richtungen, eine Umkehr vor dem Frontalbild und den Abbruch eines laufenden Weges durch Enter. Zusätzlich misst er pro Figur 16 Wenden mit freier Uhr. Die zwölf ursprünglichen Kiosk-Szenen bleiben separat erhalten.

Ein zweiter Test vergleicht **102 Zeitpunkte** in sechs Drehfolgen mit einer festen Uhr. Links, rechts und Gegenwende zeigen Pika vorn und Pino auf der hinteren Spur. Dazu kommen Blüten, Zipfelmütze und [Blattschirm](raspberry-pi/wende-schirm.png). Jede Folge reicht vom Start in Schritten von 1/60 s bis zum ersten Bild nach 260 ms. Alle Prüfsummen der beiden Figuren, Drehrichtungen und Nasenpositionen stimmten zwischen Ausgangsstand, Standard und Pi-Profil überein. In den Ausschnitten wichen zwischen den neuen Profilen höchstens acht von 255 Stufen in einem Farbkanal ab. [Einzelmessungen und Phasen](raspberry-pi/wenden.json)

| Prüfung | Lokaler Befund |
|---|---|
| Build und Quelltests | `npm run build` und `node dev/build.mjs --pruefen` erfolgreich. `npm test` mit 1.140 bestandenen Tests, keine übersprungen. |
| Zwei Profile auf derselben Seite | Zwei simulierte Helfer mit Echo. Streicheln links, Füttern rechts und Streicheln rechts erzeugten wie bei zwei Standardkarten sechs identische Schreibvorgänge einschließlich Zeit und Wert. Beide Karten zeigten Satt 70, Glück 71 und dieselbe Portion. |
| [59 Browserprüfungen](raspberry-pi/funktionen.json) | Einmal mit Software-Rasterung und einmal mit RTX 4090 bestanden. Unter anderem Touch, Enter, Fokus im Tagebuch und nach Escape, vier Kaffeegefäße, Buch, Rauchring, unbekannte Pose und reduzierte Bewegung. |
| [1.000 Licht- und Posenwechsel](raspberry-pi/lichtwechsel.json) | Von 495 sichtbaren Stichproben hatten alle den gleichen Referenzfilter. Zehn berechnete Filterwerte wichen nach einer Umkehr um eine Einheit der sechsten Nachkommastelle ab. Die Bildkontrolle erfasst auch das spätere Einblenden der Gefäße, der Mütze und des Buchs. |
| Robustheit | Vier Areale, Größen 350 × 248 bis 1024 × 600, Pixelkorrekturen 0,75 / 1 / 1,07421875, DPR 1 → 2 → 1, zehn Profilwechsel hin und zurück, Ressourcenobergrenze, fehlender Kontext, geworfener Zeichenfehler, verlorener Kontext vor und nach Anzeige, Standby und Wiedereinhängen bestanden. |
| Rauchtest | Je Profil 392 Knöpfe der Vorschau und sechs der Karten, Aus- und Einhängen und 30 Minuten **simulierte** Zeit ohne Fehler. |
| Morgentour und Wald | Je Profil auf zwei Karten Stein, Igel, Regenfenster, Bach mit Boot, Blattschirm, Winterlied, Bett, Futter im Napf, Scrollpause, Hochformat und beide Spechtrhythmen einschließlich Heimkehr. |
| Pfotenpost und Waldsee | Je Profil die sechs Ausgänge der Pfotenpost, das zurückbleibende Spiegelbild, ein Zufallsbesuch und die Flaschenpost mit Touch und Tastatur. |
| [Messseite für Geschichten](raspberry-pi/geschichten.json) | Briefkasten, Schatzsuche und Flaschenpost je Profil beim Aufbau, an der Entscheidung und zum Schluss abgebrochen, danach jeweils einmal mit Tipp bis zum Ende gespielt. Alle 36 Kontrollen nach Abbruch oder Heimkehr fanden null übrige Szenenknoten und null laufende Szenenanimationen. Erdbeere und „Verkehrte Welt“ zusätzlich ohne Tipp geprüft. |
| Garten | Beide Profile auf zwei Karten von der Aussaat bis zum Marmeladenglas, Frühstück, Teilen, erneute Aussaat und spätes Brot. |
| Kiosk | Patch in einer getrennten Kopie angewandt. `test_browser.mjs --szenen` mit dem gemeinsamen Bündel und beiden Profilen bestanden. Vollständiger Test, Abbruch, Standby, Anzeige, erneuter Versand und Rückkehr liefen mit lokalen Antworten. Die simulierten Temperatur- und Taktwerte sind keine Messdaten. |

## Dauerbetrieb und Freigabe

Die beiden durchgehenden Läufe der Endfassung nutzten das Pi-Profil mit der echten Browseruhr. Ihre Zeiten werden nicht für die isolierten Geschwindigkeitsvergleiche verwendet. In jeder Runde wechselte Pika die Spur, sprang auf den Stein, drehte sich mit Pino, erlebte Nacht und Rauchring, wechselnden Regen, Lesen im Bau, Austritt und Schnee. Dazu kamen Größen- und Profilwechsel sowie Standby. Jede dritte Runde wurde die Karte aus- und wieder eingehängt.

| Desktop | Laufzeit | Runden | Dauer je Runde | JS-Heap nach Speicherbereinigung |
|---|---:|---:|---:|---:|
| [Software](raspberry-pi/dauer-software.json) | 31 min 18,60 s | 39 | 47,79–48,58 s | 4,22–4,74 MiB |
| [RTX 4090](raspberry-pi/dauer-gpu.json) | 31 min 13,52 s | 39 | 47,74–48,48 s | 4,22–4,74 MiB |

Am gleichen Kontrollpunkt jeder Runde waren ein Renderer und drei Canvas-Objekte mit zusammen 30.000 Byte erreichbar, auch bei Zählung außerhalb des DOM. Es gab eine Rauchschicht, keine zurückgebliebene Wettergruppe, 35 Listener, zwei Intervalle, 9 bis 11 einmalige Zeitgeber und 23 bis 27 Animationen. Ohne die zufällig 10 bis 14 Glühwürmchen blieben genau 1.368 Szenenknoten. Beim letzten Entfernen lagen in beiden Browsern alle Zähler für Grafikpuffer, Canvas-Objekte, Timer und angeforderte Animationsbilder bei null.

Ein früherer Lauf brach beim Wechsel von Windows in den Energiesparmodus ab. Er zählt nicht zur Laufzeit. Für die Wiederholung wurde der automatische Ruhezustand vorübergehend nur während des lokalen Testprozesses verhindert. Es wurde kein Energiesparplan geändert. Ein weiterer Test hatte direkt nach dem Entfernen noch Canvas-Objekte gemeldet. Die [80 Abbauproben](raspberry-pi/abbau.json) trennen daher zwei Zeitpunkte. Sofort waren alle Flächen ausgehängt und auf 0 × 0 Pixel geleert. Bei 23 von 40 Software- und einer von 40 GPU-Proben waren die leeren Hüllen noch kurz im Speicher erreichbar. Nach einem vollständigen Browserbild waren es immer null. Das zusätzliche Warten und die Speicherbereinigung finden ausschließlich im Test statt.

## Arbeitsprotokoll

1. **Ausgangsstand und Testwelt.** Auf `main` bei `7faa97838be822625f6537a11ff253fa4b54760e` war nur der Arbeitsplan unversioniert. Vor dem ersten Build 288 Dateien einschließlich des gebauten 0.66.0 und der laufenden Entwicklungsdateien separat kopiert und anhand von SHA-256 abgeglichen. Der Prüfbau war aktuell. 1.135 Tests und der Rauchtest mit 392 Vorschauknöpfen, sechs Kartenknöpfen und 30 Minuten Zeitraffer bestanden. Die neue Zusatzprobe hat beide Drehrichtungen, Gegenwenden bei Pika und Pino sowie einen per Enter unterbrochenen Lauf im alten Bündel erreicht. Die zwölf Kiosk-Szenen bleiben separat ausführbar.
2. **Profil und gemeinsame Helfer.** Standardwert und Editor ergänzt. Zwei Karten mit derselben Testuhr synchronisieren Glück, Futter und Tagesplan auch bei Umschaltung mit offenen Schreibvorgängen, Standby und erneutem Einhängen. Die gemischte Variante schreibt genauso oft und mit den gleichen Werten wie zwei Standardkarten. Nur die Vorschau liest hierfür den URL-Parameter.
3. **Dauerbetrieb.** Die drei Wolken verwenden Position und Radius der eingebauten SVG-Kreise sowie dieselben Keyframes. Bei 1024 × 600, korrigierten Pixeln und DPR 1 brauchen die drei Puffer zusammen 30.000 Byte. In der ersten 60-Hz-Spur entfielen bei Kälte und Nacht je 361 von 361 Paint-Ereignissen der Lichtebene. Der Rauchring bleibt im ursprünglichen SVG. Die erste Fotouhr hatte übernommene Animationszeiten überschrieben. Nach der Korrektur stimmen die Rauchphasen in allen 38 Vergleichsmotiven einschließlich der Pause im Bau überein.
4. **Canvas 2D.** Aktiv ist der kleine Pfad für den Schornstein. Beim [letzten Wetterversuch](raspberry-pi/wetterversuch.json) nutzten beide Ausgaben dieselben Partikel, Farben und Phasen. Der DOM-Aufbau für Starkregen dauerte 1,8 / 2,2 ms, der Canvas-Aufbau 6,4 / 4,3 ms. Die Rate fiel von 60 auf 38,4 / 43,4 Browseraufrufe pro Sekunde. Die zusätzlichen Pixelpuffer belegten 20.006.600 Byte, bei einer Überblendung zweier solcher Sätze rund 40 MB. Schnee benötigte 14.667.952 Byte und lief etwas gleichmäßiger, erhöhte aber die Hauptthread-Zeit von 61,4 / 75,6 auf 100,8 / 101,9 ms pro Sekunde. Der Versuch bleibt im Entwicklungsordner. Die Werte stammen aus den beiden Reihenfolgen mit Software-Rasterung unter Windows.
5. **Bewegungen und Raumwechsel.** Öffnen, Schließen und Austritt waren in der ersten Spur aufwendiger als die isolierten Wenden. Je sechs Versuche mit der Originalrückwand, einem aus derselben Grafik vorbereiteten Boden mit Tür und einer separat zusammengesetzten SVG-Rückwand. Beim Öffnen brauchte der vorgezeichnete Boden im Median 120,0 statt 109,8 ms/s. Eine eigene Ebene senkte die Zeit beim Schließen von 136,5 auf 118,2 ms/s. Die weicheren Konturen beim Lesen (6.619 Pixel mit mehr als 16 Stufen Differenz in einem Kanal) und zusätzliche lange Bilder sprachen gegen die Übernahme. Die Grafik von Pika, Pino und besonderen Posen bleibt durchgehend SVG.

   Eine breitere Optimierung für alle ausgeblendeten Requisiten verkürzte zwar den Aufbau, führte bei einem erst während des Lichtwechsels sichtbaren Buch, einer Mütze oder Tasse aber kurz zu einer zu dunklen Farbe. Sie wurde verworfen. Auch das Zusammenfassen der blinkenden Adventslichter brachte trotz identischer Deckkraft in 330 Stichproben keinen verlässlichen Vorteil. Übrig blieb der gezielte Weg für die unsichtbaren Gefäßfilter mit Übernahme der laufenden Phase. In der separaten Chrome-Detailspur sanken die registrierten Stil- und Layoutänderungen beim Öffnen von 14.061 auf 11.800, beim Schließen von 6.509 auf 5.381 und beim Austritt von 12.348 auf 10.362.
6. **Prüfung und Lieferung.** Die unveränderte Standarddarstellung gegen die Sicherung und das Pi-Profil gegen Standard geprüft. Die vertiefte Prüfung später sichtbarer Gegenstände deckte einen Fehler bei den Lichtübergängen auf. Nach der Korrektur folgten erneute Bild-, Funktions- und Dauertests. Ausgeliefert werden die gemeinsame Karte, das Prüfmaterial und ein separat anwendbarer Kiosk-Vorschlag. Das Nachbarprojekt blieb unverändert.

## Prüfung wiederholen

Node ab Version 22, die Projektabhängigkeiten und einen lokalen Chromium-Browser verwenden. Die Skripte suchen Chrome oder Edge und akzeptieren `PIKA_CHROME` für einen abweichenden Browserpfad. Sie starten einen nur lokal erreichbaren Server mit eigenem leerem Profil. Alle Helfer sind simuliert. Die folgenden PowerShell-Beispiele gelten im Projektordner.

Das ursprüngliche Bündel **vor dem ersten Build** außerhalb des Projekts sichern. Für diesen Stand lautet die SHA-256-Prüfsumme der Ausgangskopie `edcaae13f978041ccda19d1d39a4e7497cb5187a6730e0a2c996f8e128331274`. Liegt 0.67.0 schon vor, auf die vorhandene Sicherung verweisen. Die unversionierte Datei `dev/alt.js` dient nicht als Referenz.

```powershell
$ziel = Join-Path $env:TEMP ('pika-vergleich-' + (Get-Date -Format yyyyMMdd-HHmmss))
New-Item -ItemType Directory -Path $ziel
$alt = Join-Path $ziel 'ausgang.js'
# Nur vor dem ersten Build einer Änderung bei noch vorhandenem altem Bündel
Copy-Item -LiteralPath .\pika-pet-card.js -Destination $alt
Get-FileHash -LiteralPath $alt -Algorithm SHA256
```

Alternativ lässt sich exakt die hier geprüfte Ausgangsversion aus Git lesen, sofern der Commit lokal vorliegt. Dazu `$alt` auf einen **neuen** Dateinamen setzen. Node schreibt die Bytes ohne Umwandlung der Zeichenkodierung.

```powershell
$alt = Join-Path $ziel 'ausgang-0.66.0.js'
node -e "require('node:fs').writeFileSync(process.argv[1],require('node:child_process').execFileSync('git',['show','7faa978:pika-pet-card.js'],{maxBuffer:8000000}),{flag:'wx'})" $alt
npm run build
node dev/build.mjs --pruefen
npm test
npm run rauch
npm run rauch -- --renderer raspberry_pi
```

Die Bilder entstehen in neuen Seitenladungen mit angehaltener Uhr. Nur diese Aufnahmen verwenden `--karte`. Nach dem Lauf öffnet `index.html` im Bildordner die Galerie auch offline.

```powershell
node dev/pi-pruefung.mjs --modus bilder --software --karte $alt --ausgabe "$ziel\bilder"
node dev/pi-pruefung.mjs --modus bilder --karte $alt --ausgabe "$ziel\bilder-gpu"
node dev/pi-pruefung.mjs --modus bilder --software --dpr 2 --karte $alt --ausgabe "$ziel\bilder-hoch"
node dev/pi-pruefung.mjs --modus bewegung --software --karte $alt --ausgabe "$ziel\wenden"
node dev/pi-pruefung.mjs --modus lichtwechsel --software --ausgabe "$ziel\lichtwechsel"
node dev/pi-pruefung.mjs --modus funktion --software --ausgabe "$ziel\funktion"
node dev/pi-pruefung.mjs --modus funktion --ausgabe "$ziel\funktion-gpu"
node dev/pi-pruefung.mjs --modus abbau --software --ausgabe "$ziel\abbau"
node dev/pi-pruefung.mjs --modus abbau --ausgabe "$ziel\abbau-gpu"
node dev/pi-pruefung.mjs --modus dauer --software --minuten 31 --ausgabe "$ziel\dauer"
node dev/pi-pruefung.mjs --modus dauer --minuten 31 --ausgabe "$ziel\dauer-gpu"
```

Die GPU-Aufnahmen können bei sehr kleinen Rasterunterschieden den automatischen Grenzwert reißen. Die PNGs und die unveränderten Zahlen werden vor der Prüfung gespeichert. Der folgende Zusatztest vergleicht jeden Pixel über 16 Stufen im Standardvergleich mit den exakten RGB-Werten eines zweiten Laufs. Er kontrolliert die Phasen und beide Versionskennungen. Für DPR 2 beide Bildläufe mit `--dpr 2` und eigenen Ordnern wiederholen.

```powershell
node dev/pi-pruefung.mjs --modus bilder --karte $alt --ausgabe "$ziel\wiederholung"
node dev/pi-pruefung.mjs --modus kontrollbilder --ausgabe "$ziel\bilder-gpu" --zweiter "$ziel\wiederholung"
```

Die zusätzlichen Szenen auf beiden Kartengrößen in Echtzeit prüfen. `--zeit 0` überspringt nur die Zeitrafferphase des Rauchtests.

```powershell
foreach ($profil in 'standard','raspberry_pi') {
  npm run rauch -- --renderer $profil --pfotenpost --waldsee --zeit 0
  npm run rauch -- --renderer $profil --tour --wald --zeit 0
  npm run rauch -- --renderer $profil --garten --zeit 0
  npm run rauch -- --renderer $profil --freunde --zeit 0
}
foreach ($szene in 'briefkasten','schatz','flaschenpost') {
  node dev/pi-pruefung.mjs --software --szene $szene --tipp --kontrolle --ausgabe "$ziel\geschichten"
}
```

Die Leistungsläufe einzeln ausführen, alle anderen Browserprüfungen vorher beenden. Am Testrechner ergab `--software` mit deaktivierter GPU einen 60-Hz-Takt. Das ist eine Browseroption ausschließlich im lokalen Test. Auf der Desktop-GPU waren es in der Endmessung rund 183 Browseraufrufe pro Sekunde. Die erste Vorprobe hatte rund 240 ergeben. Für eine andere Umgebung einen getrennten Ausgabeordner verwenden.

```powershell
node dev/pi-pruefung.mjs --software --runden 4 --ausgabe "$ziel\leistung"
node dev/pi-pruefung.mjs --software --runden 2 --spur --ausgabe "$ziel\leistung"
node dev/pi-auswertung.mjs "$ziel\leistung"
```

Für die zusätzliche Desktopmessung mit Grafikbeschleunigung die Befehle in einem neuen Ordner ohne `--software` und mit jeweils zwei Runden ausführen. Die beiden Umgebungen getrennt auswerten.

Die [Auswertung](../dev/pi-auswertung.mjs) erzeugt `vergleich.md` und `vergleich.json`. Sie verweigert unvollständige Paare, verschiedene Bündel oder Bedingungen, fehlende Wendeproben und unerwartete Rückfälle. Die ungeraden Runden beginnen mit Standard, die geraden mit dem Pi-Profil. Wer bereits zwei freie Runden hat, ergänzt die nächsten beiden mit `--ab 3 --runden 2`. Die freien Durchgänge verwenden keine Zeitmanipulation, Screenshots oder dauernden DOM-Abfragen. Die Chrome-Spur dient der separaten Analyse der Zeichenarbeit.

Für die isolierten Versuche gibt es weitere Szenen. `lesen` wechselt innerhalb desselben geöffneten Raums die Profile, ohne den Bau jedes Mal neu zu laden. `ruhe` misst den trockenen Leerlauf länger. `detail` erfasst mit `--detail` die Ursachen der Stiländerungen und Rasteraufgaben. `wettervergleich`, `wind`, `bau`, `farben` und `licht` vergleichen jeweils Varianten **innerhalb** derselben Testkarte. Diese Versuche dienen der Fehlersuche. Sie ändern die ausgelieferte Karte nicht.

```powershell
node dev/pi-pruefung.mjs --software --szene ruhe --runden 2 --spur --ausgabe "$ziel\ruhe"
node dev/pi-pruefung.mjs --software --profil standard --szene lesen --runden 2 --ausgabe "$ziel\lesen"
node dev/pi-pruefung.mjs --software --szene eintritt --ausgabe "$ziel\lesestart"
node dev/pi-pruefung.mjs --software --szene detail --detail --ausgabe "$ziel\details"
foreach ($versuch in 'wettervergleich','wind','bau','farben','licht') {
  node dev/pi-pruefung.mjs --software --profil raspberry_pi --szene $versuch --runden 2 --spur --ausgabe "$ziel\versuche"
}
```
