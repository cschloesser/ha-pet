# Änderungen

Jede Version der Pika Pet Card, die neueste zuerst.

## 0.67.2 (2026-12-25)

**Wolken und Flugzeuge**

- Wenn das Dashboard eine laufende Wolkenanimation beim Umbau der Ansicht neu startet, übernimmt die Karte die bisherige Position und stellt den Wind wieder ein.
- Die Karte prüft vor dem Einblenden, ob ein neuer Flug gleich den Meldebereich verlässt oder seine Position zu alt wird. In diesen Fällen bleibt der Platz für einen anderen Flug frei. Bereits sichtbare Flugzeuge gleiten wie bisher zum Rand.
- Eine kurze Lücke in den Radarmeldungen lässt ein ausgeflogenes Flugzeug nicht erneut an der alten Position erscheinen. Eine neue Position zählt sofort.

## 0.67.1 (2026-12-21)

**Pika auf dem Raspberry Pi**

Diese Veröffentlichung enthält auch die Änderungen aus der lokal geprüften 0.67.0. Das neue Profil lässt sich pro Karte unter **Pino, Tablet und Größe → Darstellung → Raspberry Pi** oder mit `renderer: raspberry_pi` aktivieren. Ohne Umstellung bleibt Standard aktiv.

- Im Profil `raspberry_pi` bewegen sich die beiden Rundungen jeder Wolke zusammen mit der Wolke auf einer gemeinsamen Bahn. Eine kleine innere Hülle spart wiederholte Stilberechnungen, auch wenn durch das Fenster nur ein Ausschnitt der Wiese zu sehen ist.
- Die Wolkenfarbe wechselt weiterhin über drei Sekunden. Auch beim Umschalten des Profils bleiben der laufende Farbwechsel, Wind und Tippfläche erhalten.
- Das Pi-Profil blendet die drei pausierten Rauchflächen hinter der geöffneten Rückwand und auf Ausflügen aus. Im Garten verschwindet der Rauch zusammen mit dem Schornstein. Beim Schließen und bei der Heimkehr ziehen die Rauchkringel an ihrer bisherigen Position weiter.
- Die [lokale Prüfung](docs/raspberry-pi-pruefbericht.md) erfasst einzelne Messpaare und vergleicht das Lesen nach dem Laternenlauf mit dem direkten Eintritt. Die Bildprüfung enthält zusätzlich den Bettsprung, die Decke, das Umblättern und den Blick zur Lampe.

## 0.67.0 (lokaler Zwischenstand, in 0.67.1 enthalten)

**Optionales Profil für den Raspberry Pi 4B**

- Mit `renderer: raspberry_pi` ziehen die drei Rauchwolken auf kleinen Canvas-Flächen über den Schornstein. Bei fehlendem Kontext, Zeichenfehler oder Ressourcenverlust übernimmt automatisch die SVG-Grafik.
- Das Pi-Profil spart Lichtfilter der unsichtbaren Kaffeegefäße ein. Erscheint eine Tasse mitten im Lichtwechsel, setzt sie die laufende Überblendung an der richtigen Stelle fort.
- Standard ist weiterhin die bisherige Darstellung. Eine Karte umstellen oder zurückschalten geht im Editor unter **Darstellung** oder per YAML. Alle Karten verwenden dasselbe Bündel, dieselben Geschichten und die bisherigen Helfer.
- Die lokale Messseite zeigt aktive Zeichenwege und Rückfälle. Die Zusatzprobe prüft auch animierte Wenden von Pika und Pino. [Prüfbericht](docs/raspberry-pi-pruefbericht.md) und [Anleitung für den Kiosk](docs/raspberry-pi-kiosk.md).

## 0.66.0 (2026-12-19)

**Pikas Pfotenpost**

Eine türkise Pfote und ein schiefes Herz verbinden drei Geschichten. Jede hat ein eigenes Ende beim Zuschauen und eines mit einem Tipp. Du kannst sie in beliebiger Reihenfolge entdecken.

- **Pinos Briefkasten.** Aus einem winzigen Umschlag zieht Pika eine ganze Ziehharmonika aus Papier. Tipp auf die rote Fahne, sobald sie oben ist.
- **Flaschenpost am Waldsee.** Pika hält ein leeres Blatt hoch. Sein Spiegelbild hat den Brief schon umgedreht. Tipp aufs Wasser, wenn es winkt. Bei ausgeschalteten Freunden bleibt der Gruß anonym.
- **Rufus auf Schatzsuche.** In einer Blechdose steckt ein Bild seines Lieblingsstöckchens. Tipp auf die Dose, damit Pika das Original zuerst findet.
- **Garten nach dem Neuladen.** Der Browser merkt sich nach einem abgeschlossenen Besuch die dreistündige Pause für dieselbe Aussaat und denselben Arbeitsschritt. Das verhindert vorzeitiges Gießen und erneutes Säen nach einer späten Ernte. Ein voller Korb kann weiterverarbeitet werden.

Die [lokale Pfotenpost-Tour](README.md#entwicklung) zeigt alle drei Geschichten in 100 Sekunden auf zwei Karten.

**Update von 0.65.0**

Nach dem Update die Karte neu laden. Konfiguration, Helfer und Speicherformate bleiben unverändert. Die erste Pause wird beim nächsten abgeschlossenen Gartenbesuch gespeichert.

## 0.65.0 (2026-12-19)

**Köttel und gedrehte Häufchen**

- Etwa jedes vierte Häufchen hat jetzt eine gedrehte Spitze. Die vier bisherigen Köttelgruppen bleiben erhalten. Häufigkeit, Sauberkeit und Wegputzen bleiben gleich.
- In der Vorschau kannst du [Pika zuschauen](preview.html#haeufchen-machen) und die Formen [am Stein](preview.html#haeufchen) oder [auf der vollen Wiese](preview.html#haeufchen-voll) vergleichen.

Nach dem Update die Karte neu laden. Die Konfiguration bleibt unverändert.

## 0.64.0 (2026-12-19)

**Freunde, Ausflüge und Garten**

Dieses gemeinsame Release enthält alle Neuerungen seit 0.58.0. Die Einträge von 0.59.0 bis 0.63.0 beschreiben die einzelnen Entwicklungsschritte.

- **Beste Freunde.** Pino teilt seine letzte Erdbeere mit Pika, Katzumi spielt im Karton und Rufus schüttelt sich nach dem Baden trocken. Die Geschichten nehmen je nach Tipp oder Zuschauen einen anderen Verlauf.
- **Hinter dem Hügel.** Neben dem Bach gibt es zwei neue Ausflugsziele. Im Wald antwortet Pika einem Specht. Am Waldsee überrascht ihn sein Spiegelbild mit vier verschiedenen Geschichten.

**Grüner Daumen · Vom Samen ins Marmeladenglas**

- In einer freien Pause hoppelt Pika links aus dem Bild in [seinen eigenen Garten](README.md#grüner-daumen). Er sät und gießt selbst und kehrt durch das Gartentor auf die Wiese zurück.
- Das kleine Erdbeerbeet steht auf dem Boden. Nach sechs Stunden keimt die Saat, nach einem Tag blüht sie, nach zwei Tagen sind die Erdbeeren reif. Die Ernte wartet auch über den Urlaub hinaus.
- Pika trägt die reifen Erdbeeren im Korb nach Hause und kocht am Herd im Erdhügel Marmelade. Das Glas steht neben dem Topf und bleibt beim erneuten Säen erhalten. In den drei Arealen ohne Küche kocht er draußen am Beet. Wird er nach dem Pflücken unterbrochen, beginnt der nächste Besuch mit dem vollen Korb.
- Aus einer Ernte werden vier Portionen Marmelade. Beim [Frühstück](preview.html#garten-fruehstueck) und beim [Teilen mit Pino](preview.html#garten-teilen) sinkt der Füllstand jeweils um ein Viertel. Hat Pika das Frühstück verpasst, kann er sein [Brot am Nachmittag oder Abend](preview.html#garten-brot) essen. Nach 72 Stunden seit der Aussaat kann er [auch mit einem vollen Glas wieder säen](preview.html#garten-neusaat). Beim nächsten Einkochen füllt sich das Glas wieder auf vier Portionen.
- In der [Vorschau](preview.html#garten) stellen die Zeitknöpfe die Gartenuhr vor und starten die passende Szene. [Ernte](preview.html#garten-ernte) und [Marmelade](preview.html#garten-marmelade) lassen sich direkt ansehen.

**Update von 0.58.0**

Die Karte neu laden. Pika besucht den Garten standardmäßig von allein. Der Garten speichert pro Pika im Browser. Für einen gemeinsamen Garten kann ein eigener Text-Helfer mit mindestens 64 Zeichen als `garden_entity` eingetragen werden. Die bisherigen Helfer bleiben unverändert. Gläser ohne Füllstand gelten als voll. Für einen gemeinsamen Garten alle Karten auf den neuen Stand bringen. `garden: false` schaltet die Aktivität aus.

## 0.63.0 (2026-12-19)

**Vier Überraschungen am Waldsee**

- In [„Verkehrte Welt“](preview.html?tour=verkehrt) bleibt das Spiegelbild sitzen, wenn Pika nach dem Abschied den Steg zurückläuft. Er dreht sich noch einmal um. Erst dann antwortet das Spiegelbild.
- Bei den anderen Besuchen [niest Pika](preview.html?tour=niesen), [grummelt das Spiegelbild](preview.html?tour=grummeln) oder [es versteckt sich hinter einer Seerose](preview.html?tour=seerose).
- Die Karte wählt pro Besuch eine der vier Varianten. Die letzte setzt eine Runde aus, solange die Karte geladen bleibt. Das Winken mit den eigenen Vorderpfoten, die Grimassen und das Versteckspiel per Tipp bleiben in allen Varianten erhalten.
- In der [Vorschau](preview.html?tour=waldsee) starten beide Karten mit derselben Zufallswahl. Jede Variante lässt sich auch gezielt aufrufen. Der Rauchtest `--waldsee` prüft unter anderem die genaue Position des Spiegelbilds beim Weggehen.

**Update von 0.62.1**

Konfiguration, Helfer und Speicherformate bleiben unverändert. Nach dem Update die Karte neu laden.

## 0.62.1 (2026-12-19)

**Ein kleiner Pfotengruß am Waldsee**

- Pika und sein Spiegelbild heben zum Winken jeweils die vordere Pfote vom Boden. Die zusätzliche Katzenpfote mit den rosa Ballen entfällt.
- Beim Verstecken kneift Pika die Augen zu und zieht beide Vorderpfoten ans Kinn. Das Zungezeigen, das Zwinkern und der versetzte Abschied bleiben erhalten.
- Der Browser-Test prüft beim ersten Winken, dass sich nur die Pfote im Wasser hebt.

## 0.62.0 (2026-12-19)

**Hinter dem Hügel · Das Spiegelbild im Waldsee**

- Pika spaziert auf einen Holzsteg. Zuerst bewegt sich das Spiegelbild mit ihm. Dann winkt es von allein. Ein Tipp auf das Wasser startet ein Versteckspiel. Wer nur zuschaut, sieht einen Wettstreit im Grimassenschneiden.
- Pika und sein Spiegelbild verwenden dieselbe Zeichnung für Gesicht, Fell und Kopfbedeckung. Das Wasser spiegelt auch das bewaldete Ufer. Die Szene hat vier Jahreszeiten und eine ruhige Variante bei reduzierter Bewegung.
- Der See ergänzt Bach und Wald als drittes Ziel. Er ist zwischen 9 und 16 Uhr bei Tageslicht, trockenem, schneefreiem Wetter, höchstens 5 km/h Wind und mindestens 4 °C bei bekannter Temperatur erreichbar.
- [Waldsee direkt starten](preview.html?tour=waldsee) oder in der [Vorschau](preview.html#waldsee) unter „Geschichten“ auswählen. Die Vorführung verhindert einen automatischen zweiten Aufbruch im selben Zeitfenster. Der Browser-Rauchtest unterstützt `--waldsee`.

**Update von 0.61.0**

Konfiguration, Helfer und Speicherformate bleiben unverändert. Nach dem Update die Karte neu laden.

## 0.61.0 (2026-12-19)

**Hinter dem Hügel · Der Specht im Wald**

- Pika entdeckt eine Lichtung mit einem Buntspecht. Er spitzt die Ohren und antwortet mit der Pfote am Stamm. Ohne Tipp lernt er den Takt des Spechts. Tippst du auf den Baum, übernimmt der Specht Pikas eigene Antwort. Zum Abschied klopfen beide zusammen.
- Der Waldweg ist zwischen 8 und 16 Uhr bei Tageslicht, trockenem, ruhigem Wetter und ohne Schneedecke möglich. Der Wald wechselt seine Farben mit der Jahreszeit. Touch, Maus, Enter und Leertaste sowie reduzierte Bewegung werden unterstützt.
- Bach und Wald nutzen denselben Aufbruch, Übergang und Heimweg. Die Auswahl berücksichtigt freie Zeit, Wetter und die in der laufenden Ansicht bereits besuchten Ziele. Das Holzboot behält seine eigenen Zeit- und Temperaturgrenzen.
- Der [Waldspaziergang](preview.html?tour=wald) lässt sich in der Morgentour einzeln wiederholen. In der [vollständigen Vorschau](preview.html#wald) steht der Knopf unter „Geschichten“.

**Update von 0.60.1**

Konfiguration, Helfer und Speicherformate bleiben unverändert. Nach dem Update die Karte neu laden.

## 0.60.1 (2026-12-19)

**Katzumi im Karton**

- In [Katzumis Lieblingskarton](preview.html#karton) springt dieselbe Figur, die vorher auf der Wiese sitzt. Augen, Stirnstreifen, Schnurrhaare und Fell bleiben beim Herausschauen und Einschlafen erhalten.
- Die Vorderwand verdeckt sie bis auf die zuckenden Ohrenspitzen. Der zusätzliche Schwanz entfällt. Beim Herausschauen liegen die Pfötchen weiter auf dem Rand.
- Der Browser-Test prüft, dass Katzumis ursprüngliche Grafik über den Rand schaut und die Pfötchen sichtbar sind.

## 0.60.0 (2026-12-19)

**Zwei neue Geschichten mit Katzumi und Rufus**

- [Katzumi](preview.html#karton) springt in ihren eigenen Karton. Wer anklopft, spielt Kuckuck mit ihr. Beim Zuschauen schläft sie darin ein. Die Schachtel funktioniert auch ohne Päckchen.
- [Rufus](preview.html#rufus) kommt nass vom Bach und schüttelt sich direkt neben Pika. Ein Tipp auf das Blatt schützt ihn, sonst spritzt er zurück. Das Wasser gehört zur Geschichte und verändert die Pflegewerte nicht.
- Beide Geschichten wechseln sich mit den bisherigen Spielen ihrer Gäste ab. Die drei Geschichten nutzen dieselbe Platzwahl und dasselbe Tippfenster mit Tastaturbedienung. Bei reduzierter Bewegung bleiben beide Ausgänge erhalten.
- In der Vorschau starten die Geschichten jeweils auf beiden Karten. Der Browser-Rauchtest prüft alle drei mit `--freunde`.

**Update von 0.59.0**

Konfiguration, Helfer und Speicherformate bleiben unverändert. Nach dem Update die Karte neu laden.

## 0.59.0 (2026-12-19)

**Pino und die letzte Erdbeere**

- Bei einem Besuch auf der Wiese kann Pino eine Erdbeere mitbringen. Tippst du auf die Frucht, teilt Pika sie. Sonst übernimmt Pino. Beide bieten einander das größere Stück an und entdecken nach dem letzten Bissen ihre roten Nasen.
- Das Spiel lässt sich per Touch, Maus oder Tastatur bedienen. Streicheln gibt weiter Herzchen. Auch bei reduzierter Bewegung bleibt die Entscheidung erhalten. Die Beere ist ein Mitbringsel ohne Einfluss auf Pflege, Futter oder Päckchen.
- Jeder Freund kann mehrere eigene Spiele haben. Sie teilen sich das bisherige Gewicht in der Auswahl. Die Zuordnung zum Gast, die Sperre gegen direkte Wiederholung und der Abbruch beim Abschied gelten für alle Einträge.
- In der [Vorschau](preview.html#erdbeere) startet „Pino: Die letzte Erdbeere“ auf beiden Karten. Der Browser-Rauchtest prüft die Geschichte mit `--erdbeere`.

**Update von 0.58.0**

Konfiguration, Helfer und Speicherformate bleiben unverändert. Nach dem Update die Karte neu laden.

## 0.58.0 (2026-12-18)

**Mehr Animationsvarianten beim Rumstehen und vorne am Fenster**

- **Beim Rumstehen (`_idle`):** Neben ruhigem Sitzen zeigt Pika auf der Wiese jetzt vier kleine Steh-Varianten: **Hin- und Herwippen** mit tippelnden Vorderpfoten, **tief durchatmen** mit geschlossenen Augen und ω-Mäulchen, ein **Pfötchen abschütteln** und den **Leckerli-Gedanken** (witternd schnuppern, Mäulchen lecken und rote Bäckchen). Alle bleiben durch Streicheln oder Füttern sofort unterbrechbar und ruhen bei Trauer oder „Bewegung reduzieren“.
- **Vorne am Fenster (`_shy` / `_nah`):** Kommt Pika an den Kartenrand, wechselt er neben **Ein bisschen schüchtern** (`B`) jetzt mit drei neuen Frontal-Varianten ab: **Am Fenster spähen** (`D`, schaut mit wanderndem Blick und schiefem Kopf erst links, dann rechts aus der Karte), **Nase ans Fenster** (`E`, rückt zweistufig bis an die Scheibe, schnuppert mit leicht plattgedrückter Nase, schielt kurz und lächelt) und **Hallo rauswinken** (`F`, hebt eine Pfote neben den Kopf und winkt fröhlich heraus).
- **Vorschau & Tests:** Neue Vorschau-Knöpfe in `preview.html` (Leisten „Süßes“ und „Ganz nah“) sowie `test/animation-varianten.test.mjs` und erweiterte Invarianten-Tests in `test/nahaufnahme.test.mjs`.

**Update von 0.57.3**

Konfiguration und Speicherformate bleiben unverändert. Nach dem Update die Karte neu laden.

## 0.57.3 (2026-12-18)

**Hotfix: Bau und Stein wieder hinter dem offenen Raum**

In 0.57.1 erzeugte `contain: layout style` auf `.raumkreis` einen eigenen Stapelkontext bei `z-index: auto`. Dadurch rutschten `.raum` und `.raumv` im offenen Zustand hinter Erdhügel (`.burrow`), Aussichtsstein (`.lookout`) und Pika. `contain` wurde von `.raumkreis`, `.raum`/`.raumv` sowie allen übrigen Containern ohne eigenes `z-index` (`.stars`, `.clouds`, `.hills`, `.precip`, `.meteors`) entfernt.

## 0.57.2 (2026-12-18)

**Animiertes `clip-path` am Bau und am Regenfenster ersetzt**

In der Pi-Messung von 0.57.1 sank die Zahl verpasster 60-Hz-Takte zwar leicht (580 → 550), die `clip-path`-Übergänge blieben aber trotz WAAPI auf ~20 B/s (Bau öffnen/schließen) bzw. 40,5 B/s (Sprung aus dem Bau). Diese Version ersetzt `clip-path` an allen drei heißen Stellen durch normale GPU-Layer-Techniken:

- **Raum-Blende:** Statt `clip-path: circle()` öffnet und schließt ein runder `overflow: hidden`-Rahmen (`.raumkreis.blende`) per Counter-Scale (`scale(s)` außen, `scale(1/s)` auf `.rauminhalt`) mit geometrisch verteilten Keyframes (Abweichung < 0,3 %) als reine GPU-Transform-Animation. Im offenen Zustand hat `.rauminhalt` keinen eigenen Stapelkontext, sodass Pika, Gast und Futter wie bisher zwischen Vorder- und Hintergrund stehen. `prefers-reduced-motion` bleibt unverändert.
- **Bau-Ausgang (`_pose`):** Solange Pika im Bau sitzt, beschneidet `.clipw` ihn über `overflow: hidden` und `border-radius` (mit ausgeglichenem `.depth`-Versatz) statt `clip-path: inset() round`. Beim Rausspringen (`out`) entfällt die 450-ms-`clip-path`-Animation; `.depth` skaliert weiterhin weich per `transform`.
- **Regenfenster im offenen Bau:** `.raum-offen .wetter` beschneidet Regen und Nebel per `overflow: hidden` und `inset` statt `clip-path: inset()`; ein innerer Wrapper `.wetter-in` behält die volle Szenengröße und gleicht den Versatz aus.

## 0.57.1 (2026-12-18)

**Flüssigere Übergänge und weniger SVG-Neuzeichnen auf dem Raspberry Pi**

Auslöser war der erste vollständige Szenentest auf dem Raspberry Pi 4B (`1024 × 600`, `pixel_aspect: 1.07421875`, Chromium 156 mit V3D): 97 % der 580 verpassten 60-Hz-Takte fielen auf die `clip-path`-Übergänge am Bau (230), Sprünge/Wenden/Laternenlauf (234) und den offenen Raum im Betrieb (98).

- **Raum von innen (Rückwand & Maske):** Die doppelte Luminanz-Maske `<mask id="st-loch">` für das runde Fenster ist durch einen geometrischen `evenodd`-Pfad ersetzt (`<clipPath>` für Erde/Wand, direkter `<path>` für `.st-dunkel`). Ofenflamme (`.st-flamme`) und Topfdampf (`.st-dampf`) liegen als zwei kleine eigene `<svg class="st-fx">`-Overlays (`roomBackFx`) über der Rückwand, sodass das große Raum-SVG im Betrieb statisch bleibt. Beide animieren erst nach dem Öffnen der Kreisblende (`.raum-offen`).
- **Raum-Blende:** `_roomView` und `_roomBlende` animieren die Kreisblende über die Web Animations API mit festen Pixel-Radien (ohne CSS-Variablen in `at …`) und temporärem `will-change: clip-path`; der erzwungene Reflow (`offsetWidth`) beim Schließen entfällt. Die CSS-Regeln bleiben als Fallback und für „Bewegung reduzieren“ erhalten.
- **Bau-Ausgang (`_pose`):** Nach `out` wird `clipPath` wieder geleert (`''`), statt das große negative `inset(-pH …)` dauerhaft stehen zu lassen. Unveränderte `clip-path`-Werte (z. B. `hidden → peek → door`) werden übersprungen; Ein- und Ausblenden laufen per WAAPI mit temporärem `will-change: clip-path`.
- **Parallaxe-Hügel und Berge:** `.hills` ist jetzt ein `<div>` mit drei getrennten `<svg>`-Ebenen (`.h0`, `.h1`, `.h2`). Die 4-s-Parallaxe verschiebt die `<svg>`-Container (`.h0`, `.h1`, `.mtns`) per `translateX(…%)` im Compositor statt `<path>`-Kindknoten im gemeinsamen SVG.
- **Sprünge, Pino & Partikel:** Die `:has(.jump.hop1/.binky)`-Selektoren sind entfallen; `_jump` und `_frJump` setzen die Sprungklasse direkt an `.psay`/`.frsay` und räumen sie nach der echten Sprungdauer (`600 ms` bzw. `900 ms` statt `1000 ms`) ab. Pino (`.fr-pino`) nutzt nachts und auf der hinteren Spur vorberechnete Farben (`PK_DIM` mit `PINO_FILL`) statt CSS-`filter`. Das Glühen der goldenen Glühwürmchen (`gfx-ffglow`) animiert nur noch `opacity` statt `box-shadow`. Isolierte Ebenen erhalten `contain` (`strict` bzw. `layout style`), `.precip .pl` und `.a2lglow.mv` ein gezieltes `will-change: transform`.

**Update von 0.57.0**

Konfiguration, Speicherformate und Darstellung bleiben unverändert. Nach dem Update die Karte neu laden (der Pi-Kiosk übernimmt die neue Datei automatisch aus Home Assistant). Bildrate und Temperatur auf dem Raspberry Pi sind nach diesen Änderungen noch nicht neu gemessen.

## 0.57.0 (2026-12-17)

**Weniger Zeichenarbeit auf kleinen Geräten**

- Beim Laternenlauf folgen Lichtschein und Glühwürmchen derselben Bewegung wie Pika. Die Karte muss dafür keine Position mehr Bild für Bild auslesen. Auch die hintere Spur, das Wenden und Abstellen bleiben erhalten.
- Beim Laufen aktualisiert die Karte die Tiefenbewegung nur an Hügeln, Bergen und Wolken. Pika und Pino brauchen den zusätzlichen Layoutdurchlauf beim Absprung nur noch für unmittelbare Folgesprünge. Bei Sprechblasen werden die nötigen Maße zusammen gelesen.
- Im Bau öffnet und schließt sich ein gemeinsamer Kreis für beide Raumhälften. Der Browser kann die Einrichtung schon auf dem Weg zur Tür vorbereiten. Im offenen Raum liegen Pika, Gäste und Futter wieder zwischen Vorder- und Hintergrund. Im Bau und am Bach ruhen verdeckte Daueranimationen.
- Regen und Schnee bewegen nur den Streifen, den sie bei der jeweiligen Windrichtung und Windstärke brauchen. Das Muster, die Anzahl der Tropfen und Flocken und ihre Geschwindigkeit bleiben erhalten. Im offenen Bau beschränkt sich das Wetter auf den Fensterausschnitt und auf hohen Karten zusätzlich auf den Bereich darüber.
- Die [Leistungsmessung](README.md#bildrate-auf-dem-gerät-messen) erfasst einzelne verpasste 60-Hz-Takte. Eine zusätzliche Vorschau spielt zwölf Abschnitte bei 1024 × 600 ohne Home Assistant ab.

**Vergleich mit 0.56.1**

Im lokalen Chrome bei 1024 × 600, Pixeldichte 1 und quadratischen Pixeln war jede der drei animierten Schneeflächen bei Windstille 1044 × 1440 Pixel groß. Vorher waren es 1536 × 1440. Bei fünf Laufabschnitten über beide Spuren mit Richtungswechseln lag der berechnete Mittelpunkt des Laternenlichts weniger als 0,04 Pixel vom bisherigen Verlauf entfernt. Einzelne lange Bildabstände gab es in beiden Versionen, unter anderem beim Laternenlauf und beim Öffnen des Baus. Bildrate und Temperatur auf dem Raspberry Pi sind noch nicht gemessen.

**Update von 0.56.1**

Die Konfiguration und die gespeicherten Zustände bleiben unverändert. `large_controls`, `pixel_aspect` und `depth` funktionieren wie bisher. Nach dem Update die Karte neu laden. Im Fuß des Tagebuchs steht die geladene Version.

## 0.56.1 (2026-12-17)

Der Karteneditor und die YAML-Konfiguration bieten zwei neue Optionen für Touchdisplays. Ohne diese Angaben bleibt die Darstellung unverändert.

- `large_controls: true` vergrößert die Statusleiste und die Knöpfe für Futter und Päckchen, wenn genug Platz ist.
- `pixel_aspect` gleicht die Proportionen der Szene und die Berührungspunkte auf Displays mit rechteckigen Pixeln an. Der Standardwert `1` steht für quadratische Pixel.

## 0.56.0 (2026-12-14)

Der Igel aus dem Buch kommt zu Besuch. Pika entdeckt zwei Tropfen am Fenster, nimmt sein Holzboot mit an den Bach und singt im Winter mit einem Rotkehlchen. Alle vier Geschichten gehen auch ohne Eingabe zu Ende.

**Update von 0.55.0**

Die bisherige Konfiguration und die Speicherformate von Zustand, Tagesplan und Chronik bleiben erhalten. Es sind keine neuen Helfer und keine Migration nötig. Nach dem Update die Karte auf allen Geräten neu laden. Im Fuß des Tagebuchs steht die geladene Version. Bei lokaler Speicherung die Browserdaten behalten.

**Neu**

- An milden, trockenen Abenden raschelt das Gras. Pika und der Igel schnuppern im selben Takt. Ein Tipp auf den Igel löst das Blatt von seinen Stacheln. Ist Pika gerade beschäftigt, landet das Blatt auf der Nase des Igels.
- Im geöffneten Erdhügel beobachtet Pika bei Regen zwei Tropfen am runden Fenster. Wer an die Scheibe klopft, lenkt sie um und bekommt für einen Augenblick ein Herz zu sehen.
- Pika holt das Holzboot aus der Werkstatt, setzt es in den Bach und sammelt es in der Bucht wieder ein. Ein Tipp aufs Wasser schickt eine Welle zum Boot. Der Ausflug funktioniert in allen vier Arealen. Futter, Schlafenszeit und dringende Hausmeldungen haben Vorrang.
- Wenn ein Rotkehlchen bei Kälte oder Schnee auf dem Stein landet, können die beiden ein lautloses Duett anstimmen. Ein Tipp auf den Vogel bringt eine Zugabe.

**Bewegung und Berührung**

- Pika schaut vor dem Loslaufen in die neue Richtung. Beim Wenden zeigen sich Pika und Pino kurz von vorn. Beim Spurwechsel gehen sie um den Stein herum. Zum Fangen nutzen sie getrennte Bahnen oder tauschen auf engem Raum die Rollen.
- Beim Begrüßen bleibt Platz für beide Gesichter. Sprechblasen steigen beim Sprung mit und weichen den Knöpfen aus. Der Saugroboter rollt vor dem Aufspringen weit genug ins Bild.
- Beim Probieren bleibt die Pfote am Löffel, beim Zeigen am Werkstück. Die Bettdecke liegt schon bei der Landung vor den Pfoten. Auch beim Drehen des Geräts während eines Sprungs bleibt das Ziel auf dem Stein.
- Sichtbare Halme, Blüten, Schätze, Bettdecke und Napf fangen Berührungen vor den verdeckten Figuren ab. Während des Raumwechsels bleiben die Tippziele dahinter gesperrt.

**Mehrere Geräte und Pausen**

- Nach einer Unterbrechung gleicht die Karte Futter, Päckchen und Besuche mit dem gemeinsamen Stand ab. Ein schon bekannter Tagesplan wird auch bei längerem `unknown` nach einem Neustart nicht mit alten Daten überschrieben.
- Warten beim Wiederverbinden noch drei frühere Portionen auf Bestätigung, kannst du trotzdem füttern. Die Karte merkt sich diese Tipps, bis ein Platz im Plan frei wird. Nahezu gleichzeitige Portionen werden nach Sorte und Position unterschieden. Bereits gesendete Tipps mit identischer Sekunde, Sorte und Position können weiterhin als eine Portion zählen.
- Außerhalb des sichtbaren Bereichs ruhen auch die Besucher, die Fahrt des Saugers und die Übergänge der Landschaft, der Sonne und des Mondes.

**Lokale Vorschau und Prüfung**

Mit `preview.html?tour` lassen sich die vier Stationen der zweiminütigen Tour und weitere Szenen direkt starten. `node dev/igel-abende.mjs` simuliert zehn Wochen mit unterschiedlichen Bildschirmzeiten. Der optionale Rauchtest `node dev/rauchtest.mjs --tour` prüft die Bedienung auf zwei Karten in Echtzeit.

## 0.55.0 (2026-12-13)

Abende im Raum: Bei Regen und im Dunkeln kommt der Freund jetzt in den Bau zu Besuch, was im Haus ansteht, sieht man auch im Raum, und wer füttert, holt den Pika nicht mehr heraus. Am Format von Tagesplan und Zustand ändert sich nichts. Nach dem Update alle Geräte neu laden (siehe „Ältere Karten“).

**Neu**

- **Besuch im Raum:** Ein Besuch, der bisher ausfiel, weil es regnet oder dunkel ist, findet im Bau statt (nur im Areal Erdhügel). Der Pika geht hinein, der Freund kommt durch die Tür des Raums und setzt sich links an den Ofen, der Pika sitzt rechts davon. Sie begrüßen sich wie draußen (Name, Nasenstupsen), sitzen beieinander und quieken im Duett. Beginnt eine Beschäftigung im Raum, geht der Pika an seine Station, und der Freund schaut von seinem Platz aus zu. Am Ende des Besuchs geht der Freund durch die Tür, der Pika verabschiedet ihn und geht danach selbst hinaus, wenn nichts weiter ansteht.
- **Wann:** Besuchsfenster wie bisher (alle 30 Minuten eins, 3 bis 6 Minuten). Beginnt der Besuch bei Regen: immer drinnen. Beginnt er im Dunkeln und trocken: in jedem zweiten Fenster drinnen (aus der Uhr gewürfelt, auf allen Geräten dasselbe), sonst fällt er aus wie bisher. Bei Tag und trocken kommt der Freund wie immer auf die Wiese. Kein Besuch drinnen zur Schlafenszeit, im Urlaub, bei frischem Kaffee und solange ein Päckchen wartet.
- **Was drinnen nicht geht:** Fangen, der Stein, zusammen knabbern und die eigenen Spiele (Stöckchen, Jagd, Kullern) brauchen Platz und bleiben draußen. Solange der Freund drinnen ist, fallen Beschäftigungen aus, die nicht im Raum spielen (Lesen auf der Wiese, Gameboy, Musik, die kleinen Beschäftigungen); Kochen, Basteln, Lesen im Bett und Fernsehen laufen.
- **Napf:** Im Raum steht vorn ein Napf, rechts neben seinem Platz am Ofen. Wird gefüttert, während er im Raum steht, fällt das Futter in den Napf (bis zu drei Stücke), er geht hin, frisst und macht weiter, wo die Zeit steht. Dasselbe gilt für Futter von einem anderen Gerät. Nur während sich die Ansicht gerade öffnet oder er schon hinausgeht, fällt es wie bisher auf die Wiese.
- **Signale im Raum:** Steht die Ansicht offen und steht im Haus etwas an, denkt er daran: eine Denkblase mit Bild, kurz nach dem Hereinkommen und danach höchstens alle vier Minuten (3,8 Sekunden lang, reihum): die Tonne in ihrer Farbe (ab 14 Uhr am Vortag der Abholung, bis jemand sie draußen antippt), ein offenes Fenster, ein fertiges Gerät, was heute an die Garderobe gehört (6 bis 10 Uhr). Sagt er gerade etwas, wartet die Denkblase ein paar Sekunden.
- **Gekipptes Fenster:** Ist im Haus ein Fenster offen, ist der Flügel des runden Fensters im Raum gekippt (statt Kreuz und Vorhängen), solange es offen ist.
- **Einstieg mitten in den Besuch:** Geht der Bildschirm an, kommt die App nach vorn oder wird die Karte geladen, während der Besuch läuft, steht die Ansicht sofort (ohne Übergang, ohne Umweg über die Wiese), der Pika sitzt an seinem Platz, der Freund einen Augenblick später an seinem; nach 20 Sekunden Besuch ohne neue Begrüßung. Wartet die Karte nach längerem Verborgensein erst auf den frischen Stand aus Home Assistant, geht er wie bei den Stationen zu Fuß hinein (auch ohne Umweg über die Wiese), und der Freund kommt durch die Tür. Der Gruß an den Betrachter kommt dann im Raum: Er winkt an seinem Platz, auch nach langer Pause (kein Lauf zur Kartenmitte, kein Wiedersehen am Kartenrand).
- **Wartet der Pika noch draußen** (eine Beschäftigung läuft, Futter liegt auf der Wiese), wartet der Freund unsichtbar, bis 20 Sekunden vor dem Ende des Besuchs. Wird er in dieser Zeit fortgeschickt, ist er einfach weg, ohne „tschüss“.

**Geändert**

- **Füttern holt ihn nicht mehr aus dem Raum.** Bis 0.54 ging er beim Tipp auf den Futterknopf zur Tür und fraß draußen, und solange Futter lag, begann keine Station.
- **Streicheln im Raum** startet keine eigene Reaktion mehr (Herzchen und Bäckchen wie bisher): Sie hätte ihn zwischen zwei Stationen aus dem Raum geschickt.
- **Der Freund drängt jetzt auch im Raum,** wenn er selbst drinnen zu Besuch ist: Begrüßung und Abschied gehen dort einer Station vor, wie draußen.

**Was den Besuch drinnen beendet**

- **Nach der Uhr:** wie draußen, auf allen Geräten im selben Augenblick.
- **Schlafenszeit:** Der Freund geht vor der Zeit (das steht wie bisher im Tagesplan und gilt für alle Geräte), der Pika geht hinaus und schlafen.
- **Frischer Kaffee, ein Päckchen, Futter, das auf der Wiese liegt, eine Vorschau-Aktion von draußen:** Der Pika geht hinaus; der Freund ist dann ohne Abschied weg. Im Tagesplan steht davon nichts, er kommt wieder, sobald der Pika draußen fertig ist und wieder hineingeht, solange sein Fenster noch läuft und mindestens 45 Sekunden bleiben.
- **Karte nicht mehr zu sehen, neue Größe, anderes Areal:** Die Ansicht schließt sofort, der Freund ist weg; Futter aus dem Napf liegt wieder auf der Wiese (gefressen ist es nicht).
- **Nicht:** ein fälliges Häufchen (es wartet, bis er wieder draußen ist; ist es dann älter als ein paar Minuten, liegt es einfach da) und eine Beschäftigung von draußen, deren Fenster noch läuft (sie beginnt erst, wenn er hinausgegangen ist). Eine Beschäftigung draußen, die beim Beginn des Besuchs schon läuft, bringt er erst zu Ende; der Freund wartet so lange.
- **Regen hört auf, es wird hell oder dunkel:** Sie bleiben drinnen, bis der Besuch endet. Umgekehrt: Was draußen beginnt, bleibt draußen, und beginnt es dabei zu regnen, geht der Freund wie bisher.

**Sehen alle Geräte dasselbe?**

- **Besuch:** meistens. Fenster, Freund und die Hälfte der dunklen Fenster kommen aus der Uhr, Regen und Sonnenstand aus Home Assistant. Ausnahmen: Ein Gerät, auf dem ein Päckchen wartet, zeigt die Wiese. Und ob drinnen oder draußen, entscheidet jedes Gerät in dem Augenblick, in dem es den Besuch beginnt: Hört der Regen mitten im Fenster auf und kommt danach ein zweites Gerät dazu, zeigt es den Freund bei Tag auf der Wiese, während er auf dem ersten noch drinnen sitzt; setzt der Regen wieder ein, schickt das zweite ihn wie bisher über den Tagesplan fort, auch aus dem Raum.
- **Napf:** ja, wo die Ansicht offen ist; ein Gerät, das gerade die Wiese zeigt, lässt dasselbe Stück dort fallen. Gefressen ist es für alle.
- **Signale:** ja. Die Zustände kommen aus Home Assistant, das Bild der Denkblase aus der Uhr (im selben Vier-Minuten-Fenster dasselbe); der genaue Augenblick hängt am Takt des Geräts.

**Ältere Karten**

- Ein Gerät mit einer Karte bis 0.54 zeigt bei Regen und im Dunkeln keinen Freund. Hört der Regen mitten im Fenster auf, lässt es ihn für den Rest draußen kommen; beginnt es wieder zu regnen, schickt es ihn fort, und das gilt dann über den Tagesplan für alle Geräte, auch für die, auf denen er drinnen saß. Darum nach dem Update alle Geräte neu laden (die Version steht im Fuß des Tagebuchs).

**Warum so**

- Gemessen am Verlauf vom 3. bis 13.12. (Tagesplan, Wetter, Sonnenstand): Von 266 Besuchsfenstern in der Wachzeit kamen 113 zustande; 70 fielen wegen Regen aus (an den beiden Regentagen alle 24 bis 25), 83 wegen Dunkelheit (jeden Abend zehn bis zwölf: Heller als 3° ist es im Dezember nur von etwa 9:00 bis 15:50 Uhr). Die Roadmap sprach nur von Regen; an sechs der elf Tage fiel wegen Regen kein einziger Besuch aus.
- Der Raum war bisher wenig zu sehen: geschätzt 18 bis 21 von 760 wachen Minuten an trockenen Tagen, 82 an Regentagen. Mit dem Besuch drinnen werden es an trockenen Tagen 30 bis 58 Minuten (3 bis 8 Besuche am Abend), an Regentagen gut 180.
- Signale: Am stärksten verdeckt der Raum die Tonne am Vorabend (bisher 46 von 420 Minuten, mit Besuch im Raum 102), danach die Garderobe am dunklen Morgen und offene Fenster. Feste Plätze an der Wand gibt es auf dem Handy nicht (zwischen den Möbeln sind 30 Einheiten frei), darum die Denkblase.
- Füttern: 76 Mahlzeiten in elf Tagen, 44 davon bei Regen oder im Dunkeln. Bisher träfe eine davon ihn im Raum, mit Besuch im Raum sechs.

**Abweichungen vom Entwurfsblatt** (`dev/abend-entwurf.html`)

- Der Napf steht rechts neben seinem Platz am Ofen, nicht zwischen Ofen und Werkbank: Dort säße er beim Besuch darauf.
- Die Denkblase zeigt nur fertige Geräte, keine laufenden (eine Waschmaschine läuft zwei Stunden: Daran muss er nicht alle vier Minuten denken), und sie kommt alle vier statt „alle paar“ Minuten.
- Auf dem Handy sitzt der Freund vor der Tür des Raums: Sein Platz links am Ofen liegt dort.

**Technik**

- Neuer Zustand „im Raum ohne Station“ (`src/karte/stube.js`): `_roomStay` hält ihn im Raum, solange ein Freund drinnen ist (`_roomGast`), dessen Abschied ansteht oder Futter im Napf liegt; `_roomRaus` (Schlafenszeit, Kaffee, Päckchen) gilt für „hinein“ (`_roomVisitDue`, Aktion `roomVisit`) und „bleiben“ gleich. `_step` wählt im Raum aus einer eigenen Liste (`_roomNext`: begrüßen, verabschieden, beieinandersitzen, Duett, `roomIdle`), nie aus der von draußen. Schließt die Ansicht (`roomLeave`, `_roomShut`), räumt `_roomAus`: Freund weg (lokal, ohne `frgone`), Futter zurück auf die Wiese, Denkblase zu.
- `src/logik/besucher.js`: `friendDrin(bad, raum, u)`; `_friendSchedule` nennt Fenster und Beginn, `_friendDue` entscheidet über `_friendDrin`, `_friendCome(…, drin)` setzt `fr.drin` und `fr.bad0` (Regen und Dunkelheit schicken ihn nicht fort). Drinnen: `_friendArriveDrin`, eigener Zweig in `_friendIdle`, `_friendExit`, `_frMeet`, `_sitWithFriend`, `_squeakDuet`, `_frZ` (`--z-stp`), Herzchen in der Effekt-Ebene des Raums.
- Napf: `roomGeo().napf`, Grafik `napf` in der vorderen Schicht; `_foodAdd` zeigt das Stück als `.food.napf` zwischen den Schichten, `_eatFood` geht zum Napf, `_foodNapfAus` legt es beim Schließen zurück. `_actOk` sperrt Stationen nur noch, wenn Futter draußen liegt.
- Signale: `ROOM_DENK`, `roomDenk`, `_roomDenkListe`, `_roomDenk`, `_denkAus` (die Denkblase hat ihre eigene Frist, `_cleanup` lässt sie stehen, `_say` schließt sie); `_winShow` setzt `.fen-auf` an die Szene, die Raumgrafik hat den gekippten Flügel (`.st-kipp`).
- Vorschau: Zeile Freund-Pika → „Pino im Raum“, „Kirby im Raum“, „Katzumi im Raum“. Füttern im Raum über den Futterknopf, Signale über die Zeile Haus-Signale. Entwurfsblatt mit den Zahlen: `dev/abend-entwurf.html`.
- Tests: `test/abend.test.mjs` (12: Regeln, Maße, Grafik, Stil, Bausteine) und sechs neue in `test/stube-ablauf.test.mjs`, Abschnitt 5h (sie brauchen dessen Testwelt mit der echten Lebensschleife: Besuch von Anfang bis Ende auf fünf Kartengrößen, Abbruch an jeder Wartestelle, Kaffee, Päckchen, Anhalten, neue Größe, Schlafenszeit, Füttern, Station mitten im Besuch, Einstieg mitten hinein, die Entscheidung in `_friendDue`). Dazu fünf nach dem Review: Sichtbarwerden mitten im Besuch in der Reihenfolge des Betriebs (Bildschirm an, frisch geladen, nach über drei Stunden), Häufchen während des Besuchs, ein Fenster von draußen, der wartende Freund, Hinausgehen mit Gast. Geändert, weil sich das Verhalten ändert: die beiden Tests zum Füttern im Raum (bis 0.54: hinaus und draußen fressen), „Futter fällt“ in `_roomStay`, und der Abbruch im Fernseh-Test (dort brach Futter ab, jetzt die Schlafenszeit). 831 Tests in 47 Dateien, Rauchtest ohne Fund.
- In der Vorschau (Chrome ohne Fenster) angesehen: Besuch im Raum mit Kirby, Pino und Katzumi auf 372, 500 und 760 × 248; Füttern während des Besuchs; Denkblase und gekipptes Fenster; alles zugleich mit Schal am Haken auf 372; Denkblase beim Lesen im Bett auf 372 × 248 und 380 × 184; Sichtbarwerden mitten im Besuch (mit und ohne Gruß) auf 372, 500 und 760 × 248.
- Ein unabhängiger Review des Diffs fand in zwei Durchgängen sechs Fehler, die vor dem Ausrollen behoben sind: Häufchen im Raum; beim Einschalten des Bildschirms mitten im Besuch kam er erst aus dem Bau und ging wieder hinein; Futter, das beim Öffnen der Ansicht auf die Wiese fiel, fraß er unsichtbar im Raum; eine Beschäftigung von draußen konnte im Raum beginnen; ein Freund, der noch wartete, lief beim Fortschicken über die Wiese; ging der Pika mit Gast hinaus, entstand der Freund sofort neu und stand draußen am Hügel. Die Korrektur zum letzten Punkt hat der Reviewer nicht mehr gesehen (ein Test belegt sie, auch in der Gegenprobe ohne die Korrektur).

**Nicht geprüft:** die echten Tablets und das iPhone (Safari). Nicht gesehen, nur getestet: der Abschied des Freunds durch die Tür, das wartende Häufchen und das Futter auf der Wiese beim Hineingehen. Dort ansehen: ob 3 bis 8 Besuche am Abend zu viel sind, ob der Freund auf dem Handy vor der Tür gut sitzt, und ob die Denkblase alle vier Minuten stört oder untergeht.

## 0.54.0 (2026-12-13)

Nahaufnahme mit Anlass: Seit 0.52 kommt der Pika ab und zu von selbst an den Kartenrand („Ein bisschen schüchtern“). Jetzt kommt er auch nach vorn, wenn es einen Grund gibt: Du warst länger weg, er hat einen Schatz ausgepackt, er hat im Raum etwas fertig gebastelt. Am Format von Tagesplan und Zustand ändert sich nichts.

**Neu**

- **Wiedersehen am Kartenrand:** War der Pika auf diesem Gerät mindestens 30 Minuten nicht zu sehen (Bildschirm aus, App zu, andere Ansicht) und wird die Karte wieder sichtbar, winkt er nicht von der Wiese. Er kommt aus dem Bau, hoppelt in die Mitte und an den Rand, duckt sich weg, legt die Pfötchen auf den Kartenrand, lugt hoch und schnuppert: „Da bist du ja!“, rote Bäckchen, Herzchen, dann zurück auf die Wiese (6,4 Sekunden). Nur, wenn er wach ist, es trocken ist, kein Freund zu Besuch ist und nichts Großes läuft; sonst grüßt er wie bisher. Steht er auf dem Stein, hüpft er vorher herunter; saß er im Bau (auch nach einer Beschäftigung im Raum), kommt er heraus. Beginnt es währenddessen zu regnen, steht er sofort wieder normal da; beginnt es schon auf dem Weg in die Mitte, bleibt es bei seinem Satz. Das große Wiedersehen nach drei Stunden bleibt und geht vor.
- **Schatz zeigen:** Nach dem Auspacken eines Schatzes (neu, neuer Trick oder golden, aus beiden Alben) hüpft er einmal näher, hebt die Nase und spitzt die Ohren; der Schatz wächst vor seiner Nase mit: „schau mal!“ (5,4 Sekunden). Danach kommt der Schatz wie bisher an seinen Platz. Leckerli frisst er wie bisher.
- **Werkstück zeigen:** Ist im Raum das Vogelhäuschen, das Boot oder der Strohstern fertig, hebt er es von der Werkbank, kommt damit einen Hüpfer näher und hält es hoch; danach steht es wieder auf der Bank. Das Basteln dauert dadurch 5,4 Sekunden länger.
- **Zwei neue Bewegungen** neben „Ein bisschen schüchtern“ (B): A „Ein Hüpfer näher“ (er bleibt seitlich sitzen, etwa doppelt so groß) und C „Über den Rand“ (ganz zum Betrachter gedreht, die größte der drei). Beide waren seit 0.52 Entwürfe in `dev/pika-blick-entwurf.html`. Steht er nah am Kartenrand, rückt er für die Nahaufnahme ins Bild.
- **Streicheln, Blick, Herzchen:** wie bei „Ein bisschen schüchtern“. In jeder Nahaufnahme lächelt er im Bild, ohne herauszuspringen, die Augen folgen dem Finger, Herzchen steigen an der echten Nase auf. Jede Nahaufnahme schiebt die nächste zufällige um 90 Sekunden hinaus.
- **Bewegung reduzieren:** Beim Wiedersehen dreht er sich 2,4 Sekunden lang an Ort und Stelle zum Betrachter und sagt seinen Satz (sitzt er im Bau, kommt er dafür erst heraus). Schatz und Werkstück zeigt er dann nicht eigens her (das Auspacken und das Basteln selbst bleiben).

**Geändert**

- **Ein Gruß, den niemand sah, gilt neu:** Beim Laden hält sich die Karte zunächst für sichtbar, auch wenn sie unter dem Bildrand liegt (Handy) oder der Bildschirm aus ist. Bis 0.53 war die Begrüßung damit verbraucht: Wer erst nach 30 Sekunden zur Karte rollte, bekam keine mehr. Jetzt zählt das erste Hinsehen, bei dem die Karte 1,5 Sekunden zu sehen bleibt, mit Winken, Wiedersehen am Rand oder großem Wiedersehen. Die Sperre von fünf Minuten nach einem gesehenen Gruß bleibt, auch wenn die Karte dazwischen kurz aufblitzt.

**Sehen alle Geräte dasselbe?**

- Wiedersehen: nein, mit Absicht. Er begrüßt den, der zurückkommt; jedes Gerät zählt seine eigene Pause. Dafür merkt sich die Karte im Speicher des Browsers (ein Zeitstempel je Gerät und Pika, nicht im Helfer), wann der Pika dort zuletzt zu sehen war: So kennt auch eine frisch geladene Seite ihre Pause (die App auf dem Handy lädt oft neu), und wer eben auf einer anderen Ansicht desselben Geräts war, bekommt kein zweites Wiedersehen (er winkt wie immer). Geschrieben wird der Zeitstempel nur, wenn die Karte wirklich 1,5 Sekunden lang zu sehen war. Das große Wiedersehen gibt es weiter nur, wenn die Seite drei Stunden geladen blieb, sonst käme es auf dem Handy bei fast jedem Öffnen.
- Schatz: ja, auf jedem Gerät, auf dem gerade jemand zusieht (wie das Auspacken selbst).
- Werkstück: ja, zur selben Zeit auf jedem Gerät, das zusieht (es hängt am Ende des Bastelns, und das kommt aus der Uhr).

**Warum so**

- Gemessen am Verlauf vom 3. bis 13.12. (Tagesplan, Bildschirm-Schalter der beiden Tablets, Wetter): Im Eingang geht der Bildschirm 20- bis 50-mal am Tag an, in der Küche 10- bis 40-mal. Ohne Schwelle wäre das für eine Nahaufnahme viel zu oft; ab 30 Minuten Dunkelzeit bleiben etwa drei Wiedersehen am Tag je Tablet (36 und 31 in elf Tagen, an den beiden Regentagen keins), ab 60 Minuten knapp eins. Das große Wiedersehen ab drei Stunden kam ein- bzw. zweimal vor, weil er beim ersten Blick morgens meist noch schläft.
- Schätze waren in den elf Tagen 11 von 24 Päckchen, weil Album 2 noch offen war. Jetzt fehlt nur noch ein Trick; danach bringen nur goldene Päckchen Schätze (eins je sieben gute Tage, 13 goldene Stufen sind offen): etwa einmal pro Woche.
- In der Roadmap stand als dritter Anlass „ein Moment der Nähe im Raum“. Gebaut ist das Werkstück: Es kommt aus der Uhr, also sehen es alle Geräte, und seit es den Raum gibt, wurde er dort ein einziges Mal gestreichelt.

**Technik**

- `src/grafik/schuechtern.js`: Tabelle `NAH` (Maße der drei Bewegungen), `nahPose(k, t)`, `nahStill`, `nahMass` (Höhe und Versatz), `nahRand` (ins Bild rücken); `shyDrawing(pika, anchor, k)` zeichnet alle drei. B rechnet dasselbe wie in 0.53.0: `test/nah-b.json` hält 36 Bilder von vor dem Umbau fest.
- `src/karte/momente.js`: `_nah(k, szene)` ist die eine Nahaufnahme (Zustand weiter `_shyState`, daran hängen Ebene, Nase, Blick, Streicheln); `_shy`, `_wieder` und `_nahZeig(el)` (Schatz, Werkstück) benutzen sie. `_shyEnd` räumt wie bisher alles zurück, auch aus `_stop`.
- `src/logik/nahaufnahme.js`: die Regel (`NAH_PAUSE`, `wiederFaellig`, `seenGap`). `_showReq` rechnet die Pause (`_seenPause`: Zeitstempel im `localStorage` unter `pika-pet-seen:<Name>`, sonst was die Karte selbst weiß), `_greet` entscheidet. `_seenMark` schreibt mit jedem Takt, solange die Karte zu sehen ist, und wenn sie verschwindet oder abgehängt wird (`_seenFort`), aber nur, wenn sie wirklich zu sehen war (`_sicht`: 1,5 s nach dem Hinsehen noch sichtbar, `_sichtArm`).
- Im Raum steht er in der Nahaufnahme vor der vorderen Schicht: neue Ebene `--z-stn` zwischen `--z-stv` und den Sprechblasen. Das Werkstück in der Pfote ist ein eigenes Bild (`werkBild` in `src/grafik/stube.js`, dieselbe Grafik wie auf der Bank, ganz fertig) in der Ebene der Effekte des Raums; solange ist der Platz auf der Werkbank leer (`.pika.werkweg`, hängt allein an der Klasse).
- Vorschau: „Ganz nah“ → „Wiedersehen (über den Rand)“. Schatz und Werkstück zeigen sich über die vorhandenen Knöpfe (ein Päckchen mit Schatz verschenken, „Basteln (im Bau)“). Entwurfsblatt mit den Zahlen: `dev/nah-entwurf.html`.
- Tests: `test/nahaufnahme.test.mjs` (19); angepasst sind die Attrappen von vier Album-2-Tests und des Bastel-Tests (die Nahaufnahme dreht an mehr Teilen des Pikas), dessen Erwartung an Dauer und letzten Satz und die Liste der Ebenen in `test/stube.test.mjs`. 808 Tests in 46 Dateien, Rauchtest ohne Fund. In der Vorschau (Chrome ohne Fenster) angesehen: Wiedersehen auf 372, 500 und 760 × 248, 372 × 504 und 380 × 184; Schatz aus Album 2 (Laterne) auf 372 und 500, bei Regen mit Mütze auf 372, ein goldener aus Album 1 (Windrad) auf 760 und 372 samt Flug an seinen Platz; Werkstück bei Tag auf 372 und 500, am Abend auf 372 und 760. Dazu der echte Auslöser: Zeitstempel 40 Minuten zurück, Karte erst unter dem Bildrand, dann ins Bild gerollt → Wiedersehen; mit 10 Minuten keins.
- Aus dem unabhängigen Review vor dem Commit: Der Zeitstempel wurde auch geschrieben, wenn die Karte seit dem Laden nie im Bild war (unter dem Bildrand: Das Wiedersehen wäre dort nie gekommen), jetzt schreibt nur, wer wirklich zu sehen war. Die Höhe des Pikas stand für die ganze Nahaufnahme fest, jetzt rechnet jedes Bild mit den Maßen der Karte (wie bis 0.53; sonst wäre er nach einer Größenänderung bis zum Ende falsch groß). Regen bricht das Wiedersehen ab. Das Bild von Schatz und Werkstück sitzt etwas tiefer, frei von der Sprechblase. Aus der Nachprüfung dieser Korrekturen: Ein kurzes Aufblitzen der Karte hob die Fünf-Minuten-Sperre auf (er hätte bei jedem schnellen Vorbeirollen wieder gewinkt) und verbrauchte das große Wiedersehen; jetzt nimmt `_seenFort` genau den Gruß zurück, den das ungesehene Hinsehen angemeldet hat (`_showVor`), und nichts sonst.
- Bekannt: Die Begrüßung lässt sich vom Beginn einer Beschäftigung nicht abbrechen. Mit dem Wiedersehen dauert sie 7 bis 9 statt 3 Sekunden; beginnt in der Zeit eine kleine Beschäftigung, in die man nicht einsteigen kann (Seilspringen, Jonglieren), fällt sie auf diesem Gerät aus. In den Tests sind die Fälle „auf dem Stein“ und „im Raum“ nur an `_greet` selbst geprüft; im echten Ablauf steht er dann schon wieder draußen.

**Nicht geprüft:** die echten Tablets und das iPhone (Safari). Dort ansehen: ob C „Über den Rand“ flüssig läuft (die größte Figur, je Bild werden rund 15 Teile neu gesetzt), ob im Eingang ein Haushaltsgerät in der Mitte des vorderen Wiesenstreifens beim Wiedersehen stört (er verdeckt sie gut drei Sekunden), und abends im Raum: In der Nahaufnahme steht er vor dem Dämmerlicht und ist etwas heller als der Raum.

## 0.53.0 (2026-12-13)

Erinnerungen im Raum: Der Bau von innen zeigt jetzt, was der Pika gesammelt und heute erlebt hat. Am Format von Tagesplan und Zustand ändert sich nichts, gespeichert wird nichts Neues; alle Geräte zeigen dasselbe (einzige Ausnahme: die Laterne, siehe Schatzbrett).

**Neu**

- **Bild des Tages:** Im Rahmen hängt ein Erlebnis von heute aus dem Tagesplan, gezeichnet wie in seinen Träumen: Besuch von Kirby, Rufus, Katzumi oder Pino, Vogel, Schmetterling, Flugzeug oder Musik. Welches gewinnt, ist jeden Tag anders gewürfelt (aus dem Datum, auf allen Geräten gleich). Viel Streicheln und Kaffee sind nur das Bild, solange sonst nichts war; morgens davor hängt das Blumenbild. Der Rahmen hängt jetzt auf jeder Karte über dem Gläserbrett (bis 0.52 nur auf breiten Karten zwischen Ofen und Werkbank, immer mit demselben Bild).
- **Haken:** Am Haken hängt, was er drinnen ablegt: der Schal bei Kälte (unter 3 °C), sein Blattschirm bei Regen, sonst nichts (bis 0.52 hingen dort immer Schal und Schirm). Auf schmalen Karten gibt es jetzt einen einzelnen Haken: neben der Tür, wo Platz ist, sonst oben links vom Fenster; hängt beides, sieht man dort den Schal.
- **Blütenvorrat:** Die drei Gläser über dem Ofen zeigen den Vorrat aus dem Tagesplan: jede Blüte als Schicht in ihrer Farbe, bis zu vier je Glas (bis 0.52 drei feste Farben).
- **Plüsch-Pino:** Ist er ausgepackt, liegt er auf dem Kissen; liest der Pika im Bett, lehnt er am Fußende auf der Decke. Golden mit Lichtstern.
- **Schatzbrett** (breite Karten, ab etwa 550 px bei 248 px Höhe): ein Brett zwischen Ofen und Werkbank mit dem, was er trägt oder aus dem Bau holt, sobald es ausgepackt ist: Fernrohr, Sonnenbrille, Kamera, Radio, Laterne, Picknickkorb (drei bis sechs, je nach Breite). Goldene stehen auf einem goldenen Untersetzer und haben einen Lichtstern. Brennt die Laterne gerade draußen neben der Tür, fehlt sie solange auf dem Brett; das weiß nur das Gerät, auf dem sie steht.
- **Wie draußen:** Mit `gifts: false` gibt es auch im Raum keinen Schatz, und ein Schatz, der auf diesem Gerät noch am Ballon hängt oder im Päckchen liegt, steht dort noch nicht.

**Warum so**

- Geprüft am Verlauf des Tagesplans vom 3. bis 13.12.: Mit einer festen Rangfolge hätte fast jeden Abend Kirby an der Wand gehangen, weil die Freunde täglich kommen. Mit dem täglich gewürfelten Vorrang wären es abends sechs verschiedene Bilder an elf Tagen gewesen, mit ein bis vier Wechseln am Tag. Der Blütenvorrat lag in der Zeit fast immer bei 10 bis 12 von 12: Die Gläser sind meist voll, es wandern vor allem die Farben.
- Gold ist gezeichnet (Untersetzer, Lichtstern), nicht gefiltert: Ein CSS-Filter auf Gruppen im SVG wirkt in Safari womöglich nicht, und der Raum wird mit Flamme und Dampf ständig neu gemalt.

**Technik**

- Regeln und Maße in `src/logik/stube.js`: `roomPic`, `roomJars`, `roomShelf`, `roomMem`; `roomGeo` liefert `bild` (jetzt immer), `peg` (einzelner Haken), `brett` (Platz und Zahl), `pl`/`plv` (Plüsch-Pino).
- Grafik in `src/grafik/stube.js`: Der Raum hat leere Plätze (`.st-m-bild`, `-glas`, `-brett`, `-pl`, vorn `-plv`), `roomMemSvg` liefert ihren Inhalt (Bilder aus `DREAM`, `GIFT_ITEMS`, `A2_ITEMS`).
- `_roomMemSync` (`src/karte/stube.js`) füllt die Plätze beim Öffnen der Ansicht und, solange sie offen ist, mit jedem neuen Stand des Tagesplans und mit jedem Takt; nur, wenn sich etwas geändert hat. Der Raum selbst wird weiter nur bei neuer Größe gezeichnet.
- Haken und Plüsch-Pino hängen allein am Stil: `.pika.cold`/`.pika.wet` (dieselben Klassen geben ihm draußen Schal und Blatt) und `.pika.inbed`. Ein Abbruch braucht darum kein Aufräumen.
- Vorschau: Knopf „Bild des Tages weiter“ (Hobby). `dev/raum-entwurf.html` zeigt den Raum auf drei Kartenbreiten mit wählbarem Stand.
- Tests: `test/stube-erinnerungen.test.mjs` (10), zwei neue in `test/stube-ablauf.test.mjs`; 789 Tests in 45 Dateien. Rauchtest ohne Fund. In der Vorschau angesehen: Kochen und Lesen im Bett am Abend auf drei Kartenbreiten, Haken bei Kälte, Regen und beidem.
- Aus dem unabhängigen Review vor dem Commit: Schätze im Raum mit denselben Schranken wie draußen (`gifts: false`, Päckchen noch nicht ausgepackt); Nachfüllen mit jedem Takt (die Laterne geht aus, die Jahreszeit wechselt die Farben, ohne dass sich der Plan ändert); der Lichtstern des goldenen Plüsch-Pinos sitzt am Fußende links (rechts lag er auf der Pfote am Buch); Sonnenbrille, Fernrohr und Kamera stehen auf dem Brett auf, statt darüber zu schweben; die Wurzel, die hinter dem Bild von der Decke hinge, entfällt; jedes eingesetzte Bild trägt seine Größe auch im Stil (die Regel `.st svg` der Statusleiste träfe es sonst).

**Nicht geprüft:** die echten Tablets und das iPhone (Safari). Die Breiten der beiden Tablets kenne ich nicht genau: Ob in der Küche das Schatzbrett zu sehen ist und im Eingang der Haken neben der Tür hängt, zeigt sich dort.

## 0.52.1 (2026-12-13)

Feinschliff am Bau von innen: zwei Kleinigkeiten, die seit 0.51.0 bekannt waren. Am Format von Tagesplan und Zustand ändert sich nichts.

**Behoben**

- **Zutaten im Maul:** Pflückte er zwei oder drei Blüten für die Suppe, sah man im Maul immer nur die zuletzt gepflückte. Jetzt trägt er ein Sträußchen: Die zweite Blüte sitzt rechts über der ersten, die dritte rechts darunter, jede in ihrer Farbe. Bei Regen stehen die beiden neben der Pfote am Blattschirm, sie verdeckt nur die erste zum Teil (wie bisher). Es wächst mit jeder Blüte, die er pflückt, und am Ofen wirft er eine nach der anderen in den Topf, die vorderste zuletzt.
- **Herzchen im Bett:** Streichelt man ihn, während er im Bett liest, stiegen die Herzchen an seiner Brust auf statt am Kopf (die Höhe der Matratze fehlte in der Rechnung). Jetzt beginnen sie auf derselben Höhe am Gesicht wie am Boden.

**Technik**

- `_mouthBunch(farben)` in `src/karte/bausteine.js` (bis zu drei Blüten; `.mfood.n2`/`.n3`, Farben `--mf`, `--mf2`, `--mf3`); `_mouth` nimmt ein Sträußchen wieder weg, sobald das Maul etwas anderes hält. Zwei weitere Blüten in `src/grafik/pika.js` (`.mf2`, `.mf3`), ohne Sträußchen verborgen.
- Die Höhe der Matratze steht als `ROOM_BED_UP` (0,14 der Höhe der Pika-Grafik) in `src/logik/stube.js`; Stil und `_hearts` nehmen dasselbe Maß.
- Tests: drei neue in `test/stube-ablauf.test.mjs` (gegen 0.52.0 rot), 777 Tests; Rauchtest ohne Fund. In der Vorschau angesehen: Sträußchen in der Nahansicht (trocken; bei Regen am Abend mit Schal und Blattschirm), Herzchen beim Lesen im Bett.

**Nicht geprüft:** die echten Tablets und das iPhone (Safari).

## 0.52.0 (2026-12-12)

Ein bisschen schüchtern: Der Pika kommt gelegentlich ganz nah an den Kartenrand und schaut heraus. Am Format von Tagesplan und Zustand ändert sich nichts, jedes Gerät würfelt den Moment selbst.

**Neu**

- **Ein bisschen schüchtern** (6,4 Sekunden, ein kleiner Moment wie Kopf schief oder Gähnen): Er hoppelt in die Mitte der Karte, mit `depth` dabei von der hinteren Spur nach vorn. Mit zwei Hopsern kommt er über den vorderen Wiesenstreifen bis an den Kartenrand und füllt dann fast die Höhe der Karte; dabei dreht er sich ein Stück zum Betrachter (dieselbe Figur, Kontur, Gesicht, Ohren und Füße wandern mit). Er drückt die Pfötchen aneinander, legt den Kopf schief, ein Ohr zuckt, die Bäckchen werden rot, er schnuppert und blinzelt. Mit zwei Hopsern geht es zurück auf die Wiese.
- **Wann:** nur, wenn es trocken ist (kein Regen, kein Sturm), kein Freund zu Besuch ist und er sich wohlfühlt (glücklich ab 50, satt ab 30, Sauberkeit ab 40). Gewicht 0,25, halb so viel wie Kopf schief bei trockenem Wetter. Nach einem Auftritt traut er sich frühestens 90 Sekunden später wieder.
- **Vor wem er steht:** In der Nahaufnahme steht er vor allem am Boden, auch vor den Haushaltsgeräten und dem Saugroboter auf dem vorderen Wiesenstreifen; die Ebene wechselt im Sprung. Statusleiste, Knöpfe, Sprechblasen und Wetter bleiben darüber. Unter der Leiste bleibt Platz, mit Festtagshut entsprechend mehr.
- **Streicheln:** In der Nahaufnahme lächelt er im Bild (Herzchen an der Nase, rote Bäckchen), ohne herauszuspringen; die Augen folgen dem Finger. Antippbar ist die große Figur, daneben bleibt die Wiese erreichbar.
- **Zubehör:** Schal, Festtagshüte und die Sonnenbrille drehen sich mit; die Brille sitzt dabei hochgeschoben auf der Stirn.
- **Abbruch:** Beginnt es zu regnen oder zu stürmen, beginnt eine Beschäftigung aus dem Tagesplan, wird ein Häufchen fällig, wartet frischer Kaffee oder ist Schlafenszeit, steht er sofort wieder in normaler Größe auf der Wiese (ohne Übergang). `_shyEnd` räumt alles zurück, auch wenn die Karte unsichtbar wird.
- **Bewegung reduzieren:** Er hoppelt nicht nach vorn, sondern zeigt die Geste 2,4 Sekunden lang an Ort und Stelle, auf der Spur, auf der er gerade steht.

**Technik**

- `src/grafik/schuechtern.js`: `shyPose(t)` rechnet die Pose aus der Zeit, `shyDrawing` setzt sie je Bild an den Teilen des normalen Pikas (keine zweite Grafik). Die Frontkontur hat dieselben Stützpunkte wie `BODY`, ein Test hält das fest.
- Das Atmen ruht in der Nahaufnahme, auch beim zufriedenen Pika (`.calm`).
- `_nosePos` und die Herzchen messen in der Nahaufnahme die echte Nase. `buehneUeberstand` zählt dort nur den sichtbaren Teil der Figur.
- Vorschau: „Ganz nah“ → „Ein bisschen schüchtern“ (weckt ihn bei Bedarf und sorgt für trockenes Wetter); Entwurfsblatt `dev/pika-blick-entwurf.html`.
- Tests: `test/schuechtern.test.mjs` (7), 774 Tests; Rauchtest ohne Fund.

**Nicht geprüft:** Safari, das iPad und die echten Tablets. Dort ansehen: abends im Dunkeln mit Schal und Mütze (Filter auf Zubehör, das jetzt verschoben und vergrößert wird) und ob die Nahaufnahme flüssig läuft (je Bild werden rund 15 Teile der Grafik neu gesetzt).

## 0.51.0 (2026-12-12)

Der Bau von innen: Bei Regen und im Dunkeln geht der Pika für eine große Beschäftigung in seinen Bau, und die ganze Karte zeigt so lange den Raum darin, in dem er Suppe kocht, an der Werkbank bastelt, im Bett liest oder fernsieht. Am Format von Tagesplan und Zustand ändert sich nichts. Trotzdem nach dem Update alle Geräte neu laden: Eine Karte bis 0.50.1 kennt die drei neuen Namen im Verlauf nicht (siehe unten).

**Neu**

- **Der Raum:** links die runde Tür, darüber auf einem Brett der Fernseher, daneben Haken mit Schal und Schirm, der Ofen mit Rohr und Topf, darüber ein Brett mit drei Gläsern, ein Bild an der Wand, die Werkbank mit dem runden Fenster darüber, ein Teppich und rechts das Bett mit Lampe und Bücherbrett; rundherum Erde mit Steinen und Wurzeln, oben ein Grasstreifen. Der Raum füllt die Bühne und liegt über der Szene, Statusleiste und Knöpfe bleiben darüber. Es gibt ihn nur im Areal Erdhügel (`areal: huegel`, die Vorgabe). Eine neue Option gibt es nicht, und keine der drei Stationen ändert seine Werte.
- **Hinein:** Er hoppelt in den Bau, wie beim Fernsehen. Die Ansicht öffnet sich als Kreis von der Tür des Hügels aus (0,95 s), drinnen erscheint er in der Tür des Raums und läuft zu seiner Station. Wird die Karte mitten im Zeitfenster geladen, steht die Ansicht sofort, und er ist schon an der Station.
- **Heraus:** Er geht zur Tür des Raums und verschwindet darin, der Kreis schließt sich (0,7 s), danach kommt er wie gewohnt aus dem Bau (Köpfchen heraus, Hüpfer). Bei Starkregen, Hagel und Gewitter bleibt er danach im Bau.
- **Kochen** (55–95 Sekunden): Erst holt er die Zutaten: Wie echte Pikas pflückt er draußen eine bis drei Blüten („Zutaten!“, „für die Suppe!“), trägt sie im Maul in den Bau und wirft sie am Ofen eine nach der anderen in den Topf („plumps!“). Sitzt er gerade im Bau, kommt er dafür heraus. Ohne Zutaten geht es bei liegendem Schnee, bei Starkregen, Hagel und Gewitter, wenn keine Blume auf der Wiese steht und wenn das Zeitfenster schon länger als 12 Sekunden läuft (nach dem Füttern, später dazugekommen). Die gepflückten Blumen fehlen auf der Wiese dieses Geräts, bis sie nachwachsen. Dann steht er rechts am Ofen und rührt mit dem Kochlöffel im Topf, probiert („mmh!“, „lecker!“, „noch etwas Salz“, „fast!“), manchmal ist es zu heiß („heiß!“, ein Hüpfer), er schnuppert am Dampf und summt („rühr, rühr“, „blubb“, „la-la ♪“). Am Ende ist die Suppe der Jahreszeit fertig, und er sagt, welche: Löwenzahnsuppe von März bis August, Kürbissuppe von September bis November, Möhrensuppe von Dezember bis Februar (auf der Südhalbkugel um sechs Monate versetzt). Die Farbe im Topf passt dazu. Satt macht die Suppe nicht, das tut nur das Füttern.
- **Basteln** (50–90 Sekunden): An der Werkbank baut er ein Vogelhäuschen oder ein Holzboot (55 zu 45), im Dezember in der Hälfte der Zeitfenster einen Strohstern (es zählt der Monat, in dem das Zeitfenster beginnt). Das Werkstück wächst in drei gleich langen Abschnitten: beim Häuschen das Einflugloch, das halbe und zuletzt das ganze Dach, beim Boot Mast, Segel, zuletzt Wimpel und Zierstreifen, beim Stern acht Zacken, der rote Faden und die Schlaufe. Er sagt zu Beginn, was es wird („ein Vogelhäuschen!“, „ein Boot!“, „ein Strohstern!“), hämmert („tock“, „tack“ als Schriftzug am Werkstück; beim Stern wickelt er den Faden: „wickel, wickel“), misst mit dem Zollstock nach („passt!“, „zwei Pfoten breit“), leimt („kleb, kleb“) und legt kritisch den Kopf schief („schief?“). In etwa 70 % der Zeitfenster geht mindestens einmal etwas daneben: „au!“, der Hammer fällt, er hüpft, schüttelt die Pfote, schaut traurig („pff …“) und macht weiter („weiter!“); beim Stern knickt ein Halm („knack!“, „geknickt!“). Am Ende ist es fertig („Dach drauf!“, „Für die Meisen!“, „Ahoi!“, „Leinen los!“, „Fürs Fenster!“, „Frohes Fest!“): Stolz, Herzchen, ein Hüpfer, Funkeln am Werkstück. Es bleibt auf der Werkbank, bis die Ansicht schließt; beim nächsten Besuch beginnt ein neues.
- **Lesen im Bett** (60–110 Sekunden, nur im Dunkeln ab 16 Uhr): Er hoppelt vor das Fußende, duckt sich, springt im Bogen ins Bett und dreht sich in der Luft um. Zipfelmütze auf, „klick“, das Leselicht geht an, und er zieht das rote Buch aus dem Bücherbrett (dort fehlt es, solange er liest): „wo war ich?“, „Kapitel 3 …“ oder „Es war einmal …“. An festen Stellen: Er kichert mit roten Bäckchen („hihi“, „hihi, der Igel!“); in 70 % der Zeitfenster flackert die Lampe („nanu?“); 36 Sekunden vor Schluss gähnt er; in 45 % der Zeitfenster nickt er 30 Sekunden vor Schluss für 7–12 Sekunden ein (Streicheln weckt ihn, sonst schreckt er von selbst hoch: „wo war ich?“); 9 Sekunden vor Schluss staunt er („oh!“). Dazwischen blättert er um, sagt „hm…“, „aha!“ oder „soso…“, ein Ohr zuckt, er blinzelt. Zum Schluss stellt er das Buch zurück, streckt sich in der Hälfte der Zeitfenster („mmmh…“), sagt „…und morgen lese ich weiter.“ (oder „So. Morgen geht es weiter.“, „Schönes Kapitel! Morgen mehr.“), setzt die Mütze ab, das Licht geht aus, und er springt zurück vor das Fußende. Wird die Karte mitten im Zeitfenster geladen, sitzt er sofort mit Mütze, Buch und Licht im Bett; fällt das in das Nickerchen, schläft er gleich.
- **Fenster und Licht:** Das runde Fenster ist ein Loch im Raum. Man sieht die echte Szene dahinter, also Himmel, Wolken, Regen, nachts Sterne. Steht die Sonne tiefer als 8°, wird der Raum etwas dunkler, unter −1° deutlich; die Lampe am Bett scheint dann heller, beim Lesen im Bett immer hell. Die Glut im Ofen leuchtet immer.
- **Bewegung reduzieren:** Die Ansicht blendet über (0,45 s) statt des Kreises. Es rührt, dampft, flackert und klopft nichts, und er hüpft nicht. Beim Basteln entfallen Schriftzüge und Funkeln, der Hammer liegt ruhig am Werkstück an, die Sätze bleiben. Ins Bett springt er nicht (er geht hin und sitzt drin), die Lampe flackert nicht, und er streckt sich nicht.
- **Hohe und schmale Karten:** Auf hohen Karten (höher als die Breite geteilt durch 1,5, zum Beispiel auf dem Handy mit 8 Reihen) füllt der Raum die Bühne unten in der Karte, darüber bleibt der Himmel zu sehen. Auf schmalen Karten entfallen das Bild an der Wand und die Haken (bei 180 px Höhe unter etwa 475 bzw. 425 px Breite), unter etwa 350 px ist die Werkbank kürzer. Der Pika steht vor den Möbeln und verdeckt dort ein Stück der Nachbarn.
- **Fernsehen** (60–130 Sekunden, die große Beschäftigung, die es schon gab): Am Erdhügel sieht er jetzt im Raum fern statt mit dem Rücken zu uns im Eingang. Der Fernseher steht immer auf einem Brett über der Tür (ein Holzkasten mit Antenne, aus ist der Bildschirm dunkel). Er holt sich ein Kissen, setzt sich rechts vom Ofen darauf, „klick“, der Bildschirm leuchtet in wechselnden Farben, und sein Schein fällt in den Raum. Dabei kichert er („hihi“, „ohh!“), zuckt mit den Ohren, schaut kurz zu uns herüber („mip?“) oder hüpft vor Schreck. Wann und wie oft er fernsieht, ist unverändert; in den anderen Arealen bleibt es bei der Rückansicht im Eingang.
- **Tagebuch:** Jede Station hat Einträge mit eigenem Bild (Topf, Hammer, Bett mit Mond): vier Sätze für Kochen, drei für Basteln, zwei für Lesen im Bett. In der Zeile „Außerdem: …“ heißen sie „Suppe gekocht“, „gebastelt“ und „im Bett gelesen“. Lieblingsbeschäftigungen des Tages (Tagesform) werden die drei nicht.

**Wann und wie oft**

- **Wann:** bei Regen (auch bei Schneeregen, Starkregen, Hagel und Gewitter; bei Schneefall allein nicht) und im Dunkeln (Sonne tiefer als 4°, wie beim Fernsehen). Lesen im Bett nur im Dunkeln ab 16 Uhr (am dunklen Wintermorgen kocht und bastelt er, liest aber nicht im Bett) und nicht, wenn bis zur Schlafenszeit weniger als 20 Minuten Wachzeit bleiben; Kochen und Basteln beginnen in den letzten 4 Minuten vor der Schlafenszeit nicht mehr: Fürs Abendritual soll er wieder draußen sein. Große Beschäftigungen beginnen wie bisher alle 9–19 Minuten.
- **Zahlen aus der Simulation** (400 Tage je Lage, mit Tagesform und der Sperre der letzten drei; Anteile gerundet):
  - Regentag, 9 bis 16 Uhr: Alle großen Beschäftigungen spielen im Raum (Basteln, Kochen und Fernsehen je 33 %). Bis 0.50.1: 100 % Fernsehen. Zweimal dieselbe hintereinander: 15 % statt 97 %.
  - Regenabend, 17 bis 21 Uhr: ebenso alle im Raum (Kochen, Basteln und Fernsehen je 26 %, Lesen im Bett 23 %).
  - Trockener Abend im Dunkeln, 17 bis 21 Uhr: knapp die Hälfte im Raum, die drei Stationen 38 %, dazu das Fernsehen (Musik 15 %, Lesen 13 %, Basteln 13 %, Kochen 13 %, Lesen im Bett 12 %, Gameboy 12 %, Fernsehen 11 %, Tablet 11 %). Bis 0.50.1: Musik 22 %, Fernsehen 20 %, Lesen 20 %, Gameboy 19 %, Tablet 19 %.
  - Bei Tag und trocken: 0 %. Die Auswahl ist dort dieselbe wie bis 0.50.1.

**Was ihn herausholt, was solange ruht**

- **Füttern:** Schon beim Tipp auf den Futterknopf geht er zur Tür, kommt aus dem Bau und frisst draußen wie immer (in der Vorschau gemessen: nach 2,6 s ist die Ansicht zu, nach 4,6 s frisst er). Solange Futter fällt oder liegt, beginnt keine Station; läuft ihr Zeitfenster danach noch, geht er wieder hinein. Beim Basteln macht er dann dort weiter, wo die Zeit steht.
- **Schlafenszeit, frischer Kaffee, Urlaub, Fest-Aktionen:** Auch sie holen ihn heraus (das Feuerwerk um Mitternacht und das Konfetti am 11. 11. beginnen erst, wenn er wieder im Eingang sitzt). Zur Schlafenszeit geht er zur Tür, die Ansicht schließt sich, und er schläft wie gewohnt im Eingang, ohne Abendritual, weil er aus dem Bau kommt.
- **Größe und Areal:** Ändert die Karte ihre Größe oder wechselt das Areal, schließt die Ansicht sofort; läuft das Zeitfenster noch, beginnt die Station in der neuen Größe noch einmal.
- **Karte nicht zu sehen** (Bildschirm aus, Tab im Hintergrund): Die Ansicht schließt. Ist die Karte wieder zu sehen und läuft das Zeitfenster noch, steht sie sofort wieder.
- **Päckchen:** Verschenkt man eins, während er im Raum ist (auf diesem oder einem anderen Gerät), geht er hinaus, schießt es herunter und packt es aus. Unter der Ansicht sähe man den Ballon nicht, der Knopf wirkte tot. Solange ein Päckchen am Ballon oder am Boden wartet, beginnt keine Station; bei Starkregen, Hagel und Gewitter wartet es wie immer, bis er wieder herauskommt.
- **Wetterumschwung:** Setzt Regen ein, hört er auf oder beginnt ein Gewitter, macht er im Raum weiter.
- **Was bleibt:** Statusleiste, Tagebuch, Futter- und Päckchen-Knopf. Sprechblasen und Herzchen liegen über dem Raum. Den Pika kann man streicheln: Herzchen, er macht weiter (wie bei jeder großen Beschäftigung).
- **Was ruht:** Solange die Ansicht steht, sind Häufchen, Tonne, Geräte des Haus-Boten, Blumen, Vorrat, Schätze, Besucher und Flugzeuge samt Fähnchen nicht zu sehen und nicht antippbar. Ein Tipp in den Raum bekommt keine Antwort der Welt. Den Blattschirm hält er drinnen nicht, und den Schal trägt er dort auch bei Kälte nicht. Ein Häufchen, das fällig wird, wartet wie bei jeder großen Beschäftigung, bis er fertig ist. Auch was sonst über der Szene aufsteigt oder leuchtet (der Schein der Laterne aus Album 2, das Blumengeschenk, Noten der Vögel, Sprechblasen eines Freunds), ist solange verborgen und nicht mit der Tastatur erreichbar; Herzchen und Schriftzüge, die zum Pika im Raum gehören, haben eine eigene Ebene. Maus, Frosch und Schnecke erschrecken nicht vor dem Pika im Raum, und ihr „piep!“ und „quak!“ bleiben stumm, solange die Ansicht steht.

**Mehrere Geräte und ältere Karten**

- **Kein neues Format:** Die drei stehen wie Lesen oder Musik als Name im Verlauf des Tagesplans (`cook`, `craft`, `bedread`). Plan- und Zustand-Helfer bleiben, wie sie sind.
- **Alle Geräte zeigen dieselbe Station zur selben Zeit**, wie bei den anderen großen. Beim Basteln sind auch Werkstück, Takt und Fortschritt überall gleich, beim Lesen im Bett die festen Stellen (Kichern, Flackern, Gähnen, Nickerchen). Was er beim Kochen zwischendurch tut, würfelt jedes Gerät selbst.
- **Ältere Karten:** Ein Gerät mit einer Karte bis 0.50.1 kennt die drei Namen nicht. Hat ein neues Gerät für ein Zeitfenster eine der drei eingetragen, zeigt das alte dort keine große Beschäftigung. Trägt das alte zuerst ein (bei Regen Fernsehen), sehen auch die neuen fern. Darum nach dem Update alle Geräte neu laden (die Version steht im Fuß des Tagebuchs).
- **Anderes Areal:** Ein Gerät mit Fels, Baumstumpf oder Geröllhalde wählt von sich aus wie bis 0.50.1, bei Regen also nur Fernsehen. Hat ein Gerät am Erdhügel für ein Zeitfenster eine der drei eingetragen, sieht er dort in dem Fenster ersatzweise fern (im Plan und im Tagebuch bleibt die Station stehen). Haben die Geräte eines Haushalts verschiedene Areale, gilt wie immer, wer das Fenster zuerst beginnt.

**Für Entwickler**

- **Module:** elf neue, damit 124 statt 113 unter `src/` (dazu `src/karte/stube-tv.js` und `src/stil/stube-tv.js` für das Fernsehen im Raum; `_tv` zweigt dorthin ab, wo es den Raum gibt). `src/logik/stube.js` (Maße `roomGeo`, Gewichte `roomWeights`, Namen `ROOM_ACTS`, Zeiten `ROOM_T`, Suppe `roomSoup`), `src/grafik/stube.js` (`roomBack`, `roomFront`, gezeichnet in Raum-Einheiten: 248 je Größeneinheit H), `src/stil/stube.js`, `src/stil/stube-basteln.js`, `src/stil/stube-bett.js`, `src/karte/stube.js` (Ansicht, hinein und heraus), `src/karte/stube-kochen.js`, `src/karte/stube-basteln.js`, `src/karte/stube-bett.js`.
- **Zustand statt Ablauf:** Der Raum ist ein Zustand (`_roomOn`: die Ansicht steht, `_roomPk`: der Pika steht im Raum), kein Ablauf. Eine Station ruft `_roomIn(S)`, `_roomGo(name, S)`, `_roomTool(name, …)` und `_roomMark(klasse, an)` und lässt ihn am Ende einfach stehen. Hinaus führt immer `_step` über die Aktion `roomLeave` (wie `hopDown` vom Stein); danach sitzt er verborgen im Bau, und `comeOut` übernimmt. `_roomStay` lässt ihn nur im Raum, wenn gleich wieder eine Station drankommt. `_cleanup` nimmt nur Haltungen und Werkzeug weg (`_roomTidy`). Sofort zu (`_roomShut`) geht die Ansicht nur, wenn die Schleife anhält (`_stop`, auch beim Wechsel des Areals) oder die Karte ihre Größe ändert (`_layout`).
- **Auswahl:** `roomWeights` kommt in `_bigW` dazu: Gewicht 3 bei Regen, 1,3 im Dunkeln ohne Regen (Fernsehen: 3 bzw. 1), sonst und ohne Raum 0. `_bigW` bekommt dafür den Beginn des Zeitfensters, `_wakeLeft` rechnet die Wachzeit bis zur Schlafenszeit. `ACT_BIG` und `ACT_LEN` kennen die drei; `_actOk` lässt sie bei jedem Wetter zu, aber nicht ohne Raum und nicht, solange Futter fällt oder liegt.
- **Ebenen:** `--z-st` (der Raum), `--z-stp` (der Pika im Raum) und `--z-stv` (Bettdecke, Werkzeug, Lampenschein) liegen zwischen `--z-wx` und `--z-talk`; `--z-talk` bis `--z-tag` sind um drei gerückt. Im Raum setzt `_pikaZ` den Pika auf `--z-stp`.
- **Berührte Stellen:** `_onFeed` unterbricht, wenn die Ansicht steht; `_onLookAt` antwortet dann nicht; ein beginnendes Unwetter unterbricht dann nicht (`src/karte/wetter.js`); der Freund drängt dann nicht (`_friendUrgent` in `_step`).
- **Vorschau:** drei Knöpfe bei den Hobby-Knöpfen: „Kochen (im Bau)“, „Basteln (im Bau)“, „Lesen im Bett“. Drückt man eine zweite Station, während die erste läuft, bleibt er im Raum und geht hinüber. Das Entwurfsblatt `dev/bau-entwurf.html` zeigt die beiden erwogenen Ansichten; gebaut ist A (der Kreis von der Tür aus).
- **Tests:** `test/stube.test.mjs` (30: Maße, Grafik, Auswahl gegen das Bündel von 0.50.1, Länge des Tagesplans, Stil), `test/stube-ablauf.test.mjs` (43: Zutaten pflücken, Fernsehen im Raum, der Ablauf an der echten Karte, Abbruch an jeder Wartestelle, Füttern, Päckchen, Schlafenszeit, Kaffee, Urlaub, Unwetter, Größe, Areal, Anhalten), `test/stube-basteln.test.mjs` (9) und `test/stube-bett.test.mjs` (10). 24 gezielte Rückbauten am Gerüst wurden alle rot. 767 Tests in 44 Dateien.
- **Vor dem Ausrollen gefunden und behoben** (unabhängiges Review mit einem Zufallslauf über rund neun Stunden Kartenzeit): Bei Regen fehlte im Raum die vordere Pfote, Löffel und Hammer schwebten (draußen hält sie das Blatt); der Schein der Laterne aus Album 2 und das Blumengeschenk lagen über dem Raum; eine Fest-Aktion lief im Raum ab; im Winter las er auch am dunklen Morgen im Bett; das fertige Werkstück sprang beim Schließen der Ansicht zurück; ein Päckchen flog unter der Ansicht, der Knopf wirkte tot. Einen Hänger der Schleife fand der Zufallslauf nicht.
- **Ebenfalls vor dem Ausrollen behoben** (Tests fürs Gerüst und Durchsicht der Stationen): Auf schmalen Karten lag die Tür des Raums außerhalb dessen, was er zu Fuß erreicht (er verschwand beim Hinausgehen ein Stück neben der Stelle, an der er hereinkam); das Verschwinden in der Tür hatte keinen Übergang; mit „Bewegung reduzieren“ blendete die Ansicht beim Einstieg mitten ins Zeitfenster ein, statt sofort zu stehen; der Frosch floh vor dem Pika im Raum, und sein „quak!“ stand über der Ansicht; ein offenes Fähnchen eines Geräts oder des Fensters blieb über dem Raum; wurde das Hinausgehen im letzten Augenblick abgebrochen und stand gleich wieder eine Station an, stand er hinter geschlossener Ansicht; änderte die Karte ihre Größe, während er noch zum Bau lief, war der Raum für die alte Größe gezeichnet.
- **Rauchtest:** läuft mit den neuen Knöpfen (357 Knöpfe der Vorschau, bei 0.50.1 waren es 354; je nach Lauf 700 bis 740 von 1135 Methoden gelaufen), kein Fund.
- **Bündel:** 1686 kB statt 1615 kB.

**Bewusst nicht in dieser Version**

- **Erinnerungen im Raum** (Bild des Tages, Blütenvorrat, Plüsch-Pino, Schätze im Regal) kommen später. Das Bild an der Wand ist vorerst immer dasselbe.
- **Garderobe:** Schal und Schirm am Haken sind Zierde, sie hängen nicht am Haus-Signal.
- **Andere Areale:** Fels, Baumstumpf und Geröllhalde haben keinen Raum.

**Geprüft und nicht geprüft**

- **Geprüft:** `node --test` und der Rauchtest. Die Anteile oben stammen aus der Simulation. In der Vorschau gemessen: Füttern aus dem Raum heraus (Zeiten oben) und die Schlafenszeit beim Basteln (zur Tür, Ansicht zu, er schläft im Eingang). Ein unabhängiges Review ließ die echte Karte im Zeitraffer rund neun Stunden mit etwa 4500 zufälligen Ereignissen laufen (Abbruch, Füttern, Wegsehen, Größe, Schlafenszeit, Streicheln, Wetter, Areal, Urlaub, Päckchen, Kaffee, Freund, Haus-Bote) und fand keinen Zustand, aus dem sie nicht herausfindet.
- **Bewegung:** Übergang und Stationen sind als Bildfolgen im Chrome ohne Fenster geprüft (der Kreis von der Tür aus, der Sprung ins Bett und heraus, das Verschwinden in der Tür), dazu Standbilder aller drei Stationen auf breiter und schmaler Karte bei Regen, in der Dämmerung und in der kalten Winternacht, an Heiligabend und am Geburtstag (im Bett sitzt immer nur eine Mütze). Ein Päckchen aus dem Raum heraus lief dort von Anfang bis Ende: hinaus, Ballon herunterschießen, auspacken. Als laufende Bewegung an einem Bildschirm hat es noch niemand gesehen.
- **Nicht geprüft:** Safari, das iPad und die echten Tablets. In Safari unerprobt sind insbesondere die Maske für das runde Fenster und der Kreis des Übergangs (`clip-path`): Das iPad ist das erste Gerät, auf das man nach dem Update schauen sollte.
- **Bekannt:** Die Herzchen beim Streicheln im Bett sitzen ein wenig zu tief.

## 0.50.1 (2026-12-10)

Rest des Audits vom 2. Dezember (P21 bis P24): Die Karte prüft ihre Konfiguration, rechnet im Leerlauf weniger, und es gibt einen Rauchtest im echten Browser. Am Format von Tagesplan und Zustand ändert sich nichts.

**Konfiguration**

- **Falsche Form gibt eine Fehlerkarte:** Stand bei `appliances`, `coffee`, `birthdays` oder `signals` etwas in der falschen Form, tat die Karte bisher so, als stünde nichts da, ohne ein Wort. Jetzt zeigt Home Assistant an ihrer Stelle eine Fehlerkarte mit dem Grund, wie schon bei einem falschen Helfer. Das gilt für: `appliances` als Text, als Objekt statt Liste oder als Liste nur aus Entitäten; `coffee` als Text, als Liste oder ohne `active`; `birthdays` als Text oder Objekt; `signals` als Text oder Liste, `waste`, `vacuum` oder `door` mit etwas anderem als einer Entität, `window` ohne einen einzigen brauchbaren Kontakt. Leer (fehlt, leere Zeile im YAML, im Editor geleert, `false`, leere Liste, leeres Objekt) heißt weiter „aus“. Wo ein Teil stimmt (ein Gerät von zweien, ein Kontakt in der Liste), läuft die Karte damit weiter wie bisher. Ein Gerät ohne `state`, ein unbekannter Gerätetyp und ein unlesbares Datum stehen wie bisher nur in der Konsole. Zu erwarten, in Home Assistant nicht ausprobiert: Wer im Editor im YAML-Feld tippt, sieht in der Vorschau kurz die Fehlerkarte, bis die Angabe vollständig ist.
- **Entität gibt es nicht:** Ein Tippfehler bei Wetter, Sonne, Niederschlag, Bildschirm-Schalter, Flügen, Kaffee oder den Haus-Signalen blieb still; mit einem falschen `screen_entity` ruhte die Karte auf dem Tablet dann nie. Jetzt steht es einmal in der Konsole des Browsers („… gibt es in Home Assistant nicht“), eine Minute nach dem Laden (beim Start von Home Assistant fehlen Entitäten kurz). Die Vorgaben (`sun.sun`, `weather.forecast_home`, der Flightradar-Sensor) zählen nicht.
- **Höhe:** Eine negative oder unlesbare `height` ergab eine leere Karte. Jetzt gilt dann die Vorgabe (180); Werte unter 120 oder über 800 werden wie im Editor auf diese Grenzen gesetzt.

**Weniger Rechenarbeit**

- **Sonne und Mond gleiten ohne Neuberechnung der Szene:** Springt die Sonne um mehr als 1 % des Bilds (im Juni bei 31 ihrer Meldungen am Tag, dazu nach jeder Lücke in der Verbindung), gleitet sie 90 Sekunden an den neuen Platz. Bisher legte der Browser die Szene dabei in jedem Bild neu aus und malte sie neu. Jetzt verschiebt er nur das fertige Bild der Sonne. Gemessen im Chrome ohne Fenster bei stehendem Pika: 11 bis 24 statt 345 ms Rechenzeit je Sekunde (Ruhe: 10). Weg und Tempo sind gleich (nachgemessen: nach 9 Sekunden ein Zehntel des Wegs, am Ende am Ziel). Ein kleiner Schritt mitten im Gleiten kommt zur selben Zeit an und verlängert es nicht. Ist die Karte nicht zu sehen, springt sie.
- **Saugroboter:** Er fährt jetzt ebenfalls als verschobenes Bild: 10 bis 12 statt 139 ms je Sekunde, solange er läuft.
- **Kleinigkeiten ruhen:** Die Zeitgeber für Blinzeln, Ohrenzucken, Schnuppern und Blitze (auch die des Freunds) liefen weiter, wenn niemand hinsah, und taten dann nichts: 56 je Minute. Jetzt ruhen sie und laufen beim Wiedersehen weiter.

**Behoben**

- **Saugroboter erscheint:** Begann der Sauger zu putzen, stand der kleine Roboter sofort am Ende seiner ersten Fahrt und blieb dort, bis sie rechnerisch vorbei war. Jetzt fährt er von links herein, wie gedacht. Gefunden beim Nachmessen.

**Für Entwickler**

- **Rauchtest im Browser:** `node dev/rauchtest.mjs` (oder `npm run rauch`) lässt die gebaute Karte in einem Chrome ohne Fenster laufen, ohne zusätzliche Pakete (DevTools-Protokoll, Node ab 22): Vorschau laden, alle 354 Knöpfe drücken, die Karten aus- und einhängen, neu laden und die Uhr des Browsers 30 Minuten vorspulen (`--zeit`). Gemeldet werden Ausnahmen, Fehler in der Konsole und alles, was die Karte geschluckt hat (`_errs`); dazu, wie viele Methoden gelaufen sind (rund 700 von 1104; `--liste <Datei>` schreibt die übrigen auf). Er dauert eine Dreiviertelminute, braucht Chrome oder Edge (`PIKA_CHROME=<Pfad>`) und gehört darum nicht zu `node --test`. Eigener Server auf freiem Port und eigenes Browser-Profil: Die Vorschau auf Port 8765 bleibt unberührt. `--karte <Datei>` prüft ein anderes Bündel. Gegenprobe: Ein eingebauter Fehler im Blinzeln und einer im Haus-Boten werden beide gemeldet.
- `src/logik/einstellungen.js`: `cfgFehler`, `cfgEnts`, `cfgHeight`, `HEIGHT`, `CFG_WAIT`. `src/karte.js`: `_cfgEntsCheck`. `src/karte/himmel.js`: `_place` gleitet über `translate` (`SKY_GLIDE`, `el._glide`). `src/karte/lebensschleife.js`: `_loopsWake`.
- **Tests:** `test/einstellungen.test.mjs` (8; gegen 0.50.0 sind 6 rot), `test/leistung.test.mjs` (6; alle rot) und `test/album2-geruest.test.mjs` (20): Das gemeinsame Gerüst der Schätze aus Album 2 hatte keinen eigenen Test; von 64 gezielten Rückbauten an seinen Helfern werden jetzt 61 gefangen, 3 sind gleichwertig (vorher blieb unter anderem unbemerkt, wenn die goldene Zugabe ohne Abstand und Würfel käme). In `test/regen.test.mjs` und `test/freunde.test.mjs` liefen zwei Zweige mit Zusicherungen nie: Der eine ist jetzt ein eigener Fall (kein Platz zum Hüpfen auf einer 60 px breiten Karte, kein Platz zum Rollen für das Wollknäuel), der andere eine Zusicherung über alle Größen. 675 Tests.
- **Vorschau:** Der Knopf „Geburtstag“ setzte Areal, Tiefe, Signale und Chronik zurück; er ändert jetzt nur die Geburtstage. „Überstand prüfen“ (`buehneUeberstand`) zählt Formen nicht mehr mit, die nichts malen (ohne Füllung und Linie, oder ganz durchsichtig).
- **Geprüft:** die drei Dashboards gegen die neue Prüfung (keine Fehlerkarte, keine fehlende Entität), der Rauchtest, in der Vorschau das Gleiten der Sonne und ein Tipp auf den fahrenden Sauger (er piept), die Messungen oben im Chrome ohne Fenster, ein unabhängiges Review des Diffs (eingearbeitet: leere Behälter und teilweise richtige Listen geben keine Fehlerkarte, das Gleiten endet nach 90 Sekunden auch beim Mond, der Rauchtest räumt hinter sich auf und hängt nicht, wenn der Browser abstürzt). Auf den Tablets und in Safari nicht gemessen.
- **Offen aus dem Review:** Fehlt eine Entität nach einem Neustart von Home Assistant länger als eine Minute (langsame Integration), steht die Meldung einmal zu Unrecht in der Konsole.
- **Ältere Browser:** Das Gleiten braucht die Eigenschaft `translate` (Chromium ab 104, Safari ab 14.1). Darunter springen Sonne und Mond an ihren Platz, sonst ändert sich nichts.
- **Nicht angefasst aus dem Audit:** Text statt Wahrheitswert (`show_stats: "false"` gilt als wahr) und unbekannte Schlüssel (Tippfehler wie `plan_entitiy`) bleiben still; `getCardSize` meldet immer 4.

## 0.50.0 (2026-12-10)

Abgleich des Zustands zwischen Geräten (Audit vom 2. Dezember, P16 bis P20). Am Format von Tagesplan und Zustand ändert sich nichts. **Nach dem Update alle Geräte neu laden:** Solange eines noch 0.49.3 oder älter fährt, zählt es gemeinsam so falsch wie bisher.

**Zwei Geräte bedienen den Pika gleichzeitig**

- **Was falsch war:** Home Assistant merkt sich im Helfer nur den letzten Text, und jede Karte schreibt ihn ganz zurück. Schrieben zwei Geräte kurz nacheinander, legte die Karte ihre noch offene Eingabe auf den fremden Stand und trug sie ins nächste Schreiben weiter. Baute das andere Gerät inzwischen schon darauf auf, kam sie ein zweites Mal obendrauf: Füttern zählte doppelt. War nichts mehr offen, galt der fremde Stand ganz, auch wenn er das eigene, längst bestätigte Füttern nur überschrieben hatte: Ein Streicheln fehlte. An einer langsamen Leitung (ab etwa 0,4 Sekunden je Richtung) traf jeder fremde Stand auf ein offenes Schreiben, und zwei Karten schrieben ohne Ende gegeneinander (gemessen bei 0,8 Sekunden: 641 Schreiben in zehn Minuten, am Ende 100/100).
- **Neu, je Feld (satt, glücklich):** Eine Eingabe gehört zu dem Schreiben, mit dem sie zuerst hinausging; ist dessen Bestätigung da, wird sie nie wieder aufgelegt. Jede Karte merkt sich die letzten 32 Stände eines Felds (Wert und Zeit), die sie im Helfer gesehen oder selbst bestätigt geschrieben hat. Bringt ein fremder Stand einen bekannten zurück, hat das andere Gerät das Feld nur überschrieben: Es gilt der neuere (späterer Zeitstempel, sonst höherer Wert). Ist der Stand neu und hier noch etwas offen, kommt das Offene obendrauf; ist nichts offen, gilt der neuere. Steht danach im Helfer nicht, was gilt, schreibt die Karte es hinein. Putzen wird ebenso zusammengelegt: Der spätere Großputz gilt, einzeln weggemachte Häufchen beider Geräte zählen.
- **Gemessen** (Zufallssitzungen mit festen Startwerten, zwei oder drei Karten, 6 bis 12 Eingaben in 12 Sekunden; Anteil mit falschem Ergebnis bei 30 / 100 / 400 / 800 ms Laufzeit je Richtung):

  | | 0.49.3 | 0.50.0 |
  |---|---|---|
  | Jedes Gerät sein Feld (einer füttert, einer streichelt) | 4 / 7,5 / 32,5 / 47,5 % | 0 / 0 / 0 / 0 % |
  | Alle treffen beide Felder | 6 / 10 / 33,5 / 49,5 % | 2,6 / 8,2 / 21 / 34,8 % |
  | Zwei kraulen gleichzeitig | 7,5 / 26,5 / 36,5 / 53 % | 9 / 30 / 38,5 / 52,5 % |
  | Schreiben je Sitzung | bis 385, bei langer Leitung ohne Ende | höchstens 20, immer Ruhe |

- **Was bleibt:** Treffen zwei Geräte dasselbe Feld in denselben Sekunden mehrmals (beide kraulen), fehlt weiter öfter eine Eingabe; doppelt zählt sie nur noch selten. Entscheiden ließe sich das nur mit einem Zähler je Gerät, also einem weiteren Feld im Helfer. Der Streichelzähler im Tagesplan verliert wie bisher eins, wenn zwei Geräte im selben Augenblick streicheln.
- **Ein Gerät noch auf 0.49.3:** Es trägt Eingaben weiter doppelt auf, die Zählung ist dann so falsch wie bisher. Die Schreiben enden aber (gemessen höchstens 70 je Sitzung statt bis zu 230).
- **Notbremse:** Sind sich Geräte dauerhaft uneins, welcher Stand der neuere ist (eine Uhr geht mehr als 15 Minuten falsch, oder ein Gerät fährt eine ältere Karte), hört jede Karte nach 20 Wiederherstellungen in fünf Minuten auf und übernimmt, was im Helfer steht (eine Warnung in der Konsole). Solange auf dem Gerät eine Eingabe offen ist, schreibt es immer. Fahren alle Geräte 0.50.0, greift sie in keiner der Messungen oben und auch nicht, wenn zwei Karten fünf Minuten lang alle ein bis drei Sekunden gedrückt werden (höchstens 13 Wiederherstellungen je Karte).
- **Gleicher Text von einem anderen Gerät:** Füttern zwei Geräte in derselben Sekunde gleich viel, senden beide denselben Text; an der Kennung des Aufrufs erkennt die Karte, dass ihre Portion fehlt, und legt sie obendrauf. Weil Karten jetzt auch überschriebene Stände wiederherstellen, gilt das nur noch, wenn Home Assistant den gleichlautenden Stand vor dem eigenen Schreiben ausgeführt hat (sein Zeitstempel). Ein späterer ist eine Wiederherstellung, die Portion steckt darin.
- **Von Hand gesetzter Zustand:** Wer den Helfer in den Entwicklerwerkzeugen ändert, gibt dem Feld die Zeit von jetzt. Ein gesenkter Wert mit dem alten Zeitstempel gilt den Karten als veraltet und wird zurückgeschrieben.
- **Uhren:** Stempel, die mehr als 15 Minuten in der Zukunft liegen, gelten als die ältesten; die Eingaben eines Geräts mit so falscher Uhr zählen nicht (bis 0.49.3 zählten sie). Siehe „Geräteuhr“ unten: Beim Laden wird so eine Uhr jetzt gleich gestellt.

**Behoben**

- **Frisch angelegter Helfer:** Sah eine Karte den neu angelegten, leeren Zustand-Helfer und wurde dann abgehängt (andere Ansicht), lief ihre Frist weiter, und sie überschrieb nach gut 30 Sekunden mit 80/80, was ein anderes Gerät inzwischen hineingeschrieben hatte. Abgehängt laufen die Fristen nicht mehr; beim Einhängen liest die Karte den Helfer neu.
- **Seite lädt, bevor die Helfer da sind** (Neustart von Home Assistant): Was man in dieser Zeit streichelte oder verschenkte, fiel nach 15 Sekunden aus dem Tagesplan, während der Zustand es behielt. Ein in dieser Zeit verschenktes Päckchen wurde belohnt und lag danach wieder im Vorrat. Änderungen bleiben jetzt offen, bis der eingerichtete Helfer da ist, und gehen dann auf seinen Stand. Grenze: Ist der Plan im Browser veraltet (dort liegt er nur, wenn die Karte schon einmal ohne Helfer geplant hat), kann es weiter einmal eine Belohnung ohne Päckchen geben.
- **Geräteuhr geht grob falsch:** Bis zur ersten Zeitprobe können Minuten vergehen; wer vorher fütterte, stempelte Zustand und Pika-Tag mit der Geräteuhr, für alle Geräte. Beim ersten Stand von Home Assistant dient jetzt der jüngste Zeitstempel aller Zustände als grobe Probe: Geht die Geräteuhr nach, wird sie gleich gestellt; geht sie vor, ab zehn Minuten. Grenze: Hat Home Assistant selbst seit über zehn Minuten nichts gemeldet, wird eine richtige Uhr bis zur ersten echten Probe um diese Zeit zurückgestellt.
- **Leeres Feld bei den Päckchen:** Ein leeres Feld „unter 50 % seit“ im Tagesplan wurde zu „NaN“ und beim nächsten Lesen zu 1970. Es gilt jetzt als „nicht gesetzt“.
- **Tagebuch nach einer Neueinrichtung:** Am ersten Tag stand ein Päckchen im Tagebuch, das es nie gab.
- **Neueres Format im Zustand-Helfer:** Bis 0.49.3 hielt die Karte jeden Text mit mehr als sieben Feldern für Unsinn und überschrieb ihn mit Startwerten. Mehr als sieben Zahlenfelder gelten jetzt als Format einer neueren Karte: Dieses Gerät liest die ersten sieben, schreibt den Zustand nicht mehr und warnt einmal in der Konsole („bitte neu laden“). Was dort gefüttert wird, zählt nur auf diesem Gerät, bis der Helfer wieder das eigene Format hat. Das schützt künftige Versionen; 0.49.3 und älter überschreiben weiter.

**Für Entwickler**

- **Verlorenes Schreiben:** Gilt ein Schreiben als verloren, während der Stand mit einem späteren schon unterwegs ist, hängt die Eingabe ab jetzt an diesem (sie galt sonst als erledigt, und ein fremder Stand konnte sie überschreiben). Fund aus dem Review.
- `src/logik/zustand.js`: `feldKey`, `feldNeuer`, `feldZeit`, `FELD_VORAUS` (15 Min), `HEIL` (Notbremse: 20 in 5 Min), `ECHO_SPIEL`, `statsNeuer`, `CLOCK_COARSE`; `parseStats` liest von mehr als sieben Zahlenfeldern die ersten sieben. `src/karte/zustand.js`: `_statsMerge(parsed, erst)` je Feld, `_feldSeen`/`_feldMerk`, `_echoVor`, Notbremse und `_statsNewer` in `_saveNow`; ein gesendetes Schreiben trägt `fk` (seine Paare), `ha` und `haOk` (wann HA es etwa ausgeführt hat).
- `test/welt.mjs`: `PIKA_BUNDLE` (anderes Bündel), `haVersatz` (Uhr von HA gegen die der Geräte).
- **Tests:** `test/zustand-abgleich.test.mjs` (29); mit `PIKA_BUNDLE=<Datei>` gegen 0.49.3 sind 22 davon rot. Ein Test in `test/kern.test.mjs` hielt den weitergetragenen Gewinn fest und ist umgeschrieben. Der Zufallstest in `test/wiederverbinden.test.mjs` fragte an zwei Stellen die Methode `_away` statt des Zustands ab (immer wahr). 641 Tests.
- **Geprüft:** der echte Verlauf beider Helfer vom 2. bis 10. Dezember (235 und 892 Zeilen: kein Rücksprung, kein Hin und Her; aber auch kein Augenblick mit zwei Geräten, und die Werte stehen fast immer bei 100, wo Doppeltes nicht auffiele), die Messung oben mit 500 Sitzungen je Laufzeit (0.49.3: 200), die Vorschau mit zwei Karten an denselben Helfern und allen 354 Knöpfen ohne Fehler, ein unabhängiges Review des Diffs (ein Fund an der Speicherlogik, zwei am Format-Schutz, alle eingearbeitet). Auf den Tablets nicht gemessen.
- **Offen aus dem Review:** Führt Home Assistant ein Schreiben aus und reißt die Verbindung, bevor Antwort und Bestätigung da sind, und baut ein anderes Gerät inzwischen darauf auf, zählt die Eingabe nach dem Wiederverbinden doppelt (wie bis 0.49.3). An den gemerkten Paaren ließe sich das erkennen; das rührt an die Regel für verpasste Bestätigungen (`_sentSettle`) und ist nicht angefasst. Bevor die erste Zeitprobe da ist, kann eine Wiederherstellung des eigenen Textes als gleiche Eingabe eines anderen Geräts gelten, wenn die Geräteuhr vorgeht.

## 0.49.3 (2026-12-10)

Zweiter Teil der Korrekturen aus dem Audit: Safari, Fensterkontakte, Feinschliff. Am Format von Tagesplan und Zustand ändert sich nichts.

**Safari (iPhone, iPad)**

- **Hintere Spur am Tag:** Der Hauch Dunst (heller, weniger satt) lag als Filter auf der inneren Hülle von Pika, Maus, Frosch und Schnecke, deren Box nur so groß ist wie die Grafik. Was darüber hinaus malt, schneidet Safari an einem Filter ab: beim Pika das Ohr beim Putzen (3–5 px), der Schwanz der Maus (4 px), das gestreckte Bein des Froschs (7 px). Der Dunst des Pikas steckt jetzt wie das Nachtlicht in den Fellfarben und am Zubehör, ganz ohne Filter auf der Hülle; bei Maus, Frosch und Schnecke liegt er auf der äußeren Hülle mit Rand, dort, wo schon das Licht der Dämmerung liegt. Der Rand von Maus, Frosch und Schnecke wächst jetzt mit der Karte (Frosch und Schnecke mindestens 11 px statt fester 8 px: Das Froschbein reichte auch in der Dämmerung 2 px hinaus, auf höheren Karten mehr). Aussehen unverändert. Der Freund ist nicht angefasst: Bei ihm ragen am Tag hinten höchstens 3 px über die gefilterte Hülle (Rufus’ Ohr).
- **Maibaum:** Die Bänder wehen bis 34 px über die Box des Baums hinaus (drei Viertel ihrer Länge); im Licht von Dämmerung, Nacht und bedecktem Himmel schnitte Safari sie ab. Das `<svg>` hat jetzt einen Rand wie Erdhügel und Drachen, auch für den Fuß des Stamms. Der Baum steht, wo er stand.
- Gemessen ist der Überstand in Chromium mit `buehneUeberstand` (vorher gemeldet, jetzt in allen Läufen leer; die Messung zählt auch unsichtbare Formen mit und meldet darum eher zu viel). Ob Safari wirklich abschnitt, hat niemand gesehen.

**Behoben**

- **Fensterkontakt fällt aus:** War ein Fenster offen und sein Kontakt länger als 20 Sekunden nicht erreichbar (Neustart von Home Assistant, Funkloch), ging das Fenster am Bau zu. Kam der Kontakt zurück, galt das Fenster als frisch geöffnet: Der Pika hoppelte noch einmal hin, schwang es auf und sagte „frische Luft!“. Ein Kontakt, der offen war und ausfällt, gilt jetzt 15 Minuten weiter als offen (wie der Saugroboter), das Fähnchen nennt ihn weiter; kommt er zurück, ist es dasselbe Lüften. Bleibt er länger weg, geht das Fenster zu. Ein Kontakt, der zu war, wird durch einen Ausfall nicht offen. Grenze: Ein Gerät, das während des Ausfalls lädt, zeigt „zu“, bis der Kontakt wiederkommt.
- **Haustür:** Stand die Tür offen und kam ihr Kontakt nach einem Ausfall zurück, sagte er noch einmal „Hallo?“. Als Öffnen zählt jetzt nur der Wechsel von „zu“ nach „auf“.
- **Nachts zurück aufs Dashboard:** Wechselte man abends die Ansicht und kam nach der Schlafenszeit zurück, stand er noch da, wo er abends war, gähnte und lief erst dann ins Bett. Nach mehr als 30 Sekunden Trennung liegt er jetzt gleich im Bett, wie nach langem Wegsehen; war das Tablet beim Zurückkommen dunkel, liegt er im Bett, sobald man hinsieht. Wartet frischer Kaffee, bleibt er auf (er wäre sonst ins Bett gesetzt und sofort wieder geweckt worden, das galt bisher auch nach langem Wegsehen).
- **Urlaub:** „Ich bin bei Pino seit Dienstag, 09:30 Uhr“ las sich eine Woche später wie „seit heute“. Ab dem siebten Tag steht das Datum da („seit 22. Dezember, 09:30 Uhr“).
- **Tipp auf eine Blüte:** Auf schmalen Karten steht das Vogelhäuschen hinter dem Blumenstreifen; ein Tipp auf die obere Hälfte einer Blüte davor traf das Häuschen („riesel!“ statt Blütenstaub). Blumen stehen jetzt in derselben Rangfolge wie Wollknäuel, Windrad und die Schätze aus Album 2: Was vorn liegt, bekommt den Tipp.
- **Vogelhäuschen bei neuer Kartengröße:** Drehte man das iPad oder fuhr die Seitenleiste ein, während die Vögel da waren, rückte das Häuschen mit dem Stein, und die Vögel saßen bis zum Ende der Aktion an den alten Stellen in der Luft. Die Aktion bricht jetzt ab wie bei Radio und Schlitten.
- **Saugroboter aus den Einstellungen entfernt:** Er fuhr noch 15 Minuten weiter, weil das wie ein Ausfall zählte. Jetzt ist er sofort weg.
- **Speicher:** Die Liste gefressenen Futters wuchs, solange die Seite offen war (ein Eintrag je Futter); sie vergisst jetzt, was älter als ein Tag ist.

**Für Entwickler**

- `winLage` liefert zusätzlich `ids` (offene Kontakte) und `hold` (ausgefallene, die noch als offen gelten: id → seit wann); `WIN.dead` ist die Frist.
- `FEST_MAI.rand`, `_a2FeederWH` (Kartengröße zu Beginn der Aktion), `--mr`/`--cr` (Rand von `.mw`/`.cw`).
- **Tests:** `test/audit-2026-12b.test.mjs` (29); mit `PIKA_BUNDLE=<Datei>` gegen 0.49.2 sind 27 davon rot, 69 gezielte Rückbauten werden alle gefangen. Der alte Test zu `winLage` in `test/pika.test.mjs` vergleicht nur noch den Kern der Lage. 612 Tests.
- **Geprüft:** Überstand alt gegen neu im Headless-Chromium, Bildvergleich der hinteren Spur und des Maibaums (gleich), alle 354 Knöpfe der Vorschau ohne Fehler, ein unabhängiges Review des Diffs. Safari und die Tablets nicht gemessen.
- **Offen aus dem Review:** In Safari wirken Filter auf Gruppen innerhalb eines SVG womöglich gar nicht (WebKit-Bug 246106): Dann blieben Schal, Hüte und Tasse nachts und im Bau ungedimmt, und hinten am Tag ohne Dunst. Nicht geprüft.

## 0.49.2 (2026-12-10)

Kleine Korrekturen aus dem Audit vom 2. Dezember. Am Format von Tagesplan und Zustand ändert sich nichts.

**Behoben**

- **Sprung zum Stein:** Tippte man ihn an (oder fiel Futter), während er auf der hinteren Spur lief oder gerade die Spur wechselte, sprang er in einem Satz quer über die Wiese an den Fuß des Aussichtssteins und reagierte erst dort (seit die Tiefe Standard ist, 0.44.0). Beim Anhalten blieb eine Resthöhe stehen, auf der hinteren Spur ein Rundungsrest von 3 × 10⁻¹⁵ px, und jede Höhe über null galt als „steht auf dem Stein“. Jetzt bleibt er stehen, wo er ist.
- **Vogelhäuschen an Neujahr und Ostern:** Es verschwand am 1. Januar (Karten bis 600 px) und über Ostern (alle Breiten), weil die verstreuten Raketenstäbe und Ostereier als Festdeko an seinem Platz zählten. Sie zählen dort nicht mehr, wie schon beim Haus-Boten und bei der Garderobe. Ebenso die Laterne am Bau.
- **„Frohes Neues!“:** Wach in der Stunde nach Mitternacht sagte er es bei jedem Blick aufs Feuerwerk wieder, bis zu Dutzende Male. Jetzt nur beim ersten Zuschauen im neuen Jahr (zu Beginn und höchstens noch einmal mittendrin), danach staunt er nur noch.
- **Sprechblase am Rand:** Sagte er am Rand der Karte etwas und lief gleich los, stand die Blase die ersten Schritte bis zu 43 px über den Rand hinaus und war dort abgeschnitten (etwa „tschüss, Rufus!“). Sie wird jetzt so eingepasst, dass sie am Start und am Ziel im Bild ist; reicht der Platz dafür nicht, zählt, wo er gerade ist, und am Ziel wird neu eingepasst (nach dem Laufen, nach einem Sprung, nach der Fahrt auf dem Saugroboter). Gilt auch für die Blase des Freunds.
- **„plopp!“:** Der Schriftzug am abgeschossenen Ballon war oben abgeschnitten (5–7 px). Kleine Schriftzüge setzen jetzt nie höher an, als sie Platz haben.
- **Saugroboter nach dem Wiederkommen:** Kam man auf das Dashboard zurück, während der Sauger lief, stand der Roboter am Rand, bis sich sein Zustand änderte. Er fährt jetzt gleich wieder.
- **Pflücken:** Blumen, die von Anfang an auf der Wiese standen, verschwanden beim Pflücken oft ohne die kleine Bewegung (ihr Versatz fürs Schaukeln galt auch dafür).

**Leistung und Speicher**

- **Nachgewachsene Blumen:** Sobald eine Blume nachgewachsen war, rechnete der Browser ihr Schaukeln in jedem Bild im Hauptthread statt im Compositor, den ganzen Tag (die abgelaufene Wachs-Animation stand weiter neben dem Schaukeln in der Liste). Gemessen im Headless-Chromium bei stehendem Pika: 60 Stil-Berechnungen je Sekunde, jetzt 10–25 wie mit den Blumen von Anfang an. Auf den Tablets nicht gemessen.
- **Seifenblasen:** Jede geplatzte Blase blieb samt Tipp-Listener im Speicher, bis die Seite neu lud (eine angehaltene Animation hält ihr Element fest).
- **Nach dem Wechsel des Dashboards:** Wurde die Karte mitten im Mitfahren auf dem Saugroboter abgehängt, stellte sich dessen Fahr-Zeitgeber an der abgehängten Karte alle paar Sekunden neu, bis die Seite neu lud. Die Zeitgeber fürs Welken des Blumengeschenks (bis 12 Min) und der Gold-Teilchen (Glühwürmchen bis 6 Min) werden beim Abhängen gelöscht und beim Wiederkommen neu gestellt; legt er die Blüte erst im Augenblick des Abhängens hin, stellt die abgehängte Karte keinen mehr.

**Geprüft, nicht geändert**

- **Schlitten neben Baum und Stiefel:** Im Audit als Verdacht notiert (die Schneewehe überlappt auf schmalen Karten die Box der Festdeko). Im Bild steht die Deko sauber vor dem Fuß der Wehe, der Schlitten läuft dahinter aus.
- **Rückblick am Monatsersten:** Der Kalender zeigt dann den neuen Monat mit dem umrandeten Heute, der jüngste Tag steht darunter. Das ist so gewollt (Test in `test/rueckblick.test.mjs`).

**Für Entwickler**

- `_bubbleFit(el, cx, w0, s, cx2)`: `cx2` ist, wo die Hülle gerade ist (`_liveX()` bzw. `_frLive(fr).x`); ohne `cx2` rechnet es wie bisher.
- `GROW_SHIFT` in `src/karte/wiese.js`: −77,8 s sind 1,4 s minus 79,2 s, also 11 ganze Hin-und-Her des ruhigen und 36 des windigen Schaukelns. Wer die Dauern von `sway` oder `sway-wind` ändert, muss ihn nachrechnen (ein Test liest sie aus dem Stil). Die Klasse `grow` nur abzunehmen reicht nicht: Der teure Zustand bleibt, bis sich die Zeiten des Schaukelns ändern. Eine positive Verzögerung allein kostet nichts.
- **Tests:** `test/audit-2026-12.test.mjs` (29) hält die Korrekturen fest; mit `PIKA_BUNDLE=<Datei>` läuft sie gegen ein anderes gebautes Bündel, gegen 0.49.1 sind 27 davon rot. Ohne eigenen Test: das Nachpassen der Blase nach der Fahrt auf dem Saugroboter und nach dem Weg in den Urlaub. 583 Tests.
- **Geprüft:** im Headless-Chromium gegen 0.49.1 nachgemessen (Sprung zum Stein in 3 von 8 Abbrüchen, jetzt 0; Blase bis 43 px deckend außerhalb, jetzt 0; 400 Seifenblasen: 800 Knoten Zuwachs, jetzt 0), alle 354 Knöpfe der Vorschau ohne Fehler, ein unabhängiges Review des Diffs. Safari und die Tablets nicht gemessen.

## 0.49.1 (2026-11-29)

**Geändert**

- **Vogelhäuschen auf schmalen Karten:** Es steht jetzt auch dort dauerhaft am linken Fuß des Steins (bis 0.49.0 nur mit 1,5 Pika-Breiten Wiese zwischen Vorrat und Stein, bei 248 px Höhe also erst ab etwa 560 px Breite; schmaler holte er es nur für seinen Moment heraus). Reicht die Wiese nicht, damit er links davon mit Abstand zuschaut, schaut er von rechts zu, vor dem Stein, und füllt von dort auch nach; das Häuschen rückt dafür, wenn nötig, ein Stück zum Vorrat hin. Bis 0.49.0 stellte er sich auf schmalen Karten genau davor, während die Vögel kamen. Festdeko vor dem Stein (Kürbis, Nikolausstiefel, Weihnachtsbaum) hat weiter Vorrang, ebenso die Schneewehe des Schlittens.

**Behoben**

- **Auspacken in Safari:** In Dämmerung und Nacht schnitt Safari auf iPhone und iPad Schleife und Deckel ab, sobald sie beim Auspacken wegflogen (bis 10 px über die Box des Päckchens, bei jedem Päckchen, schon lange). Das `<svg>` des Päckchens bekommt einen Rand wie Erdhügel und Drachen (`.gpar svg` in `src/stil/paeckchen.js`); das Päckchen bleibt, wo es war.
- **Geprüft:** Alle 34 Album-2-Knöpfe in der Dämmerung durchgemessen (`buehneUeberstand`, beide Kartengrößen): Keine Album-2-Grafik ragt über ihre Box. Das Wegfliegen in 25-ms-Schritten angehalten: mit Rand 0 px, ohne Rand bis 10 px oben und 8 px rechts.

## 0.49.0 (2026-11-23)

Aufräumen in Album 2: Was die acht Schätze bisher je für sich gleich machten, steht jetzt einmal in `src/karte/album2.js`. Das Verhalten bleibt, bis auf einen behobenen Fehler bei der Laterne. Am Format von Tagesplan und Zustand ändert sich nichts.

**Behoben**

- **Laterne:** Wechselte man das Dashboard, während er mit Schlitten oder Vogelhäuschen beschäftigt war und die Laterne am Boden brannte, blieb ihr Lichtschein ohne Laterne in der Szene liegen, jedes Mal einer mehr (schon bis 0.48.1).

**Für Entwickler**

- **Gerüst der Aktionen:** `_a2Gate(key, o, R, min)` prüft Stufe und Wetter (außer bei Vorschau-Knöpfen und nach dem Auspacken) und sagt, ob es golden wird; `_a2Busy(key, body, end)` setzt den Merker `_a2<Key>Busy` und ruft danach `_a2<Key>End(true)` (oder `end`).
- **Ende einer Aktion:** `_a2Held` (läuft die eigene Aktion noch, räumt sie selbst auf), `_a2Clear` (Zustand, Zeitgeber, Teilchen, Takt weg) und `_a2Out` (ausblenden, dann weg). Die Reihenfolge, in der jeder Schatz seine Klassen, sein Getragenes und seine Stücke abnimmt, bleibt in seiner Datei.
- **Kleine Helfer:** `_a2Fx` (Teilchen), `_a2Duck` (kurz ducken), `_a2Frames`/`_a2Drive` (Takt von Schlitten und Trampolin), `_a2BirdEl`/`_a2BirdIn`/`_a2BirdOut` (die Vögel von Vogelhäuschen und Radio), `_a2Mon` (Monat, auch auf der Südhalbkugel) und `_a2Raw` (Wetter der Entität, in der Vorschau das eingestellte).
- Hooks, Aktionsnamen und Felder bleiben, wie sie waren. Netto gut 75 Zeilen weniger.
- **Geprüft:** Vor und nach dem Umbau dasselbe Raster (224 532 Kombinationen aus Stufe, Wetter, Wind, Temperatur, Tageszeit, Monat und Halbkugel für Wahl und Wetterprüfung; 30 744 Abläufe aller 16 Aktionen, des Auspackens und des Abendrituals, mit Abbruch, Dashboard-Wechsel, Tipp und Größenänderung an jeder Wartestelle): byte-gleich. 553 Tests, neu einer in `test/album2-laterne.test.mjs`.

## 0.48.1 (2026-11-23)

Nachbesserung aus dem Abschluss-Audit von Album 2: Beim gleichzeitigen Wiederverbinden geht kein Päckchen mehr verloren, die acht Schätze nehmen in der Szene Rücksicht und kommen seltener, und im Abendritual pustet er die Laterne aus. Am Format von Tagesplan und Zustand ändert sich nichts.

**Speicher**

- **Wiederverbinden:** Verbanden sich zwei Geräte im selben Augenblick wieder (etwa nach einem Neustart von HA), konnte ein Päckchen, das eines davon ohne Verbindung verschenkt und ausgepackt hatte, dauerhaft aus dem Tagesplan fallen; schenkte es danach noch einmal, kam dasselbe Päckchen ein zweites Mal, mit noch einmal Glück. Eigene, schon bestätigte Änderungen kommen jetzt 15 Sekunden ab ihrer Bestätigung (statt ab ihrem Entstehen) noch einmal auf einen fremden Stand, höchstens bis 30 Minuten nach ihrem Entstehen.
- **Neuere Version im Helfer:** Ein Gerät, das den Tagesplan einer neueren Version findet und ihn darum nicht mehr schreibt, verdient, verschenkt und belohnt keine Päckchen mehr; bis 0.48.0 konnte es Päckchen „verschenken“, die nur auf ihm galten, mit echtem Satt und Glück. Der Knopf ist blass wie im Urlaub, im Tagebuch unter Schätze steht „bitte neu laden“.
- **Zu kurzer Helfer:** Ist die max. Länge des Helfers kleiner als 180, warnt die Karte nicht mehr fälschlich vor dem „Format einer neueren Karte“, sobald der Plan sieben oder acht Abschnitte hat (Urlaub, Album 2); ein beendeter Urlaub blieb dann im Plan stehen. Die Päckchen gehen auf so einem Gerät weiter.
- **Helfergröße:** Ohne Verlauf wird ein Plan mit vollem Album 2 bis 184 Zeichen lang. Die README empfiehlt darum für den Tagesplan mindestens etwa 185 Zeichen (besser wie bisher 255); die Untergrenze von 180 bleibt, damit ein Helfer, der bis 0.45 reichte, weiter gelesen wird.
- **Album 1 ganz golden:** Feier und Tagebuch sagen jetzt „Album 1 ganz golden!“ bzw. „Mein erstes Album ist ganz golden“ statt „Alles golden!“ und „alle meine Schätze“: Wenn Album 1 golden ist, läuft Album 2 schon. Fällt ein Meilenstein auf dasselbe Päckchen, stehen beide im Tagebuch (bis 0.48.0 ging der Meilenstein darin unter).
- **Schätze:** „golden!“, „beide Alben golden!“ und ob Album 2 schon zu sehen ist, richten sich nach den ausgepackten Stufen; was noch am Ballon hängt, zählt noch nicht. Album 1 hat eine Überschrift, sobald Album 2 darunter steht.
- **Bekannte Grenzen:** Verschenken zwei Geräte ohne Verbindung aus demselben Vorrat, bleibt beim Zusammenführen nur eines der beiden Päckchen (die Vorräte werden nicht zusammengezählt). Verschenken zwei Geräte in derselben Sekunde und würfeln dabei dieselbe Kennung (1 zu 36), belohnen ausnahmsweise beide.

**Rücksicht in der Szene**

- **Platz am Boden:** Kamera, Radio, Picknickdecke und Planschbecken stellen sich nicht mehr über Windrad, abgestellte Laterne, Festdeko, Geräte des Haus-Boten oder andere Schätze, vor das Vogelhäuschen auf der hinteren Reihe nur, wenn sonst nirgends Platz ist. Auf schmalen Karten liegt das Becken rechts vom Windrad, das Trampolin rückt bis vor den Stein. Findet sich auch so kein Platz, bietet er die Aktion nicht an (das gilt auch fürs Trampolin).
- **Tippen:** Liegen zwei Dinge am Boden übereinander, bekommt den Tipp, was vorn liegt; bis 0.48.0 gewannen Wollknäuel und Windrad immer, ein Tipp auf den Beckenrand drehte das Windrad dahinter. Die Tippflächen der Schätze aus Album 2 folgen ihrer Zeichnung (bis 0.48.0 die ganze Box: Ein Tipp rechts neben den Pfahl des Vogelhäuschens traf das Häuschen statt des Steins), auch am vorderen Rand des Beckens und am vorderen Bogen des Trampolins; was gerade ausblendet, nimmt keinen Tipp an.
- **Der Freund geht beiseite:** Steht er im Weg, hoppelt er beiseite, bevor Schlitten, Radio, Vogelhäuschen, Kamera, Trampolin oder Becken drankommen, und bleibt bis zum Ende der Aktion draußen (beim Selfie und beim Picknick stellt die Aktion ihn selbst hin). Ist er gerade beschäftigt, kommt er erst oder geht er schon, bietet der Pika diese sechs nicht an.
- **Vogelhäuschen bei Schnee:** Liegt Schnee und ist der Schlitten da, steht es links neben dem Fuß der Schneewehe statt darin; ist dort kein Platz, blendet es aus, solange die Wehe liegt.
- **Schlitten nach dem Auspacken:** Der vorgeführte Schlitten parkt nicht mehr vor der Tür des Baus, der Laterne oder anderem am Boden; steht der Pika selbst davor, geht er erst ein Stück.
- **Trampolin:** Er springt nicht mehr in die Statusleiste hinein (auf schmalen Karten tauchte er hinter ihr durch).
- **Wetterumschwung:** Setzt mitten im Picknick, beim Radio oder auf dem Trampolin Regen, Schneefall, Starkregen, Hagel oder Gewitter ein, hört er auf. Beim Planschen erst bei Schneefall, Starkregen, Hagel oder Gewitter (im Regen planscht er ja auch). War das Wetter schon beim Aufbau so (Vorschau-Knopf, Auspacken), bleibt es dabei.

**Gleichgewicht**

- **Seltener:** Bis 0.48.0 nahmen die Schätze aus Album 2 an trockenen Tagen im Dauerlauf 35–50 % der freien Zeit ein, weil ihr Gewicht ihre Dauer nicht mitzählte (Becken, Picknick und Radio dauern 30–50 s, Herumhoppeln und Schauen 2–3 s). Jetzt zählt ihr Gewicht nur noch mal 36 s durch ihre typische Dauer (höchstens wie bisher), jeder Schatz pausiert nach jedem Mal, das er sich selbst ausgesucht hat, 6 Minuten (jedes Gerät für sich; Vorschau-Knöpfe und Auspacken zählen nicht), und er fängt keinen an, der bis zur nächsten Beschäftigung aus dem Tagesplan nicht fertig wäre (Dauer und 5 s Spielraum; sonst begann die Beschäftigung dort 25–40 s später als auf den anderen Geräten, eine kleine fiel aus). In der Simulation sind es so an trockenen Tagen 9–13 % der freien Zeit, Album 1 behält etwa 30 %.

**Laterne im Abendritual**

- **Auspusten:** Brennt die Laterne noch (am Bau oder wo er sie abgestellt hat), geht er im Abendritual nach der Mütze zu ihr, „pff…“, die Flamme schrumpft und erlischt, ein Rauchfaden steigt auf; dann geht das Ritual weiter wie bisher. Füttern und Streicheln brechen ab wie das Ritual, dann brennt sie weiter, bis er schläft. Mit „Bewegung reduzieren“ ohne Laufen, die Flamme blendet aus, der Rauch blendet am Platz ein und aus. Während er pustet, nimmt sie keinen Tipp an.

**Kleinigkeiten**

- **Schal:** Der Winterschal liegt hinter allem, was der Pika im Maul trägt (Radio, Laterne, Kamera, Bündel, Becken, Seil, Futter); Pinos Halstuch bleibt darunter.
- **Radio:** Nachts kommt kein Vögelchen auf den Henkel, auch nicht über die Vorschau.
- **Größer:** Die Glühwürmchen der goldenen Laterne und die Schmetterlinge auf der Picknickdecke sind anderthalbmal so groß.
- **Sparsamer:** Schlitten und Trampolin rechnen nur noch Bild für Bild, solange sich etwas bewegt; die Nase für das Seil des Schlittens wird je Bild einmal gelesen.
- **Abräumen:** Wechselt man das Dashboard, räumt auch das Radio vollständig ab (seine Klassen und der Takt am Pika blieben bis 0.48.0 bis zum Ende der nächsten Aktion stehen). Toter Code der Vorschau ist entfernt (`_dbgGimpel`, `_a2CameraDbgMotif`, die Klasse `a2still`).
- **Vorschau:** Der Inhalt eines Päckchens richtet sich nach dem eingestellten Monat, wie die Schätze.
- **README:** Mit „Sturm“ meinten die Tabelle von Album 2 und dieser Verlauf bei 0.46 Starkregen, Hagel und Gewitter; die README nennt jetzt die Bedingungen selbst und den Wind mit Zahl (ab 40 km/h; dem Radio macht Wind nichts). Die Laterne brennt nach dem Abstellen höchstens 4 Minuten, nach einem Tipp höchstens 4 Minuten ab dem Tipp. Ein voller Tagesplan mit vollem Album 2 belegt rund 240 der 255 Zeichen (bisher stand dort 232).
- **Für Entwickler:** Neue Hooks `_a2<Key>Bed` (Abendritual) und `_a2<Key>Parts` (weitere Stücke der Tippfläche), Helfer `_a2Free`, `_a2Room` und `_a2FrAside` in `src/karte/album2.js`, `worldFront` in `src/logik/interaktion.js`.

**Tests**

- Neu: `test/wiederverbinden.test.mjs` (6 Tests), `test/neuere-version.test.mjs` (2), `test/alles-golden.test.mjs` (4), `test/geleert-wiederverbinden.test.mjs` (3, ein von Hand geleerter Helfer bekommt nach dem Wiederverbinden nichts Altes zurück), `test/album2-planschbecken-windrad.test.mjs` (2, auf schmalen Karten findet das Becken seinen Platz rechts vom Windrad). Dazu neue in `test/album2-vogelhaus.test.mjs` (jetzt 11), `test/album2-laterne.test.mjs` (13), `test/album2-schlitten.test.mjs` (17), `test/album2-kamera.test.mjs` (16), `test/album2-radio.test.mjs` (15), `test/album2-trampolin.test.mjs` (16), `test/album2-picknick.test.mjs` (14), `test/album2-planschbecken.test.mjs` (15) und `test/schal.test.mjs` (6). 552 Tests.

## 0.48.0 (2026-11-23)

Die letzten beiden Schätze für das zweite Album: Picknickdecke und Planschbecken. Damit sind alle acht gebaut.

- **Picknickdecke:** rot-weiß kariert, mit einem kleinen Weidenkorb. Ist es bei Tag sonnig oder heiter (Wetterlage `sunny`, `partlycloudy` oder `clear`), mindestens 15 °C warm und weht der Wind schwächer als 30 km/h, holt er ab und zu das Bündel aus dem Bau, trägt es am Henkel auf die Wiese, rollt die Decke aus und stellt den Korb darauf. Er setzt sich, knabbert Löwenzahn oder Klee aus dem Korb und schaut mit geschlossenen Augen in die Sonne; danach rollt er die Decke wieder auf und bringt alles zurück in den Bau. Nicht in der Dämmerung und nachts, nicht bei Regen, Schneefall, liegendem Schnee, Nebel, Hagel oder Gewitter. Meldet die Wetter-Entität keine Wetterlage oder keine Temperatur, entscheidet an ihrer Stelle der Monat (April bis September). Ist gerade ein Freund da, ruft er ihn („komm, Rufus!“), der setzt sich mit auf die Decke und knabbert mit; mit Besuch holt er die Decke öfter. **Trick:** Teilen. Er holt ein Leckerli der Jahreszeit aus dem Korb (Erdbeere von April bis Juni, Himbeeren von Juli bis September, sonst Apfelschnitz) und gibt es dem Freund, „und eins für mich!“. Ist kein Freund da, aber sitzt ein Vogel oder schaut die Maus heraus, wirft er ihm ein Stück hinüber; sonst legt er eins für später neben den Korb und packt es zum Schluss wieder ein. Mit Freund oft, mit Vogel oder Maus manchmal, allein selten. Satt macht das nicht, es ist nur ein Bild. **Gold:** Schmetterlinge flattern heran und setzen sich auf die Ecken der Decke und den Henkel (höchstens alle 2 Minuten, dann bei 3 von 5 Picknicks). **Tipp:** auf Decke oder Korb, solange sie liegt: Der Deckel hebt sich, Krümel hüpfen heraus („krümel!“). Nach dem Auspacken gibt es gleich ein kurzes Picknick neben ihm (Stufe 2: Teilen, Stufe 3 mit Schmetterlingen), dafür reichen auch Wolken, Wind oder Dämmerung. Außerhalb von April bis September, unter 15 °C, bei Regen, Schnee, Hagel, Gewitter oder nachts zeigt er nur das Bündel und vertröstet („brr, noch zu kalt!“, „im Sommer gibt’s Picknick!“); tippt man es an, hüpft es („im Sommer!“).
- **Planschbecken:** klein, aufblasbar, blau mit weißem Rand. An heißen Tagen ab 25 °C holt er es bei Tag zusammengelegt aus dem Bau, legt es auf die Wiese, bläst es mit drei Pustern auf und füllt es mit der Gießkanne aus Album 1, wenn sie in der Szene steht (sonst ist es gleich voll). Dann hüpft er hinein und planscht, Tropfen spritzen, Ringe laufen übers Wasser; danach hüpft er heraus, tropft, schüttelt sich, lässt Wasser und Luft heraus und trägt es zurück in den Bau. Ab 30 °C öfter. Bei Regen planscht er auch, nur seltener (das Blatt legt er dafür weg); nicht bei Starkregen, Gewitter oder Hagel, nicht bei Schneefall oder liegendem Schnee, nicht bei Wind ab 40 km/h, nicht in der Dämmerung und nachts. Es zählt die Temperatur aus der Wetter-Entität (wie bei der Sonnenbrille); meldet sie keine, holt er es nie. Der Monat zählt dabei nicht, ein heißer Tag im Mai ist auch Planschwetter. **Trick:** Arschbombe. Er klettert auf den Rand, wackelt, zählt „eins… zwei… …drei!“ und springt zusammengerollt hinein: PLATSCH, das Wasser schwappt. **Gold:** Eine goldene Gummiente schwimmt mit, er bestaunt sie (höchstens alle 5 Minuten, dann bei 3 von 5 Malen). **Tipp:** ins Becken, solange es aufgeblasen und gefüllt dasteht: Das Wasser kräuselt sich, ein paar Tropfen spritzen („plitsch!“). Nach dem Auspacken planscht er bei Planschwetter gleich kurz (Stufe 2: Arschbombe, Stufe 3 mit Ente). Sonst kommt das Becken voll neben ihn, er tippt mit der Pfote hinein und vertröstet: Sind es mindestens 25 °C, passen aber Wetter oder Tageszeit nicht, auf bald; unter 25 °C von Juni bis August auf einen heißen Tag („ab 25 Grad!“), sonst auf den Sommer. Golden schwimmt die Ente dabei schon („die Ente darf!“).
- **Bewegung reduzieren:** Decke und Korb blenden neben ihm ein und aus, statt dass er sie holt und ausrollt; Schmetterlinge und das hinübergeworfene Stück blenden am Platz ein, die Flügel ruhen. Das Planschbecken blendet neben ihm ein (kein Holen, kein Aufblasen), er geht ruhig hinein und setzt sich, nur ein Ring läuft über das Wasser; keine Sprünge, keine Spritzer, kein Schütteln, die Ente treibt nicht. Statt der Arschbombe gibt es eine sanfte („platsch… ganz leise!“).
- **Jahreszeit:** Aus Päckchen kommt die Picknickdecke bevorzugt von April bis September, das Planschbecken von Juni bis August (Monat des Geräts, das schenkt, auf der Südhalbkugel versetzt). Ist auf der Stufe kein Schatz der Jahreszeit mehr übrig, kommen sie auch zu anderen Monaten.
- **Acht von acht:** Album 2 ist damit vollständig. „Album 2 ganz golden!“ lässt sich jetzt erreichen. Normale Päckchen bringen wieder nur Leckerli, sobald jeder Schatz in beiden Alben seinen Trick hat, goldene, sobald beide Alben ganz golden sind.
- **Wie bisher:** Nach dem Auspacken führt er vor, was neu ist. Was die beiden in der Szene tun, auch das Gold, zeigt jedes Gerät für sich; am Tagesplan und am Zustand ändert sich nichts. Unter Entdeckungen (Meine Welt) haben sie je eine Zeile („Picknickkorb“, „Planschbecken“), sobald sie ausgepackt sind.
- **Ältere Geräte:** Eine Karte 0.47 liest Picknickdecke und Planschbecken im Plan mit (das Format ist dasselbe), zeigt sie aber nur mit dem Platzhalterbild und spielt nicht damit; aus ihren eigenen Päckchen kommen die beiden nicht. Darum nach dem Update alle Geräte neu laden.
- **Vorschau:** In der Leiste „Album 2“ (Zeile Päckchen) kommen „Picknickdecke schenken“ und „Planschbecken schenken“ dazu, dazu „Picknick“, „Teilen“, „Schmetterlinge (golden)“, „Teilen (golden)“, „Planschen“, „Arschbombe“ und „Gummiente (golden)“. Sie gehen bei jedem Wetter; ist ein Freund da, kommt er mit auf die Decke.
- **Erst sauber machen:** Liegt ein Häufchen, holt er weder Decke noch Becken (sie lägen darunter). Ändert sich nur die Höhe der Karte, brechen beide ab wie die anderen Schätze.
- **Tests:** `test/album2-picknick.test.mjs` (11 Tests), `test/album2-planschbecken.test.mjs` (12). 510 Tests.

## 0.47.0 (2026-11-23)

Drei weitere Schätze für das zweite Album: Kamera, Radio und Trampolin. Damit sind sechs der acht gebaut.

- **Kamera:** eine Sofortbildkamera auf einem kleinen Stativ. Bei Tag holt er sie am Riemen aus dem Bau, stellt sie auf und fotografiert, was es gerade gibt: am liebsten den Vogel, der zu Besuch ist (fliegt er vorher weg, ist er nicht drauf), sonst eine Blume oder den Himmel mit Sonne, Wolken, Regenbogen oder Schneeflocken. Es blitzt, oben schiebt sich ein Sofortbild heraus, er nimmt es in die Pfoten und schaut zu, wie es sich entwickelt, mit einer winzigen Zeichnung des Motivs darauf; danach räumt er sie wieder weg. In der Dämmerung selten, nachts nie. Bei Starkregen, Hagel, Gewitter und starkem Wind bleibt sie im Bau; bei normalem Regen hält er sein Blatt als Schirm. **Trick:** Selfie mit Selbstauslöser. Das Lämpchen blinkt, er hoppelt vor die Linse; ist gerade ein Freund da, kommt er mit aufs Bild, und danach schauen beide es an. Allein macht er das selten, mit Besuch oft. **Gold:** goldener Rahmen, und das Bild glitzert (höchstens alle 2 Minuten, dann bei 3 von 5 Bildern). **Tipp:** solange sie steht: Sie blitzt („blitz!“, höchstens alle 1,2 s, sonst klickt sie nur). Nach dem Auspacken gibt es gleich ein Foto (Stufe 2: das Selfie), auch nachts und bei Regen.
- **Radio:** ein kleines Kofferradio mit Antenne. Ab und zu, bei Tag und abends (ist es schon dunkel, seltener), holt er es aus dem Bau, trägt es am Henkel im Maul auf die Wiese und stellt es ab, nie bei Regen, Schneefall, Hagel und Gewitter (Nebel, Wind und liegender Schnee stören nicht). Er zieht die Antenne aus und dreht am Knopf, es rauscht kurz, dann steigen Noten aus dem Lautsprecher, und er wippt im Takt, dreht sich um, hüpft und singt mit; danach bringt er es zurück in den Bau. Ton gibt es keinen, die Musik sieht man nur. **Trick:** Drehtanz, zwei Pirouetten mit „Ta-da!“ und einer Verbeugung. **Gold:** Jede zweite Note ist golden, am Ende fliegt ein Schwarm goldener Noten; ab und zu (höchstens alle 3 Minuten, etwa jedes zweite Mal) setzt sich ein Vögelchen auf den Henkel und wippt mit. **Tipp:** solange es steht: Es rauscht, der Zeiger springt, und schon läuft ein anderer Sender (andere Farben der Noten, anderer Takt). Regnet es beim Auspacken, zeigt er es nur kurz („bei Regen lieber nicht…“).
- **Trampolin:** Ist es trocken und Tag, holt er das kleine runde Trampolin auf die Wiese zwischen Vorrat und Stein, klappt es auf, hüpft hinauf und springt, jedes Mal höher, das Tuch federt unter ihm; danach hüpft er herunter und klappt es wieder zusammen. Nicht bei Regen, Schneefall oder liegendem Schnee, nicht bei starkem Wind, nicht in der Dämmerung und nachts. **Trick:** Salto beim höchsten Sprung. **Gold:** Beim höchsten Sprung stieben goldene Sternchen um ihn (höchstens alle 2 Minuten, dann bei 3 von 5 Malen). **Tipp:** solange es draußen steht: Das Tuch federt nach („boing!“), steht er darauf, wippt er mit. Kommt es bei Regen, Schnee oder abends aus dem Päckchen, klappt er es nur neben sich auf, drückt aufs Tuch und vertröstet („wenn's trocken ist!“, „morgen hüpf ich!“).
- **Bewegung reduzieren:** Die Kamera blendet neben ihm ein, statt dass er sie holt, sie blitzt nicht, nur das Blitzfenster leuchtet langsam auf, und das Bild blendet in seinen Pfoten ein. Das Radio blendet neben ihm ein und aus, die Noten blenden am Platz ein, er wippt, hüpft und dreht sich nicht; beim Drehtanz schaut er nach links und rechts und verbeugt sich. Auf dem Trampolin springt er nicht, sondern wippt sanft, die Sternchen blenden am Platz ein.
- **Jahreszeit:** Kamera, Radio und Trampolin gibt es das ganze Jahr.
- **Sechs von acht:** Picknickdecke und Planschbecken kommen in den nächsten Versionen, bis dahin aus keinem Päckchen. Normale Päckchen bringen also erst wieder nur Leckerli, wenn alle sechs gebauten ihren Trick haben.
- **Wie bisher:** Nach dem Auspacken führt er vor, was neu ist. Was die drei in der Szene tun, auch das Gold, zeigt jedes Gerät für sich; am Tagesplan und am Zustand ändert sich nichts. Unter Entdeckungen (Meine Welt) haben sie je eine Zeile, sobald sie ausgepackt sind.
- **Ältere Geräte:** Eine Karte 0.46 liest Kamera, Radio und Trampolin im Plan mit (das Format ist dasselbe), zeigt sie aber nur mit dem Platzhalterbild (ein Päckchen mit Fragezeichen) und spielt nicht damit. Darum nach dem Update alle Geräte neu laden.
- **Vorschau:** In der Leiste „Album 2“ (Zeile Päckchen) kommen „Kamera schenken“, „Radio schenken“ und „Trampolin schenken“ dazu, dazu „Foto“, „Selfie“, „Foto (golden)“, „Selfie (golden)“, „Radio tanzen“, „Drehtanz“, „Goldene Noten (golden)“, „Trampolin springen“, „Salto“ und „Sternchen (golden)“. Sie gehen auch nachts und bei Regen.
- **Nachgebessert:** Ändert sich nur die Höhe der Karte (etwa beim Drehen eines Tablets), brechen Kamera, Radio, Trampolin und der Schlitten aus 0.46 ihre Aktion jetzt ab, statt an alten Pixeln weiterzuspielen. Das Foto in den Pfoten hat die richtige Größe.
- **Tests:** `test/album2-kamera.test.mjs` (15 Tests), `test/album2-radio.test.mjs` (10), `test/album2-trampolin.test.mjs` (13). 487 Tests.

## 0.46.0 (2026-11-22)

Nach den acht Schätzen aus dem ersten Album geht es mit einem zweiten weiter. Die ersten drei sind da: Vogelhäuschen, Laterne und Schlitten.

- **Album 2:** Es beginnt, sobald jeder Schatz aus Album 1 seinen Trick hat (oder schon etwas aus Album 2 im Plan steht). Bis 0.45 brachten normale Päckchen danach nur noch Leckerli.
- **Normale Päckchen:** In den Päckchen, die einen Schatz bringen (das erste und eins aus jedem Block von dreien), steckt erst ein fehlender Schatz aus Album 1, dann ein Trick dafür, dann ein fehlender Schatz aus Album 2, dann dessen Trick. Hat jeder gebaute Schatz seinen Trick, gibt es wieder nur Leckerli; in 0.46 also, sobald Vogelhäuschen, Laterne und Schlitten ihren Trick haben.
- **Goldene Päckchen:** Album 1 wie bisher (fehlender Schatz, sonst einen mit Trick vergolden, sonst ein Trick). Erst wenn Album 1 ganz golden ist, kommt Album 2 dran: fehlender Schatz, sonst vergolden, sonst ein Trick.
- **Jahreszeit:** Innerhalb einer Stufe kommen zuerst die Schätze der Jahreszeit, sonst alle. Es zählt der Monat des Geräts, das schenkt (auf der Südhalbkugel um sechs Monate versetzt, wie bei den Leckerli). Der Schlitten gehört zu November bis März, Vogelhäuschen und Laterne zu jedem Monat. Gewürfelt wird wie bisher mit der Nummer des Päckchens, alle Geräte zeigen denselben Inhalt.
- **Macht nicht satt:** Wie die Schätze aus Album 1 bringt einer aus Album 2 nur Glück +15, kein Satt.
- **Vogelhäuschen:** Es steht klein am linken Fuß des Aussichtssteins auf der hinteren Reihe, wenn dort genug Wiese ist und keine Festdeko steht; sonst (etwa auf schmalen Karten) holt er es nur für seinen Moment heraus. Bei Tag, ohne Regen, Sturm und starken Wind kommen Vögel ans Futterbrett und picken, er schaut zu und piepst ihnen zu; von November bis Februar und bei Schnee öfter, in der Dämmerung selten. **Trick:** Körner nachfüllen, das Brett ist leer, er hüpft hoch und füllt nach, dann kommen die Vögel. **Gold:** Ab und zu (höchstens alle 3 Minuten, etwa jedes zweite Mal) setzt sich ein Gimpel aufs Dach. **Tipp:** Das Häuschen wackelt am Pfahl, ein paar Körner rieseln heraus („riesel!“), sitzende Vögel hüpfen kurz.
- **Laterne:** In der Abenddämmerung, abends im Dunkeln und in der letzten halben Stunde vor der Schlafenszeit (auch wenn es im Sommer noch hell ist) holt er sie aus dem Bau, trägt sie im Maul über die Wiese, schaut sich im Licht um und stellt sie rechts neben die Tür (steht dort Festdeko, links). Dort brennt sie noch 4 Minuten; geht er vorher schlafen, geht sie aus. Morgens, bei Regen, Gewitter, Sturm und starkem Wind bleibt sie im Bau. Wie hell sie scheint, richtet sich nach der Tageszeit, bei Tag brennt nur die kleine Flamme. **Trick:** Laternenlauf, eine Runde über die Wiese (mit Tiefe vorn hin und auf der hinteren Spur zurück, sonst hin und zurück), die Laterne schwingt, am Ende hält er sie hoch. **Gold:** Ab und zu, wenn es dunkel ist (höchstens alle 3 Minuten, etwa jedes zweite Mal), kommen Glühwürmchen zum Licht, kreisen um die Laterne und bleiben bei ihr, solange sie brennt (mit `fireflies: false` ein goldener Funkenkranz). **Tipp:** auf die brennende Laterne am Bau: Die Flamme flackert auf, und sie brennt eine Minute länger.
- **Schlitten:** Liegt Schnee (ohne Regen darauf, nicht nachts, ohne Sturm und starken Wind), holt er ihn aus dem Bau und zieht ihn am Seil zu einer Schneewehe an der linken Flanke des Aussichtssteins, stapft hinauf, dreht ihn oben um, setzt sich drauf und rodelt hinunter, dass der Schnee stiebt; danach zieht er ihn zum Bau zurück. Ohne Schnee nimmt er ihn nie. **Trick:** Bauchrutscher, bäuchlings mit dem Kopf voran, schneller und weiter, am Ende plumpst er vom Schlitten in den Schnee. **Gold:** Hinter dem Schlitten bleibt bei jeder Fahrt eine Spur aus Schneefunken. **Tipp:** solange er draußen ist: Der Schlitten wackelt, Schnee stiebt auf. Kommt er ohne Schnee aus dem Päckchen, setzt sich der Pika kurz hinein, schaut sich um und vertröstet auf den Schnee („kein Schnee…“, „bald!“). Mit „Bewegung reduzieren“ gibt es keine Wehe und keinen Hang: Der Schlitten blendet neben ihm ein, er setzt bzw. legt sich hinein.
- **Wie in Album 1:** Nach dem Auspacken führt er vor, was neu ist („neuer Trick: Laternenlauf!“). Was Vogelhäuschen, Laterne und Schlitten in der Szene tun, zeigt jedes Gerät für sich; im Tagesplan und im Zustand steht davon nichts.
- **Die übrigen fünf:** Kamera, Radio, Trampolin, Picknickdecke und Planschbecken kommen in den nächsten Versionen. Bis dahin kommen sie aus keinem Päckchen.
- **Tagebuch:** Im Reiter Schätze steht unter Album 1 „Album 2“ mit acht Plätzen, sobald es begonnen hat; was noch fehlt, ist „???“ und „noch ein Geheimnis“. Der Satz oben zählt mit („Ich hab alle acht, und 2 von 8 im zweiten Album.“). In Heute und Gestern stehen Päckchen aus Album 2 mit neuem Schatz, Trick und Gold („Jetzt hab ich eine goldene Laterne.“). Ist ein Album ganz golden, wird gefeiert, je Album mit eigenem Satz („Album 2 ganz golden!“); für Album 2 geht das erst, wenn alle acht gebaut sind. Unter Entdeckungen haben Vogelhäuschen, Laterne und Schlitten je eine Zeile (Meine Welt), sobald sie ausgepackt sind.
- **Speicher:** Album 2 steht im Tagesplan als achter Abschnitt `a<w>` (Schatz, Trick und Gold als Bits), nur wenn schon etwas aus Album 2 da ist; ohne Urlaub steht an siebter Stelle dann `-`. Bis dahin bleibt der Plan Zeichen für Zeichen, wie 0.45.2 ihn schrieb. Beim Zusammenführen wachsen die Stufen nur, wie die aus Album 1.
- **Ältere Geräte:** Karten bis 0.45.2 schreiben den Tagesplan nicht mehr, sobald der erste Schatz aus Album 2 darin steht: Sie halten ihn für das Format einer neueren Version (so wie 0.34 den Urlaub), statt Album 2 zu löschen. Dafür zeigen sie danach nur noch ihren eigenen letzten Stand und können sogar Päckchen „verschenken“, die nie im Plan landen. Darum nach dem Update alle Geräte neu laden (die Version steht im Fuß des Tagebuchs). Umgekehrt gilt für 0.46 ein Abschnitt `a` mit mehr Bits, als Album 2 hat, oder etwas Unbekanntes an achter Stelle als Format einer neueren Karte: Dann schreibt sie nicht mehr.
- **Länge:** Mit vollem Album 2 wird der Plan bis zu 9 Zeichen länger, ohne Verlauf bis etwa 186. Die Mindestlänge des Helfers bleibt 180, damit ein Helfer, der bis 0.45 reichte, weiter gelesen wird. Im seltenen schlimmsten Fall passt ein Plan dann nicht hinein: Die Karte sendet ihn nicht und warnt einmal in der Konsole, wie bisher. Empfohlen bleiben 255.
- **Vorschau:** In der Zeile Päckchen die Leiste „Album 2“: „Album 2 beginnen“ (alle in Album 1 mit Trick), „A2 alle mit Trick“, „A2 alle golden“ (Album 1 jeweils mit), „A2 zurücksetzen“, „Album zeigen“, je gebautem Schatz „… schenken“ und je ein Knopf für Spiel, Trick und Gold (etwa „Vögel picken“, „Laternenlauf“, „Schneefunken (golden)“). Das Protokoll zeigt die Stufen, die Bits und die Länge des Plans.
- **Tests:** `test/album2-format.test.mjs` (8 Tests, Format, Zusammenführen und die Karte von 0.45.2 aus dem Git-Verlauf), `test/album2-regeln.test.mjs` (6, Ziehen und Jahreszeit), `test/album2-vogelhaus.test.mjs` (8), `test/album2-laterne.test.mjs` (11), `test/album2-schlitten.test.mjs` (14), `test/album2-welt.test.mjs` (2, Tagebuch und zwei Karten über den Helfer, eine davon 0.45.2). 449 Tests.

## 0.45.2 (2026-11-22)

Drei Kleinigkeiten fürs Auge.

- **Schal und Buch:** Trägt er bei Kälte den Schal, liegt der jetzt hinter dem, was er in den Pfoten hält: Buch, Spielkonsole, Tablet und die Pfoten selbst. Bis 0.45.1 lag der Schal darüber, vom Buch sah man nur die oberen Seitenkanten. Gilt auch für Kirby, Rufus und Katzumi.
- **Advent, Pfote am Docht:** Auf „Stumpf“ und dem schmalen „Fels“ steht die linke Kerze so weit links, dass er nicht ganz hinkommt. Dann streckt er die Pfote um genau dieses Stück kürzer (`--fkx`), sie landet auf dem Docht statt bis zu 9 px daneben.
- **Wollknäuel:** Tippt man es an und gleich danach jagt Katzumi die Feder, gleitet es danach nicht mehr bei jeder Neuplatzierung weich hinterher (auch nicht bei „Bewegung reduzieren“). Während der Federjagd lässt es sich wieder antippen; gesperrt ist es nur, solange sie wirklich das Knäuel jagt.
- **Tests:** `test/schal.test.mjs` (4 Tests), je einer in `test/advent.test.mjs` und `test/freunde.test.mjs`. 400 Tests.

## 0.45.1 (2026-11-22)

Nachbesserung aus dem Nach-Audit der Versionen 0.42.2 bis 0.45.0: Ein Gerät, das länger nicht zu sehen war, überschreibt kein Füttern mehr, und das Tagebuch behält den Fokus.

- **Kein Überschreiben nach dem Wiedereinblenden:** War die Karte länger als 2 s abgehängt (andere Ansicht, Panel im Hintergrund), schreibt sie ihren Zustand erst, wenn HA einen frischen Stand geliefert hat – wie den Tagesplan seit 0.42.2. Bis 0.45.0 ging der Stand von vor der Trennung 1,2 s nach dem ersten Füttern oder Streicheln hinaus und überschrieb, was andere Geräte inzwischen gefüttert hatten (seit 0.42.2 auch beim Streicheln, beim reinen Füttern schon länger). Liefert HA dieselben Zustände wieder (nichts hat sich geändert), gilt der eigene nach 10 s. Wird die Karte in der Zeit wieder abgehängt, wartet sie; geht die App zu, nachdem HA die Zustände bestätigt hat, geht die Portion noch hinaus.
- **Weniger doppeltes Senden:** Nach dem Wiederverbinden wartet ein neuer Versuch auf den frischen Stand und unterbleibt, wenn darin schon das Echo des ersten steht.
- **Tagebuch, Tastatur:** Nach „Ja, los“ und „Zurückholen“ bleibt der Fokus im Fenster (der Fix aus 0.43.1 griff dort zu spät), ebenso, wenn der Urlaub auf einem anderen Gerät wechselt. Danach schließt Escape wieder, und Tab bleibt in der Runde.
- **Tagebuch, Selbstschließen:** Nach Escape stellt das Fenster keine neue 60-s-Uhr mehr. Bis 0.45.0 schloss sie ein innerhalb einer Minute wieder geöffnetes Tagebuch mitten in der Benutzung (seit 0.27).
- **Bekannte Grenze:** Füttern zwei Geräte in derselben Sekunde gleich viel und wird eins sofort danach ausgeblendet, kann eine Portion fehlen. Das bleibt bewusst so (siehe `_sentSettle`), sonst käme das doppelte Zählen aus 0.43.0 zurück.
- **Tests:** `test/zustand-sperre.test.mjs` (7 Tests), drei neue in `test/tagebuch-a11y.test.mjs`. 394 Tests.

## 0.45.0 (2026-11-22)

Die Chronik, die die Karte seit 0.34 schreibt, hat endlich eine Seite: den Rückblick im Tagebuch.

- **Rückblick:** Mit `chronicle_entity` hat das Tagebuch einen fünften Reiter. Er zeigt, was seit 0.34 in der Chronik steht: einen Monatskalender (Montag zuerst) mit einer Pfote für jeden aufgeschriebenen Tag, einer goldenen für einen guten Tag und einem Köfferchen für einen Tag bei Pino; heute ist gestrichelt umrandet. Geblättert wird vom ersten aufgeschriebenen Monat bis zum laufenden.
- **Ein Tag zum Antippen:** Unter dem Kalender steht der gewählte Tag aus seiner Sicht: „Dienstag, 10. November: 3-mal gefüttert, 12-mal gestreichelt, 2 Häufchen weggemacht, 1 Päckchen ausgepackt. Pino und ein Vögelchen waren da.“, mit den Bildern des Besuchs. `streicheln=99` heißt „99-mal oder öfter“, an einem Urlaubstag hängt das Schild „Bin bei Pino“ dabei.
- **Alles zusammen:** aufgeschriebene Tage, gute Tage, die längste und die laufende Serie guter Tage, Füttern, Streicheln, Häufchen, Päckchen, wer wie oft zu Besuch war und die Tage bei Pino. Ein nicht guter Tag und ein Tag ohne Eintrag beenden eine Serie, ein Urlaubstag weder noch. Fehlt gestern am Morgen noch, gilt die laufende Serie weiter.
- **Liest nur:** Die Seite liest die Liste beim ersten Aufschlagen (derselbe Aufruf wie die Chronik), merkt sie sich fünf Minuten und schreibt, löscht und ändert nichts. Sie liest auch dort, wo die Chronik nicht schreibt: an der Vorschau-Karte im Editor, ohne die beiden Helfer, auf einem Gerät in einer anderen Zeitzone. Fehlt die Liste, ist HA nicht verbunden, ist sie leer oder lehnt HA ab, steht statt des Kalenders eine Zeile da.
- **Fünf Reiter:** Heute, Gestern, Rückblick, Schätze, Entdeckungen (Schätze rückt an die vierte Stelle). Bis 420 px Breite stehen sie in zwei Reihen, drei und zwei. Ohne `chronicle_entity` bleibt es bei vier Reitern, und HA wird nicht gefragt.
- **Tastatur:** Im Kalender ist ein Tag der Halt für die Tab-Taste, von dort geht es mit den Pfeiltasten, Pos1 und Ende von Tag zu Tag; Eingabe- oder Leertaste wählt.
- **Vorschau:** In der Zeile Chronik „Rückblick: sechs Wochen füllen“ und „Rückblick öffnen“.
- **Tests:** `test/rueckblick.test.mjs` (21 Tests): Monatsraster auch an der Zeitumstellung, Serien, Summen, Sätze, der Reiter nur mit Option, kein Dienstaufruf, jede Zeile, Tastatur, Kontraste am Tag und in der Nacht. 384 Tests.

## 0.44.0 (2026-11-22)

Kirby, Rufus und Katzumi haben je ein eigenes Spiel, mehr von der Welt antwortet auf einen Tipp, vor dem Schlafengehen gibt es ein Abendritual, goldene Schätze können eine Kleinigkeit mehr, Regentage sind voller, und die Tiefe ist jetzt Standard.

- **Rufus holt das Stöckchen:** Ist Rufus zu Besuch, findet der Pika manchmal ein Stöckchen, wirft es im Bogen über die Wiese („hol!“), und Rufus saust mit fliegenden Schlappohren hinterher, bringt es im Maul zurück und legt es ihm vor die Füße: „wuff!“ – „guter Rufus!“ – „nochmal!“. Zwei oder drei Würfe, zum Schluss sitzen beide nebeneinander.
- **Katzumi jagt:** Liegt das Wollknäuel aus den Päckchen auf der Wiese, stupst der Pika es an, Katzumi duckt sich, wackelt mit dem Hinterteil, springt darauf („mau!“) und schlägt es zurück; beim letzten Mal hält sie es fest („hab es!“). Es rollt wie in seinem eigenen Spiel und bleibt liegen, wo es hinkullert. Ohne Wollknäuel hält der Pika einen Grashalm mit einer Feder am Faden (im Herbst ein Blatt): Sprung, daneben, noch ein Sprung, erwischt.
- **Kirby kullert:** Kirby rollt sich ein und kullert wie ein Ball über die Wiese, der Pika hoppelt hinterher. Zurück schlägt der Pika Purzelbäume voraus, Kirby kullert hinterdrein. Am Ende sind beide schwindlig, mit Sternchen über dem Kopf, und kichern („kuller, kuller!“, „nochmal!“).
- **Nur mit dem passenden Gast:** Jedes der drei Spiele gibt es nur, solange genau dieser Freund da ist, zusätzlich zu den gemeinsamen. Beim ersten Mal im Besuch wiegt es am meisten (12, Fangen 7), danach wie ein gemeinsames (4,5), nie zweimal hintereinander. Wie die anderen Spiele würfelt jedes Gerät für sich, in den letzten 25 Sekunden beginnt keins mehr, und der Abschied nach der Uhr, Füttern oder Schlafenszeit brechen sie sauber ab: Stöckchen, Feder und Haltungen sind dann sofort weg.
- **Schmale Karten und „Bewegung reduzieren“:** Wurf und Rolle richten sich nach der Wiese (höchstens 2,4 bzw. 3 Pika-Breiten). Fehlt der Platz oder ist „Bewegung reduzieren“ an, gibt es ruhige Fassungen: Der Pika trägt Rufus das Stöckchen hin, Katzumi tippt die Feder nur an (das Wollknäuel bleibt liegen), Kirby und der Pika sitzen nebeneinander und schunkeln.
- **Träume:** Kirby, Rufus und Katzumi haben je ein eigenes Bild in der Traumblase. Er träumt von dem, der da war, und murmelt im Schlaf dessen Namen („Rufus…“) statt immer „Pino…“.
- **Malen:** Ist ein Freund zu Besuch, malt er ihn: Kirby, Rufus und Katzumi stehen als neue Motive auf der Staffelei, und im Tagebuch klebt das Bild mit dem Satz „Ich hab Kirby gemalt.“ Im Tagesplan heißt die Variante `kirby`, `rufus` oder `katzumi` (höchstens 7 Zeichen, ein voller Plan passt weiter in 255).
- **Geräte, die noch 0.43 zeigen:** Sie behalten das neue Motiv im Plan, malen selbst aber Pino an der Stelle, und ihr Tagebuch schreibt „Ein Bild gemalt. Was drauf ist, verrate ich nicht.“ ohne Bild. Malt ein altes Gerät zuerst, steht `pino` im Plan, und alle zeigen Pino.
- **Mehr von der Welt antwortet:** Ein Tipp auf den Aussichtsstein macht „tock, tock“, und ist gerade kein Besuch da und regnet es nicht, linst die Maus kurz dahinter hervor (sonst hüpft ein Kiesel davon). Der Vorrat raschelt, Halme fliegen auf, und liegt eine Blüte darin, hüpft eine. Die Sonne kneift die Augen zusammen und strahlt einmal, der Mond gähnt mit einem kleinen „z z“; der Pika schaut hoch. Am Erdhügel pafft der Schornstein einen Rauchring, auch wenn es warm ist. Der Saugroboter piept und blinkt einmal, während er über die Wiese fährt, und fährt weiter wie zuvor.
- **Wie die bisherigen Antworten:** Alles bleibt auf dem Gerät, ändert weder Werte noch Tagesplan und stört nicht, was er gerade tut. Schläft er oder ist er verreist, antworten nur die Dinge. Sonne und Mond zählen an ihrem wirklichen Platz und nur, solange man sie sieht (nicht hinter dichten Wolken, einer Wolke, Hügeln oder Bergen).
- **Tippflächen:** Kleine Ziele (Sonne, Mond, Schornstein, Saugroboter, ein fast leerer Heuhaufen) haben einen Hof von mindestens 40 px. Er steht in der Rangfolge ganz hinten: Eine Blume am Stein oder ein Stern neben dem Mond behalten ihre Fläche. Was ein eigenes Tippziel hat (Pika, auch oben auf dem Stein, Häufchen, Besucher, Flugzeuge, Geräte …), behält den Vorrang.
- **Entdeckungen:** Neue Zeilen für Aussichtsstein, Vorrat, Sonne und Mond, dazu Schornstein (nur am Erdhügel) und Saugroboter (nur, wenn eingerichtet).
- **Abendritual:** Zur Schlafenszeit streckt er sich lang (Vorderpfoten nach vorn, Po hoch), gähnt und setzt die Zipfelmütze auf. Hat er den Plüsch-Pino, setzt er ihn neben sich und liest ihm aus einem kleinen Buch den letzten Satz vor („…und dann schliefen alle ein.“ – „Gute Nacht, Plüsch-Pino.“); sonst schaut er zum Mond oder zu den ersten Sternen („Gute Nacht!“). Dann geht er wie bisher in den Bau. Es dauert 7 bis 10 Sekunden.
- **Wann nicht:** Einmal je Nacht und Gerät, nur in den ersten zehn Minuten nach der Schlafenszeit, nur draußen und nicht bei Regen (Blattschirm, Buch und Mütze zugleich): nicht, wenn die Karte ihn schon schlafend lädt oder nach einer langen Pause wieder zeigt, nicht im Bau (Gewitter, Starkregen, Fernsehen), nicht im Urlaub und nicht, wenn ihn der Kaffeeduft geweckt hat. Streicheln (mit den gewohnten Herzchen) und Füttern brechen es ab, dann geht er ohne den Rest ins Bett. Werte und Tagesplan bleiben unberührt.
- **„Bewegung reduzieren“:** Die neuen Antworten blenden an ihrem Platz auf, statt zu fliegen, zu hüpfen oder hervorzuhuschen. Beim Abendritual entfällt das Strecken: Gähnen, Mütze, Gutenachtgruß.
- **Gold mit Wirkung:** Ein goldener Schatz glänzt nicht mehr nur, jeder kann jetzt eine Kleinigkeit mehr. Das zeigt jedes Gerät für sich; im Tagesplan und im Zustand steht davon nichts.
- **Wollknäuel:** Stupst oder köpft er das goldene, zieht es eine kurze Spur aus Funken hinter sich her. Ab und zu kullert es nach dem letzten Stups von selbst vor seine Pfoten zurück („nanu?“ … „es kommt zurück!“).
- **Windrad:** Dreht es sich schnell (angepustet, angetippt oder bei Wind ab 30 km/h), wirft es drei goldene Lichtfunken, die über die Wiese treiben.
- **Plüsch-Pino:** Beim Kuscheln steigt ab und zu ein winziges goldenes Herz auf, nachts auch über dem Bett im Bau.
- **Sonnenbrille:** Lupft er sie, blitzt am Rand ein Stern auf. Bei Sonne wandert hin und wieder ein Lichtreflex über die Gläser.
- **Fernrohr:** Auf dem Stein entdeckt er jedes Mal etwas, auch wenn kein Flugzeug fliegt: am Tag ein winziges Flugzeug in der Ferne, abends einen Stern („da!“). Ins Tagebuch kommen weiter nur echte Flugzeuge.
- **Hängematte:** Solange er döst, setzt sich Besuch aufs Gestell: von April bis September am Tag ein Schmetterling, an Sommerabenden ein Glühwürmchen. Sonst läuft ein Schimmer von Seil zu Seil übers Netz.
- **Gießkanne:** Eine der neuen Blumen ist eine goldgelbe Sonnenblume („eine goldene!“). Sie ist eine gewöhnliche Wiesenblume: Er kann sie knabbern, sammeln und verschenken, und es steht höchstens eine zugleich. Im Winter und solange schon eine steht, regnet es stattdessen goldene Funken.
- **Glöckchen:** Bimmelt es, antwortet ein Vogel. Sitzt gerade einer da, zwitschert er zurück, sonst kommt ein kurzes Zwitschern vom Bildrand. Besuche legt das nicht an.
- **Selten und still:** Jede Zugabe hat ihren Abstand je Gerät, verschwindet bei Abbruch sofort und ruht, solange er verreist ist. Mit „Bewegung reduzieren“ steht ein einzelner Funke still, nichts treibt oder flattert, und das Knäuel kullert nicht zurück.
- **Album:** Bei goldenen Schätzen steht, was sie können: „golden: zieht eine Funkenspur · Trick: Kopfball“.
- **Tiefe ist Standard:** `depth` steht jetzt auf `true` und hat einen Schalter im Karten-Editor („Tiefe (Pika und Besuch laufen auch auf einer hinteren Spur)“). Mit `depth: false` läuft alles auf einer Spur wie bis 0.43.
- **Tropfen fangen:** Bei Regen legt der Pika das Blatt neben sich ins Gras, legt den Kopf zurück, streckt die Zunge heraus und fängt Regentropfen: drei bis fünf Versuche, zu jedem fällt ein dicker Tropfen, dem er entgegenhüpft oder sich entgegenstreckt. Ein gefangener schmeckt („mmh!“, „nass!“, er wackelt vergnügt). Springt er zu früh, platscht ihm der Tropfen auf die Nase („plitsch!“), und er schüttelt den Kopf. Am Ende zählt er stolz („Vier Stück!“) und hebt das Blatt wieder auf.
- **Blattschirm kreiseln:** Er nimmt den Stiel in beide Pfoten und kreiselt das Blatt, in drei Stufen immer schneller; die Tropfen fliegen im Ring davon. Dann hält er es an, ihm ist kurz schwindlig, „Ta-da!“. In einem von vier Fenstern (ab 20 km/h Wind in sechs von zehn) hebt der Wind das Blatt aus den Pfoten: Es treibt ein Stück davon, er hüpft hinterher und fängt es („hui!“ … „hab dich!“).
- **Wie die anderen kleinen:** Beide gibt es nur bei Regen, nicht bei Starkregen, Hagel und Gewitter (da bleibt er im Bau) und nicht bei Regen auf Schnee. Zahl und Ausgang der Versuche, Platz, Richtung, Sprüche und das Abheben stehen mit dem Fenster des Tagesplans fest, alle Geräte zeigen dasselbe. In das Tropfenfangen steigt ein später geladenes Gerät im selben Takt ein und nennt am Ende dieselbe Zahl, in das Kreiseln nicht. Kein Eintrag im Tagebuch.
- **Regentage sind voller:** Bisher blieben bei Regen 57 % der kleinen Fenster leer, jetzt ein Drittel; aus knapp vier Beschäftigungen in der Stunde werden knapp sechs. Die Pfütze bleibt die häufigste (24 %), dann Schiffchen (20 %), Tropfen fangen (12 %) und Blattschirm (11 %). `MINI_W` wächst hinten um `drops` und `twirl`; trocken und bei Schnee ändert sich keine Wahl.
- **Geräte, die noch 0.43 zeigen:** Das Gewicht der beiden neuen kommt aus dem „nichts“ (`MINI_REST` 3 → 1,7), die Summe für Regen bleibt gleich. Wo ein Gerät mit 0.43 Pfütze oder Schiffchen zeigt, zeigt eines mit 0.44 dasselbe (bis auf etwa 2 von 1000 Fenstern); in den Fenstern der neuen zeigt das alte nichts.
- **Schmale Karten und „Bewegung reduzieren“:** Das Blatt liegt wie Schnee-Pika und Steintürmchen zwischen Vorrat und Stein und rückt neben das, was dort steht. Für den Hüpfer hinter dem Blatt her tritt er vorher so weit zurück wie nötig. Mit „Bewegung reduzieren“ hüpft und streckt er sich nicht, die Tropfen blenden an seinem Maul ein; das Blatt dreht sich nicht (es steht schräg), je Stufe blendet ein Ring Tropfen ein, und es hebt nie ab.
- **Einstieg von der hinteren Spur:** Stand er hinten und stieg ohne Hinlaufen in eine laufende Beschäftigung ein (Bildschirm geht an, Tab wieder sichtbar), blieb er auf der hinteren Spur: angehoben und kleiner neben Pfütze, Staffelei oder Blatt, beim Fernsehen im Eingang verschoben. Er steht jetzt vorn. Das gab es schon mit `depth: true`; mit der Tiefe als Standard hätte es jede Karte getroffen.
- **Vorschau:** Neue Knöpfe „Rufus: Stöckchen holen“, „Katzumi: Jagd“, „Kirby: Kullern“ (der passende Freund kommt zuerst), „Pino/Kirby/Rufus/Katzumi malen“ und in der Zeile Süßes „Traum: Pino/Kirby/Rufus/Katzumi“. Dort stehen auch die Knöpfe für Stein, Vorrat, Sonne, Mond, Schornstein und Saugroboter sowie „Abendritual jetzt“ und „… mit Plüsch-Pino“. Neue Zeile „Gold“ mit einem Knopf je Zugabe (ohne Abstand und Würfel); „Tiefe an/aus“ zeigt gleich nach dem Laden „an“. Bei den Aktivitäten „Tropfen fangen (Regen)“ und „Blattschirm kreiseln (Regen)“.
- **Tests:** `test/freunde.test.mjs` (21), `test/welt-antwort.test.mjs` (25), `test/gold.test.mjs` (12) und `test/regen.test.mjs` (15). 363 Tests.

## 0.43.1 (2026-11-22)

Feinschliff aus dem Audit: die übrigen Fehler (Nr. 11 bis 17 und 19), Robustheit beim Speichern und bei den Haus-Signalen, Lesbarkeit und Bedienung.

- **Vorschau im Editor schreibt nicht mehr in die Helfer:** Wer im Karten-Editor beim Feld „Zustand“ versehentlich einen anderen Text-Helfer auswählte, hatte ihn nach 1,2 s mit Startwerten überschrieben, noch vor dem Speichern; ebenso den Tagesplan. Die Vorschau-Karte (`preview = true`) spielt jetzt nur im Speicher und führt fremde Stände dort zusammen. Dasselbe gilt für die Karten des Dashboards, solange es bearbeitet wird: Ihr Stand geht hinaus, sobald das Bearbeiten endet.
- **Zwei Geräte im selben Augenblick:** Fütterten zwei Geräte in derselben Sekunde oder streichelten sie gleichzeitig, sendeten beide denselben Text, und das zweite hielt den Stand des ersten für sein eigenes Echo: Eine Portion, ein Streichler waren weg. Die Karte erkennt ihr Echo jetzt zusätzlich an der Kennung des Aufrufs (`context.id`), egal ob die Antwort von HA vor oder nach dem neuen Stand eintrifft, und legt das Verschluckte noch einmal obendrauf (`_sentAgain`, `_planAgain`). Ohne Kennungen bleibt es beim Wortlaut. Das gilt, solange die Karte seit dem Senden lückenlos zugehört und diesen Text nur einmal gesendet hat; nach einem Ansichtswechsel oder Verbindungsabriss vor dem Echo zählt wieder nur der Wortlaut.
- **Kein Zeitgeber ohne Ende:** Fehlte einem Schreiben des Zustands das Echo, stellte sich die Prüfung ohne frisches hass alle 5 Minuten neu, auch in einer längst weggeworfenen Karte. Jetzt läuft ein Zeitgeber für alle unbestätigten Schreiben, abgehängt keiner, ohne hass höchstens 30 Minuten; beim Einhängen und mit dem nächsten hass geht es weiter.
- **Füttern zählte nach dem Ansichtswechsel doppelt:** Füttern, gleich die Ansicht wechseln, ein anderes Gerät füttert: Beim Zurückkommen legte die Karte ihr eigenes Füttern noch einmal auf den fremden Stand, obwohl es darin schon steckte. Was HA ausgeführt hat und nur wegen der Lücke ohne Echo blieb, gilt jetzt als angekommen (`_sentSettle`).
- **Tagesplan, Nachbesserungen zu 0.42.2:** Auch das Echo eines eigenen Schreibens, das einen fremden Stand im Helfer überschrieben hat, wird vervollständigt. Ein zurückgehaltenes Streicheln geht eine halbe Sekunde nach der Frist hinaus statt nach rund 6 s (`_planRelease`). Ein Plan, der auch ohne Verlauf nicht in den Helfer passt, wird nicht mehr gesendet (eine Warnung).
- **Umbenennen nimmt alles mit:** Beim Umbenennen der Karte blieben die Entdeckungen im Tagebuch (`pika-pet-finds`) und die schon gesehene Postkarte (`pika-pet-post`) unter dem alten Namen zurück.
- **Name leer oder `null`:** `name: null` oder ein geleertes Feld ergab „null ist verreist“, die Unterschrift „null“ und Schlüssel `…:null` im Browser. Name und `friend_name` werden jetzt einmal bereinigt (ohne Ränder, sonst „Pika“ bzw. „Pino“); was unter dem rohen Namen im Browser lag, zieht mit.
- **Größe ändern ohne Ruckeln:** Beim Ziehen am Fenster, beim Ein- und Ausfahren der Seitenleiste und beim Drehen des iPads rechnete die Karte die ganze Szene mit jedem Bild neu. Jetzt sofort bei der ersten Meldung, danach höchstens alle 100 ms, die letzte Größe geht nie verloren (`_resized`).
- **Mitfahren unterbrochen:** Wurde der Pika auf dem Saugroboter unterbrochen, sprang er ans Ziel der Fahrt, während der Roboter von seiner wirklichen Stelle weiterfuhr. Im Sprung auf den Roboter unterbrochen, stand er mit `depth` ein paar Pixel unter der Bodenlinie. Jetzt steht er dort am Boden, wo er gerade wirklich ist (`_liveX`).
- **Garderobe ohne Vorhersage:** Lehnte HA das Abo der Vorhersage ab (die Wetter-Entität ist beim Start von HA noch nicht geladen), blieb die Garderobe bis zum Neuladen der Seite leer. Die Karte versucht es jetzt nach 30 s wieder, dann jedes Mal doppelt so spät, höchstens alle 30 Minuten, und abonniert nach jedem Wiederverbinden neu.
- **Saugroboter ohne Zustand:** Fiel der Sauger mitten im Putzen aus (`unavailable`, `unknown`, Entität fehlt), fuhr der Roboter bis zum Neuladen weiter, und der Pika ritt auf ihm. Jetzt fährt er noch 15 Minuten wie zuletzt, der Pika steigt in der Zeit nicht auf und schiebt nicht an; danach ist der Roboter weg, bis wieder ein Zustand kommt.
- **„Hallo?“ am nächsten Morgen:** Ging die Haustür im selben Augenblick auf, in dem er schlafen ging, blieb die Reaktion über Nacht liegen. Sie verfällt jetzt nach 20 Sekunden (`_sigDoorExpire`).
- **Tonne am Morgen der Abholung angetippt:** Wurde die Bio-Tonne erst am Dienstagmorgen als „steht draußen“ angetippt und war am Mittwoch der Gelbe Sack dran, fehlte dessen Tonne den ganzen Dienstagnachmittag und am Mittwochmorgen. Am Morgen der Abholung merkt sich die Karte jetzt „die Tonne von gestern ist draußen“ (`MEM_TONNE2`, `binTap`) statt des Bits von heute; das Format des Plans bleibt, im Tagebuch steht die Zeile weiter.
- **Tagebuch mit der Tastatur:** Tab blieb auf der Seite hängen, solange „Zu Pino schicken“ gesperrt war: Der gesperrte Knopf stand in der Reihe. Jetzt läuft der Fokus im Kreis über ✕, Reiter, Seite, ihre freien Knöpfe und die Fehlerliste im Fuß, die bisher gar nicht erreichbar war.
- **Tagebuch an den Tagen der Zeitumstellung:** Eine Stunde lang zeigte „Heute“ den falschen Tag: am 29. 3. um 4:30 noch den Vortag, am 25. 10. um 3:30 einen Tag, der erst um 4 Uhr beginnt. `_diaryDay` rechnet jetzt wie `pikaDay` und die Chronik.
- **Advent im Tagebuch:** „Der 2. Advent! Heute kommt am Kranz eine Kerze dazu.“ Seit 0.43.0 zündet er sie erst im Lauf des Tages an.
- **Tagebuch besser lesbar:** Überschriften der Tageszeiten, gewählter Reiter und Knöpfe (`--acc` #c9853a → #a2601b), die kleine graue Schrift (`--soft` #8a7461 → #75604e) und die Warnung bei den Schätzen (am Tag #bd4c1b, nachts #ea7a45) erreichen auf dem Papier 4,5 : 1 (vorher 2,8 bis 4,1).
- **Zähler am Päckchen-Knopf:** Die Zahl steht auf Gold dunkel (5,4 : 1 statt 2,5), das Rot ist etwas dunkler (4,7 : 1 statt 3,5).
- **Fokusring in zwei Tönen:** Leiste, Buch-Knopf, Pika und alles Antippbare bekommen mit der Tastatur eine dunkle Linie mit hellem Rand. Der weiße Ring um die weiße Leiste war vor dem Taghimmel kaum zu sehen.
- **Offenes Fenster leichter zu treffen:** Die Tippfläche ist mindestens 44 px groß (vorher 20,7 px bei 180 px Kartenhöhe). Sie endet an der Tür, damit deren Tipp bleibt.
- **iPhone:** Im Tagebuch als Blatt von unten hält der Fuß (Version, Fehlerliste) Abstand zum Home-Balken (`env(safe-area-inset-bottom)`).
- **St. Martin:** Die getragene Laterne zeigt nachts wieder ihre bunten Streifen – der Lichtkern im Laternenkörper deckte sie in der Dunkelheit ganz zu.
- **Drachen auf iPhone und iPad:** Unter Wolken und bei tiefer Sonne konnte Safari den Drachen abschneiden oder ganz verschlucken. Seine Box deckt jetzt alles, was er malt, vom Aufstieg bis zum wedelnden Schwanz. Auf einem Gerät ist das noch nicht geprüft.
- **Bewegung reduzieren:** Auch Seifenblasen, Schmetterlings- und Fledermausflügel, Kaffeedampf, das Störungslicht des Saugroboters, Frosch, Schnecke, Maus, Vogel und die Spielfigur im Gameboy ruhen jetzt. Schornsteinrauch, Blasen im Waschzuber, Tropfen an der Wäsche, warme Luft und Dampf am Trockner, Kaffeedampf und die Regenringe in der Pfütze stehen dabei still da, statt ganz zu verschwinden.
- **Weniger Arbeit, die keiner sieht:** Unter der Schneedecke schaukeln die Blumen nicht weiter, im Hintergrund wächst keine Blume nach, und der Takt der Flugzeuge steht, solange niemand hinschaut.
- **Drachen und Seifenblasen:** Nach einem Häufchen, der Haustür oder einem offenen Fenster liefen sie manchmal weiter, obwohl der Wind längst nicht mehr passte.
- **Urlaub:** Brach der Abschied mitten im Sprung vom Stein ab, hoppelte der Pika bei der Rückkehr in der Luft herein.
- **Freunde auf der hinteren Spur:** Ihre Sprechblase ist dort verkleinert und sprach in 8 statt 10 px. Die Untergrenze gilt jetzt auch hinten.
- **Geburtstag im Advent:** Der Kuchen stand genau auf der Gießkanne. Steht sie neben der Tür, kommt er auf die Wiese vor den Stein (am 6. und 24. 12. links neben die Kanne).
- **Aufgeräumt:** Der alte Stil der Glühwürmchen und ihre sechs Platzhalter sind weg; die echten Glühwürmchen fliegen wie bisher.
- **Tests:** Neu sind `test/signale.test.mjs`, `test/kern.test.mjs`, `test/tagebuch-a11y.test.mjs` und `test/szene.test.mjs`; die Testwelt vergibt Kennungen wie HA und stellt Zustände in der Reihenfolge zu, in der HA sie sendet. 290 Tests.

## 0.43.0 (2026-11-22)

Winter: Im Advent hat der Pika etwas zu tun, in den Päckchen stecken Leckerli für Winter und Frühling, und bei Schnee gibt es zwei neue Beschäftigungen.

- **Advent:** Ab und zu hoppelt er zum Kranz, schnuppert daran und wärmt sich die Pfoten an den Kerzen: „schön warm!“, „mmh, Tannenduft!“, nach dem 4. Advent auch „bald ist Weihnachten!“. Solange er davor sitzt, ist der Schein der Kerzen auch am Tag zu ahnen.
- **Kerze anzünden:** Am Adventssonntag brennt die neue Kerze erst, wenn er sie angezündet hat: Er setzt sich neben den Kranz, streckt die Pfote an den Docht, ein Funke, die Flamme springt auf, „Zweiter Advent!“ und ein Hüpfer. Das merkt sich jedes Gerät für sich und nur für diesen Tag (wie die ausgepustete Kuchenkerze); nach dem Neuladen zündet er sie noch einmal an. Kommt er nicht dazu (er schläft, ist verreist, die Karte ist nicht zu sehen, Gewitter), brennt sie ab der Abenddämmerung von selbst, spätestens ab 17 Uhr. Mit „Bewegung reduzieren“ gibt es keinen Funken und keinen Hüpfer, die Flamme blendet nur ein.
- **Leckerli für Winter und Frühling:** In den Päckchen stecken vier neue Leckerli: Haselnüsse (November bis Februar), Bratapfel (Dezember bis Februar), Plätzchen (im Dezember) und eine Möhre (März und April). Von Dezember bis April gab es bisher nur das Blumensträußchen, jetzt bietet jeder Monat mindestens zwei. Er hält sie hoch, frisst sie gleich, und im Tagebuch stehen sie mit Bild und Namen. Satt +15 und Glück +15 wie bisher.
- **Tagesplan unverändert:** Die vier neuen belegen die Nummern 12 bis 15 in `gift.i`, damit sind die vier Bits voll. Gewürfelt wird weiter nur auf dem Gerät, das verschenkt (`giftTreat`, nur Nummer und Monat), alle anderen lesen die Nummer aus dem Plan.
- **Geräte, die noch 0.42 zeigen:** Verschenkt ein Gerät mit 0.43 eins der neuen Leckerli, springt auf einem noch nicht neu geladenen Gerät der Deckel ab, es kommt aber nichts heraus, und im Fuß des Tagebuchs steht einmal „Schleife (giftOpen)“. Das Päckchen gilt als ausgepackt, Satt und Glück stimmen. Neu laden behebt es. Eine Nummer, die die Karte nicht kennt, zeigt künftig das Blumensträußchen, statt einen Fehler zu werfen (`giftItem`).
- **Schneeengel:** Liegt Schnee, schaut sich der Pika um, plumpst rückwärts hinein und schwingt zwei- oder dreimal Arme und Beine, dass der Schnee stiebt. Dann rappelt er sich auf, hüpft zur Seite und schaut sich den Abdruck stolz an („Ein Schneeengel!“): Bauch, Kopf, zwei runde Ohren, Flügel. Der Abdruck bleibt noch ein paar Sekunden, dann weht Schnee darüber.
- **Schneeball rollen:** Er scharrt eine kleine Kugel zusammen und schiebt sie mit Nase und Pfoten in zwei Etappen über die Wiese; sie wächst mit dem Weg (drei Größen) und hinterlässt eine Spur. Am Ende klopft er sie fest und lehnt sich an („so groß!“). In drei von zehn Fenstern wird sie zu groß und rollt das letzte Stück von selbst, er hüpft hinterher („halt!“ … „hab dich!“). Sie bleibt noch kurz stehen und sackt zusammen wie der Schnee-Pika.
- **Wie die anderen kleinen:** Beide gibt es nur bei liegendem Schnee, nicht bei Regen auf Schnee und nicht bei Gewitter. Zahl der Schwünge, Platz, Richtung, Sprüche und das Davonrollen stehen mit dem Fenster des Tagesplans fest, alle Geräte zeigen dasselbe. In den Schneeball steigt ein später geladenes Gerät mittendrin ein, in den Schneeengel nicht. Bei Schnee sind es jetzt neun kleine Beschäftigungen; der Schnee-Pika bleibt die häufigste. `MINI_W` wächst hinten um `angel` und `snowball`, trocken und bei Regen ändert sich keine Wahl.
- **Schmale Karten und „Bewegung reduzieren“:** Der Abdruck wird auf schmaler Wiese kleiner. Der Schneeball rollt höchstens 1,5 Pika-Breiten und sonst so weit, wie zwischen Vorrat und Stein Platz ist; auf noch schmaleren Karten wächst er am Platz. Mit „Bewegung reduzieren“ legt sich der Pika nicht hin (der Abdruck blendet neben ihm ein), und die Kugel wächst am Platz, ohne zu rollen.
- **Vorschau:** Neue Knöpfe „Adventssonntag (Kerze anzünden)“, je einer für Haselnüsse, Bratapfel, Plätzchen und Möhre, „Schneeengel (Schnee)“ und „Schneeball (Schnee)“. „Aktion!“ startet die Aktion zum zuletzt gedrückten Festtags-Knopf.
- **Tests:** `test/advent.test.mjs`, `test/leckerli.test.mjs` und `test/schnee.test.mjs`. 219 Tests.
- **Tagesplan:** Ein Urlaubs-Schritt ohne Urlaub im Plan (nur aus der Vorschau, Knopf „Urlaub seit 3 Tagen“) warf einen Fehler und blockierte danach jede weitere Änderung am Plan dieser Karte. `planApply` übergeht ihn jetzt.

## 0.42.2 (2026-11-22)

Zehn Fehler aus dem Audit vom 22.11.: Der Tagesplan geht nicht mehr verloren, der Urlaub ist still, die Freunde sind vollständig.

- **Tagesplan überschreibt nichts mehr von einem veralteten Stand aus:** Eine Karte schreibt den Plan nicht, solange sie nicht sicher weiß, was im Helfer steht: abgehängt (andere Ansicht, im Hintergrund weggeräumtes Panel), getrennt (auch wenn ihr letztes hass-Objekt noch „verbunden“ sagt) oder nach dem Wiederverbinden noch ohne frische Zustände (`_planBlind`). Ihre Änderungen warten und kommen auf den frischen Stand. Bisher sendete eine abgehängte Karte ohne Echo ihren alten Plan bis zu 30 Minuten lang alle 15,4 s neu, und ein Gerät, das aus dem Hintergrund zurückkam, schrieb seinen Stunden alten Plan, bevor der neue da war: Ausgepackte Päckchen, Album, Streicheln und Erlebnisse der Zwischenzeit waren weg (so am 21.11. im Verlauf des Helfers zu sehen: Streichelzähler von 23 auf 15, Kirbys Besuch vergessen).
- **Was nur wächst, fällt nicht zurück:** Schreibt doch ein Gerät von einem veralteten Stand aus (etwa noch mit 0.42.1), behalten die anderen Streichelzähler und Erlebnisse des Tages und, wenn der Stand erwiesen alt ist, verschenkte und ausgepackte Päckchen, Album, Stufen und Freundschaftstage, und schreiben sie nach 2 s zurück (`planKeep`). Streicheln, das noch nicht gesendet war, zählt auf den fremden Stand obendrauf. Das gilt auch, wenn derselbe alte Stand immer wieder kommt, und ein von Hand geleerter Helfer setzt weiter alles zurück. Lehnt HA ein Schreiben des Plans ab, versucht es die Karte in wachsenden Abständen wieder (5 s bis 5 Minuten) statt alle 5 s. Das Format des Helfers bleibt, wie es ist.
- **Zustand im weggeräumten Panel:** Auch Satt, Glück und Sauber sendet eine Karte nicht mehr, wenn die Verbindung getrennt ist, ihr letztes hass-Objekt aber noch „verbunden“ sagt. Ihr zwei Stunden alter Stand überschrieb sonst das Füttern eines anderen Geräts.
- **Verreist und trotzdem „Hallöchen!“:** Im Urlaub rief der Pika beim Einschalten des Bildschirms „Hallöchen!“ mit Herz über dem Schild an der Tür, nachts schwebte „z z“ über dem Eingang. An Neujahr rief er „Frohes Neues!“ und am 11.11. „Helau!“. Seine Sprech-Ebene war nicht mit ihm versteckt (`.psay.fort` fehlte im Stil), und `_festForce` ging an der Urlaubs-Weiche vorbei. Solange er weg ist (`_urlaubFern`), grüßt, blinzelt und feiert er nicht mehr; das Feuerwerk steigt weiter. Der Plüsch-Pino ist mit ihm versteckt.
- **Abendlicht am Mittag:** Schlief ein Gerät, als der Urlaub begann, blieb es den ganzen Urlaub über beim Schlafen: Der Himmel zeigte mittags Abend (ohne Sonnenstand den ganzen Tag Nacht), und der Takt brach das Warten alle 20 s ab. Solange er fort ist, folgt der Schlaf jetzt still der Uhr (`_urlaubSchlaf`), ohne Gähnen und Aufwachen.
- **Schild und Postkarte blieben im DOM:** Der Zeitgeber, der sie nach dem Ausblenden entfernt, hielt die Variable, die gleich danach `null` wird („Cannot read properties of null (reading 'remove')“). Beide verschwinden jetzt nach 0,9 s wirklich.
- **Tonne an zwei Tagen hintereinander:** Stand am Dienstag die Bio-Tonne an und am Mittwoch der Gelbe Sack, und war die erste am Montagabend als „steht draußen“ angetippt, verschwand am Dienstagnachmittag auch die zweite, sobald jemand streichelte. Das vom Vortag übernommene Bit gilt jetzt nur noch für die Tonne, die gestern schon stand (`binDone`).
- **Rufus' Brauen:** Die Fellbüschel über den Augen trugen die Klasse der Mimik-Brauen des Pikas (`.brow`), und die ist ohne Mimik ausgeblendet, derselbe Fehler wie bei den Ohren in 0.42.1. Sie heißen jetzt `rbrow` und sind immer da. Im Tagebuch zeigte Kirbys Bild dafür die geraden Brauenstriche des Pikas; `.fri` blendet sie aus.
- **Kirby putzt sich mit zwei Armen:** Beim Putzen kamen die Pfoten ans Gesicht, die Stummelärmchen blieben an der Seite stehen. Sie verschwinden jetzt, solange er sich putzt.
- **Sprechblasen der Freunde:** Ihre Schrift hing an der Größe des Freunds, Katzumi sprach bei Standardhöhe in 5,4 px. Jetzt sind es mindestens 10 px; die Blase des Pikas bleibt, wie sie war. Auch die Piepser (Maus, Glöckchen) haben mindestens 10 px.
- **Gummistiefel neben der Gießkanne:** Die Stiefel der Garderobe standen genau auf der Gießkanne aus den Päckchen. Steht links der Tür schon etwas (Kanne, Festdeko), rücken sie links daneben auf den Boden, am Erdhügel links neben die Laterne; ist es dort eng, werden sie bis auf 70 % kleiner.
- **Plüsch-Pino:** Der Pika rief ihn beim Namen des letzten Gasts („komm, Katzumi!“). Er heißt wieder wie Pino.
- **Tests:** Neu sind `test/welt.mjs`, eine Testwelt mit eigener Uhr und nachgestelltem HA für mehrere Karten, und `test/zwei-karten.test.mjs` (Echo, Zusammenführen, verlorenes Schreiben, veralteter Stand, abgehängte Karte, eine echte Karte 0.42.1 als Gegenspieler). 182 Tests.

## 0.42.1 (2026-11-15)

Rufus hat wieder Ohren.

- **Rufus' Schlappohren:** Sie lagen seit 0.41 an der Stelle von Pikas Putz-Ohr, in der Gruppe `.fear`, und die ist außer beim Ohrenputzen ausgeblendet. Rufus war darum in der Karte und im Tagebuch ohne Ohren zu sehen. Seine Gruppe trägt jetzt nur noch `hd` (bewegt sich weiter mit dem Kopf), die Ohren sind immer da. 151 Tests.

## 0.42.0 (2026-11-14)

Die Hängematte steht nicht mehr dauernd auf der Wiese, und vier Symbole im Tagebuch sind klarer.

- **Hängematte nur fürs Nickerchen:** Will er ein Nickerchen machen, sucht er sich einen freien Platz (`_hamSpot`, fest je Tag, neben Geräten und Festkram wie andere Requisiten), stellt erst das linke Gestell auf, dann das rechte, und spannt das Netz von links hinüber (`.build`, 1,9 s, kleine Staubwölkchen). Danach schaukelt und döst er wie bisher. Nach dem Aufstehen baut er sie wieder ab: Netz einholen, Gestelle umlegen (`.fold`, 1,1 s), weg ist sie. Beim Auspacken steht sie kurz zum Zeigen da (und zum Schaukel-Trick), dann baut er sie ab.
  - Sie steht nur, solange `_hamOut` gilt. Wird er unterbrochen, bevor er drinliegt, räumt `_cleanup` sie weg (mit derselben Abbau-Animation); liegt er schon drin, holt ihn `giftHamDown` heraus und baut sie danach ab.
  - Auf der Wiese liegen damit nur noch Wollknäuel und Gießkanne; die tägliche Auswahl „höchstens zwei“ entfällt. Das Nickerchen kann er machen, sobald die Hängematte im Album ist.
  - Bewegung reduzieren: Auf- und Abbau nur ein- und ausblenden.
- **Besuch im Tagebuch:** Die Bilder von Kirby, Rufus und Katzumi zeigten alle versteckten Requisiten der Figur zugleich (Hüte, Brille, Reifen, Blattschirm …). Jetzt schaltet die Klasse `fri` im Tagebuch den Grundzustand der Figur ein (wie in der Karte), und alle drei sind auf den ganzen Körper zugeschnitten (Rufus ragte über den Kreis hinaus).
- **Flugzeug im Tagebuch:** neu gezeichnet, von oben und spiegelgleich, Nase nach rechts (das alte stand schief).
- **Saugroboter im Tagebuch:** eigenes Symbol schräg von oben (runde Scheibe mit Rand, Laserturm, Seitenbürste) statt der Seitenansicht aus der Szene; in der Szene fährt er weiter von der Seite.
- Vorschau: „Schaukeln“ legt die Hängematte samt Trick ins Album, er stellt sie auf und schaukelt. 151 Tests.

## 0.41.0 (2026-11-12)

Neue Freunde: Statt Pino kommen manchmal Kirby, Rufus oder Katzumi zu Besuch, nach drei Kuscheltieren.

- In jedem Besuchsfenster (30 Minuten) kommt einer von vier Freunden: Pino (Anteil 0,4), Kirby, Rufus und Katzumi (je 0,2). Gewählt wird aus der Uhr (`seedRnd('friend', fenster, 4)`, `friendKind`), darum auf allen Geräten derselbe. Wann und wie lange, bleibt wie bisher. Die Anteile und Größen stehen in `FRIENDS` (`src/logik/besucher.js`).
- Alle drei entstehen wie Pino aus der Pika-Grafik (`src/grafik/freunde.js`) und spielen dieselben Spiele (Begrüßen, Fangen, Zusammensitzen, Stein, Knabbern, Piep-Duett), Eigenleben, Streicheln und Abschied inklusive. Der Pika ruft sie beim Namen („Kirby!“, „tschüss, Rufus!“, „komm, Katzumi!“), das Etikett zum Antippen heißt „Rufus streicheln“ usw.
  - **Kirby** (0,92): goldbraune Zottelkugel mit Fellstrich, kleine helle Halbkreis-Ohren, flache helle Schnauze mit dunkler Bärennase, große dunkle Füße, Stummelärmchen.
  - **Rufus** (0,7): cremeweiß, liegende Bohnenform mit feinem Zottelrand und Locken-Wellen, Schlappohren oben nach außen gekippt und innen fast schwarz, glatte Schnauze mit großer hellbrauner Nase (der Mund sitzt darauf etwas tiefer), Fellbüschel als Brauen, zottelige Pfoten.
  - **Katzumi** (0,5): glatte Mochi-Kugel in Apricot, rostbraune Stirnzeichnung, rosa Spitzohren, Augen mit gelbgrünem Rand etwas weiter auseinander, rosa Näschen über dem ω-Mund, kurze Schnurrhaarstriche, keine Brauen.
  - Die zotteligen Umrisse rechnet die Karte beim Laden aus (feste Startwerte, überall gleich), ohne Browser-Messung; darum laufen Bau und Tests weiter in node.
- Die Größe hängt am Freund, der gerade da ist (`_frSc`): Lage auf der Wiese, Sprechblase, Schatten und Herzchen skalieren mit. `FRIEND_SCALE` (0,85) gilt weiter für Pino.
- Tagebuch und Chronik: Neue Bits `kirby`, `rufus`, `katzumi` im Tagesgedächtnis (`MEM_BITS` 12–14, die alten bleiben, wo sie waren; ältere Karten behalten unbekannte Bits). Im Tagebuch dieselben Sätze wie bei Pino, mit dem Namen und einem Bild des Freunds. In der Chronik `besuch=pino,kirby,rufus,katzumi,vogel,falter` in dieser Reihenfolge.
- Bleibt Pino: `friend_name`, Urlaub bei Pino, der Plüsch-Pino, Träume und Murmeln im Schlaf. `friend: false` schaltet alle vier ab, im Editor heißt der Schalter jetzt „Pino und Freunde kommen zu Besuch“.
- Vorschau: Knöpfe „Kirby kommt“, „Rufus kommt“, „Katzumi kommt“. Der Entwurf mit allen Posen und Größen liegt in `dev/kirby-entwurf.html`. 151 Tests.
- Bundle +15 kB.

## 0.40.1 (2026-11-12)

Safari auf iPhone und iPad: In der Dämmerung, nachts und bei bedecktem Himmel war der Erdhügel rechts senkrecht abgeschnitten (die Vorratsnische nur halb zu sehen), der Stein links und rechts (das Geröll). Gemeldet mit einem Bildschirmfoto vom Smartphone-Dashboard um 20:59. In Chrome (Vorschau, Kiosk-Tablets) war alles richtig.

- Ursache: Seit 0.38 liegt der Lichtfilter (`.shade`) auf jeder Figur einzeln statt auf der ganzen Schicht. Bau und Stein malen absichtlich über ihre viewBox hinaus (`overflow: visible`). Safari schneidet ein Element mit Filter an seinen Boxen ab, und was ein `<svg>` über seine eigene Box hinaus malt, zählt dort nicht mit. Bei vollem Tageslicht gibt es keinen Filter, darum fiel es tagsüber nicht auf.
- Behoben: Die Box des `<svg>` ist jetzt so groß wie die Zeichnung. `rand` am Areal (bzw. `LOOKOUT_RAND` am Stein) sagt in viewBox-Einheiten, wie weit die Zeichnung hinausragt; `randStil` (`src/grafik/areale.js`) gibt dem `<svg>` so viel `padding` und denselben negativen `margin`. Die Zeichnung bleibt, wo sie war, die Hüllen `.burrow` und `.lookout` behalten ihre Maße, damit auch Eingang, Wege, Ebenen und Trefferflächen. Ränder: Erdhügel rechts 28 (die Flanke reicht bis x 126), links 5; Felsbau 6 / 4,5 und unten 2,5; Geröllhalde je 1 links und unten; Baumstumpf keiner; Stein links 25,5, rechts 20. Die Festdeko am Bau (Lichterkette, Luftschlangen) bekommt den Rand ihres Areals.
- Die vergrößerte Box fängt keine Tipps (`pointer-events: none` am `<svg>` von Bau und Stein), die gemalten Formen wie bisher.
- Lokal ließ sich das Abschneiden nicht nachstellen: Das WebKit von Playwright unter Windows malt Hügel und Stein auch mit 0.40.0 vollständig. Vermutlich schneidet erst das Compositing von Safari auf iOS (Core Animation, die Figur wird für `transition: filter` eine eigene Ebene) ab. Die Box des `<svg>` zählt in jeder Engine zur gefilterten Fläche.
- Geprüft in Chromium und WebKit (Playwright), alle vier Areale: Die Zeichnungen liegen auf den Bruchteil eines Pixels gleich wie mit 0.40.0, ebenso die Hüllen. Die Messung des Überstands in vollen Nachtszenen (Advent mit Lichterkette, Haus-Bote, Päckchen, Futter, Besucher): mit 0.40.0 Bau bis 54 px und Stein 37 / 28 px hinaus, jetzt nichts mehr. Übrig sind 1 bis 3 px an der Unterkante von Futter, Päckchen und Haus-Geräten; die liegen hinter dem Erdstreifen des Grases oder unter der Karte und sind nicht zu sehen. Auf dem iPhone selbst noch nicht geprüft.
- Neu für die Entwicklung: `buehneUeberstand(karte)` in `dev/buehne-aufnahme.js` misst, was Elemente mit Filter über ihre Boxen hinausmalen; in der Vorschau der Knopf „Überstand prüfen“ (Zeile Tiefe). Zwei Tests rechnen die Ausdehnung der Zeichnungen von Bau und Stein aus dem SVG nach und prüfen, dass der Rand reicht und nicht viel größer ist als nötig (dabei fiel auf, dass der Felsbau links 5,75 hinausragt, nicht 5,5). 149 Tests.

## 0.40.0 (2026-11-12)

Offenes Fenster: Ist im Haus ein Fenster offen, öffnet der Pika das runde Fenster an seinem Bau. Alles folgt aus den Kontakten in HA, darum zeigen alle Geräte dasselbe; der Tagesplan braucht kein Zeichen. Nur der Erdhügel (`areal: huegel`) hat ein Fenster. Zustand und Tagesplan in den Helfern bleiben, wie sie sind.

- Neue Option `signals.window`: ein Kontakt oder eine Liste, Einträge auch als `{ entity, name }` (eigener Name im Fähnchen, nur im YAML). Im Editor ein Feld mit mehreren Kontakten in der Gruppe „Haus-Signale“.
- „Offen“ heißt: Ein Kontakt ist mindestens 30 s offen (`on`). „Zu“ heißt: Seit 20 s ist keiner mehr offen. Gerechnet wird mit `last_changed` und der Uhr von HA, nicht mit dem Laden der Seite. `unavailable`, `unknown` und leere Zustände zählen als zu.
- Fenster geht auf, und der Pika ist wach und frei: Er spitzt die Ohren, hoppelt in den Bau, der Flügel schwingt an der linken Kante auf, er schaut mit dem Kopf heraus (Pfoten auf dem Sims), schnuppert und sagt „frische Luft!“ (Sprechblase am Fenster), dann kommt er wieder heraus. Schläft er, ist Nacht oder Urlaub, ist er beschäftigt oder die Karte nicht zu sehen, geht es von selbst auf. Kommt ein angesetzter Auftritt nicht dran, geht es nach 15 s von selbst auf. Ein liegengebliebener Auftritt (über Schlaf oder Abhängen) verfällt nach einer Minute.
- Solange offen: Die Vorhänge wehen nach außen über den Rahmen. Auf der Seite, wohin der Wind im Bild weht, wehen sie weit, auf der anderen wenig; bei mehr Wind weiter und schneller (`_windDir`, `_wind`). In Dämmerung und Nacht leuchtet das Zimmer warm, und Licht fällt auf den Hügel. Flügel und Vorhänge haben dafür ihre warme Kopie (`.lt`, wie das Fensterlicht im Bau). Bei Wolken und in der Dämmerung dämmert das Fenster mit dem Bau (Licht `LICHT`, nicht nachts). Sieht er fern, flackert es im offenen Fenster in der Farbe des Fernsehers. Bei „Bewegung reduzieren“ hängen die Vorhänge schräg still, die Nase schnuppert nicht.
- Alles zu: Ist er in der Nähe (höchstens 30 % der Kartenbreite vom Fenster) und frei, schließt er es selbst: Kopf heraus, Flügel zu, „zu!“ oder „so.“, wieder heraus. Sonst schließt es von selbst.
- Antippen des offenen Fensters (nur der Kreis, nicht der Hügel daneben) zeigt 9 s lang ein Fähnchen wie bei den Geräten: „offen: Küche, Bad unten · seit 12 Min“. Es nennt höchstens drei Namen, der Rest steht als „+2“. In der Nachfrist steht „alle zu · gerade eben“. Die Namen kommen aus HA ohne „Fenster“ oder „Fensterkontakt“ davor. Auch per Tastatur erreichbar, mit Beschriftung für den Bildschirmleser.
- Laden während offen: Das Fenster ist sofort offen, ohne Auftritt, mit demselben „seit“. Ändert jemand die Kontakte im Editor oder das Areal, gilt das ebenso.
- Ebene: neuer Rang `fenster` auf der Reihe des Baus, über Fensterlicht und Fernsehlicht, unter der Festdeko am Bau (`src/logik/buehne.js`). Mit und ohne `depth` gleich. Die Bühnen-Aufnahme kennt das Fenster (`dev/buehne-aufnahme.js`, die volle Szene öffnet zwei Fenster). In `test/buehne-szene.json` ist es in `huegel-breit` nachgetragen; die übrigen Figuren und ihre Reihenfolge blieben bei der neuen Aufnahme unverändert.
- Gemessen im 7-Tage-Verlauf der neun Fenster- und Türkontakte im Haus (bis 12. 11. 2026, liegt als `test/fenster-verlauf.json` bei den Tests):
  - 25 Lüft-Episoden, gut drei am Tag.
  - Bad unten stand bis knapp 3 Stunden offen, die Balkontür in einer Nacht über 9 Stunden.
  - Die Tür der Kammer (Hauswirtschaftsraum) flatterte am 10. 11. fünf Minuten lang mit 40 Wechseln (Pausen bis 11 s). Mit der Nachfrist von 20 s ist das ein Lüften; ohne sie ginge das Fenster am Bau fünfmal auf und zu.
  - Am Morgen des 11. 11. waren fünf Fenster zugleich offen, ein Lüften.
- Grenzen:
  - Ein frisch geladenes Gerät kennt die Vorgeschichte nicht. Lädt es mitten im Flattern oder in den 20 s Nachfrist, zeigt es kurz „zu“, die anderen „offen“. Am Verlauf nachgerechnet, Ladezeitpunkt alle 10 s über die ganze Woche: bei 80 von 60 124 (0,13 %). Die andere Regel („offen, sobald einer offen ist“) läge bei 97. Damit so ein Gerät den Auftritt nicht mitten im Lüften spielt, gibt es in den ersten 50 s nach dem Laden keinen Auftritt, nur das Fenster.
  - Geht ein offener Kontakt beim Neustart von HA kurz auf `unavailable`, zählt „seit“ danach neu. War er länger als 20 s weg, geht das Fenster am Bau dazwischen zu.
  - Ob er hinläuft, entscheidet jedes Gerät für sich (wie bei der Haustür). Das Fenster selbst ist auf allen gleich.
  - Einträge mit `name` kann der Editor nicht darstellen (das Feld ist eine einfache Liste von Kontakten).
- Bewusst nicht: Erinnerungen bei Kälte oder Regen, ein Fenster an Felsen, Baumstumpf und Geröllhalde (dort werden die Kontakte gar nicht gelesen).
- Vorschau, Zeile Haus-Signale:
  - „Fenster: Küche auf (seit 35 s)“, „alle zu“, „zwei Fenster offen“, „Nacht, Fenster offen“, „Fähnchen“.
  - „Kammer flattert (wie am 10.11.)“: erst 35 s offen, dann Wechsel nach 1 bis 18 s in Echtzeit; das Fenster bleibt offen.
  - „Pika: Fenster auf“: der Auftritt, nur in der ersten Minute nach dem Öffnen.
- Geprüft in der Vorschau: Auftritt Auf und Zu, Schließen von selbst, Nacht mit Licht, Fähnchen, Flattern, Wolken, `depth`, zwei Karten (breit und schmal). Bildschirmfotos bei Tag (Kopf im Fenster) und Nacht.
- Ein Review des Diffs ohne Kenntnis der Absicht im Einzelnen hat Folgendes gefunden. Behoben:
  - Das ganze Kästchen um das Fenster fing Tipps ab.
  - Der Auftritt spielte auf einem frisch geladenen Gerät mitten im Lüften.
  - Ein liegengebliebener Auftritt lief am nächsten Morgen.
  - Nach dem Abhängen blieb das Fenster unter Umständen falsch gezeigt (jetzt gleicht der Takt alle 20 s an).
  - Ein Optionswechsel spielte einen Auftritt.
  - Das Zumachen prüfte vor dem Schließen nicht noch einmal.
  - Ein Übergang blieb nach dem Laden aus.
  - Das Fähnchen nannte in der Nachfrist Namen.
  - Die Farbe des Fernsehers fehlte im Fenster.
  - Bei Wolken und in der Dämmerung blieb das Fenster hell.
  - Der Knopf „flattern“ zeigte nichts.
- Entwicklung:
  - 82 Module, neu: `src/logik/fenster.js`, `src/karte/fenster.js`, `src/grafik/fenster.js` und `src/stil/fenster.js`. `src/karte/` hat jetzt 31 Module.
  - 147 Tests, 7 davon neu: Option und Namen; die Regeln 30 s, 20 s und unavailable; der echte Verlauf mit Flattern, lange offen und mehreren zugleich; Laden während offen; die Entscheidung der Karte; Selbstheilung; Editor und Ebene.

## 0.39.2 (2026-11-12)

Messung der Bildrate auf dem echten Gerät. Am Verhalten der Karte ändert sich nichts.

- Neues Modul `src/karte/messung.js`: Nennt die Adresse der Seite `pika_messung` (zum Beispiel `…/dashboard-kiosk-modern/0?pika_messung=1`), misst die Karte einmal 8 s nach dem Laden die Bildrate über requestAnimationFrame, in sechs Phasen zu 8 s: Tag und Dämmerung (Sonne 28° bzw. 3°), mit und ohne `depth`, Dämmerung mit `depth` zweimal (Streuung). Je Phase: Bilder je Sekunde, Median und 95. Perzentil der Abstände, lange Abstände (über 34 ms), der längste, die Zahl der Elemente mit Filter und die laufende Beschäftigung. Danach stellt sie Licht und Konfiguration zurück und schreibt das Ergebnis ins Systemprotokoll von HA (`system_log.write`, Logger `pika_pet_card.messung`; geht das nicht, als Benachrichtigung „Pika-Messung“) und in die Konsole. Ohne den Zusatz in der Adresse passiert nichts.
- Kommen keine Bilder (Bildschirm geht aus, Seite verborgen), endet jede Phase nach 10 s trotzdem, und alles wird zurückgestellt. In der Vorschau mit verborgener Leiste geprüft (0 Bilder, Licht und `depth` danach wie vorher).
- Gedacht für das Kiosk-Tablet, auf dem sich sonst nichts messen lässt: `fully_kiosk.load_url` mit dem Zusatz, Bildschirm an, nach etwa 75 s das Protokoll lesen (`system_log/list`), dann die normale Seite laden.
- Gemessen auf dem Kiosk-Tablet (Fire, 1400 × 919 bei Pixeldichte 2, Bildschirm mit 120 Hz) am 12. 11. um 15:39, `depth` an und aus, Sonne 28° und 3°: in allen sechs Phasen 115 bis 119 Bilder je Sekunde, Median 8,3 ms, 95. Perzentil 8,4 ms. Der Himmel war bedeckt, der Lichtfilter darum in allen Phasen an (`.shade`). Mit 33 bis 35 gefilterten Elementen (Bau, Stein, Schätze, Futter, Häufchen …) wie mit 5: kein Unterschied, kein langer Abstand. Lange Abstände gab es nur in der ersten Phase gleich nach dem Laden (2, längster 117 ms) und einen in der letzten (42 ms). Der Filter je Figur aus 0.38 kostet auf diesem Tablet also nichts Messbares.
- Entwicklung: 78 Module (`src/karte/` 30), weiterhin 140 Tests.

## 0.39.1 (2026-11-12)

Feinschliff der Tiefe: Besucher auf der hinteren Spur sehen aus und bewegen sich wie hinten, und ein Test prüft die Bühne jetzt am echten Stil. Ohne `depth` ändert sich nichts.

- Dunst: Maus, Frosch und Schnecke auf der hinteren Spur bekommen denselben Hauch wie Pika und Pino (etwas heller, weniger satt, nur bei Tag und klarem Himmel, Übergang 1 s). Er liegt auf der inneren Hülle (`.mf`, `.cf`), das Licht der Dämmerung bleibt außen. Frosch und Schnecke kommen nur bei Regen, also bei bedecktem Himmel: Bei ihnen bleibt es ohne Dunst.
- Perspektive: Hinten sind die Sätze des Froschs kürzer (um die Größe dort, 0,8; in der Vorschau 31,8 px statt bis 54,6 px), die Schnecke kriecht und die Maus läuft und flitzt um dieselbe Größe langsamer (Mittel der Größe am Anfang und am Ende des Wegs, `_critPace`). Ohne hintere Spur ist der Faktor genau 1, die Zeiten sind dieselben wie in 0.39.0.
- Festtage: Auf der hinteren Spur setzen sich Besucher auch hinter Kürbis, Stiefel, Kranz, Kuchen oder Geschenk. Vorn rücken sie weiter daneben (die Deko verdeckte sie sonst ganz), hinten schauen sie höher und kleiner darüber, und genau das zeigt die Tiefe (`_festClear` mit Spur).
- Größenwechsel: Steht der Pika auf der hinteren Spur, wenn sich die Größe der Karte ändert, rückt er anteilig mit und bleibt dabei im Bereich der Spur. In der Vorschau (380 → 300 px breit) stand er bisher bei x = 103, 31 px links vom Anfang der Spur, jetzt bei 134.
- Test am echten Stil (Hinweis aus dem Review von 0.38): Der Testexport enthält jetzt das Stylesheet der Karte (`STYLES`, in der Reihenfolge von `_build`). Zwei neue Tests lesen seine Regeln. Der erste prüft, dass keine der 16 Schichten (`.land`, `.flowers` … `.hb-f`) z-index, Filter, Deckkraft, transform oder Ähnliches bekommt, das sie wieder zu einem eigenen Stapel machte, und dass Blumen und Futter keine Tipps fangen. Der zweite prüft, dass jede Figur am Boden das Licht der Dämmerung trägt und keine eigene Filter-Regel (Schatten, Gold, Nacht) es ihr nimmt, ohne dass eine stärkere Regel beides zusammen setzt. Gegenprobe: Ohne die Regel für goldene Schätze und mit einem Filter auf `.kites` sind beide rot.
- Entwicklung: 140 Tests, grün auch mit `TZ=Asia/Tokyo`, `TZ=UTC` und `TZ=America/Santiago`.

## 0.39.0 (2026-11-12)

Tiefe: Mit `depth: true` nutzt die Karte jetzt die Bühne aus 0.38. Die hintere Spur führt über die ganze Wiese, Pino und die Besucher stehen in der Tiefe, und beim Mitfahren steht der Pika vorn auf dem Saugroboter. Ohne `depth` ändert sich nichts. `depth` bleibt ein Prototyp (Standard aus, nur im YAML). Zustand und Tagesplan in den Helfern bleiben, wie sie sind.

- Hintere Spur über die ganze Wiese: von der Mitte des Heuhaufens (Areale mit Nische: rechts neben ihr) bis an den rechten Rand (`_laneRange`), bisher nur zwischen Heu und Stein. Heu und Aussichtsstein stehen auf der Bühne davor und verdecken ihn jetzt richtig; hinter dem Stein schaut er gerade noch darüber. Links davon steht der Bau: Er liegt hinter der Spur, seine Tür auf der Bodenlinie, wer hinten an ihm vorbeiginge, stünde in der Wand. Den Trick `.hinten` gibt es seit 0.38 nicht mehr. Wie oft er nach hinten geht, bleibt (etwa zwei von fünf Malen beim Herumhoppeln, nicht bei Nässe).
- Pino auf beiden Spuren: Er bekommt eine eigene Spur (`fr.lane`), steht hinten wie der Pika höher und um 0,8 kleiner (um die Füße), seine Sprechblase geht mit, und seine Ebene kommt aus der Bühne (`_frZ`), beim Spurwechsel auf halbem Weg (in der Vorschau gemessen: Hopser von 720 ms, Wechsel nach 360 ms). Beim Herumhoppeln geht er etwa jedes dritte Mal nach hinten (nicht bei Nässe), jede andere Beschäftigung holt ihn nach vorn. Auf derselben Spur steht der Pika vor ihm, auf verschiedenen der vordere.
- Fangen um- und hintereinander: Der Läufer nimmt die andere Spur als der Fänger. Er wechselt die Spur nie, während er am Fänger vorbeimuss (die Ebene wechselt auf halbem Weg, er liefe sonst sichtbar durch ihn hindurch); stehen sie schon auf verschiedenen Spuren, flitzt er in der Hälfte der Runden direkt vor oder hinter ihm vorbei. Der Fänger folgt ihm in der Hälfte der Runden auf seine Spur. Vor dem Schluss (Luftsprung, Herzchen) gehen beide nach vorn.
- Maus, Frosch und Schnecke bekommen eine Tiefe statt der Schichten `.mice` und `.mice-f`: eine Schicht, jeder Besucher setzt seine Ebene selbst (`_critZ`) an der Stelle, an der er bisher umgehängt wurde. Hinter dem Stein ganz hinten wie bisher; draußen auf der Wiese nehmen sie mit `depth` etwa bei jedem zweiten Besuch die hintere Spur (Maus beim Flitzen über die Wiese, Frosch, Schnecke; über die Kuppe des Steins schaut die Maus weiter von hinten). Dort sind sie kleiner (stufenlos auf dem schrägen Weg vom Stein auf die Spur), hinter Blumen, Heu, Stein und dem Pika vorn. Ob ein Besuch hinten läuft, kommt aus dem Besuchsplan (eine bisher unbenutzte Zufallszahl des Seeds) und ist auf allen Geräten gleich; alle anderen Entscheidungen des Besuchs bleiben dieselben. Geht der Pika zu einem Besucher hin, nimmt er dessen Spur.
- Ohne `depth` gleich: Für Maus, Frosch und Schnecke mit 25 Seeds je Art (auch mit Flucht) verglichen, Bündel von 0.38 gegen das neue, mit nachgestellter Uhr: jede Stelle, jeder Übergang, jede Sprechblase gleich, nur die Ebene steht jetzt am Element statt an der Schicht. Pino ohne `depth`: gleiche Stelle, gleiche Ebene (`BZ.pino`), keine zusätzlichen Zufallszahlen. Die neun Szenen der Bühne neu aufgenommen: dieselbe Reihenfolge wie die Bühne vorgibt.
- Mitfahren vorn: Mit `depth` steht der Pika beim Mitfahren auf der Scheibe des Saugroboters (Oberkante bei 7 von 18 der Grafik, auf dem vorderen Wiesenstreifen und damit unter der Bodenlinie) und vor allem anderen (neuer Rang `reiter` hinter dem Saugroboter), in voller Größe (er steht vorn, nicht hinten wie auf dem Stein). Ohne `depth` wie bisher knapp über der Kuppel hinter dem Roboter.
- Die Spur bleibt je Gerät und steht nicht im Tagesplan: Welche Beschäftigung läuft, ist weiter auf allen Geräten gleich, nur wer gerade wie weit hinten steht (Pika und Pino), nicht.
- Geprüft in der Vorschau, mit zwei Karten, in allen vier Arealen und drei Kartengrößen (600 × 248, Handy im Abschnitts-Layout 300 × 330, sehr schmal 230 × 200): Steht der Pika hinten, malt die Karte Bau, Pika, Stein und Heu in dieser Reihenfolge; die Stelle liegt im Bereich der Spur. Pino hinten, ein Besucher hinten, Fangen, Mitfahren und Dämmerung mit Bildschirmfotos. Grenze: Ändert sich die Größe der Karte, während er hinten steht, rückt er mit (wie bisher anteilig) und kann bis zum nächsten Schritt ein paar Pixel links vom Anfang der Spur stehen.
- Vorschau, Zeile Tiefe: „Pika hinter das Heu“, „Pika hinter den Stein“ (`_laneX`), „Pino hinten“ (`_frLaneNext`), „Besucher hinten“ (`_critLaneNext`), „Fangen“, „Mitfahren vorn“, „Dämmerung“, „Tag“ (das Datum bleibt).
- Entwicklung: Pino und die Besucher haben je ein Agent parallel umgesetzt (getrennte Dateien), gebaut und geprüft wird zusammen. 77 Module, 138 Tests (4 neue: Bereich der Spur, Reiter vorn, Pino auf beiden Spuren mit Wechsel auf halbem Weg, Besucher mit Ebene, Größe und Spur), grün auch mit `TZ=Asia/Tokyo`, `TZ=UTC` und `TZ=America/Santiago`. Die Testwelt kennt jetzt `performance`.

## 0.38.0 (2026-11-12)

Bühne: Wer vor wem steht, folgt jetzt aus dem Fußpunkt jeder Figur statt aus festen Schichten. Ohne `depth` sieht alles aus wie vorher; die Bühne ist die Grundlage für die Tiefe (0.39). Zustand und Tagesplan in den Helfern bleiben, wie sie sind.

- Bis 0.37 lagen ganze Schichten vor- oder hintereinander (`.mice`, `.land`, `.birds`, `.flowers`, `.foods`, `.gifts`, `.props`, `.friends`, `.pika`, `.fore`, `.grass`, `.poops` …), jede mit eigenem z-index (`--z-back` bis `--z-front`) und zum Teil mit dem Lichtfilter der Dämmerung. Ein Filter macht eine Schicht zu einem eigenen Stapel: Figuren aus verschiedenen Schichten konnten sich nie richtig überlappen, der Pika auf der hinteren Spur kam nur über einen Trick (`.hinten`, er rutschte unter Blumen, Futter und Schätze) hinter den Vordergrund, und hinter Heu und Stein gar nicht.
- Jetzt sind die Schichten nur noch Behälter, ohne z-index und ohne Filter. Jede Figur hat ihre Ebene selbst: `buehneZ(fuss, rang)` in `src/logik/buehne.js` (neu). `fuss` ist der Fußpunkt in Größeneinheiten H ab der Bodenlinie, weiter unten im Bild liegt davor; bei gleichem Fußpunkt entscheidet eine feste Rangfolge (`RANG`, 30 Einträge), die die Reihenfolge der Schichten bis 0.37 nachbildet. Fünf Reihen: Bau (−0,12 H), hintere Spur (−0,075 H, `LANE_DY`), Stein (−0,04 H), Bodenlinie (0) und der vordere Wiesenstreifen der Geräte, der Tonne und des Saugroboters (+0,07 H, `BOTE_FRONT_DY`). Die paar Pixel, um die Blumen, Futter oder Heu ins Gras sinken, zählen nicht als Schritt nach vorn: Was auf einer Reihe steht, hat genau deren Wert.
- Figuren mit festem Platz bekommen ihre Ebene im Stil (`BZ`, aus derselben Funktion), der Pika setzt sie im Skript (`_pikaZ`): auf der hinteren Spur aus deren Fußpunkt, im Bau mit dem Rang „Pika im Bau“ (vor den Vögeln, hinter Pino), auf dem Stein, im Sprung und beim Mitfahren mit dem Fußpunkt, von dem er abgesprungen ist. Der Wechsel der Spur wechselt die Ebene wie bisher auf halbem Weg. Den Trick `.hinten` gibt es nicht mehr; mit `depth` steht er auf der hinteren Spur jetzt aus demselben Grund hinter Blumen, Futter, Schätzen, Heu, Pino und dem Stein (die Spur reicht in 0.38 noch nicht hinter Heu und Stein).
- Wetter, Sprechblasen, Leiste, Effekte und Fähnchen bleiben über allem (`--z-wx` bis `--z-tag`, jetzt über der höchsten Ebene der Bühne: 24 040 + 1 bis + 5).
- Lichtfilter je Figur statt je Schicht: Bau, Stein, Heu, Futter, Vögel, Maus, Frosch, Schnecke, Drachen, Häufchen, Schätze (mit Päckchen, Ballon, Schild und Postkarte des Urlaubs, Garderobe) und Requisiten am Boden tragen ihn selbst, bei Vögeln und Besuchern auf der Grafik (die Hülle ist 0 × 0 groß). Er greift weiter nur, wenn er etwas ändert (`.shade`: Sonne unter gut 7°, bedeckt, Gewitter, Nacht; siehe 0.31), mit denselben Werten und demselben Übergang von 2,5 s. Wo ein Stück schon einen eigenen Filter hat (goldene Schätze, Postkarte mit Schatten, Schild und Postkarte nachts gedimmt), kommt das Licht wie bisher danach; wo es schon einen eigenen Übergang hat (Päckchen, Gießkanne, Garderobe, Schild, Postkarte, Requisiten, weggeräumte Häufchen, schmelzender Schnee-Pika), steht der Filter darin mit. Gemessen in der Vorschau bei Dämmerung, gleiche volle Szene (Areal fels): Bisher trugen 11 Schichten den Filter, immer, auch leere (Drachen, Requisiten). Jetzt tragen ihn die Figuren, die da sind: 21 (Bau, Stein, Heu, 4 Futter, 4 Schätze und die Garderobe, ein Vogel, drei Besucher, 4 Häufchen); insgesamt hatten 28 bzw. 42 Elemente der Szene einen Filter (die übrigen sind dieselben: Mond, Geräte, Festdeko, Tasse). Bei Tag sind es vorher wie nachher 13, keiner davon das Licht. Die gefilterten Flächen sind kleiner (je Figur statt je Schicht über die ganze Szene); ob ein schwaches Tablet das merkt, zeigt erst der Betrieb.
- Blumen verblassen bei Schnee je Blume (die Deckkraft an der Schicht hätte sie wieder zu einem eigenen Stapel gemacht).
- Nachgewiesen: Die Vorschau nimmt die Mal-Reihenfolge der Figuren aus dem echten DOM auf (`dev/buehne-aufnahme.js`: Stapelkontexte von der Szene abwärts, je Ebene nach z und DOM-Reihenfolge), in neun Szenen ohne `depth`: volle Szene mit Pino, Besuchern, Vogel, Futter, Schätzen, Garderobe, Festdeko (Nikolaus), drei Geräten mit Schildern, Tonne, Saugroboter und Häufchen in den Arealen fels (breit 600 × 248 und schmal 380 × 184) und hügel, dazu Besucher vor dem Stein, Malen, Steintürmchen, Pfützenspringen, Drachen und Advent bei Nacht mit dem Pika im Bau. Aufgenommen mit 0.37.0 (vorher, 337 Figuren) und mit der Bühne (nachher). `test/buehne-szene.json` hält beide fest. Ein Test prüft, dass die Bühne für alle 1 097 Paare, die sich überlappen, dieselbe Seite wählt wie 0.37 (ohne Ausnahme); ein zweiter, dass die Karte genau in der Reihenfolge der Bühne malt (alle 5 844 Paare der Aufnahme nachher).
- Abweichungen von 0.37, einzeln begründet:
  - Festdeko am Bau (Lichterketten, Girlanden, Laterne) steht auf der Reihe des Baus. Bis 0.37 lag sie (`--z-back`) über allem ohne eigene Ebene: über Glöckchen und Garderobe an der Tür und über dem Schild der Waschmaschine links am Bau. Jetzt hängen Glöckchen, Garderobe und Schild davor, wie sie vor der Wand hängen bzw. zum vorderen Rand gehören (Schild lesbar). In der Aufnahme berühren sich diese Paare in fünf Szenen (Bounding-Box der Deko über den ganzen Bau). Der Grund ist die Tiefe: Die Deko muss hinter dem Pika auf der hinteren Spur liegen, und der liegt hinter Schätzen und Schildern; beides zugleich geht nur so. Vögel und der Pika im Bau stehen weiter davor.
  - Fensterlicht und Fernsehlicht im Eingang liegen hinter dem Aussichtsstein statt davor (der Bau steht hinten, der Stein weiter vorn). Die beiden überlappen sich in keinem Areal und keiner Kartengröße der Aufnahme.
  - Antippen: Maus, Frosch und Schnecke hinter dem Stein (wenn sie über ihn schauen) lassen sich jetzt antippen und erschrecken. Bis 0.37 lagen die Schichten der Blumen, des Futters und des Landes (bildfüllend, ohne Ebene) im DOM darüber und fingen den Tipp ab; er ging als Welt-Tipp an die Szene. Blumen und Futter selbst fangen keine Tipps mehr (wie bisher nur auf der hinteren Spur): Wer dahinter steht, bekommt sie; die Antworten der Welt auf Blumen kommen wie bisher über die Szene.
- Bildschirmfotos aus der Vorschau bei Tag, Dämmerung und Nacht, vorher (0.37.0) und nachher, in derselben Szene: gleiches Bild, abgesehen von Zufall (wo Pino, Besucher und Futter stehen).
- Geprüft hat außerdem ein Review des Diffs ohne Kenntnis der Absicht im Einzelnen: gefunden und behoben das fehlende Licht auf goldenen Schätzen (ihr eigener Filter überdeckte die neue Regel), die Festdeko vor dem Pika auf der hinteren Spur, Blumen und Futter, die Tipps auf den Pika dahinter abfingen, und vier Übergänge ohne Filter.
- Vorschau: `preview.html?karte=dev/alt.js` lädt eine andere gebaute Karte zum Vergleich (zum Beispiel `git show 4f795f8:pika-pet-card.js > dev/alt.js`, steht in `.gitignore`). `dev/buehne-aufnahme.js` ist eingebunden: `buehneAlle(karten)` nimmt alle neun Szenen auf, `buehneFilter(karte)` zählt die Elemente mit Filter.
- Entwicklung: 77 Module (`src/logik/` 21), 134 Tests (4 neue: Reihen und Ränge samt Ebene jeder festen Art im Stil, Reihenfolge wie 0.37, Reihenfolge der Karte, Ebene des Pikas), grün auch mit `TZ=Asia/Tokyo`, `TZ=UTC` und `TZ=America/Santiago`. `node dev/gleichheit.mjs` passt hier nicht, es ist kein reiner Umzug.

## 0.37.0 (2026-11-12)

Haus-Signale: Was im Haus passiert, sieht man auch beim Pika. Eine eigene Schicht neben dem Haus-Boten, in der ein Zustand in HA ein Requisit, eine Pose oder einen Spruch auslöst und er nach festen Regeln daran erinnert. Die ersten vier Signale passen zu dem, was das Haus hergibt (gesucht und 7 Tage Verlauf gelesen): Müllabfuhr-Kalender, Wettervorhersage, Saugroboter, Kontakt an der Haustür. Eine Türklingel und eine PV-Anlage gibt es nicht, „Lüften“ wechselte in 7 Tagen nur zweimal und bleibt weg, ebenso eine Begrüßung mit Namen (der Standort einer Person sprang mehrmals für wenige Minuten, und das Audit hatte Anwesenheit ausgeschlossen).

- Neue Option `signals` (Standard: nichts; im Editor die Gruppe „Haus-Signale“): `waste` (Kalender), `wardrobe` (true), `vacuum` (vacuum.*), `door` (binary_sensor.*).
- Mülltonne: ab 14 Uhr am Tag vor der Abholung bis zu ihrem Beginn rechts vorn, Farbe aus dem Namen (Wertstoff gelb, Rest grau, Bio braun, Papier blau, Glas grün). Er erinnert wach alle 8–12 Minuten (hinhoppeln, anstupsen, „Tonne raus!“). Antippen = „steht draußen“, auf allen Geräten: das Bit `tonne` in den Erlebnissen des Tags (`cute.m`). Damit das auch am Morgen der Abholung gilt, wenn um 6 Uhr jemand streichelt und ein neuer Pika-Tag beginnt, nimmt der neue Tag es als `tonne2` mit (einmal, nicht weiter). Beide Bits behalten auch ältere Karten; das Mitnehmen über 4 Uhr können sie nicht. Kein zusätzliches Zeichen im Tagesplan (die Erlebnisse brauchen höchstens eins mehr, gemessen: Vollplan weiter unter 255, ohne Verlauf unter `PLAN_MIN`). Gelesen wird `calendar.abfall` wie am 12. 11.: `start_time` „2026-11-18 07:00:00“, `message` „Wertstofftonne“.
- Garderobe: 6 bis 10 Uhr links an der Tür, aus der stündlichen Vorhersage für 7 bis 19 Uhr: Gummistiefel ab 0,5 mm Regen, Schirm ab 2 mm, Mütze und Schal ab 3 °C oder kälter, Sonnenhut ab UV 5. Wach probiert er alle 20–40 Minuten etwas an und hält es hoch („Gummistiefel heute!“). Die Vorhersage kommt über `weather/subscribe_forecast` (stündlich); met.no lieferte am 12. 11. 48 Stunden mit Temperatur, Niederschlag und UV, ohne Regenwahrscheinlichkeit. Für den 13. 11. (7 Uhr 2,3 °C, trocken) wäre es die Mütze.
- Saugroboter: `cleaning` fährt ein kleiner Roboter vorn hin und her (ein Fünftel der Kartenhöhe je Sekunde, an den Enden kurz warten), `returning` rollt er links hinaus, `paused`/`idle` steht er, `error` blinkt er rot. Wach springt der Pika höchstens alle 5 Minuten auf und fährt ein Stück mit, bei einer Störung schiebt er an. Im Tagebuch jeder Lauf von `cleaning` bis `docked` mit Dauer; Läufe unter 2 Minuten zählen nicht, Läufe mit weniger als 10 Minuten Abstand sind einer (am 11. 11. abends dreimal kurz hintereinander gestartet: ein Lauf von 13 Minuten).
- Haustür: Öffnen (`off` → `on`, höchstens 30 Sekunden alt) lässt ihn die Ohren spitzen und zum Rand schauen („Hallo?“), im Schlaf zuckt ein Ohr. Höchstens alle 2 Minuten, nur aus ruhigen Aktionen heraus. Nicht im Tagebuch. Am Haus etwa sechsmal am Tag.
- Nachts und im Schlaf ruhig, im Urlaub ruhen Tonne, Garderobe und Tür (der Roboter fährt ohne Reiter). Die Haushaltsgeräte rücken nicht unter die Tonne.
- Vorschau: Zeile „Haus-Signale“ (Tonne in 2 Std., Garderobe kalt/Regen/Sonne, Sauger putzt/heim/steckt fest/Station, Mitfahren, Haustür auf).
- Entwicklung: 76 Module (je ein neues `signale.js` in `src/logik/`, `src/karte/`, `src/grafik/` und `src/stil/`), 130 Tests (3 neue mit Daten aus dem Haus), grün auch mit `TZ=Asia/Tokyo`, `TZ=UTC` und `TZ=America/Santiago`.

## 0.36.0 (2026-11-12)

Ein Haus-Bote, der mitdenkt: Ausgeräumt ist, was wirklich ausgeräumt ist, auch nach dem Neuladen; über jedem Gerät steht, wie lange es noch dauert; nasse Wäsche wird lauter statt leiser; und der zweite Kaffee stellt sich hinten an. Geprüft am Verlauf der drei Geräte im Haus (7 Tage aus dem Recorder) und an den Befunden des Audits (dort Etappe „0.34“).

- Befund, neu gefunden im Verlauf: Die Spülmaschine (Home Connect) meldet eine Minute nach „fertig“ von selbst „ready“, die Tür bleibt zu (Sa 7. 11. 22:59:53 → 23:00:53, Mi 11. 11. 17:47:14 → 17:48:14). Die Karte hielt sie damit für ausgeräumt; ausgeräumt wurde am nächsten Mittag bzw. um 20:28. Jetzt gilt für Geräte mit Tür `empty_on: door` (Standard, sobald `door` eingetragen ist): fertig, bis die Tür nach Programmende aufgeht, auch über „ready“ hinweg, höchstens einen Tag lang. Den AutoOpen-Spalt der ersten 2 Minuten ignoriert der Pika weiter; das Schließen danach zählt immer (sonst bliebe „fertig“, wer gleich nach dem Ende ausräumt und zumacht). Ohne Tür bleibt es bei `empty_on: idle` (fertig → aus), so ändert sich bei Waschmaschine und Trockner nichts.
- Befund: Nach dem Neuladen galt jede Änderung der Tür nach Programmende als Öffnen. Bei der Spülmaschine springt die Tür ab und zu kurz auf `unavailable` und zurück auf `closed` (Mi 11. 11. 17:50:06/07, drei Minuten nach dem Ende): Ein Gerät, das danach lud, zeigte „ausgeräumt“. Jetzt liest die Karte beim Laden einmal den Verlauf von Zustand und Tür der letzten 24 Stunden (ein Abruf je Gerät mit Haus-Boten) und spielt ihn mit denselben Regeln nach, ohne etwas zu zeigen oder zu melden. Bis er da ist (oder wenn er scheitert) zählt nach dem Laden nur eine Tür, die jetzt offen ist; ein Gerät mit Tür, das schon „aus“ meldet, gilt dann nicht als ausgeräumt.
- Befund: Fristen liefen ab dem Eintreffen der Meldung. Ein eingefrorener Handy-Tab, der Stunden später aufwachte, räumte dann sichtbar auf, was längst ausgeräumt war. Jetzt gilt der Zeitpunkt in HA (`last_changed` von Zustand bzw. Tür), sichtbar mit aufgeräumt wird nur, was höchstens 3 Minuten her ist.
- Befund: Fortschritt und Endzeit vom letzten Lauf zählten beim nächsten Start mit: Ein Abbruch gleich danach galt mit „100 %“ als Programmende. Jetzt zählen nur Werte, die nach dem Start gemeldet wurden. Bei den Geräten im Haus kam das nicht vor (ihr Fortschritt steht im Ruhezustand auf `unavailable`, nach dem Start erst `unknown`, dann 0).
- Befund: Einschalten konnte nach dem Neuladen als ausgeräumt gelten, wenn das Gerät beim Einschalten einen alten Fortschritt von 100 neu meldete. Jetzt muss der Fortschritt mindestens 30 Sekunden vor dem Ausschalten gekommen sein. Bei den Geräten im Haus kam auch das nicht vor.
- Befund: Im Fähnchen stand „fertig um 14:35“, auch wenn 14:35 schon vorbei war. Jetzt „gleich fertig“.
- Befund: Im Tagebuch stand „fertig“ zweimal, wenn der Trockner im Knitterschutz kurz „pause“ meldete. Jetzt gilt dort wie live: fertig → Pause → fertig ist ein Ende. (In den 7 Tagen im Haus kam es nicht vor.)
- Befund: Die Erinnerung wurde leiser statt lauter: Nach einer Stunde stand alles still, er erinnerte nur noch alle 20–30 Minuten. Für nasse Wäsche jetzt umgekehrt: ab 30 Minuten Müffel-Wölkchen über dem Korb, ab 2 Stunden mehr und dichter, und beim Erinnern hält er sich die Nase zu („puh!“). Er erinnert weiter alle 3–6 Minuten, nachts und im Schlaf ruht es. Trockner und Spülmaschine bleiben, wie sie waren (nach einer Stunde ruhig): Trockene Handtücher und sauberes Geschirr haben keine Eile.
- Befund: Ein zweiter Kaffee kurz nach dem ersten verfiel. Er wurde seit 0.17 zwar eingereiht, behielt aber seine Zeitleiste ab seinem eigenen Bezugsende; bis der Pika den ersten ausgetrunken hatte, war sie zum Teil oder ganz um. Gerechnet: Ein Espresso eine halbe Minute nach einem Latte (Bezug 1:43 wie am 12. 11.) verfiel meist ganz, ein zweiter Latte wurde nur halb getrunken. Jetzt beginnt seine Zeitleiste 15 Sekunden nach dem letzten Schluck des ersten (`coffeeQueue`); jedes Gerät, das beide Bezüge sah, rechnet gleich. In der Vorschau gemessen: Der Espresso beginnt 213 Sekunden nach dem Ende seines Bezugs, direkt nach dem Latte. Grenze: Ein Gerät, das genau in diesen Minuten neu lädt, kennt nur den letzten Bezug und trinkt ihn nach dessen eigener Zeitleiste.
- Schilder: Über jedem Gerät steht die Restzeit („0:42“, aus der Endzeit), ohne Endzeit der Fortschritt („62 %“), angehalten „Pause“, „wartet“, „Hilfe!“ oder „Störung“, fertig „fertig“, „fertig 35 Min“, „fertig 2 Std.“ (gelb hinterlegt). Schrift fett, Ziffern gleich breit, 6,8 % der Kartenhöhe, zwischen 11 und 20 px (in der Vorschau bei 248 px Höhe 16,9 px).
- Neue Option `appliance_labels` (im Editor „Anzeige an den Geräten“, eine Auswahl): `all` (Standard) Fortschrittsbalken, Restzeit und „fertig“; `done` nur das Schild „fertig“, ohne Balken und Restzeit, für ein Dashboard, das Fortschritt und Restzeit schon zeigt (dass ein Gerät fertig ist, sieht man dem Requisit allein nicht sofort an); `none` nichts davon, auch kein Balken. `true`/`false` und `2`/`1`/`0` gehen auch. Den Fortschrittsbalken unter dem Requisit gab es schon vorher; ohne Balken, aber mit Restzeit-Schild geht nicht.
- Neue Optionen je Gerät: `empty_on` (`door` oder `idle`; `door` ohne `door` geht nicht, Hinweis in der Konsole) und `state_map` (eigene Zustandsnamen auf die von Home Connect, z. B. `{ Spülen: run, Ende: finished }`; auch im Tagebuch). Ausgeräumt per Antippen (`empty_on: tap`, für Steckdosen-Sensoren) gibt es nicht: Es bräuchte etwa 6 Zeichen im Tagesplan, und die Geräte im Haus brauchen es nicht.
- Gespeichert wird nichts Neues: Alles folgt aus den Zuständen in HA und dem Recorder, darum zeigen alle Geräte dasselbe. Die Chronik bleibt, wie sie ist.
- Vorschau: Waschmaschine „fertig seit 40 Min“ und „seit 2½ Std.“, Spülmaschine „fertig → ready nach 1 Min (Tür zu)“ und „Tür kurz unavailable“, „Schilder: alles → nur fertig → nichts“, „Neuladen (Verlauf nachspielen)“, Kaffee „Latte, gleich danach Espresso“.
- Entwicklung: 127 Tests (5 neue, zwei davon mit den Verläufen aus dem Recorder), grün auch mit `TZ=Asia/Tokyo`, `TZ=UTC` und `TZ=America/Santiago`. Die Regeln (`boteState`, `boteMap`, `boteEmptyOn`, `boteLabel`, `boteLabelMode`, `boteSmell`, `coffeeQueue`) liegen als reine Funktionen in `src/logik/`.

## 0.35.1 (2026-11-12)

Jeder Kaffee im Tagebuch: Bisher stand dort nur der erste Kaffee des Tags. Das Tagebuch kannte Kaffee nur als ein Bit im Tagesplan („heute Kaffee“), das beim ersten Bezug gesetzt wird; der zweite Latte macchiato um 8:55 am 12. 11. änderte nichts mehr und kam darum nicht vor.

- Das Tagebuch liest jetzt beim Aufschlagen auch den Verlauf des aktiven Programms des Kaffeeautomaten (`coffee.active`, im selben Abruf wie die Helfer und die Haushaltsgeräte). Jeder Bezug steht mit Uhrzeit und Getränk da („8:57 · Latte macchiato“), der erste des Tags mit den bisherigen Sätzen, jeder weitere mit „Noch ein Kaffee! …“, „Schon wieder Kaffeeduft …“ oder „Kaffee Nummer 2 …“. Gespeichert wird dafür nichts, auch nicht im Tagesplan.
- Ein Bezug ist, wie live erkannt, ein Getränkeprogramm, das 15 Sekunden bis 15 Minuten lief und dann in einen anderen Zustand als „unavailable“ wechselte; auch zwei Getränke ohne Pause dazwischen. Nicht dazu: Spülen und Reinigen (kein Getränkeprogramm), ein Programm, das schon zu Beginn des gelesenen Verlaufs lief, eins nach einem Neustart von HA (kam aus „unavailable“) und eins, das in „unavailable“ endete.
- Gemessen am Recorder vom 12. 11. 2026: aktives Programm 7:08:39 bis 7:10:22 und 8:55:19 bis 8:57:02 Latte macchiato, dazwischen „unknown“. Das ergibt zwei Einträge, 7:10 und 8:57 (Ende des Bezugs, dann holt er sich seine Tasse).
- Liefert der Recorder für das Programm keinen einzigen Stand, steht wie bisher nur der erste Kaffee da (aus dem Tagesplan). Während eines Urlaubs steht kein Kaffee im Tagebuch, mit `diary_house: false` wie bisher keiner. Die Chronik bleibt, wie sie ist.
- Entwicklung: 122 Tests (einer neu, mit dem echten Verlauf vom 12. 11.).

## 0.35.0 (2026-11-12)

Faire Päckchen: Gold hängt an sieben guten Tagen statt an sieben lückenlosen, der Fortschritt ist zu sehen, Pech hat eine Grenze, Meilensteine werden gefeiert, und wer verreist, schickt den Pika so lange zu Pino. Dazu fünf Befunde aus dem Audit (dort Etappe „0.33“), alle vorher am Code nachgestellt.

- Gute Tage (Freundschaftstage): Ein Pika-Tag ist gut, wenn er gefüttert und gestreichelt wurde und einmal alle drei Werte zugleich über 50 % lagen. Er zählt in dem Augenblick, in dem das zusammenkommt; ein Riss der Pflege-Serie ist dafür egal. Jeder siebte gute Tag bringt ein goldenes Päckchen (höchstens zwei im Vorrat), die Tage müssen nicht am Stück sein und zählen nur hoch. Gerechnet für einen Werktag im November (aufwachen 7:40, schlafen 16:40, gefüttert vor der Arbeit, zurück um 17:30): Sauber fällt gegen 13:10 unter 50 %, die Serie reißt gegen 14:10. Mit „sieben Tage am Stück“ gab es so werktags nie Fortschritt, jetzt ist jeder dieser Tage gut. Die normalen Päckchen (alle 6 Stunden Wachzeit ohne Riss) bleiben, wie sie waren.
- Übernahme: Die erste Karte mit 0.35 macht die ganzen Tage der laufenden Serie einmal zu Freundschaftstagen (`gmig`). Der Weg zum nächsten goldenen geht so nicht verloren; mit dem Stand im Helfer vom 12. 11. (Serie seit dem 9. 11.) sind es 2 von 7. Vorrat, Album, Stufen und goldene Schätze bleiben unangetastet. Das alte Feld `d` (belohnte Wochen) schreibt 0.35 nicht mehr fort.
- Fortschritt sichtbar: Im Album stehen sieben Punkte bis zum goldenen Päckchen, die Zahl der Freundschaftstage und was heute noch fehlt („Heute: gefüttert ✓ · gestreichelt – · alles über 50 % ✓“), dazu die ausgepackten Päckchen und der nächste Meilenstein. Läuft die Toleranz, zeigt der Ring am Knopf in Orange, wie viel davon übrig ist, und das Album nennt die Minuten („noch 42 Min. Toleranz: bitte füttern“).
- Pech-Schutz: nie mehr als zwei Leckerli hintereinander (`giftTre`, hängt nur an der Nummer des Päckchens, auf allen Geräten gleich). Bis 0.34 waren bis zu vier möglich. Weil der Schutz die Schätze nach vorn zieht, ist knapp jedes zweite Päckchen ein Schatz (gemessen: 894 der ersten 2000, vorher eins von dreien); das Album füllt sich entsprechend schneller.
- Meilensteine: Das 10., 25., 50. und 100. ausgepackte Päckchen (danach jedes hundertste) feiert er mit Konfetti, zwei Luftsprüngen und Herzchen („Mein 10. Päckchen!“), ebenso den letzten goldenen Schatz („Alles golden!“, dabei funkeln alle Schätze in der Szene). Beides steht im Tagebuch. Gespeichert wird dafür nichts, es folgt aus Album, Stufen und Zahl der ausgepackten.
- Urlaub bei Pino: Im Tagebuch (Seite Heute, unten) schaltet „Ferien bei Pino“ mit Rückfrage den Urlaub für alle Geräte ein, oben auf derselben Seite holt „Zurückholen“ ihn zurück. Solange er läuft, sinken Satt und Glück nicht (der Abbau rechnet die Urlaubszeit heraus, `_decayH`), Häufchen bleiben auf dem Stand vom Beginn, die Serie wartet, der Blütenvorrat verfällt nicht, Pino kommt nicht. Wer zusieht, sieht ihn winken und aus dem Bild hoppeln, an der Tür hängt ein Schild „Bin bei Pino“. Futterknopf, Häufchen und Päckchen-Knopf antworten mit „nein“, das Schild mit „Bin bei Pino!“; Füttern holt ihn absichtlich nicht zurück. Bei der Rückkehr rücken Fortschritt und schon verbrauchte Toleranz der Serie um die Urlaubszeit (dieselbe Wachzeit, rückwärts gerechnet: `_awakeBack`), der Zustand wird neu angesetzt (Werte von der Abreise, alles sauber), er hoppelt herein („Da bin ich wieder!“), und nach einem Urlaub ab einer halben Stunde steckt 24 Stunden lang eine Postkarte an der Tür (Sommer: Meer, sonst Berge). Im Tagebuch stehen Abreise, „Ich bin bei Pino.“ an jedem Tag dort und die Rückkehr mit der Postkarte; das Neuansetzen zählt nicht als Putzen, Hunger und Geheimnisse gibt es in der Urlaubszeit nicht, ein Urlaub unter einer halben Stunde steht gar nicht da.
- Neue Option `vacation` (Standard `true`, im Editor „Urlaubsschalter“): `false` blendet den Schalter aus. Ein laufender Urlaub gilt trotzdem auf diesem Gerät, sonst rechneten die Geräte verschieden. Ohne Tagebuch und mit `entity`, aber ohne `plan_entity` gibt es keinen Schalter.
- Format: Der Zustandshelfer bleibt, wie er war (ein achtes Feld läse eine frisch geladene 0.34-Karte als ungültig und überschriebe den Helfer mit Startwerten). Im Tagesplan kommt dazu, und zwar so, dass 0.34 nichts davon zerstört: die Freundschaftstage als f + 1 in den Bits ab 8 von `u` (0.34 rechnet mit `u` nur über Bits und schreibt die Zahl unverändert zurück), die Kennung des Schenkers mit „_“ hinter `x` (0.34 lässt sie weg), das Bit 9 „gut“ in den Erlebnissen des Tags (bleibt erhalten) und der Urlaub als siebter Abschnitt `u<Beginn>` bzw. nach der Rückkehr 24 Stunden lang `u<Beginn>.<Minuten>`. Eine 0.34-Karte hält einen siebten Abschnitt für das Format einer neueren und schreibt den Plan dann nicht: Während des Urlaubs kann ein vergessenes Gerät mit alter Karte so weder die Serie reißen noch den Urlaub herauslöschen. Schreibt es genau in der Sekunde des Einschaltens, trägt eine neue Karte den Urlaub wieder ein (bis 15 Minuten, nachdem sie ihn zuletzt im Helfer sah, und nur, wenn kein Ende darin stand).
- Zeichenbudget gemessen: Der Vollplan des Tests („Tagesplan 0.35: passt in den Helfer“: alle Felder belegt, 1500 Freundschaftstage, Ende eines Urlaubs, vier Beschäftigungen) belegt 232 von 255 Zeichen (bis 0.34 216), ohne Verlauf 175. `PLAN_MIN` steigt darum von 165 auf 180: Ein kürzer eingestellter Helfer wird nicht beschrieben (Hinweis in der Konsole). Viermal Malen mit dem Motiv „regenbogen“ ergäbe 265 Zeichen; dann lässt `_planFit` wie bisher den ältesten Eintrag des Verlaufs weg (getestet: drei bleiben). Live auf dem Flur-Tablet waren es vor dem Wechsel 168 Zeichen.
- Chronik: Felder `gut=1` (guter Tag) und `urlaub=1` (an dem Tag bei Pino, auch zeitweise), nur wenn sie zutreffen. Ein Urlaubstag wird geschrieben, auch wenn sich sonst nichts tat. 0.34 kennt die Felder nicht und erhält sie beim Zusammenführen. Gute Tage, Meilensteine und Urlaub brauchen die Chronik nicht.
- Befund: Das Tagebuch zählte doppelt, wenn zwei Geräte fast gleichzeitig schrieben. Im Verlauf stehen dann drei Stände, im mittleren fehlt das Neue des ersten Geräts, im dritten ist es wieder da; nachgestellt standen Pino und das Päckchen zweimal da. Jetzt zählt jedes Ereignis erst, wenn ein Höchststand steigt (Erlebnis-Bits je Tag, ausgepackte und verschenkte Päckchen, Verdientes je Serie, Sammelfenster und Blütenfarben, Blumengeschenk, Großputz, Einzelputze je Großputz). Da die Chronik ihre Bilanz aus demselben Verlauf ableitet, gilt das auch dort.
- Befund: „Ein neues Päckchen wartet“ stand auch bei vollem Vorrat im Tagebuch (`a` wächst weiter, in den Vorrat kommt nichts). Jetzt nur, wenn vorher Platz war.
- Befund: Der rote Punkt am Buch leuchtete bei Schätzen zweimal, beim Verschenken (Album und Stufen ändern sich dort schon) und beim Auspacken. Die Signatur besteht jetzt aus Tag und ausgepackten Päckchen.
- Befund: Schenkten zwei Geräte in derselben Sekunde, hatten beide dasselbe `z`, `x` und `i` und gaben beide Leckerli und Glück. Jetzt legt das schenkende Gerät eine Kennung (0–35) in den Plan, nur das Gerät, dessen Kennung dort steht, belohnt. Fehlt sie (eine ältere Karte schrieb inzwischen), gilt die alte Prüfung.
- Befund: Hunger war bei Dauerbetrieb nicht zu erreichen, weil Selbstfressen Satt bei knapp 50 hielt (`SELF_MAX`). Die Grenze liegt jetzt bei 25: Wer nicht füttert, sieht ihn hungrig, die hängenden Ohren (unter 15 %) verhindert das Knabbern weiter. Für die Serie zählt Selbstgefressenes ohnehin nicht.
- Ruhigere Signale: Der Ring am Päckchen-Knopf pulsiert nicht mehr. Beim Wiedersehen nach über drei Stunden sagt er „Da bist du ja!“ oder „Schön, dass du da bist!“ statt „Du warst lange weg!“. Im Album stehen statt „Hunger!“, „Streicheln!“, „Putzen!“ ruhige Hinweise („bitte füttern und putzen“), „Serie gerissen“ heißt „die Serie fängt neu an, sobald alles über 50 % ist“, und im Tagebuch steht beim Neubeginn „Das macht nichts, meine guten Tage behalte ich.“
- Mehrere Geräte, in der Vorschau mit zwei Karten geprüft: Urlaub links ein- und rechts ausgeschaltet; Rückkehr mit verschobenem Fortschritt und neu angesetztem Zustand auf beiden; ein Plan ohne siebten Abschnitt, wie ihn eine alte Karte in der Sekunde des Einschaltens schriebe, kommt im Helfer an (der Urlaub kommt zurück); ein Gerät holt zurück, während das andere den Urlaub gerade wieder einträgt (beide stehen ein paar Sekunden verschieden da, nach der Wiederholung beim Speichern gleich).
- Grenzen: Den Zustandshelfer schreibt eine ältere Karte im Urlaub weiter, wenn dort gefüttert wird oder er knabbert, die Werte sinken dann um den Abbau bis zu diesem Zeitpunkt. Solange 0.34 noch irgendwo offen ist, kann sie nach der alten Regel ein zusätzliches goldenes Päckchen vergeben. Schreibt eine ältere Karte den Plan, fehlt danach die Kennung des Schenkers (dann gilt die alte Prüfung, zwei Geräte in derselben Sekunde belohnen wieder beide). Haushaltsgeräte zeigen im Urlaub weiter, was sie tun.
- Vorschau: neue Zeile „Gute Tage, Urlaub“ (Urlaub an/aus links und rechts, Urlaub seit drei Tagen, heute guter Tag, +1 und 6 gute Tage, Leckerli-Folge der ersten 36 Päckchen, Meilenstein, alles golden, Stand). Meilenstein und „alles golden“ nehmen ihre Vorschau-Änderung aus den eigenen Änderungen, sobald sie im Helfer steht: `gdbg` ist nicht wiederholbar und hätte das Verschenkte sonst 15 Sekunden lang wieder überschrieben.
- Entwicklung: 72 Module (je ein neues `urlaub.js` in `src/logik/`, `src/karte/`, `src/grafik/` und `src/stil/`), 121 Tests (10 neue), grün auch mit `TZ=Asia/Tokyo`, `TZ=UTC` und `TZ=America/Santiago`. Ein Test lädt die Karte von 0.34 aus git (`f95604f`) und prüft, was ein Gerät mit zwischengespeicherter alter Version mit den neuen Ständen macht.

## 0.34.0 (2026-11-12)

Pikas Chronik: Mit der neuen Option `chronicle_entity` schreibt die Karte für jeden vergangenen Pika-Tag eine Tagesbilanz in eine To-do-Liste von Home Assistant, als Langzeitgedächtnis neben den beiden Helfern. Angezeigt wird die Chronik noch nirgends, sie wird nur geschrieben und gelesen.

- Neue Option `chronicle_entity` (Standard: leer), im Editor ein Feld für eine To-do-Liste unter den beiden Helfern. Ohne sie bleibt alles, wie es ist: kein Aufruf mehr an HA als bisher, kein Zeitgeber, nichts im Browser, Zustand und Tagesplan in den Helfern unverändert. Auch mit ihr schreibt die Chronik nie in die Helfer, sie liest nur deren Verlauf. Sie braucht `entity` und `plan_entity` in HA: Ohne gemeinsame Helfer hat jedes Gerät seinen eigenen Pika, der gehört nicht in eine gemeinsame Liste. Ist `chronicle_entity` keine `todo.`-Entität, zeigt die Karte eine Fehlermeldung wie bei den Helfern. Die Vorschau-Karte im Editor von HA (dort setzt das Frontend `preview = true`) schreibt nichts: Wer im Editor versehentlich eine andere Liste auswählt, findet dort keine Einträge, bevor er gespeichert hat.
- Format: je Pika-Tag ein Eintrag, alles im Titel, zum Beispiel `Pika-Tag 2026-11-10 · futter=3 streicheln=12 putzen=2 paeckchen=1 besuch=pino,vogel`. Das Datum ist der Kalendertag, an dem der Pika-Tag um 4 Uhr beginnt. Gezählt werden Füttern, Streicheln (99 heißt „99 oder mehr“), weggemachte Häufchen und ausgepackte Päckchen; `besuch` nennt Pino, Vögelchen (`vogel`) und Schmetterling (`falter`), `-` steht für niemanden. Beim Lesen ist die Karte großzügig mit Leerzeichen und streng beim Inhalt.
- Wann geschrieben wird: einmal je Pika-Tag und Browser (gemerkt unter `pika-pet-chronik:<Name>`), frühestens zehn Minuten nach Tagesbeginn plus ein Versatz je Gerät von bis zu zehn Minuten, und nur, wenn die Karte zu sehen ist und Zustand und Tagesplan geladen sind. Ein Lauf liest die Liste mit einem Aufruf. Nur wenn von den letzten sieben Tagen einer fehlt, folgt ein Abruf des Verlaufs der beiden Helfer, vom Beginn des ältesten fehlenden Tags bis jetzt. Die Bilanz entsteht daraus wie das Tagebuch. Ein Tag ohne jede Änderung im Verlauf wird nicht geschrieben: Was kein Gerät gezeigt hat, erfindet die Chronik nicht.
- Zwei Geräte: Legen zwei denselben Tag im selben Augenblick an, stehen zwei Einträge in der Liste. Jedes Gerät, das geschrieben hat, liest darum nach 30 bis 60 Sekunden noch einmal (höchstens drei solche Runden). Für jeden Tag bleibt der Eintrag mit der kleinsten Kennung (uid) und bekommt den zusammengeführten Titel, die anderen werden gelöscht, und zwar erst, wenn frisch gelesen ist, dass der bleibende alles enthält. Zusammengeführt heißt: bei den Zahlen das Größere, Besuch und unbekannte Felder vereinigt. Das Zusammenführen selbst hängt nicht von der Reihenfolge ab, und alle Geräte treffen dieselbe Wahl: Bei zwei Geräten ist es gleich, welches zuerst kommt. Ein Test spielt für zwei Geräte jede Reihenfolge ihrer Aufrufe durch (drei Fälle, zusammen mindestens 3 200 Reihenfolgen): Am Ende steht je Tag genau ein Eintrag, und nichts fehlt. Für drei und mehr Geräte gilt das nicht in jeder Reihenfolge, siehe den nächsten Punkt.
- Frischer Lesestand: Geändert und gelöscht wird nur aus einem Stand der Liste, der höchstens zehn Sekunden alt ist. Ist er älter (das Anlegen davor hing, das Handy schlief ein), lässt die Karte die restlichen Schritte, liest neu und plant neu. Sonst könnte ein spät eintreffender Titel aus altem Stand einem Eintrag wieder nehmen, was ein drittes Gerät inzwischen ergänzt hat, während die Dopplung mit dem Rest schon gelöscht ist. Das Fenster wird damit klein, ganz zu ist es nicht. Anlegen bleibt davon unberührt: Ein spätes Anlegen kostet höchstens eine Dopplung, die abgeräumt wird. Schreibt auch die dritte Runde Nachprüfen noch etwas, ist nicht bewiesen, dass die Liste sauber ist: Der Tag gilt dann nicht als geprüft, das Gerät versucht es nach einer Pause von vorn. Beim Abräumen einer Dopplung gehen Beschreibung, Haken und Fälligkeit des gelöschten Eintrags verloren.
- Was unangetastet bleibt: alles, was nicht mit „Pika-Tag JJJJ-MM-TT“ beginnt; Einträge mit diesem Kopf, die sich nicht sauber lesen lassen (der Tag gilt dann als belegt, die Karte legt keinen zweiten an); Beschreibung, Fälligkeit und Status jedes Eintrags, abhaken und Notizen sind also erlaubt. Felder, die 0.34 nicht kennt, bleiben erhalten, auch beim Zusammenführen. Ein einzelner Eintrag, der nur anders formatiert ist, wird nicht umgeschrieben.
- Liste fehlt oder ist nicht erreichbar: Es beginnt gar kein Lauf, und sobald sie wieder da ist, geht es beim nächsten Takt weiter. Scheitert ein Lauf (HA lehnt ab, die Verbindung reißt, der Recorder zeichnet die Helfer nicht auf), folgt der nächste Versuch nach einer Stunde, bei wiederholtem Fehlschlag in wachsenden Abständen (2, 4, 8, 16 Stunden) bis zu einem Tag; ein fertiger Lauf fängt wieder bei einer Stunde an. Nichts davon ist ein Fehler der Karte: Im Fehlerspeicher steht nichts, in der Konsole höchstens eine `debug`-Zeile. Ein Lauf, der länger als zehn Minuten hängt, wird aufgegeben und zählt als Fehlschlag. Wird die Karte abgehängt oder die Liste gewechselt, endet der laufende Lauf und schreibt nichts mehr.
- Keine Meldungen am Bildschirm: Das Frontend von HA zeigt bei jedem abgelehnten Dienstaufruf zehn Sekunden lang eine Meldung, wenn man es nicht abbestellt (`callService`, fünfter Parameter `notifyOnError`). Die Chronik ruft ihre drei Dienste mit `false` auf. Sonst erschiene auf dem Wandtablet auch dann eine Meldung, wenn nur das andere Gerät schneller war.
- Schutz gegen eine andere Zeitzone: Pika-Tag und Tagesbeginn rechnet die Karte in der Zeitzone des Geräts. Ein Handy in Tokio hielte den Tag von zu Hause schon am Abend für abgeschlossen und trüge ihn halb nach. Darum schreibt und liest nur ein Gerät, dessen Ortszeit zur Zeitzone von HA passt (`hass.config.time_zone`): gleicher Abstand zur Weltzeit jetzt und zu Beginn des ältesten Tags, der nachgetragen würde, damit zwei Zonen mit verschiedener Sommerzeitregel nicht durchrutschen. Nennt HA keine Zone oder kennt der Browser sie nicht, bleibt es wie ohne Prüfung.
- Schutz gegen eine vorgehende Geräteuhr: Welcher Tag „heute“ ist, sagt die Uhr von HA, und das ist gleich nach dem Laden noch die Geräteuhr. Ginge sie einen Tag vor, trüge die Karte den laufenden Tag als abgeschlossen nach, und der halbe Eintrag bliebe stehen. Geprüft wird darum erst, wenn Home Assistant den neuen Pika-Tag selbst erreicht hat: Der jüngste `last_updated` unter den Zuständen, die die Karte ohnehin liest (Sonne, die beiden Helfer, Wetter, die Liste), liegt bei oder nach dem Tagesbeginn. Ohne einen solchen Stempel wartet sie.
- Gemessen an der To-do-Schnittstelle von HA 2026.11.1 (Integration `local_todo`), darauf beruht der Ablauf: Ein Eintrag hat `summary`, `uid` und `status`, dazu nur wenn gesetzt `due`, `description` und `completed`. Eine Längengrenze war nicht zu finden (20 000 Zeichen im Titel und 100 000 in der Beschreibung wurden angenommen). `add_item` gibt keine uid zurück. Eindeutigkeit gibt es nicht: Zwei gleiche Titel im selben Augenblick ergeben zwei Einträge. Zwei gleichzeitige Änderungen desselben Eintrags melden beide Erfolg, eine geht still verloren. `remove_item` mit mehreren uids löscht nichts, wenn eine davon fehlt. „Den Eintrag gibt es nicht“ sagt HA auf zwei Arten: für eine uid, die die Liste nicht kennt, als `service_validation_error` („Unable to find to-do list item“), und wenn eine andere Verbindung denselben Eintrag eben erst gelöscht hat, als `unknown_error` („No existing item with uid/recurrence_id“). Die zweite ist der Fall, in dem zwei Karten dieselbe Dopplung abräumen. Die Karte erkennt beide an der Meldung und macht weiter. Eine Zeile im Recorder entsteht nur, wenn sich die Zahl der offenen Einträge ändert (anlegen, löschen, abhaken), nicht beim Lesen und nicht beim Umbenennen.
- Tagebuch unverändert: `_diaryHist` hat einen Schalter bekommen, mit dem die Chronik nur die beiden Helfer abfragt (ohne die Geräte des Haus-Boten) und ein Fehlschlag nur leise in der Konsole steht. Das Tagebuch ruft es wie bisher auf.
- Vorschau: `preview.html` stellt die To-do-Liste mit dem gemessenen Verhalten nach (jeder Aufruf antwortet nach etwa 150 ms). Neue Zeile Chronik: an/aus, Verlauf für vier vergangene Tage füllen, „Mensch schreibt“, beide Karten gleichzeitig prüfen, Liste leeren. Unter den Karten stehen die Liste und die Aufrufe mit Absender, so sieht man die Dopplung entstehen und verschwinden. Ohne Zutun ist die Chronik dort aus. Die Attrappe kennt beide Formen der Ablehnung, den fünften Parameter von `callService` und `completed` an abgehakten Einträgen.
- Entwicklung: 68 Module (`src/karte/` 27, `src/logik/` 18, neu ist je ein `chronik.js`), 111 Tests (23 neue zur Chronik); sie laufen auch mit `TZ=Asia/Tokyo`, `TZ=UTC` und `TZ=America/Santiago` grün. Der Testexport gibt die Funktionen der Chronik und `diaryDerive` heraus. Die README hat einen Abschnitt Chronik und nennt die neuen Zahlen.

## 0.33.1 (2026-11-11)

Aufgeräumt: Nach dem Schnitt in Module stehen die Kommentare wieder bei dem, was sie beschreiben. Am Verhalten der Karte ändert sich nichts.

- Nur Kommentare und drei reine Umzüge, sonst kein Code: 45 der 57 geänderten Module sind Token für Token gleich geblieben (mit acorn verglichen, Kommentare sind keine Token). In den übrigen zwölf weicht nur ab, was umgezogen ist, und die Versionsnummer. Zustand und Tagesplan in den Helfern bleiben, wie sie sind.
- Kommentare beim falschen Nachbarn: Beim Schnitt waren einige vor einer fremden Konstante oder Methode gelandet. Sie stehen jetzt bei dem, was sie beschreiben: der Takt der Häufchen bei `POOP` (`src/logik/zustand.js`, stand bei den Besuchern), die Städtenamen bei `CITY_DE` (`src/logik/flugzeuge.js`, stand beim Himmel), die Reihe der Requisiten bei `boteRow` (`src/logik/haus-bote.js`, stand in den Hilfen), die Flüge bei `_readFlights` (`src/karte/flugzeuge.js`, stand beim Himmel), die Besucher bei `_startCritters` (`src/karte/besucher.js`, stand bei den Festtagen) und die Parameter von `_visit` bei `_visit` (standen über `_festClear`). Was Pinos Grafik und die Geräte-Grafiken des Haus-Boten beschreibt, steht bei `FRIEND_SVG` und `BOTE_SVG` unter `src/grafik/` statt bei den Konstanten unter `src/logik/`. Von den zwei Fassungen desselben Kommentars vor `_away` bleibt die genauere.
- Abschnittsüberschriften der alten Datei: 54 Zeilen sind weg. Das sind alle Schlusszeilen („Ende Festtage“), die Anfangsüberschriften, die nur den Modulkopf wiederholten oder die falsche Schicht nannten („Konstanten, Grafiken und Stil“ in einem Modul unter `src/logik/`, „Methoden“ in einem Teil der Klasse), und die, unter denen nichts mehr stand (etwa „Stil“ in `src/logik/haus-bote.js`). Der erklärende Text darunter ist geblieben. Über `_now` steht statt der Überschrift „Häufchen“, was es ist: die Uhr der Häufchen. Überschriften, die ein Modul gliedern, bleiben (zum Beispiel die einzelnen Beschäftigungen).
- Verweise auf Orte der alten Datei („siehe Abschnitt …“, „weiter oben in set hass“) nennen jetzt das Modul oder die Methode.
- Modulköpfe über 120 Zeichen stehen auf zwei Zeilen (14 Module).
- Neues Modul `src/logik/bewegung-reduzieren.js`: `RED_MOTION` und `calmMotion` sind aus `hilfen.js` dorthin gezogen. `RED_MOTION` fragt beim Laden `window.matchMedia`; solange es in den Hilfen stand, ließen sich in node nur 5 der 16 Logik-Module einzeln laden, jetzt 16 von 17 (alle außer dem neuen). Die neun Teile der Klasse, die `calmMotion` brauchen, importieren es von dort.
- `_hassAct` (liest `screen_entity`) steht in `src/karte/lebensschleife.js` hinter `_visSync`, das es aufruft, statt bei den Beschäftigungen.
- `src/index.js` beginnt ohne Leerzeile, die gebaute Datei damit direkt mit dem Kopfkommentar.
- Entwicklung: 66 Module (`src/logik/` 17), weiterhin 88 Tests. Die README nennt die neuen Zahlen.

## 0.33.0 (2026-11-11)

Baukasten: Der Quelltext liegt jetzt in 65 Modulen unter `src/`, `pika-pet-card.js` wird daraus gebaut. Am Verhalten der Karte ändert sich nichts.

- Reiner Umzug: Die Karte tut dasselbe wie 0.32.0, Zustand und Tagesplan in den Helfern bleiben, wie sie sind.
- Quelltext in Modulen: `src/index.js` ist der Einstieg (Kopfkommentar, `customElements.define`, Testexport), `src/version.js` nennt die Versionsnummer (nur noch dort), `src/karte.js` enthält die Klasse `PikaPetCard` mit constructor, `setConfig`, `set hass`, Ein- und Aushängen und Fehlernetz. Dazu vier Ordner: `src/karte/` (26 Module, je ein Gebiet der Klasse, nur Methoden), `src/logik/` (16, Konstanten und reine Funktionen), `src/grafik/` (11, SVG-Bausteine) und `src/stil/` (9, die Stilblöcke). Die Liste `TEILE` in `src/karte.js` hängt die Methoden der 26 Teile an die Klasse; für die Karte bleibt es eine einzige.
- `pika-pet-card.js` im Wurzelverzeichnis ist jetzt die gebaute Datei (esbuild, eine IIFE, nicht verkleinert). Sie bleibt im Repo und wird mit jeder Änderung neu gebaut und mit committet, weil HACS genau diese Datei ausliefert. Sie ist ein Achtel kleiner (895 statt 1 023 kB), weil esbuild die Kommentare weglässt; der Kopfkommentar steht unverändert am Anfang.
- Bauen: einmal `npm install` (esbuild 0.28.2 und acorn 8.19.0, beide fest gepinnt), dann `node dev/build.mjs` oder `npm run build`. `node dev/build.mjs --pruefen` vergleicht nur und endet mit Code 1, wenn die Datei im Wurzelverzeichnis veraltet ist. Neu sind `package.json` (`private`, `type: module`, Skripte `build` und `test`) und `package-lock.json`; `node_modules/` steht in `.gitignore`.
- Der Bau bricht ab, wenn die Teile der Klasse nicht zusammenpassen: derselbe Methodenname in zwei Modulen oder zweimal in einem; ein Feld `this._x`, das eine Methode `_x` überdeckt (die Karte liefe damit scheinbar weiter, weil das Fehlernetz den Fehler fängt); ein Modul unter `src/karte/`, das nicht in `TEILE` steht; ein Teil mit constructor, `extends`, `super` oder Klassenfeld. Eine gewollte Ausnahme ist eingetragen: `_step`, das `_festForce` für einen Schritt überdeckt.
- Vorschau: `dev/serve.mjs` baut beim Start und vor jeder Auslieferung von `pika-pet-card.js` neu, wenn sich unter `src/` etwas geändert hat. `preview.html` und `areale.html` laden unverändert die Datei im Wurzelverzeichnis. Ein Baufehler steht im Terminal und in der Konsole der Vorschau. Ohne `npm install` liefert der Server die Dateien aus, wie sie sind.
- Gleichheitsbeweis: `dev/gleichheit.mjs` schickt die Karte von 0.32.0 und das neue Bündel durch denselben esbuild-Drucker und vergleicht. Die Versionsnummer ausgenommen, gibt es keine Abweichung: 424 Konstanten und Funktionen der oberen Ebene wertgleich, alle zehn Stil-Strings zeichengleich, 586 Einträge am Prototyp der Klasse (Methoden und Setter) und die beiden statischen Methoden mit gleichem Quelltext, Testexport mit 118 Schlüsseln, `getConfigForm` und eine frisch erzeugte Instanz gleich.
- Entwicklung: `node --test` braucht jetzt `npm install` und prüft zusätzlich den Bau (`test/bau.test.mjs`): Ein Test baut im Speicher und vergleicht mit `pika-pet-card.js`; ist die Datei veraltet oder von Hand geändert, ist er rot. Weitere prüfen Kopfkommentar und `VERSION` im Bündel und die Namensprüfung. `test/pika.test.mjs` lädt weiter das gebaute Bündel; vier Tests, die im Quelltext nach JS-Schreibweise suchen, lesen jetzt die Module unter `src/`, weil esbuild Strings mit doppelten Anführungszeichen und die obere Ebene mit `var` druckt. Neu ist `.gitattributes`: `*.js` und `*.mjs` werden immer mit LF ausgecheckt, damit die Textsuchen der Tests auch auf einem frischen Klon unter Windows greifen (88 Tests).
- README: Der Abschnitt Entwicklung beschreibt, wo was liegt, Bauen, Testen, Vorschau, Ausliefern und wie ein neues Stück Klasse angelegt wird.

## 0.32.0 (2026-11-11)

Sauberer Auftritt: Kein Teleport mehr nach „Bildschirm an“, Häufchen warten das Ende einer Beschäftigung ab, Hopser enden auf dem Boden, und Requisiten werden hervorgekramt. Dazu acht neue kleine Beschäftigungen und ein eigenes Programm für Regen und Schnee.

- Bildschirm an ohne Teleport: Bisher winkte der Pika nach einer längeren Pause an seiner alten Stelle und stand dann samt Requisit mitten in der Beschäftigung woanders. Meldet `screen_entity` „an“, sind Tagesplan und Wetter so frisch wie die Meldung: Er steht im selben Augenblick am richtigen Platz. Muss die Karte erst auf einen frischen Stand warten (App nach langer Zeit wieder geöffnet), wartet er still, statt zu grüßen, und hoppelt dann zu seinem Platz. Ohne Hinlaufen steigt er nur noch ein, wenn ihn vorher niemand woanders sah (frisch geladen, oder sofort beim Sichtbarwerden); das gilt auch nach dem Aufwachen und beim Kaffee.
- Zurück aus dem Zwischenspeicher von HA (Ansicht gewechselt und wieder zurück): Die Schleife wählt erst, wenn HA den frischen Stand gesetzt hat (höchstens 0,6 s), statt gelegentlich eine andere Beschäftigung als die übrigen Geräte zu zeigen.
- Häufchen warten das Ende einer Beschäftigung ab: Ein fälliges Häufchen brach bisher Malen, Musik, Seilspringen und das Auspacken ab (gesperrt waren nur fünf Aktionen); die Beschäftigung begann danach von vorn, das Seilspringen war ganz weg. Jetzt bricht es nur Kleinigkeiten ab. Alles andere bringt er zu Ende, das Häufchen kommt danach. Dauert das länger als drei Minuten oder ruht die Karte inzwischen (Bildschirm aus, andere Ansicht), liegt es einfach da. Solange es wartet, zählt es auf diesem Gerät noch nicht bei Sauberkeit und Glück. Wo es liegt, steht weiter im Zustand: Alle Geräte zeigen dasselbe an derselben Stelle.
- Breite Karten: Zum Platz einer Beschäftigung läuft er so schnell, dass er nach fünf Sekunden dort ist (nie langsamer als bisher, höchstens gut dreimal so schnell). Bei 5:1 kam er über zehn Sekunden zu spät, der Hampelmann zählte ab „6!“. Kehrt er mittendrin an seinen Platz zurück (nach dem Füttern, einer Aufgabe des Haus-Boten), geht er kurze Wege im gewohnten Tempo und beeilt sich nur bei weiten (höchstens doppelt so schnell, ohne große Hopser).
- Hopser enden auf dem Boden: Ein Weg dauert immer ganze Hopser (auch bei Pino), er schnappt am Ziel nicht mehr aus der Luft herunter. Ein Sprung auf der Stelle beginnt nicht neu, solange der letzte in der Luft ist. Seilspringen und Hampelmann hören mit einer Landung auf (der Hampelmann springt genau im Takt des Zählers, bisher lief er ihm bis zu 80 ms davon), das Laufen auf der Stelle im Frühsport dauert ganze Hopser; wer mitten im Hampelmann einsteigt, springt im Takt der gezählten Zahlen. Wird die Karte mitten in einem Sprung unsichtbar, steht er beim Wiedersehen am Boden.
- Requisiten werden hervorgekramt: Buch, Gameboy, Tablet, Ukulele, Pinsel und Palette, Seifenblasenring, Stirnband, Springseil und Hantel kommen in einer Viertelsekunde aus dem Fell (leicht überschwingend) und verschwinden am Ende auf demselben Weg, statt hart zu erscheinen. Die Staffelei stellt er genauso hin. Wird eine Beschäftigung abgebrochen (Regen, Schlafenszeit), sind sie wie bisher sofort weg.
- Acht neue kleine Beschäftigungen bei trockenem Wetter: Hula-Hoop (manchmal rutscht der Reifen herunter), Jo-Jo (manchmal bleibt es unten hängen), Pusteblume (drei Puster, die Schirmchen fliegen mit dem Wind), Purzelbaum (zwei oder drei, danach kurz schwindlig), Steintürmchen (vier bunte Kiesel, manchmal fällt es um), Jonglieren (drei Beeren über den Kopf, manchmal eine auf die Nase), Blumenkranz (flechten, aufsetzen, sich zeigen) und Papierflieger (werfen, hinterher, zurückwerfen; auf schmalen Karten steil nach oben, er landet vor den Füßen statt hinter dem Kartenrand). Bisher wechselten sich Seilspringen und Gewichtheben ab, je rund 40-mal am Tag (ohne Platz im Vorrat 60-mal); jetzt ist an einem trockenen Tag keine kleine Beschäftigung öfter als etwa 14-mal dran, Seil und Hantel je rund 9-mal.
- Regenprogramm: Bei Regen (nicht bei Starkregen und Gewitter, da bleibt er im Bau) geht er hinaus zum Pfützenspringen (fünf bis neun Sprünge im festen Takt, bei jeder Landung spritzt es) oder lässt ein Papierschiffchen schwimmen (er pustet es in Etappen über die Pfütze, es treibt zurück, er fischt es heraus). Das Blatt behält er dabei über dem Kopf. Zusammen etwa viermal in der Stunde; bisher gab es bei Regen keine kleine Beschäftigung.
- Schneeprogramm: Solange Schnee liegt, baut er ab und zu einen Schnee-Pika (Bauch, Kopf, Ohren, Gesicht), tritt zurück und ist stolz. Im Schnee gab es bisher nur Gewichtheben (77-mal am Tag); jetzt wechseln sieben Beschäftigungen.
- Pfütze, Schiffchen, Schnee-Pika und Steintürmchen stehen am Boden zwischen Vorrat und Aussichtsstein, an einer Stelle aus dem Fenster des Tagesplans (in der Regel auf allen Geräten dieselbe), neben Geräten des Haus-Boten, Festdeko, Schätzen und Häufchen statt darauf (das Wollknäuel zählt nicht, es liegt auf jedem Gerät woanders). Auf engen Karten rücken Schnee-Pika und Steintürmchen vom Stein weg, so weit die Tür frei bleibt. Pfützenspringen, Papierschiffchen und Schnee-Pika laufen nach der Planzeit: Ein später geladenes Gerät steigt mittendrin ein, das Schiffchen liegt dann genau dort, wo es auf den anderen gerade ist. Setzten Regen oder Schnee erst nach Beginn des Fensters ein, lässt es dieses Fenster aus (die anderen haben dort schon etwas anderes gezeigt). Ändert sich die Größe der Karte, während etwas am Boden steht, der Papierflieger unterwegs ist oder er Purzelbäume schlägt, bricht er ab, statt mit alten Pixeln weiterzurechnen. Die neuen Beschäftigungen stehen nicht im Helfer `plan_entity`.
- Hört der Regen auf oder ist der Schnee getaut, endet das Programm: Bisher brach nur beginnender Regen oder Schnee eine Beschäftigung ab, jetzt jeder Wechsel, nach dem sie nicht mehr geht.
- In der Regel nicht dieselbe kleine Beschäftigung zweimal hintereinander, auch nicht nach dem Neuladen: Die Kette der Fenster begann bisher fest vier Fenster vorher, zwei Fenster konnten sich deshalb über ihren gemeinsamen Vorgänger uneins sein. Jetzt beginnt sie nach dem letzten Fenster ohne Beschäftigung und hängt nur an der Uhr. Gewählt wird aus dem ganzen Programm des Wetters (trocken, Regen, Schnee); nur wo die Gewählte gerade nicht geht (Papierflieger bei Wind ab 40 km/h, auch im Schnee; Blumenkranz bei Kälte und im Winter; Blüte sammeln bei vollem Vorrat), tritt eine andere an ihre Stelle. Ein solcher Schalter ändert damit nur die Fenster, die er trifft (etwa jedes zehnte), statt die ganze Folge zu verschieben. Wiederholen kann sich eine nur, wenn zwischen zwei Fenstern das Wetter umschlägt (Schnee fällt oder taut). Der Festtagshut gehört nicht mehr zur Auswahl: Auf einer Karte mit Hut fällt der Blumenkranz aus, alles andere wählen zwei Dashboards mit verschiedenen Geburtstagen gleich. Solange Geräte mit 0.31 und 0.32 nebeneinander laufen, wählen sie verschiedene kleine Beschäftigungen (andere Auswahl, andere Gewichte); die großen und alles im Helfer bleiben gleich.
- Vorschau: Knöpfe für die elf neuen Beschäftigungen.
- Ohren schwingen bei jedem Sprung auf der Stelle nach, auch bei Pino: Beim Absprung bleiben sie zurück, bei der Landung klappen sie nach vorn und pendeln aus. Das kommt zu ihrer Haltung dazu (hängende Ohren schwingen hängend) und stört keine andere Ohrbewegung: Angetippt flappen sie auch kurz nach einem Sprung. Beim Seilspringen und beim Hampelmann wippen sie mit.
- Feinschliff: Beim Fernsehen dreht er sich um, statt dass Vorder- und Rückansicht hart wechseln. Vom fertigen Bild tritt er rückwärts zurück, den Blick auf der Staffelei. Beim Drachensteigen lehnt er sich gegen den Zug der Schnur, bei einem Ruck deutlich; die Schnur bleibt dabei an seiner Pfote.
- Seilspringen: Zähler und Sprünge laufen auf derselben Uhr (bisher liefen sie über bis zu 29 Sprünge auseinander), und alle Geräte beginnen zur selben Zeit. Dasselbe gilt für die neuen kleinen Beschäftigungen: Wer schon am Platz steht, wartet mit Reifen, Jo-Jo oder Flieger in der Pfote, bis die fünf Sekunden fürs Hinlaufen um sind. Der zweite Wurf des Papierfliegers und „schneller!“ beim Hula-Hoop kommen ebenfalls zur festen Zeit.
- Mitternachts-Finale an Neujahr und „Helau!“ am 11. 11. kommen auf allen Geräten in derselben Sekunde, nach der Uhr von HA. Bisher hingen sie am 20-Sekunden-Takt, der auf jedem Gerät eine andere Phase hat.
- Pino geht überall gleichzeitig: Der Besuch endet nach der Uhr, auch mitten in einem Spiel; in den letzten 25 Sekunden (statt 10) beginnen die beiden kein neues (ein langes Spiel bricht der Abschied trotzdem ab). Wird die Uhr erst nach seiner Ankunft mit HA abgeglichen, geht er trotzdem zur Zeit aus dem Besuchsplan. Beim Fangen läuft die erste Runde nicht mehr durch den Fänger hindurch.
- Halloween dauert die Nacht durch: Kürbis, Hexenhut und Fledermäuse bleiben am 1. 11. bis 6 Uhr, statt um Mitternacht zu verschwinden.
- Ein Vögelchen im Anflug lässt sich verscheuchen und dreht in der Luft ab; es landet nicht mehr auf dem Stein, auf den der Pika gerade springt.
- Beginnt ein Gewitter, während er fernsieht, geht der Fernseher nicht mehr aus und wieder an. Die Wiesenblume, die er für den Vorrat pflückt, wechselt nicht mehr vorher die Farbe. Die Traumblase zeigt beim Aufwecken nicht mehr kurz den Löwenzahn.
- Der Bodenschatten liegt unter den Füßen statt halb im Grasstreifen: Man sieht jetzt, wie er bei jedem Hopser schrumpft.
- „Bewegung reduzieren“ deckt mehr ab: Der Fernseher flackert nicht (und wechselt seltener das Bild), der Drachen steht still, an den Geräten des Haus-Boten ruht, was von selbst läuft, Rotoren und Propeller stehen, die Fliege sitzt, die zzz stehen als feste Zeichen da. Requisiten blenden nur ein und aus, die Ohren schwingen nicht nach. Bei den neuen Beschäftigungen kreist, pendelt und schaukelt nichts von selbst (Reifen schräg um den Bauch, Jo-Jo an halber Schnur, drei Beeren im Bogen); statt des Purzelbaums hüpft er die Strecke, der Papierflieger gleitet gerade, in der Pfütze spritzt es nicht.
- Schonender fürs Tablet: Was der Pika für den Haus-Boten trägt (Handtuch, Teller), fragt den Stil nicht mehr viermal in jedem Bild ab; steht er, wird gar nichts gerechnet.
- Entwicklung: `node --test` prüft zusätzlich, wann ein Häufchen wartet (und dass ein zurückgehaltenes nicht Stunden später vorgeführt wird), das Lauftempo aus der Strecke und beim Wiedereinstieg, ganze Hopser (samt Abgleich mit den Dauern im Stil), Sprünge in der Luft, das Einsteigen ohne Hinlaufen, das Warten auf den Plan (der frische Stand bricht keine fremde Aktion ab, eine zurückgestellte Geräteuhr hält nichts auf), Hervorkramen und Wegräumen der Requisiten samt Abbruch, das Nachschwingen der Ohren, den Schnuranfang des Drachens, die Fluchtseite beim Fangen, Pinos Abschied nach einer Uhrkorrektur, die Wecker für Mitternacht und „Helau!“, die Halloween-Nacht, die kleinen Beschäftigungen (jede wählbare hat Methode, Länge und räumt ihre Klassen ab; Auswahl nach Wetter; Verteilung über den Tag; Abbruch, wenn Regen oder Schnee enden: auch an der Karte selbst; ein Schalter wie Wind oder voller Vorrat ändert nur die Fenster, die er trifft; keine kleine dicht an einer großen; gemeinsamer Beginn zur Planzeit; Landeplätze des Papierfliegers auf fünf Kartengrößen; Lage des Papierschiffchens beim Späteinstieg; kein Späteinstieg nach einem Wetterumschwung im Fenster; Abbruch bei Größenwechsel; Aufräumen der Requisiten am Boden und mitten im Purzelbaum) und den Platz der Requisiten am Boden samt Sperren (82 Tests).

## 0.31.0 (2026-11-11)

Wetter mit Gewicht: Die Dämmerung kommt stufenlos, Gewitter wird dunkel, Schnee bleibt liegen, und die Wiese hat Jahreszeiten.

- Dämmerung stufenlos aus der Sonnenhöhe: Abendrot ab 10° (ganz bei 2°), Nacht von −1° bis −9°. Himmel, Hügel, Wiese, Blumen, die Berge im Areal `alpin` und das Licht auf Bau, Stein und Requisiten gehen gemeinsam mit, statt bei 4° und −5° in 2,5 Sekunden umzuschalten.
- Gewitter und Starkregen dunkeln Himmel, Wolken, Land und Berge ab (bisher sah Gewitter aus wie bedeckt); nachts bleibt es, wie es ist. Hinter dichten Wolken sind Mond und Sterne ganz weg: Bei Regen blieben 15 % der Sterne, der Mond schien durchs Gewitter, und Sterne schienen durch die dunkle Seite des Mondes.
- „Teils bewölkt“ und „sonnig“ bleiben hell, auch wenn die Wetter-Entität dazu 70 % Bedeckung und mehr meldet (hohe Schleier): Die Bedeckung zählt nur noch im Rahmen der Wetterlage.
- Wolken behalten bei Windwechsel ihren Platz. Bisher standen alle sechs bei jeder Änderung der Windstärke schlagartig woanders, bei gedrehtem Wind gespiegelt.
- Niederschlag blendet über, statt hart umzuschalten; von Regen auf Starkregen kommen nur Tropfen dazu.
- Jahreszeiten: Hügel und Wiese wechseln übers Jahr gleitend die Farbe (Mai und Juni wie bisher, Herbst gelbgrün, Winter matt), die Blumen blühen im Herbst als Goldrute, Heide und Aster und stehen im Winter als verblasste Samenstände. Südhalbkugel um ein halbes Jahr versetzt. Im Tagesplan stehen weiter nur die Nummern der Farben.
- Schnee bleibt liegen und taut: Die Decke wächst bei Schneefall in zehn Minuten zu und hält danach je nach Temperatur anderthalb Stunden bis drei Tage (Regen und Sonne tauen schneller). Getaut wird Stück für Stück mit der Temperatur, die jeweils gemeldet war: Ohne neuen Schneefall nimmt die Decke nie zu, auch wenn es abends abkühlt, und Sensorrauschen schaltet sie nicht hin und her. Solange sie liegt, verhält sich der Pika wie bei Schnee.
- Regenbogen nach dem Schauer, 20 Minuten lang gegenüber der tief stehenden Sonne; er bleibt, wenn die Lage in der Zeit zwischen sonnig und teils bewölkt wechselt.
- Schneedecke und Regenbogen kommen aus dem Verlauf der Wetter-Entität: jede Meldung mit neuer Lage oder neuer Temperatur (ganze Grad) mit dem Zeitstempel von HA, mitgeschrieben und aus dem Recorder gelesen (drei Tage; beim Laden, nach einer Verbindungslücke, bei verspäteten Meldungen und beim Wiedersehen nach einer Viertelstunde). Ein frisch geladenes Gerät steht danach da wie eines, das mitlief: auf allen Geräten gleich, ohne neuen Eintrag in den Helfern. Scheitert der Abruf, folgt der nächste Versuch nach 1, 5, 15 und dann alle 30 Minuten; bis dahin weiß ein Gerät nur, was es selbst gesehen hat.
- Fällt die Wetter-Entität länger als die Haltefrist von 30 Minuten aus, wächst die Schneedecke nicht weiter und taut (nach Schneefall wie bei unbekannter Temperatur); ohne Wetter-Entität liegt kein Schnee. `temperature: null` gilt als unbekannt, nicht als 0 °C.
- Flugzeuge: Ein Flug, den die Integration mit alter Position weiterführt, startet nicht mehr alle 75 s von vorn (und erschreckt den Pika nicht mehr jedes Mal). Kommt eine Position verspätet, gleitet der Flieger nicht mehr kurz rückwärts; die 75 s zählen dabei weiter ab der Meldung, ein bremsender Anflug fliegt also nicht vorzeitig aus. Ein schwebender Hubschrauber bleibt am Himmel (bisher flog alles unter 30 Knoten heraus).
- Areal `alpin`: Die Wintersonne steht über dem Grat (auf 50° Nord stand sie mittags von Ende November bis Mitte Januar ganz hinter den Bergen), der Mond ebenso. Die Berge liegen jetzt hinter Wolken und Flugzeugen, ein tiefer Anflug verschwindet nicht mehr hinter dem Grat; Wolken vor den Bergen lassen sich antippen.
- Schonender fürs Tablet: Über den schaukelnden Blumen liegt kein Filter mehr (bei Dämmerung und bedecktem Himmel wurde die ganze Ebene in jedem Bild neu gefiltert), ihre Farben sind fertig gerechnet. Hügel, Berge und Grasstreifen kommen ganz ohne Filter aus, der Filter auf Bau, Stein und Requisiten schaltet sich erst zu, wenn er sichtbar etwas ändert. Hinter dichten Wolken funkeln die Sterne nicht unsichtbar weiter.
- Vorschau: Die Wetter-Knöpfe melden `last_changed`, neu sind „Schnee taut“ und „nach dem Schauer“.
- Entwicklung: `node --test` prüft zusätzlich Dämmerung, Farben der Landschaft und der Berge, Jahreszeit, Schneedecke (ein ganzer Tag mit Abkühlung am Abend, Sensorrauschen), Wetterverlauf (zwei Geräte mit verschiedenen Temperaturen beim Laden, fehlende Temperatur, Ausfall der Wetter-Entität, Recorder scheitert, Verbindungslücke), Regenbogen, Bedeckung, Flugzeug-Filter samt Meldezeit und Vorlauf und den Sonnenstand im Areal alpin (50 Tests).

## 0.30.0 (2026-11-11)

Fingerspitzengefühl: Der Pika antwortet schon beim Aufsetzen des Fingers, Kraulen klappt auch am Handy, und die Welt um ihn lässt sich antippen.

- Sofortantwort: Setzt der Finger auf, gibt er ein wenig nach, die Bäckchen werden rot, die Augen wandern zum Finger. Das ist nur ein Zustand am Pika, keine Aktion: Was er gerade tut, läuft unverändert weiter. Mit „Bewegung reduzieren“ entfällt das Nachgeben.
- Lang drücken am Handy: Der Tipp hängt nicht mehr am Klick des Browsers (Android schickt nach langem Drücken keinen), sondern entsteht beim Loslassen. Auf einem beschäftigten Pika zählt langes Drücken jetzt nach gut einer halben Sekunde wie Antippen; bisher blieb es dort ohne Reaktion.
- Kraulen bricht nicht mehr ab, wenn der Finger ein wenig rutscht: Sobald gekrault wird, rollt die Seite nicht mehr mit. Vorher lässt sie sich über dem Pika wie gewohnt schieben. Meldet der Browser den Zeiger trotzdem ab, läuft das Kraulen weiter, bis der Finger wirklich weg ist. Am Gerät noch nicht nachgeprüft (in der Vorschau nur mit nachgestellten Ereignissen).
- Nach dem Kraulen lässt er sich sofort wieder kraulen (bisher war er bis zu zwei Sekunden taub).
- Weiterstreicheln ohne Augenblitzen: Bei schnellen Tipps hintereinander bleiben geschlossene Augen und Lächeln stehen, statt zwischen zwei Reaktionen kurz aufzuspringen.
- Kraulen lohnt mehr als Dauerfeuer: Glück fürs Streicheln hängt an der Zeit statt an der Zahl der Tipps. Ein Tipp zählt voll (8), wenn seit der letzten Berührung anderthalb Sekunden vergangen sind, schneller anteilig; abgezogen wird nie etwas. Kraulen gibt 6 je Takt (0,9 s) und zählt fürs Tagebuch etwa alle 4,5 s einmal.
- Tastatur: Eine gehaltene Taste streichelt nur einmal. Häufchen, Blumengeschenk, Pino, Besucher, Geräte, Flugzeuge und Ostereier lassen sich mit Tab anwählen und mit Enter oder Leertaste auslösen (Putzen ging bisher nur mit Zeiger).
- Die Welt antwortet: Blume staubt (steht er daneben, niest er), Wolke tröpfelt, Stern fällt, an der Tür klopft es (im Bau linst er heraus), das Windrad dreht sich, das Wollknäuel kullert. Alles bleibt auf dem Gerät, nichts steht in den Helfern, Beschäftigungen und Schlaf werden nicht gestört. Vorhandene Tippziele behalten den Vorrang.
- Mimik: zwei Brauenstriche und ein Mundpfad zeigen Trauer, Trotz, Stolz und Staunen (Hunger, „hmpf!“, fertiges Bild, Sternschnuppe und mehr). Gespiegelt und beim Umschauen sitzen sie mit dem Gesicht, in der Rückansicht und im Schlaf fehlen sie.
- Tagebuch: neuer Reiter „Entdeckungen“ statt einer Einführung. Er zählt auf, was man mit dem Pika und seiner Welt tun kann; ein Pfotenabdruck steht vor dem, was auf diesem Gerät schon ausprobiert wurde (nur im Browser gemerkt). `diary: false` sperrt auch diese Seite.
- Entwicklung: `node --test` prüft zusätzlich das Glück fürs Streicheln, die Trefferwahl der Welt-Tipps, Mimik, Entdeckungen und das Wiederaufsetzen beim Kraulen (32 Tests).

## 0.29.0 (2026-11-11)

Freie Sicht: Nichts verdeckt mehr den Pika oder das, was er sagt, und schmale Karten passen.

- Haus-Bote: Die Geräte sparen den Eingang, die Bodendeko der Festtage und den Vorrat (Nische bzw. Heuhaufen) aus. Bisher stand das zweite Gerät vor der Tür und verdeckte den schlafenden Pika, das dritte im Advent den Kranz. Ein drittes Gerät steht jetzt rechts hinter dem Vorrat am Rand der Wiese; Häufchen liegen dann erst rechts davon.
- Sprech- und Denkblase, „zzz“ und die Zeichen über dem Kopf liegen in einer eigenen Ebene über Regen, Schnee und Nebel, Pinos Sprechblase ebenso. Pino läuft nicht mehr vor der Traumblase vorbei.
- Ebenen haben Namen (`--z-back` bis `--z-tag`) statt Zahlen und Querverweisen in den Kommentaren der Stilblöcke.
- Frosch, Schnecke und Maus setzen sich neben Kürbis, Stiefel, Kranz, Kuchen und Geschenk statt dahinter.
- Plüsch-Pino liegt direkt vor dem Pika statt vor Regen und Geräten. Das rote Ausrufezeichen bei einer Störung bleibt nachts rot. Herzchen steigen über die Knöpfe statt darunter weg.
- Schmale Karten: Unter einem Seitenverhältnis von 3:2 (Handy im Abschnitts-Layout, Hochformat) bemisst sich die Szene an der Breite statt an der Höhe; bisher passte der Pika dort nicht mehr zwischen Bau und Stein. Karten ab 3:2 bleiben, wie sie waren.
- Statusleiste: läuft nie mehr unter den Futterknopf. Ein langer Name endet mit „…“, auf schmalen Karten werden erst die Balken kürzer, dann fällt der Name weg. Ohne Weichzeichner (der rechnete hinter ziehenden Wolken jedes Bild neu), dafür etwas deckender.
- Abschnitts-Layout: mindestens 9 statt 6 Spalten.
- Tippziele: Futter-, Päckchen- und Buch-Knopf und die Statusleiste lassen sich auf mindestens 44 px antippen (unsichtbarer Rand).
- Flugzeuge: Die Tippflächen liegen immer unter den Knöpfen (ein offenes Fähnchen hob sie bisher neun Sekunden lang darüber) und reichen Tipps an alles Antippbare darunter durch: Pika, Pino, Vögel, Maus, Frosch, Schnecke, Häufchen, Geräte, Ostereier.
- Entwicklung: `node --test` prüft zusätzlich die Plätze der Geräte, das Ausweichen der Besucher und die Größeneinheit (25 Tests).

## 0.28.0 (2026-11-11)

Netz und doppelter Boden: Die Karte hält Fehler aus, zeigt sie an und verliert nichts mehr beim Schließen.

- Lebensschleife: Ein Fehler beim Aufräumen nach einer Beschäftigung beendet sie nicht mehr (der Pika stand sonst bis zum Neuladen still). Blinzeln, Ohrenzucken und der 20-Sekunden-Takt laufen nach einem Fehler weiter, ein Wachhund startet eine hängende Schleife neu.
- Tagebuch: Im Fuß steht die Version der Karte auf diesem Gerät, die letzten Fehler lassen sich dort aufklappen.
- Haus-Bote: Nach „Programm abgebrochen und neu gestartet“ lag das Requisit ohne Platz riesig oben links.
- Tiefe (`depth: true`): Die Wolken klebten alle am oberen Rand.
- Der Frosch blinzelt wieder (seine Animation hieß wie das Blinken der Lichterkette).
- Pause bei dunklem Bildschirm hält jetzt auch die Fliege am Häufchen und den Lichthof des Blumengeschenks an.
- Speichern: Beim Verstecken oder Schließen der Seite geht Ungesendetes sofort hinaus; Dauerstreicheln schiebt das Speichern höchstens 4 Sekunden auf.
- Tagesplan: Fehlt der Helfer kurz (Neustart von HA), bleiben offene Änderungen erhalten. Steht im Helfer das Format einer neueren Karte, wird er nicht überschrieben. Namen wie „constructor“ im Verlauf legen die Geräte nicht mehr lahm. Mindestlänge des Helfers jetzt 165 (vorher 120, das reichte nicht mehr).
- Häufchen: Machen zwei Geräte fast gleichzeitig die letzten einzeln weg, zählt das als Großputz (sonst kam nie wieder eins).
- Selbst Gefressenes schreibt den Helfer nur noch bei ganzen Bissen statt im Minutentakt.
- Päckchen: Füttern und Schlafenszeit brechen das Auspacken nicht mehr ab. Ein Schatz bleibt nach einem Abbruch nicht unsichtbar, das Wollknäuel nach dem Kopfball nicht in der Luft hängen. Das Funkeln beim ersten Päckchen sitzt am Knopf.
- `diary: false`: Lang drücken auf den Päckchen-Knopf zeigt nur noch die Schätze, ohne Heute und Gestern.
- Kleinigkeiten: „einen goldenen Plüsch-Pino“ im Tagebuch, kein „Pino…“ im Schlaf bei `friend: false`, Pino wird nach einer Uhrkorrektur neu geplant, unmögliche Geburtstage („31.04.“) werden gemeldet, bei Hagel kommen Frosch und Schnecke nicht.
- Entwicklung: `node --test` prüft Tagesplan, Zustand, Päckchen, Feste, Sonnenzeiten und die Fehlerbehandlung.

## 0.27.2 (2026-11-11)

Bildschirm-Pause nur auf dem Tablet selbst

- screen_entity „aus“ hielt die Karte auf allen Geräten mit diesem Dashboard an (z. B. kiosk-modern am PC: Standbild)
- Rechner mit Maus beachten screen_entity nicht mehr (Fully Kiosk mit JS-Schnittstelle immer)
- Andere Touch-Geräte: Antippen, Scrollen oder Taste bei „aus“ lässt die Karte bis zur nächsten Meldung des Schalters laufen

## 0.27.1 (2026-11-11)

Tagebuch ohne Linienraster, Linien gehören zu den Einträgen

- Das Linienraster hinter dem Inhalt entfällt: Es passte beim Scrollen nie zu den Zeilen
- Jeder Eintrag hat unten eine gestrichelte Linie und links die rote Randlinie, die über die Einträge einer Tageszeit durchläuft
- Nachts sind beide Linien heller

## 0.27.0 (2026-11-11)

Tagebuch (Leiste antippen), Schätze ziehen dorthin um

- Tipp auf die Statusleiste öffnet „Pikas Tagebuch“ als Fenster über dem Dashboard: Heute, Gestern, Schätze
- Einträge aus seiner Sicht mit Icon und Uhrzeit, nach Tageszeit gegliedert; oben ein Satz zur Stimmung und Zähler (gefüttert, gestreichelt, geputzt); das gemalte Bild klebt dabei
- Nichts Neues gespeichert: Die Einträge entstehen beim Öffnen aus dem Verlauf der beiden Helfer in HA (history/history_during_period); ohne Helfer schreibt das Gerät die Stände 3 Tage im Browser mit
- Lange Lücke in der Wachzeit (über 100 Minuten nichts im Verlauf) wird „mein Geheimnis“, erfunden wird nichts
- Schätze: alle acht mit Name, Trick und Gold, Päckchen-Vorrat, Serie, Blüten; lang drücken auf den Päckchen-Knopf schlägt sie auf (die Album-Blase entfällt)
- Roter Punkt am Buch bei neuem Tag oder ausgepacktem Päckchen; schließt sich nach 60 s ohne Berührung; nachts dunkles Papier, schmal als Blatt von unten
- Streicheln zählt fürs Tagebuch bis 99 (anhänglich weiter ab 10)
- Neue Optionen diary und diary_house; ohne Leiste (show_stats: false) ein kleiner Buch-Knopf
- Vorschau: Verlauf wie der Recorder von HA, Knopfzeile Tagebuch mit Beispieltagen

## 0.26.0 (2026-11-10)

Geräte besser im Gleichschritt, Leckerli im Maul

- Im Maul ist jetzt das Leckerli aus dem Päckchen bzw. Heu statt immer einer Blüte
- Futter steht im Tagesplan: fällt auf allen Geräten, er frisst überall, liegt nach dem Neuladen noch da
- Auspacken zeigt jedes Gerät, auf dem jemand zuschaut, zu Ende
- Gemeinsame Uhr ab 250 ms nachgestellt (früher 2 s), Besuche und Beschäftigungen planen danach neu
- Besucher kommen nach kurzem Wegscrollen wieder und steigen über die Dauer des Besuchs ein
- Festtage laufen auf der Uhr von HA
- Pinos Abgang vor der Zeit gilt für alle Geräte; kein Abschied mehr von einem Pino, der schon weg ist
- Haus-Bote: Tür nach Programmende bewegt gilt auch nach dem Neuladen als ausgeräumt

## 0.25.2 (2026-11-10)

Päckchen-Ring nach dem Laden gleich richtig

- Nach dem Neuladen stand der Ring bis zu 20 s auf 0 (als Punkt), bis der nächste Takt den Fortschritt

## 0.25.1 (2026-11-10)

Sonne scheint nicht mehr durch die ferne Hügelkette

- Die dunstige Hügelkette (depth: true) war halbdurchsichtig, die tiefstehende Sonne schien hindurch.

## 0.25.0 (2026-11-10)

Prototyp Tiefe (depth: true)

- Kulisse in Ebenen: Hügel, Berge und Wolken wandern mit dem Pika ein wenig mit, ferne mehr als nahe;
- Hintere Spur: Beim Herumhoppeln geht er manchmal nach hinten zwischen Heu und Stein, höher, kleiner,
- Hinten liegt er hinter Blumen, Futter, Geschenken und Mäusen vorn (Wechsel auf halbem Weg),
- Standard aus, nur im YAML; Vorschau: Knopfzeile Tiefe

## 0.24.0 (2026-11-10)

Knöpfe oben rechts, Blumengeschenk auffälliger und auf allen Geräten

- Futter- und Päckchen-Knopf oben rechts nebeneinander und kleiner (36 px), auf sehr schmalen Karten untereinander; Album klappt darunter auf
- Unten rechts frei: Stein rückt an den Rand, Pika, Pino, Staffelei, Geräte und Festdeko dürfen bis an den Rand
- Blumengeschenk größer, ganz vorn im Gras, große Schleife, Lichthof, Funken und Wackeln; nachts weniger gedimmt
- Blumengeschenk im Tagesplan (Anhang an hay.m): gleiche Stelle und Farbe auf allen Geräten, angenommen überall, 90 Minuten Pause für alle zusammen
- Vorschau: Geschenk nur links, rechts kommt es über den Helfer

## 0.23.0 (2026-11-10)

Stufen für die Schätze

- Ist das Album voll, bringen die Schatz-Päckchen einen Trick (Stufe 2), goldene Päckchen machen einen Schatz mit Trick golden (Stufe 3): 16 weitere Ziele
- Tricks: Kopfball, Windrad anpusten, mit Plüsch-Pino kuscheln, Brille lupfen und zwinkern, Sterngucken in der Dämmerung, Schaukeln in der Hängematte, Regenbogen beim Gießen, Glockenspiel
- Gold: Schatz golden mit Funkeln, Sonnenbrille, Fernrohr und Gießkanne golden; Album zeigt Tricks und Gold
- Plan: Stufen als Anhang "u_v", Geräte bis 0.22 lesen weiter, fehlende Stufen trägt die Karte wieder ein
- Vorschau: Knopfzeile Stufen

## 0.22.1 (2026-11-10)

Pika im Bau liegt hinter Pino

- Hoppelt Pino vor dem Eingang vorbei (z. B. beim Gehen), verdeckt er den Pika im Bau statt umgekehrt

## 0.22.0 (2026-11-09)

Schatten und Füße in Bewegung, Nacht-Accessoires, kleine Zwischenposen

- Schatten schrumpft und verblasst bei jedem Hopser und Sprung (auch bei Pino), Füße bewegen sich beim Hoppeln und werden in der Luft angezogen, Seilspringen mit Schwung statt linear
- Nachts und im Bau gedimmt wie das Fell: Rand und Bommel der Zipfelmütze, Schal, Hüte, Tasse, Milchschaum
- Verbeugung nach der Musik, Gähnen und Blick zurück beim Schlafengehen, Schnuppern vor dem Pflücken, Farbklecks auf der Nase beim Malen

## 0.21.0 (2026-11-09)

Regen-Besucher Frosch und Schnecke

- Frosch (nur bei Regen): hüpft etwa alle 6 Min hinter dem Aussichtsstein hervor, quakt mit Schallblase,
- Schnecke (nur bei Regen): kriecht etwa alle 10 Min ein Stück über die Wiese, reckt die Fühler und kriecht
- Beide kommen auch nachts und bei Starkregen, nicht bei Gewitter, Schneeregen oder unter 3 °C; wie die
- Pika: piepst den Frosch an und zuckt beim Quaken zusammen; schnuppert an der Schnecke und wartet,
- Der Frosch setzt sich nicht auf die Schnecke und hüpft zur Seite, wenn sie herankriecht
- Maus: lief nach dem Wechsel auf die Wiese nicht, sondern sprang ohne Übergang ans Ziel
- Vorschau: Knöpfe für Frosch und Schnecke (sofort, nächster Besuch), README ergänzt

## 0.20.1 (2026-11-09)

Audit-Fixes: Päckchen-Sync, Begrüßung nach der Nacht, St. Martin vor der Schlafenszeit

- Päckchen: Füttern auf einem Gerät ließ auf dem anderen die Warnung stehen (Serie riss trotz Pflege); ein während des Auspackens verschenktes Päckchen bekommt seinen Ballon
- Bildschirm nachts aus, morgens an: er wacht auf und begrüßt dann (auch das Wiedersehen); nachts liegt er gleich im Bett; kein falsches „Du warst lange weg!“ mehr
- St. Martin und Nikolaus-Stiefel beginnen bei früher Schlafenszeit (sunset) 90 Min bzw. 2 Std davor
- Schmollen („hmpf!“) lässt sich nicht mehr wegtippen
- Wetter unavailable/unknown: das letzte gilt 30 Min weiter
- Pino bleibt vor der Knopfspalte
- CSS: Blumen wachsen und werden auch bei Wind gepflückt, keine doppelten Augen, Wolken bleiben bei „Bewegung reduzieren“ am Himmel, Szene nicht mehr scrollbar (overflow: clip)
- Umbenennen im Editor nimmt den Stand im Browser mit

## 0.20.0 (2026-11-09)

Audit-Fixes, Sonnenzeiten aus dem Standort, ruhigere Nächte, Karten-Editor

- Kaffee verfällt nach Unterbrechung, Regen beendet Beschäftigungen, Heuvorrat verfällt täglich
- Bildschirm aus (screen_entity) pausiert alles; Helfer-Schreiben mit Wiederholung bis zum Echo
- Sync: kein doppelter Gewinn, kein Endlos-Senden, neue/unerreichbare Helfer, Uhrversatz zu HA
- Schlafenszeiten deterministisch aus Datum und Standort (Zeitumstellung), Südhalbkugel
- Balance: nachts halber Abbau, Päckchen-Glück zählt nicht als Pflege, Gold-Päckchen als Zähler
- Sprechblasen im Bild, Laufgrenze vor den Knöpfen, Touch/Tastatur/Bewegung reduzieren
- Haus-Bote und Kaffee robuster nach HA-Neustart; Feste: feste Deko-Plätze, Meteorströme, 11:11
- Grafischer Karten-Editor (getConfigForm)

## 0.19.0 (2026-11-09)

Päckchen für gute Pflege, am Ballon verschenkt

- Pflege-Serie: bleibt nichts länger als 60 Min Wachzeit unter 50 %, gibt es
- Wird aus dem gespeicherten Stand nachgerechnet, auch ohne Zuschauer
- Stand im Tagesplan (plan_entity, 6. Feld), Geräte bis 0.18 löschen ihn nicht
- Knopf über dem Löwenzahn, erscheint mit dem ersten Päckchen; Ring zeigt den
- Lang drücken: Album mit 8 Schätzen, Serie, nächstes Päckchen
- Ballon schwebt mit dem Wind herein, Pika schießt ihn vom Stein mit der
- Leckerli der Jahreszeit (Satt und Glück) oder Schätze: Wollknäuel, Windrad,
- gifts: false schaltet alles ab; Vorschau-Knopfzeile Päckchen

## 0.18.0 (2026-11-08)

Mimik, Streicheln nach Stelle, kleine Momente, Träume

- Kopf schief legen (mit ?), rote Bäckchen, ω-Mund, Zungenspitze, Nasenwackeln,
- Zonen: Kopf (reinlehnen), Nase (boop, schielen, niesen), Ohr (flappt), Bauch (kichern, auf den Rücken)
- Combo in 6 s: Pirouette bei 5, schmelzen ab 8, beleidigt bei 11
- Lang drücken = kraulen mit Klopfbein, waagerecht wischen = Fell plustern
- Ab 10× am Tag anhänglich: hoppelt hin, wenn man auf die Wiese tippt
- Gähnen, Niesen (Frühling mit Pollen), Ohr putzen, Kratzen, Schluckauf nach hastigem Fressen,
- Trippeln/große Hopser, Nachwippen beim Landen, seltenes Stolpern, Atmen nach Stimmung
- Großes Wiedersehen nach über 3 Stunden
- Traumblase im Schlaf mit dem, was er erlebt hat (Pino, Kaffee, Flieger, Vogel, Musik ...),
- Streichel-Zähler und Erlebnisse stehen im Tagesplan (plan_entity, fünftes Feld, Tag wechselt um 4 Uhr)

## 0.17.1 (2026-10-23)

Kaffee gemütlicher trinken (2–4 Min), damit man es noch sieht

## 0.17.0 (2026-10-22)

Audit-Fixes und Sparmodus

- Regentag: nach dem ersten Fernsehen wieder große Beschäftigungen (Sperre fällt, wenn nichts übrig bleibt)
- Kaffee: zweiter Bezug wird eingereiht statt gelöscht, verfallene Bezüge gemerkt (kein Phantom-Kaffee),
- Speichern wartet auf die Bestätigung von HA, sendet bei Fehler neu und führt gleichzeitige Änderungen
- Haus-Bote: Abbruch gleich nach dem Start zeigt kein "ausgeräumt", AutoOpen-Spüler wird nach Tür zu
- Flieger: Uhrversatz verfällt (NTP-Sprung), kaputte Einträge werden übersprungen
- Pino wird begrüßt und verabschiedet, auch wenn eine Beschäftigung ansteht
- stretch bleibt nach Abbruch nicht hängen, doppeltes @keyframes sway, Maus mit Verspätung,
- setConfig prüft Helfer, Fehler einer Erweiterung reißen set hass nicht mehr mit
- Sparmodus: außerhalb des Bildes (IntersectionObserver) wie versteckter Tab, Animationen pausiert,
- Mond/Sonne ohne ständig neu startenden 90-s-Übergang
- Schirm, Kerzen und Lichterkette in Stufen, Lichterkette in drei Gruppen, Blumen nachts ohne Wind still,

## 0.16.2 (2026-10-22)

Selbst Gefressenes macht etwas satt (Blume +3, Heu +2, bis 50 %)

## 0.16.1 (2026-10-22)

Regen erst ab Mindestmenge (precip_entity, rain_min)

## 0.16.0 (2026-10-22)

Tagesplan – Beschäftigungen auf allen Geräten gleich, Einstieg nach Neuladen

- Große und kleine Beschäftigungen kommen aus festen Zeitfenstern (seedRnd), mit festem Platz,
- Neuer Helfer plan_entity: Vorrat (Sammeln zählt nur einmal), Frühsport, Verlauf der Beschäftigungen
- Kaffee folgt einer festen Zeitleiste ab Bezugsende, kein Speicher im Browser mehr
- Begrüßung startet keine Beschäftigung mehr; Bildschirm aus = Beschäftigungen auslassen
- Vorschau: Plan-Uhr vorstellen, rechte Karte neu laden

## 0.15.0 (2026-10-18)

Musik, Malen, Seifenblasen, Frühsport, Seilspringen, Gewichtheben; Begrüßung, Tagesform

- Große Beschäftigungen alle 10–15 Min (Bildschirm aus: 30–40), kleine alle 3–5 Min
- Die letzten drei großen kommen nicht gleich wieder; Tagesform aus dem Datum (2 Lieblinge, 1 Unlust)
- Wird die Karte sichtbar (oder geht screen_entity an), winkt er und führt zur Hälfte gleich etwas vor
- Pino kommt alle ~30 Min für 3–6 Min, die Maus bleibt länger und läuft öfter über die Wiese

## 0.14.1 (2026-10-17)

Sterne, Regen, Schnee und Flieger sparsamer

- Sterne funkeln in drei Ebenen zu je acht statt einzeln (3 statt 24 Animationen)
- Regen und Schnee fallen in drei Ebenen mit eigenem Tempo, die ihr Muster
- Flieger alle 5 s statt jede Sekunde nachgeführt: Zielpunkt 5 s voraus mit

## 0.14.0 (2026-10-17)

Pika trinkt mit, wenn ein Kaffee bezogen wird

## 0.13.2 (2026-10-17)

weniger Rechenlast durch Animationen

- Unsichtbare Animationen laufen nicht mehr: ausgeblendete Wolken und Nebel
- Atmen auf einer HTML-Hülle (.br) statt auf <g class="all">: läuft auf dem
- .scene mit contain: strict

## 0.13.1 (2026-10-17)

Flugzeuge weichen sich senkrecht aus statt deckungsgleich zu stehen

## 0.13.0 (2026-10-17)

Haus-Bote als Reihe vorn links am unteren Rand

## 0.12.1 (2026-10-17)

Waschmaschine und Trockner auch auf schmalen Karten am Stein

## 0.12.0 (2026-10-17)

Haus-Bote mit festen Plätzen

## 0.11.0 (2026-10-17)

Erdhügel mit Vorratsnische statt Heuhaufen

## 0.10.3 (2026-10-17)

Flugzeuge ruhiger – feste Plätze, wiederholte Positionen, sanfte Randblende

## 0.10.2 (2026-10-17)

Haus-Bote-Requisiten stehen immer in der ersten Reihe, auch auf schmalen Karten

## 0.10.1 (2026-10-17)

Fortschrittsbalken liegt unter dem Requisit statt auf dessen Fuß

## 0.10.0 (2026-10-17)

Audit-Fixes für Schlaf, Sync, Häufchen, Haus-Bote, Feste, Pino, Layout und Performance

## 0.9.0 (2026-10-17)

Haus-Bote, Festtage, Freund-Pika Pino, Sternschnuppen und Glühwürmchen, gerätesynchrone Besuche

## 0.8.1 (2026-10-17)

Flugzeug-Fähnchen liegt offen vor Statusleiste und Futterknopf
