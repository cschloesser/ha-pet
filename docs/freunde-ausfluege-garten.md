# Beste Freunde, Ausflüge und Garten

[Zurück zum Brainstorming](brainstorming.md) · Ursprüngliche Architekturprüfung für Pika Card 0.58.0 · Stand im Repository `2dafe3a`

**Umgesetzt in [0.64.0](../CHANGELOG.md)** · [Grüner Daumen](../README.md#grüner-daumen) hat eine eigene Gartenansicht. Pika läuft links aus dem Bild zum Erdbeerbeet und rechts wieder nach Hause. [In der Vorschau](../preview.html#garten) lässt sich die Gartenuhr vorstellen. Der optionale Helfer `garden_entity` ist jetzt verfügbar. Die [Speichertests](../test/garten-speicher.test.mjs) prüfen das Zusammenspiel zweier Karten. Abschnitt 3 hält den ursprünglichen Entwurf fest.

**Umgesetzt in [0.63.0](../CHANGELOG.md)** · Am Waldsee wechselten ursprünglich vier Überraschungen zufällig. In [„Verkehrte Welt“](../preview.html?tour=verkehrt) bleibt das Spiegelbild sitzen, wenn Pika geht. Mit der [Flaschenpost](../preview.html?tour=flaschenpost) sind es nun [fünf Varianten](../README.md#fünf-überraschungen-am-waldsee).

**Umgesetzt in [0.62.0](../CHANGELOG.md)** · Der [Waldsee](../preview.html?tour=waldsee) ist das dritte Ausflugsziel. Die erste Geschichte dreht sich um Pikas Spiegelbild. Angeln, Flaschenpost und Schlittschuhlaufen bleiben Ideen für spätere Besuche.

**Umgesetzt in [0.61.0](../CHANGELOG.md)** · Der [Wald mit dem Specht](../preview.html?tour=wald) ist der erste neue Ort hinter dem Hügel. Wald und Bach teilen sich die [Ausflugslogik](../src/karte/ausfluege.js).

**Umgesetzt in [0.60.0](../CHANGELOG.md)** · [Katzumis Karton](../preview.html#karton) und [Rufus schüttelt sich trocken](../preview.html#rufus) sind als zweite eigene Spiele der beiden Gäste verfügbar. Beide Geschichten spielen auf der Wiese.

**Umgesetzt in [0.59.0](../CHANGELOG.md)** · [Pinos Erdbeer-Geschichte ausprobieren](../preview.html#erdbeere). Jeder Gast kann jetzt mehrere eigene Spiele haben. [Die Anleitung](../README.md#entwicklung) beschreibt, wie weitere hinzukommen. Die folgenden Abschnitte halten den ursprünglichen Plan fest.

**Ich empfehle zuerst ein Spiel mit Pino, dann den Waldweg und den Waldsee, danach das erste dauerhafte Beet.** Echte Übernachtungen, neue vollwertige Freunde und Geschichten über mehrere Tage folgen als eigene Schritte. Die Nummern 0.65, 0.64 und 0.63 bezeichnen die Themen aus dem ersten Entwurf. Die tatsächlichen Release-Nummern bleiben offen.

Als roten Faden würde ich eine Erdbeere nehmen. Pino teilt sie mit Pika. Auf dem Waldweg entdeckt Pika später Walderdbeeren. Wenn die erste eigene Erdbeere reif ist, erkennt man die Geste vom Anfang wieder. Diesmal bietet Pika seinem Freund die größere Hälfte an.

## Was zuerst spielbar werden soll

| Reihenfolge | Erster sichtbarer Moment | Technische Voraussetzung | Was warten kann |
|---|---|---|---|
| 1 · Beste Freunde | Pino und Pika teilen die letzte Erdbeere. | Vorhandene Besuchszeit und gemeinsames Spiel nutzen. | Neues Inventar, weitere Freunde, Übernachtungen |
| 2 · Hinter dem Hügel | Pika folgt einem Specht in den Wald. Am See winkt sein Spiegelbild zu spät zurück. | Gemeinsamen Aufbruch und sichere Heimkehr am Bach erproben. | Karte der Welt, permanente Fundstücke, gemeinsame Reisen |
| 3 · Grüner Daumen | Ein erster Same wird zur Erdbeere. Aus der Ernte entsteht Marmelade. | Eigenes kleines Speicherformat und Abgleich mit einem zweiten Gerät prüfen. | Mehrere Beete, wetterabhängige Erträge, Vorratswirtschaft |
| 4 · Verknüpfen | Pika zeigt Pino den Garten. Bei einem späteren Besuch bleibt Pino über Nacht. | Tageswechsel, Schlaf, Wiederaufnahme und dauerhafte Entscheidungen regeln. | Die siebenteilige Brückengeschichte aus dem Brainstorming |

**Was sofort parallel gehen kann.** Während die erste Freundesszene entsteht, lässt sich die Gartenlogik mit einer simulierten Uhr und zwei Karten prüfen. Wald und Garten sind spielerisch kombinierbar, aber technisch unabhängig. Wenn der Garten wichtiger wird, kann er nach diesem Speichertest auch vor dem Waldsee kommen.

## Ist die Architektur bereit?

**Für den Einstieg ja.** Projektstruktur, HACS-Auslieferung und Home-Assistant-Installation können bleiben. Die vorhandenen Module trennen Regeln, SVG-Grafik, Darstellung und Ablauf. Die Karte setzt ihre Methoden in [`TEILE`](../src/karte.js) zu einer Klasse zusammen. Das erleichtert kleine Änderungen, lässt aber viele Module auf denselben Zustand zugreifen. Genau dort lohnt sich eine gezielte Vorbereitung.

| Bereich | Befund im heutigen Code | Entscheidung |
|---|---|---|
| Projekt und Build | [Der Build](../dev/build.mjs) prüft Module und Namenskollisionen. [Album 2](../src/karte/album2.js) zeigt bereits, wie einzelne Funktionen einen gemeinsamen Ablauf nutzen. | Module für eigene Szenen hinzufügen. Bestehende Ordner und den Build beibehalten. |
| Besuche | [Besuchsregeln](../src/logik/besucher.js) bestimmen Gast und Besuchsfenster. [Pino](../src/karte/pino.js) koordiniert Bewegungen und Abbruch. | Kurze Spiele sind direkt möglich. |
| Ortswechsel | [Der Bach](../src/karte/bach.js) legt sich zeitweise vor die Wiese. 15 weitere Module in `src/karte/` prüfen direkt `_ufer`. | Die gemeinsamen Regeln vor dem zweiten Ausflugsziel aus dem Bach lösen. |
| Wachstum und Vorrat | [Wiesenblumen](../src/karte/wiese.js) wachsen nur bei sichtbarer Karte nach. Beim [Kochen](../src/karte/stube-kochen.js) werden Blüten auf diesem Gerät gepflückt. | Für den Garten Zeit und gespeicherte Entscheidungen verwenden. |
| Mehrere Geräte | [Tagesplan](../src/karte/tagesplan.js) und [Zustand](../src/karte/zustand.js) berücksichtigen bereits verzögerte Antworten, Verbindungsabbrüche und fremde Änderungen. | Deren Testfälle übernehmen. Den Garten unabhängig speichern. |
| Nacht | [Die Lebensschleife](../src/karte/lebensschleife.js) schickt Pika schlafen, [die Stube](../src/karte/stube.js) schließt und der Gast geht. | Für Übernachtungen einen eigenen Ablauf entwerfen. |

### 1 · Pino und die letzte Erdbeere

Pino holt eine Erdbeere hervor. Beide greifen gleichzeitig zu, halten inne und schauen sich an. Ein Tipp auf die Beere lässt Pika sie teilen. Wer nur zuschaut, sieht Pino die Beere teilen. Beide schieben sich gegenseitig das größere Stück hin. Am Ende haben beide rote Schnuten.

- **Umfang.** Draußen, ungefähr 15 Sekunden, ein Gast, ein Requisit. Die Erdbeere gehört zur Szene. Weder Futter noch ein Schatz wird verbraucht. Damit funktioniert das Spiel auch ohne Garten und Päckchen.
- **Anschluss.** Pino hat als einziger der vier Freunde noch kein eigenes Spiel in `FRIEND_GAME`. Die Auswahl läuft über `_friendActs`, die gemeinsame Aktion über `_withFriend`. Beide sind in [`pino.js`](../src/karte/pino.js) zu finden. Neue Choreografie in einem eigenen Kartenmodul halten. Besuchsfenster und Dauer bleiben gleich.
- **Danach.** Katzumi bringt einen Karton mit, Rufus schüttelt sich trocken. Für mehrere eigene Spiele je Tier die heutige Zuordnung von einer Aktion auf mehrere Varianten erweitern. Ein Waldbewohner wie der Specht kann zunächst ausschließlich am Ort vorkommen.
- **Vor einem fünften richtigen Freund.** Namen, Häufigkeit, Größe, Grafik und Motive für Traum, Foto, Gemälde, Raum, Tagebuch und Chronik auf Vollständigkeit prüfen. Die Positionen vorhandener Erinnerungen in [`MEM_BITS`](../src/logik/tagesplan.js) müssen stabil bleiben.

**Fertig, wenn** die Szene mit und ohne Tipp funktioniert, der Gast pünktlich geht, ein Abbruch keine Beere zurücklässt und `friend: false` weiterhin alle Freundesbesuche abschaltet.

### 2 · Ein Weg, mehrere Ausflugsziele

Das konfigurierte `areal` bleibt Pikas Zuhause. [`_applyAreal`](../src/karte/aufbau.js) baut beim Wechsel die Wiese neu auf. Für einen Ausflug reicht wie am Bach eine vorübergehende Kulisse mit demselben Pika.

1. **Bach absichern.** Das heutige Verhalten mit [Bachtests](../test/bach.test.mjs) und der [Morgentour](../dev/morgentour.js) festhalten. Aufbruch, Wechsel, Rückweg und Abbruch einzeln prüfen.
2. **Das Gemeinsame herauslösen.** Eine Stelle entscheidet, ob ein Ausflug läuft, welche Eingaben gesperrt sind und wann Pika zurückmuss. Eine gemeinsame Rückkehr entfernt Kulisse und Requisiten, stellt Position und Tippziele wieder her und gibt den Besuchsplan frei. Auch zweimaliges Aufräumen muss gefahrlos sein.
3. **Zuerst nur den Bach darüber laufen lassen.** Der Bach behält Holzboot, Wellen, Geometrie und seine [eigenen Wetterregeln](../src/logik/bach.js). Die Stube bleibt eigenständig, weil dort Futter und Besuch weiterlaufen können.
4. **Wald einbauen.** Ein Specht klopft, Pika antwortet, ein Tipp auf den Stamm verändert den Rhythmus. Ein Ort, eine Interaktion, eine Rückkehr. Noch kein Fundstück speichern.
5. **See ergänzen.** Das verspätete Spiegelbild bei Windstille ist die erste Szene. Später folgen Angeln, Flaschenpost und winterliches Eis.

**Warum die Auswahl wichtig ist.** Der aktuelle Bach nutzt an milden, trockenen Tagen nur einen kurzen Abschnitt gegen Ende eines halbstündigen Besuchsfensters. Zusätzlich müssen vor Schlaf und nächster Beschäftigung jeweils mehr als 60 Sekunden frei sein. Drei identische Prüfungen hintereinander würden spätere Ziele benachteiligen. Erst freie Zeit, Wetter und Dauer prüfen, dann unter passenden Orten fair wechseln. Winter am See braucht andere Regeln als das Holzboot.

**Fertig, wenn** Futter, Schlaf, dringende Hausmeldungen, Wetterwechsel, neuer Besuch, Bildschirm aus und Größenänderungen den Ausflug sauber beenden oder verhindern. Beim Wiedereinstieg muss die Karte bedienbar sein. Bei zwei Karten braucht ein lokaler Tipp am See keine gemeinsame Speicherung.

### 3 · Ein Beet, das den ausgeschalteten Bildschirm übersteht

**Die Speichergrenze ist konkret.** Mit [`planSer`](../src/logik/tagesplan.js) und der vollständigen Belegung aus dem [Album-2-Formattest](../test/album2-format.test.mjs) ergeben sich folgende Längen.

| Belegung des Testplans | Zeichen vor einer Kürzung |
|---|---:|
| Voller Plan mit vier gemischten Beschäftigungen | 241 |
| Derselbe Plan ohne Beschäftigungsverlauf | 184 |
| Viermal das lange Malmotiv mit Katzumi | 262 |

Der empfohlene Texthelfer fasst 255 Zeichen. [`_planFit`](../src/karte/tagesplan.js) streicht bei Platzmangel ältere Beschäftigungen. Die 14 freien Zeichen im ersten Fall sind keine verlässliche Reserve. Der Pflegehelfer `entity` bleibt für Pflegewerte zuständig. Die optionale [Chronik](../src/karte/chronik.js) fasst vergangene Tage zusammen und eignet sich für spätere Rückblicke.

**Vorschlag für eine erste Fassung.** Eine Sorte, ein Beet, ein Rezept. Auch ohne Innenraum kann Pika die Ernte draußen in einem kleinen Topf verarbeiten. So bleiben Fels, Baumstumpf und alpines Zuhause spielbar. Die Marmelade ist zunächst eine sichtbare Erinnerung ohne Punkte oder Pflegebonus.

| Was | Regel für den ersten Entwurf |
|---|---|
| Merken | Formatversion, Kennung der Aussaat, Sorte, Saatzeit und letzter abgeschlossener Schritt. Bei einem einzigen Beet reicht ein kleiner Datensatz. |
| Berechnen | Keimling, Blüte und Reife aus Saatzeit und aktueller Uhr bestimmen. Beim Öffnen direkt die richtige Stufe zeigen. Keine Schreibvorgänge für einzelne Wachstumsstufen. |
| Abwesenheit | Wachstum läuft bis zur Reife weiter. Reifes bleibt stehen. Im Urlaub pflückt niemand. |
| Wetter | Regen und Gießkanne zuerst sichtbar machen. Der [Wetterverlauf](../src/logik/wetter.js) der Karte umfasst 72 Stunden und kann Lücken haben. Vor echten Wachstumsboni eine einheitliche Regel für fehlende Daten festlegen. |
| Nur ein Gerät | Versionierter Browserstand je Pika. Andere Browser hätten jeweils ihren eigenen Garten. |
| Mehrere Geräte | Als ersten Ansatz einen zusätzlichen, optionalen HA-Texthelfer prüfen. `garden_entity` ist ein Namensvorschlag und heute noch keine Konfigurationsoption. Keine Änderungen an den vorhandenen Helfern. |

**Entscheidender Versuch vor der Ausarbeitung der Grafiken.** Zwei Tablets sehen dieselbe reife Pflanze. Beide ernten fast gleichzeitig. Eines geht kurz offline. Nach der Verarbeitung kommt eine verspätete Meldung zur alten Ernte an.

- Für dieselbe Aussaat darf der Stand nur von gepflanzt zu geerntet und weiter zu verarbeitet gehen. Ein wiederholter Erntebefehl für dieselbe Aussaat ändert nichts. Ein alter Befehl darf die nächste Aussaat nicht treffen.
- Bei unklarem Stand erst neu einlesen. Unbekannte neuere Formate unverändert lassen. Eine laufende Animation darf keine zweite Ernte auslösen.
- Ein Texthelfer allein garantiert keine atomare Vergabe einer Belohnung. Solange es um ein Beet geht, kann der sichtbare Ertrag aus dem gemeinsamen Stand folgen. Vor konkurrierenden Neupflanzungen, handelbaren Vorräten oder separaten Gutschriften prüfen, ob eine zentrale Stelle in HA die Änderungen nacheinander annehmen muss.

**Fertig, wenn** nach Neuladen und Wiederverbinden beide Geräte dieselbe Pflanze und höchstens eine verarbeitete Ernte zeigen. Auch nach mehreren Tagen ohne geöffnetes Dashboard, bei fehlendem Wetter und über den Tageswechsel um 4 Uhr bleibt das Ergebnis nachvollziehbar.

### 4 · Übernachten und längere Geschichten

Der bestehende Besuch dauert drei bis sechs Minuten. Schlaf beendet ihn. Für die erste Übernachtung drei eigenständige Bilder planen, die nach einem Neuladen zur jeweiligen Uhrzeit passen.

| Abends | Nachts | Am nächsten Morgen |
|---|---|---|
| Pino bringt einen Schlafsack mit. Beide bauen eine Kissenburg. | Zwei schlafende Freunde, eine erloschene Taschenlampe. | Zerzaustes Aufwachen, gemeinsames Frühstück und Abschied. |

Die Nacht bekommt eine feste Zuordnung zum Vorabend, damit der Wechsel des Pika-Tags um 4 Uhr die Geschichte nicht teilt. Für frei gewählte Einladungen oder die spätere Brücke zu Pino muss die Entscheidung über Tage erhalten bleiben. Das Tagesgedächtnis allein reicht dafür nicht.

## Prüfplan für die Umsetzung

- **Regeln und Abbruch.** [Freunde](../test/freunde.test.mjs), [Bach](../test/bach.test.mjs) und [Stube](../test/stube-ablauf.test.mjs) um Besuchsende, Unterbrechungen und späteren [Wiedereinstieg](../test/wiedereinstieg.test.mjs) erweitern.
- **Speicher.** Die Testwelt für [zwei Karten](../test/zwei-karten.test.mjs), [Wiederverbinden](../test/wiederverbinden.test.mjs) und [neuere Formate](../test/neuere-version.test.mjs) für Saat, Ernte, Verarbeitung, verspätete Antworten und gleichzeitige Aktionen einsetzen.
- **Darstellung.** In [der Vorschau](../preview.html) die Szenen gezielt startbar machen. Schmale und breite Karte, Tastatur, reduzierte Bewegung und Darstellung auf dem [Raspberry Pi](../dev/pi-messung.html) prüfen. Vor der Freigabe mit dem heutigen Bach vergleichen.
- **Auslieferung.** Bei späteren Codeänderungen den üblichen [Entwicklungsablauf](../README.md#entwicklung) mit Build, vollständigen Tests und Rauchtest im Browser einhalten.

**Stand dieser Prüfung.** Die acht verlinkten Testdateien einschließlich des Album-2-Formattests liefen mit 186 bestandenen Tests. Das bestätigt den Ausgangsstand. Für die geplanten Szenen und das neue Speicherformat stehen die Versuche noch aus.
