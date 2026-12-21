# Lokale Prüfung wiederholen

Im Projektordner mit Node ab Version 22, den installierten Projektabhängigkeiten und einem lokalen Chrome oder Edge ausführen. Für abweichende Browserpfade gibt es `PIKA_CHROME`. Alle Browserläufe verwenden einen eigenen Server auf 127.0.0.1, ein leeres Profil und simulierte Helfer. Für diesen Vergleich wird kein zweites Projekt benötigt.

## Referenz und Build

Vor jeder Änderung eine vollständige Kopie des tatsächlichen Arbeitsverzeichnisses einschließlich unversionierter Dateien und des ausgelieferten Bündels außerhalb des Projekts sichern. Für die Wiederholung der hier dokumentierten Messung die gesicherte **0.67.0** verwenden. Der damalige Git-Stand allein enthält diese lokale Version noch nicht. Die deutlich ältere `dev/alt.js` ist dafür ungeeignet.

```powershell
$ziel = Join-Path $env:TEMP ('pika-lesen-' + (Get-Date -Format yyyyMMdd-HHmmss))
New-Item -ItemType Directory -Path $ziel
$alt = Read-Host 'Pfad zum gesicherten pika-pet-card.js der Version 0.67.0'
if ((Get-FileHash -LiteralPath $alt).Hash -ne '23be679e65287de19464451b84084cd220234da081dcad9982067a5446294387') {
  throw 'Die Prüfsumme der Ausgangskopie stimmt nicht überein.'
}
npm run build
node dev/build.mjs --pruefen
npm test
npm run rauch
npm run rauch -- --renderer raspberry_pi
```

## Leistung

Alle Browserprüfungen nacheinander ausführen. Keine zweite Karte, Bildaufnahme, Zeitmanipulation oder laufende DOM-Abfrage in den freien Messungen. Die Profile wechseln je Runde ihre Reihenfolge. Eine Runde umfasst zwei Seitenladungen mit jeweils allen 15 Szenen. Ungerade Runden beginnen mit Standard. Die Prüfung kontrolliert die Bündel-Prüfsumme, die tatsächlichen Zeichenwege und die Wenden.

```powershell
node dev/pi-pruefung.mjs --software --karte $alt --runden 4 --ausgabe "$ziel\vorher"
node dev/pi-pruefung.mjs --software --karte $alt --runden 2 --spur --ausgabe "$ziel\vorher"
node dev/pi-auswertung.mjs "$ziel\vorher"

node dev/pi-pruefung.mjs --software --runden 4 --ausgabe "$ziel\nachher"
node dev/pi-pruefung.mjs --software --runden 2 --spur --ausgabe "$ziel\nachher"
node dev/pi-auswertung.mjs "$ziel\nachher"

node dev/pi-pruefung.mjs --runden 4 --ausgabe "$ziel\gpu"
node dev/pi-pruefung.mjs --runden 2 --spur --ausgabe "$ziel\gpu"
node dev/pi-auswertung.mjs "$ziel\gpu"

node dev/pi-pruefung.mjs --karte $alt --runden 4 --ausgabe "$ziel\gpu-alt"
node dev/pi-pruefung.mjs --karte $alt --runden 2 --spur --ausgabe "$ziel\gpu-alt"
node dev/pi-auswertung.mjs "$ziel\gpu-alt"
```

Für weitere freie Paare im selben Ordner etwa `--ab 5 --runden 4` verwenden und danach die Auswertung wiederholen. Für jede neue Reihe einen neuen Ordner verwenden. Die Auswertung schreibt `vergleich.md` und `vergleich.json`. Die Tabelle gewichtet nach Dauer. Das JSON erhält daneben pro Szene die einzelnen freien Paare in der Reihenfolge von `runden`, ihre Differenz in ms/s und deren Median. `msProAufruf` bezieht die Zeit auf die gemessenen rAF-Abstände. Die erste Messung der 0.67.0 lief vor dem Umbau der Werkzeuge und enthält keine Einzelzähler für Layout und Stil.

Für den [direkten Versionswechsel](versionswechsel.md) zwei zusätzliche Runden in eigenen Ordnern ausführen. Die zwei Seitenladungen eines Paars teilen sich einen Browser. Jeder der vier Befehle startet mit einem neuen Browserprofil.

```powershell
node dev/pi-pruefung.mjs --software --ab 5 --karte $alt --ausgabe "$ziel\wechsel-alt"
node dev/pi-pruefung.mjs --software --ab 5 --ausgabe "$ziel\wechsel-neu"
node dev/pi-pruefung.mjs --software --ab 6 --ausgabe "$ziel\wechsel-neu"
node dev/pi-pruefung.mjs --software --ab 6 --karte $alt --ausgabe "$ziel\wechsel-alt"
```

`--software` schaltet die GPU im **Testbrowser** aus. Grafikkarte, Compositing, Rasterung und die tatsächliche rAF-Rate im Ergebnis kontrollieren. Die Anzeige des Pi-Kiosks bleibt davon unberührt.

Die folgende Gegenprobe beginnt in einem frischen Browser jeweils mit dem Pi-Profil. Bei den ergänzenden [Startspuren](gpu-start.json) kamen die Kategorien `gpu`, `viz`, `cc` und `disabled-by-default-gpu.service` zur DevTools-Zeitleiste hinzu. Die Aufzeichnung umfasste kurze Abschnitte ab 3,4 s beim Fangen, ab 5,3 s in der vorherigen Nachtruhe und ab 3,8 s beim Wetterwechsel vor dem Eintritt. Sie zählt getrennt von den freien Durchläufen.

```powershell
node dev/pi-pruefung.mjs --ab 6 --ausgabe "$ziel\gpu-start"
node dev/pi-pruefung.mjs --ab 6 --karte $alt --ausgabe "$ziel\gpu-start-alt"
```

### Längere Ruheprobe

Die drei Wetterlagen der früheren [Leerlaufprobe](../ruhe.json) erhalten jeweils 15 Sekunden. Die Probe beginnt bei Wärme ohne Rauch. Die Auswertung prüft zusätzlich den Einsatz der Rauchflächen am kalten Tag und in der Nacht.

```powershell
foreach ($rechner in 'software','gpu') {
  $ordner = Join-Path $ziel "ruhe-$rechner"
  $probe = @('--szene','ruhe','--ausgabe',$ordner)
  if ($rechner -eq 'software') { $probe += '--software' }
  node dev/pi-pruefung.mjs @probe --runden 4
  node dev/pi-pruefung.mjs @probe --runden 2 --spur
  node dev/pi-auswertung.mjs $ordner --ruhe
}
```

Bei der Endfassung änderte sich in der vierten freien GPU-Runde die vom Browser gelieferte Rate. Die beiden Zusatzpaare blieben zur Kontrolle in einem eigenen Ordner. Pro Messfenster erhält man die Hauptthread-Zeit je Browseraufruf in ms aus `msProS.TaskDuration * dauerMs / (1000 * (bilder - 1))`. Die erste Bildmarke schließt noch keinen Abstand ab.

```powershell
node dev/pi-pruefung.mjs --szene ruhe --ab 5 --runden 2 --ausgabe "$ziel\ruhe-gpu-zusatz"
```

### Zusätzliche Messfenster für Geschichten

Für die drei Pfotenpost-Geschichten einmal nach einer Sekunde tippen. Bei Erdbeere und „Verkehrte Welt“ zuschauen. Die Messung erfasst jeweils zehn Sekunden ab Beginn der Entscheidung. Die Abbruchkontrollen bleiben separat. Die Auswertung erwartet für jede Geschichte vollständige Paare mit denselben Bedingungen und Rundennummern.

```powershell
foreach ($rechner in 'software','gpu') {
  $ordner = Join-Path $ziel "geschichten-$rechner"
  foreach ($id in 'briefkasten','schatz','flaschenpost','erdbeere','verkehrt') {
    $probe = @('--szene',$id,'--ausgabe',$ordner)
    if ($rechner -eq 'software') { $probe += '--software' }
    if ($id -in 'briefkasten','schatz','flaschenpost') { $probe += '--tipp' }
    node dev/pi-pruefung.mjs @probe --runden 4
    node dev/pi-pruefung.mjs @probe --runden 2 --spur
  }
  node dev/pi-auswertung.mjs $ordner --geschichten
}
```

### Versionswechsel am Waldsee

Die zusätzliche Gegenprobe wiederholt die beiden Geschichten am See und startet für jedes Profilpaar einen frischen Browser. Bei den freien Paaren kommt in Runde 1 und 4 zuerst die gesicherte Version, in Runde 2 und 3 zuerst die aktuelle. Die beiden Spurrunden beginnen mit unterschiedlichen Versionen. Innerhalb jedes Paars wechselt das erste Profil über `--ab`. Die Auswertung trennt die Versionen und die beiden Desktopumgebungen.

```powershell
foreach ($rechner in 'software','gpu') {
  foreach ($id in 'flaschenpost','verkehrt') {
    foreach ($lauf in 1..6) {
      $folge = if ($lauf -in 1,4,5) { 'alt','neu' } else { 'neu','alt' }
      $runde = if ($lauf -gt 4) { $lauf - 4 } else { $lauf }
      foreach ($stand in $folge) {
        $ordner = Join-Path $ziel "see-$rechner-$stand"
        $probe = @('--szene',$id,'--ausgabe',$ordner,'--ab',$runde)
        if ($rechner -eq 'software') { $probe += '--software' }
        if ($id -eq 'flaschenpost') { $probe += '--tipp' }
        if ($lauf -gt 4) { $probe += '--spur' }
        if ($stand -eq 'alt') { $probe += @('--karte',$alt) }
        node dev/pi-pruefung.mjs @probe
      }
    }
  }
  foreach ($stand in 'alt','neu') {
    node dev/pi-auswertung.mjs "$ziel\see-$rechner-$stand" --geschichten
  }
}
```

Beim ersten GPU-Spurpaar der Flaschenpost wechselte die rAF-Rate zwischen den beiden Profilen. Als Gegenprobe pro Version in einem eigenen Ordner ein weiteres Paar aufzeichnen und die tatsächlichen Raten in `zeilen[].fps` prüfen.

```powershell
node dev/pi-pruefung.mjs --szene flaschenpost --tipp --ab 3 --spur --karte $alt --ausgabe "$ziel\see-gpu-zusatz-alt"
node dev/pi-pruefung.mjs --szene flaschenpost --tipp --ab 3 --spur --ausgabe "$ziel\see-gpu-zusatz-neu"
```

## Ursachenprüfung

Die Detailspur umfasst den letzten Wetterwechsel und den Bau. Im langen Fall laufen die ersten sechs Szenen mit derselben Messfunktion wie im vollständigen Vergleich, bevor die aufwendige Aufzeichnung beginnt. Für die Fehlersuche liefern `--detail` und `--zustand` getrennte Ergebnisse. Der zweite Schalter zählt Zeitgeber, Beobachter und Ebenen. Seine Zeiten gehören in keine Leistungstabelle.

```powershell
foreach ($weg in 'voll','direkt','wetter','isoliert') {
  $runden = if ($weg -eq 'voll') { 2 } else { 1 }
  node dev/pi-pruefung.mjs --software --karte $alt --szene "lesen-$weg" --detail --runden $runden --ausgabe "$ziel\spuren-alt"
  node dev/pi-pruefung.mjs --software --szene "lesen-$weg" --detail --runden $runden --ausgabe "$ziel\spuren-neu"
  node dev/pi-pruefung.mjs --software --karte $alt --szene "lesen-$weg" --zustand --ausgabe "$ziel\zustand-alt"
  node dev/pi-pruefung.mjs --software --szene "lesen-$weg" --zustand --ausgabe "$ziel\zustand-neu"
}
node dev/pi-pruefung.mjs --software --karte $alt --profil raspberry_pi --szene lesen-kosten --detail --runden 2 --ausgabe "$ziel\kosten"
node dev/pi-pruefung.mjs --software --karte $alt --profil raspberry_pi --szene lesen-teile --runden 2 --ausgabe "$ziel\teile"
node dev/pi-pruefung.mjs --software --karte $alt --profil raspberry_pi --szene lesen-laterne --runden 2 --ausgabe "$ziel\laterne"
node dev/pi-pruefung.mjs --software --profil raspberry_pi --szene lesen-wolken --runden 2 --ausgabe "$ziel\wolken"
node dev/pi-pruefung.mjs --software --profil raspberry_pi --szene schneefall --runden 4 --ausgabe "$ziel\flocken"
```

Die [Stilspur](../../../dev/pi-stilspur.mjs) steht bei den Leseversuchen in `zeilen[].spur.stil`. Die Halbsekundenwerte geben die Mediane in Mikrosekunden an. `vorNachGC` vergleicht zwei Fenster von jeweils 300 ms um eine große Speicherbereinigung. Fehlt eine passende Messung, ist der Wert `null`. Der Browser bestimmt, welche Detailereignisse verfügbar sind. Die Testseite fordert bei der Leistungsmessung keine Speicherbereinigung an.

## Bild, Verhalten und Dauerlauf

```powershell
foreach ($test in 'bilder','lesebilder','gartenbilder','bewegung') {
  node dev/pi-pruefung.mjs --modus $test --software --karte $alt --ausgabe "$ziel\$test"
}
node dev/pi-pruefung.mjs --modus wolken --software --karte $alt --ausgabe "$ziel\wolkenfarben"
node dev/pi-pruefung.mjs --modus wolken --karte $alt --ausgabe "$ziel\wolkenfarben-gpu"
node dev/pi-pruefung.mjs --modus bilder --software --dpr 2 --karte $alt --ausgabe "$ziel\bilder-hoch"
node dev/pi-pruefung.mjs --modus lesebilder --software --dpr 2 --karte $alt --ausgabe "$ziel\lesebilder-hoch"
node dev/pi-pruefung.mjs --modus gartenbilder --software --dpr 2 --karte $alt --ausgabe "$ziel\gartenbilder-hoch"
foreach ($dichte in 1,2) {
  node dev/pi-pruefung.mjs --modus schneebilder --software --dpr $dichte --karte $alt --vollbild --ausgabe "$ziel\schnee-$dichte"
  node dev/pi-pruefung.mjs --modus schneebilder --dpr $dichte --karte $alt --vollbild --ausgabe "$ziel\schnee-gpu-$dichte"
}
node dev/pi-pruefung.mjs --modus lichtwechsel --software --ausgabe "$ziel\licht"
foreach ($test in 'funktion','abbau') {
  node dev/pi-pruefung.mjs --modus $test --software --ausgabe "$ziel\$test"
  node dev/pi-pruefung.mjs --modus $test --ausgabe "$ziel\$test-gpu"
}
foreach ($profil in 'standard','raspberry_pi') {
  npm run rauch -- --renderer $profil --pfotenpost --waldsee --zeit 0
  npm run rauch -- --renderer $profil --tour --wald --zeit 0
  npm run rauch -- --renderer $profil --garten --zeit 0
  npm run rauch -- --renderer $profil --freunde --zeit 0
}
foreach ($szene in 'briefkasten','schatz','flaschenpost') {
  node dev/pi-pruefung.mjs --software --szene $szene --tipp --kontrolle --ausgabe "$ziel\geschichten"
}
foreach ($szene in 'erdbeere','verkehrt') {
  node dev/pi-pruefung.mjs --software --szene $szene --ausgabe "$ziel\geschichten"
}
node dev/pi-pruefung.mjs --modus dauer --software --minuten 31 --ausgabe "$ziel\dauer-software"
node dev/pi-pruefung.mjs --modus dauer --minuten 31 --ausgabe "$ziel\dauer-gpu"
node dev/pi-pruefung.mjs --modus sichtbar --software --minuten 31 --ausgabe "$ziel\sichtbar"
```

Für GPU-Bilder die drei Bildmodi in neuen Ordnern ohne `--software` ausführen. Für doppelte Pixeldichte `--dpr 2` ergänzen. `bilder` enthält die bisherigen 38 Motive. `lesebilder` fährt die lange Folge mit der [Fotouhr](../../../dev/pi-uhr.js) ab und hält an 15 zusätzlichen Motiven. `gartenbilder` zeigt den vollständigen Gartenbesuch im Hellen und Dunkeln an zwölf Zeitpunkten. In jeder Reihe prüft das Werkzeug auch die Übereinstimmung der Animationsphasen. Die jeweilige `index.html` zeigt Einzelbilder, Schieberegler, achtfach verstärkte RGB-Differenzen und die Zeitmarken. Die Uhr der Leistungstests läuft frei. Der Zeitraffer des Rauchtests ersetzt keinen Dauerlauf.

Beide Dauermodi verwenden die reale Browseruhr. `dauer` wechselt absichtlich Szenen, Größe, Profil und Standby und prüft nach jeder Runde die Freigabe. `sichtbar` lässt dieselbe Karte ohne diese Eingriffe mit der normalen Lebensschleife spielen. Der Test kontrolliert zusätzlich die unveränderte Laufkennung, die Sichtbarkeit und den Zeitabstand der Stichproben.

Für die unabhängige Kontrolle der Leseaufnahmen die gleichen Optionen mit einem zweiten Ausgabeordner verwenden.

```powershell
node dev/pi-pruefung.mjs --modus lesebilder --software --karte $alt --ausgabe "$ziel\lesebilder-zweit"
node dev/pi-pruefung.mjs --modus kontrollbilder --software --ausgabe "$ziel\lesebilder" --zweiter "$ziel\lesebilder-zweit"
```

Die Zusatzkontrolle erfasst beim Vergleich der Ausgangskopie mit Standard jeden Pixel über 16 Stufen. Bei Überschreitung der Mittelwertgrenze prüft sie alle abweichenden Pixel. Sie sucht an denselben Koordinaten den exakten RGB-Gegenwert der Wiederholung und lässt die ursprünglichen Grenzwerte und Ergebnisse bestehen.

Für die 35 zusätzlichen Schneeaufnahmen aus beiden Pi-Profilen heißt die entsprechende Kontrolle `--modus schneekontrolle`. Beide Bildläufe müssen dieselben Optionen verwenden. Ohne `--vollbild` bleibt die Teilaktualisierung des Browsers aktiv. Der Zusatz `--vollbild` lässt zur Kontrolle vor der Aufnahme das vollständige Bild neu zeichnen und prüft die Phasen vor und nach dem Neuzeichnen.

**Verworfene Versuche.** Nur für die Fehlersuche kann man die verschiedenen Schneeausschnitte mit `--szene schneemaske --profil raspberry_pi --software --runden 2` messen. Der Modus `schneebilder` akzeptiert dafür getrennt `--maske einfach`, `--maske isoliert` oder `--maske aussen`. Diese drei Varianten verfehlen die strenge Bildprüfung und sind ausschließlich im Entwicklungsordner vorhanden. Für jede Variante einen anderen Ausgabeordner wählen.
