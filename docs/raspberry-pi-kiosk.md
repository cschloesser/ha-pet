# Pika auf dem Raspberry Pi einrichten

Ab [0.67.1](https://github.com/cschloesser/ha-pet/releases/tag/0.67.1) enthält die [Pika Pet Card](../pika-pet-card.js) beide Darstellungen. Die Auswahl ist Teil der Kartenkonfiguration. Weder der Browser noch die Karte schalten anhand des Gerätenamens automatisch um.

## Profil auswählen

1. Die Pika Pet Card in Home Assistant über HACS aktualisieren und die Karte neu laden. Im Fuß des Tagebuchs kontrollieren, welche Version das Gerät tatsächlich geladen hat.
2. Im Karteneditor **Pino, Tablet und Größe → Darstellung → Raspberry Pi** wählen. Alternativ die folgende Zeile auf oberster Ebene der vorhandenen Kartenkonfiguration ergänzen.
3. Die Änderung speichern. Die vorhandenen Helfer und der Spielstand bleiben erhalten.

```yaml
renderer: raspberry_pi
```

**Nur den Kiosk umstellen.** Öffnen zwei Geräte dieselbe konfigurierte Karte, gilt die Auswahl für beide. Soll das Smartphone bei Standard bleiben, braucht der Kiosk eine eigene Kartenkonfiguration. Die Karten dürfen weiterhin dieselben Helfer verwenden. Eine zweite Kartendatei ist überflüssig.

Wer eine eigene Kiosk-Anwendung mit JSON-Konfiguration nutzt, ergänzt dort `"renderer": "raspberry_pi"` als Feld der an `setConfig` übergebenen Konfiguration. Die Anwendung muss dieses Feld auch an eine separate Messkarte weiterreichen. Bei einem Abgleich mit der Smartphone-Konfiguration zählt es wie die Pixelkorrektur zu den gerätespezifischen Anzeigeoptionen. Der Verteilungsweg für die Konfiguration hängt vom Kiosk ab.

## Bildschirm und Prüfung

Die folgende Einstellung entspricht der [lokalen Testreihe](raspberry-pi-pruefbericht.md) für ein Display mit 1024 × 600 Pixeln und einer sichtbaren Fläche von 154 × 84 mm. Auf anderen Displays die vorhandenen Werte beibehalten oder die [Pixelkorrektur selbst bestimmen](../README.md#konfiguration).

```yaml
renderer: raspberry_pi
pixel_aspect: 1.07421875
large_controls: true
depth: true
```

Bei einer eigenen Einbindung liefert `karte.rendererStatus()` das gewählte Profil, die gerade aktiven Komponenten, den eigenen Pufferspeicher in Byte und mögliche Rückfallgründe. Die Rauchflächen sind nur bei passendem Wetter oder Licht aktiv. Wenn der 2D-Kontext ausfällt, übernimmt das vorhandene SVG den Rauch. Der Name des WebGL-Treibers sagt nichts über das gewählte Kartenprofil aus.

Die bisherigen Messwerte stammen vom Desktop. Auf dem Pi 4B beide Profile mit demselben Bündel und bei gleicher Kühlung prüfen. Den ersten Besuch von Pino, die Laterne und die Blende getrennt beobachten. Nach mindestens 30 Minuten Aufwärmzeit je Profil die vollständige Szenenfolge wiederholen. Besonders auf Lesen im Bett nach der Nacht, Schnee, den Garten und die erste Berührung nach Standby achten. Temperatur und Taktraten mit den Bildabständen vergleichen. Die [lokale Messseite](../dev/pi-messung.html) arbeitet mit Testdaten. Die [Prüfanleitung](raspberry-pi/lesen/wiederholen.md) erläutert die getrennten Leistungsläufe und Bildprüfungen.

## Zurückschalten

Im Editor **Darstellung → Standard** wählen, die Zeile entfernen oder `renderer: standard` setzen. Bei einer eigenen Kiosk-Anwendung die entsprechende JSON-Konfiguration erneut einlesen lassen. Die installierte Version kann bleiben.
