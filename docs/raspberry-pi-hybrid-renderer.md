# Hybrid-Renderer für Pika auf dem Raspberry Pi 4B

## Ziel und Umfang

Eine Karte, ein ausgeliefertes `pika-pet-card.js`, ein Satz Geschichten und Zeichnungen. Der Raspberry Pi 4B kann einzelne Teile der Darstellung über Canvas 2D und kleine, separat bewegte HTML-Ebenen ausgeben. Die vorhandene Darstellung bleibt der Standard. Die Nutzer sollen den Unterschied vor allem an gleichmäßigeren Bewegungen und weniger Dauerlast merken.

**Reihenfolge der Prioritäten**

1. Spielstand, Funktionen, Ereignisse und Bedienung vollständig erhalten.
2. Aussehen, Timing, Bildschärfe und Ausdruck der Figuren erhalten.
3. Die Dauerlast senken und lange Bildabstände bei schnellen Aktionen verringern.
4. Eine neue Geschichte soll weiterhin einmal implementiert werden. Ein fehlender optimierter Zeichenweg nutzt automatisch die bestehende Darstellung.

Für den ersten Lauf sind ein echtes, zuschaltbares Hybridprofil, mindestens ein sichtbarer Canvas-Pfad, eine Verbesserung im trockenen Dauerbetrieb, ein Versuch für eine anspruchsvolle Bewegung und die zugehörigen Prüfungen vorgesehen. Einen vollständigen Umbau aller Szenen auf Canvas oder WebGL braucht das Profil nicht.

## Aufwand

Planungswerte für einen autonomen Entwicklungslauf. Die Zeiten hängen vom aktuellen Stand, verfügbaren Browsern und den Ergebnissen der Bildvergleiche ab.

| Arbeitspaket | Zeit | Prüfergebnis |
|---|---:|---|
| 1. Ausgangsstand und Testwelt | 1–2 h | Reproduzierbare Vergleichsszenen mit echter Drehung |
| 2. Profil und Rückfall auf die Standarddarstellung | 1–2 h | Zwei unabhängige Karten mit gleichem Spielstand |
| 3. Dauerbetrieb mit bewegtem Rauch | 1–2 h | Vergleich bei kaltem Wetter und nachts |
| 4. Canvas 2D für eine klar abgegrenzte Aufgabe | 2–3 h | Sichtbar aktive, getestete Canvas-Ausgabe |
| 5. Bewegungen und Übergänge | 2–4 h | Messung und gezielte Optimierung des teuersten belegten Falls |
| 6. Bildvergleich, Funktionstests, Dauertest und Dokumentation | 2–3 h | Geprüftes Bündel und Vergleichsbericht |
| **Lokale Umsetzung** | **9–16 h** | **Erste prüfbare Fassung** |

**Empfehlung für Persistent Mode** – 16 Stunden für den ersten Lauf einplanen. Die Zeit ist ein Budget. Ein vollständig geprüftes Ergebnis darf früher fertig sein. Bei knapper Zeit ab etwa Stunde 12 die geprüften Teile stabilisieren und offene Versuche außerhalb des aktiven Profils halten. Für die spätere Geräteprüfung einschließlich Aufwärmen und Wiederholungen weitere 2–4 Stunden reservieren. Je nach Pi-Befund kann eine weitere Optimierungsrunde von 4–8 Stunden sinnvoll sein.

## 1. Vergleich vorbereiten

- Zu Beginn Projektregeln, `git status`, Branch, Commit, offene Änderungen, aktuelle Version und Build prüfen. Laufende Arbeit an Pfotenpost, Vorschau und Messseite schützen. Den vorhandenen Stand inklusive ungespeicherter Änderungen beim Vergleich berücksichtigen. Keine fremden Dateien zurücksetzen. Bestehende Tests vor den Änderungen ausführen und frühere Fehler getrennt festhalten.
- Für die Prüfung des Standardverhaltens den tatsächlichen Ausgangsstand vor dem ersten Build separat sichern. Für den Leistungsvergleich anschließend beide Profile aus demselben neuen Bündel in getrennten Seitenladungen verwenden. `dev/alt.js` kann erheblich älter sein.
- [Messseite](../dev/pi-messung.html) und [Auswertung](../src/karte/messung.js) wiederverwenden. Zielgerät mit 1024 × 600, 60 Hz, DPR 1, `pixel_aspect: 1.07421875`, `large_controls: true`, `depth: true`. Die zwölf bisherigen Szenen und neu hinzugekommene Geschichten erhalten. Gewünschtes Profil, tatsächlich aktive Komponenten, Rückfallgründe, Version und Messbedingungen im lokalen Bericht ausweisen.
- Der Test setzt teilweise `_start` außer Kraft. Damit fehlt das [Laufsignal](../src/karte/lebensschleife.js) für die [animierte Wende](../src/karte/bausteine.js). Einen separaten kontrollierten Test ergänzen, der nachweislich beide Drehrichtungen, Gegenwenden und Abbruch durch Eingabe ausführt. Kein unbeaufsichtigter zweiter Spielablauf und keine Änderungen an den Produktionsbedingungen für diesen Test.
- Bildvergleich und Leistung getrennt messen. Für Bilder Uhrzeit, Wetter, Zufallsfolge, Eingaben, CSS- und Web-Animations-Zeitpunkte sowie JavaScript-Zeit kontrollieren. Für Leistung die Uhr frei laufen lassen, ohne parallele Vergleichskarte, laufende Screenshots oder ununterbrochene DOM-Abfragen.

## 2. Profil in der gemeinsamen Karte

```yaml
renderer: raspberry_pi
```

- Ohne Konfiguration oder mit `renderer: standard` bleibt die Darstellung wie bisher. Die Option pro Karteninstanz über [Einstellungen](../src/logik/einstellungen.js), [Karte](../src/karte.js) und die vorhandene Konfigurationsoberfläche führen. Keine automatische Geräteerkennung. Keine globalen Schalter zwischen Karten.
- Nur an den tatsächlich abweichenden Zeichenstellen eine kleine Schnittstelle einführen. [Aufbau](../src/karte/aufbau.js), [Bühnenreihenfolge](../src/logik/buehne.js), Spiellogik, Zeitabläufe, HA-Synchronisation, SVG-Quellen und Interaktionen gemeinsam erhalten. Keine zweite Fassung einer Geschichte, kein separater Pi-Build und keine zweite Datenhaltung.
- Bedienelemente, Fokus, Beschriftungen, Gesten und Trefferflächen im DOM belassen. Gezeichnete Zusatzflächen für Berührung und Hilfstechniken transparent halten. Beide Laufspuren, Raumebenen, verdeckte Bereiche und `prefers-reduced-motion` beachten.
- Bei ungültiger Option, fehlendem Kontext, Zeichenfehler, verlorener Grafikressource oder unbekannter Pose zuverlässig zur Standarddarstellung zurückkehren. Die bisherige Grafik bleibt sichtbar, bis ihr Ersatz fertig ist. Keine doppelten Bilder, leeren Frames oder Ereignisse.
- Speicher pro Karte begrenzen und bilanzieren. Größe, DPR, Pixelkorrektur, Wetter und tatsächlich relevante Stile in der Zwischenspeicherung beachten. Bei Profilwechsel, Resize, Standby, Wiederkehr und Entfernen der Karte veraltete Aufträge verwerfen und Ressourcen freigeben. Keine zusätzliche dauerhafte Vollbild-Zeichenschleife.

## 3. Zuerst die Kosten im Dauerbetrieb senken

Den [Schornsteinrauch](../src/grafik/areale.js) von der Lichtebene trennen. Die drei Wolken können über kleine Elemente mit `transform` und `opacity` weiterziehen. Form, Farbe, Wind, Versatz und Timing aus den bestehenden [Szenenstilen](../src/stil/szene.js) ableiten. Den interaktiven Rauchring, die Bewegungspause im Bau und die ruhige Darstellung gesondert prüfen. Das alte SVG darf im Hintergrund keine unnötigen Animationen weiter ausführen.

Ein früherer kurzer Desktop-Versuch mit dem Entwicklungsstand 0.65.0 ergab für die Lichtebene in 1.920 Browseraufrufen jeweils 1.920 bzw. 0 Paint-Ereignisse. Die gesamte gemessene Aufgabenzeit am Hauptthread sank dabei um rund 8 %. Das ist eine Hypothese für den aktuellen Stand. Im Dauerbetrieb bei trockener Wiese, kaltem Wetter und Nacht erneut messen. Den Effekt auf dem Pi gesondert ermitteln.

## 4. Echte Canvas-Ausgabe mit derselben Grafikquelle

Als ersten gut abgrenzbaren Kandidaten [Regen und Schnee](../src/karte/wetter.js) erproben. Bei einem klar besser geeigneten Kandidaten die Auswahl anhand von Messungen begründen.

- Position, Größe, Transparenz, Farbe und Phase aus einer gemeinsamen deterministischen Beschreibung für beide Ausgaben erzeugen. Das heutige Erscheinungsbild ist die Referenz. Die drei Geschwindigkeiten, Windschräge, Schneeschaukeln, überblendete Intensität, Fensterausschnitt und nahtlose Wiederholung behalten.
- Das Muster je Ebene bei Änderung einmal mit Canvas 2D zeichnen und die Bewegung möglichst den vorhandenen CSS-Transformationen überlassen. Sichtbaren Ausschnitt und periodische Wiederholung für den Speicherbedarf nutzen. Gleichzeitige alte und neue Flächen beim Wetterwechsel berücksichtigen. Keine pauschale Reduktion der Auflösung oder Teilchenzahl.
- Die heutige Fassung bewegt bereits nur drei Gruppen. Weniger HTML-Elemente allein belegen keinen Leistungsgewinn. Aufbaukosten, Speicher, laufende Last und Bildabstände getrennt bewerten. Verschlechtert sich die Variante, einen anderen geeigneten Canvas-Pfad untersuchen. Bleibt ein Versuch ohne Vorteil, diesen nur in der Testumgebung behalten und die Lücke ausdrücklich ausweisen.

## 5. Ruckler gezielt untersuchen

Pika und Pino beim Wenden, Sprung auf den Stein, Fangen, Laternenlauf, Eintritt, Öffnen und Schließen des Baus, Lesen bei Regen und Austritt vergleichen. Die frühere Messung mit 0.57.1 entstand vor dem [Umbau der Blende](../CHANGELOG.md). Den Aufwand anhand der heutigen Messungen priorisieren.

- Bei teuren Wenden die [bestehende Grafik](../src/grafik/schuechtern.js) für wiederverwendbare Zwischenbilder normaler Posen nutzen. Die echte Frontansicht, Füße, Blickrichtung und Unterbrechbarkeit erhalten. Für besondere Accessoires, getragene Gegenstände und ungeprüfte Varianten bleibt der SVG-Weg verfügbar. Eine schlichte Spiegelung würde Pikas Ausdruck verändern.
- Bei teuren Raumwechseln ausschließlich tatsächlich statische Teile von [Rückwand und Einrichtung](../src/karte/stube.js) vorbereiten. Fenster, Licht, Erinnerungen, Gast und Pika sowie die bewegten Vordergrundteile in ihrer korrekten Reihenfolge erhalten. Änderungen während der Szene müssen sichtbar bleiben.
- Keine 30-FPS-Begrenzung, gestrichene Dekoration, vereinfachten Geschichten oder abgeschaltete Tiefenbewegung als Abkürzung. Zeit für schwierige Spezialfälle begrenzen und jeweils den unveränderten Zeichenweg nutzen, wenn die neue Variante sichtbar abweicht.

## 6. Prüfung und Lieferung

| Prüfung | Nachweis |
|---|---|
| Optik | Ausgangsstand gegen neuen Standard und neuer Standard gegen Pi bei identischer Phase. Vergleichsbilder nebeneinander, Differenzbilder und Sichtprüfung von Übergängen. Einzelne Abweichungen durch Kantenglättung dokumentieren. Sichtbare Sprünge, fehlende Details, andere Farben oder falsche Überdeckungen beheben. |
| Funktion | Tag, Dämmerung, Nacht, Wind, Wetterwechsel, Bau, Pino, Gäste, Garten, Bach, Wald, Waldsee und aktuelle Pfotenpost. Touch, Tastatur, Streicheln, Füttern, Tagebuch, Unterbrechungen und reduzierte Bewegung. Bestehende Tests weiterverwenden. |
| Gemeinsamer Zustand | Standard und Pi gleichzeitig mit simulierten gemeinsamen Helfern. Gleiche Eingaben und Uhrzeiten führen zu denselben Zustandsänderungen. Keine zusätzlichen HA-Schreibvorgänge, keine doppelte Spiellogik. |
| Robustheit | Schmale und breite Karte, DPR-Wechsel, Resize, wiederholte Profilwechsel, fehlendes Canvas, Standby, Entfernen und erneutes Einhängen. Mindestens 30 Minuten realer lokaler Dauerlauf mit Szenenwechseln. Keine wachsenden Mengen von Ebenen, Timern oder Grafikressourcen. |
| Leistung | Wiederholte A/B-Läufe über identische Szenen. Pro Szene Bildabstände p95 und Maximum, verpasste 60-Hz-Takte pro Sekunde, Hauptthread-Zeit, Zeichenaufwand und Speicher. Tatsächliche Anzeige und `requestAnimationFrame` unterscheiden. Auffällige Verschlechterungen beheben oder betroffene Optimierung zurücknehmen. |

Die jeweils vorhandenen Skripte und Optionen prüfen. Zum Abschluss mindestens `npm run build`, `node dev/build.mjs --pruefen`, `npm test` und `npm run rauch` sowie passende Browser-Szenentests für beide Profile ausführen. Standardtests beibehalten, Rückfälle gezielt auslösen und sicherstellen, dass der Test beide Zeichenwege wirklich erreicht. Das generierte Bündel nur über den Build erzeugen.

**Lieferumfang** – getestete Quellen, gemeinsames Bündel, reproduzierbarer Vergleich, kurze Einbau- und Rückschaltanleitung, Prüfbericht mit echten Messwerten, Bildern, bekannten Grenzen und offenen Geräteprüfungen. Beschreiben, wie eine zukünftige Geschichte ohne rendererabhängigen Zusatzcode funktioniert.

## Separater Schritt am echten Pi

Der Kiosk wird getrennt von der Karte verwaltet. Für den lokalen Lauf die Schnittstelle prüfen und eine [Einbauanleitung](raspberry-pi-kiosk.md) liefern. Keine Live-Änderungen an HA, Kiosk oder Gerät im Rahmen des lokalen Laufs.

- Die Kartenkonfiguration, die normale Kioskansicht in `pika.js` und die Messkarte in `probe.js` müssen dieselbe Profilwahl erhalten. Die Testkarte übernimmt bislang insbesondere Pixelverhältnis und Tastengröße. Im Diagnosebericht ist `renderer` bereits der WebGL-Treiber. Das vorhandene strenge Datenformat und die zwölf Szenen kompatibel halten. Das tatsächlich aktive Kartenprofil separat sichtbar machen.
- Nach Freigabe am Gerät dieselbe Version abwechselnd mit beiden Profilen messen. Für jede Variante mindestens 30 Minuten bei gleichem Luftstrom, gleicher Auflösung und vergleichbarer Umgebung aufwärmen. Danach im Wischmenü **Leistung → Vollständigen Test starten** mehrfach ausführen. Den langen sichtbaren Leerlauf, echte Berührung und Standby zusätzlich prüfen.
- Temperatur, ARM- und V3D-Takt, aktuelle und frühere Statusbits sowie Bildabstände auswerten. Die angestrebten 60 Bilder/s in normalen Szenen, mindestens 50 Bilder/s bei anspruchsvollen Abläufen und weniger als 75 °C sind Zielwerte. Über die Eignung entscheiden der Vergleich am warmen Gerät, die sichtbare Gleichmäßigkeit und die Funktionsprüfung. Bei fehlendem Gerätezugriff die lokale Fassung und den Messablauf vollständig liefern.
