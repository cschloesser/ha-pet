# Pika Card · Brainstorming für die Weiterentwicklung

> Du schaust morgens aufs Dashboard. Pika sitzt schon da. Neben ihm liegt eine einzelne gestreifte Socke, auf der Fensterbank leuchtet etwas, und am Bach steht seit gestern ein neuer Holzpfahl. Was hat der Kleine denn jetzt schon wieder angestellt?

**Ideensammlung zum Stand 0.58.0.** Die Szenen sind Vorschläge. Die Versionsnummern am Ende stammen aus dem ersten Entwurf und lassen die Reihenfolge offen. Einzelne Ideen knüpfen an bestehende Aktionen an.

**Im Fokus stehen [Beste Freunde](#6-die-freunde-bekommen-ein-eigenes-leben), [Wald und Waldsee](#1-die-welt-hinter-dem-hügel) und [der Garten](#der-eigene-garten).** Der [Entwicklungsplan für diese drei Themen](freunde-ausfluege-garten.md) hält die empfohlene Reihenfolge, die technischen Voraussetzungen und die ersten spielbaren Szenen fest.

| Wo stöbern? | Was gibt es dort? |
|---|---|
| [1 · Hinter dem Hügel](#1-die-welt-hinter-dem-hügel) · [2 · Zuhause](#2-pikas-zuhause-wird-größer) | Wald, Bergstation, See, Kristallhöhle, Garten und neue Räume |
| [3 · Persönlichkeit](#3-pika-lernt-dich-kennen) · [4 · Scheibe](#4-auf-der-anderen-seite-der-scheibe) | Gemeinsame Gewohnheiten, Berührung und Zeichnen |
| [5 · Das echte Haus](#5-home-assistant-wird-teil-seiner-welt) · [6 · Freunde](#6-die-freunde-bekommen-ein-eigenes-leben) | Sonnengläser, Socken, vertraute Gäste und neue Bewohner |
| [7 · Schätze](#7-album-3-und-die-kunst-des-kombinierens) · [8 · Seltenes](#8-seltene-ereignisse) | Album 3, Kombinationen, ein gefallener Stern und fremde Spuren |
| [9 · Spiele](#9-kleine-spiele-direkt-mit-pika) · [10 · Erinnerungen](#10-das-gedächtnis-seines-lebens) | Gemeinsam spielen, Fotos aufheben und das Jahr noch einmal erleben |
| [11 · Kleine Animationen](#11-fünfzehn-kleine-animationen) · [12 · Drei große Ideen](#12-drei-große-ideen) | Alltagskomik, Reisen zwischen Tablets, die Brücke und Pikas eigene Karte |
| [Erster Fahrplan](#erster-fahrplan) · [Zehn Favoriten](#zehn-favoriten-aus-dem-ersten-entwurf) | Ursprüngliche Einordnung und persönliche Auswahl |

## Vier Leitgedanken

- **Pika bleibt eigenständig.** Zuschauen soll schon Spaß machen. Ein Tipp kann der Szene eine andere Wendung geben.
- **Man darf etwas verpassen.** Keine neue tägliche Pflicht. Eine reife Erdbeere wartet und eine Geschichte geht beim Wiedersehen weiter.
- **Die Welt erklärt sich im Bild.** Ein wackelnder Deckel oder eine ausgestreckte Pfote lädt zum Ausprobieren ein. Die Karte bleibt aufgeräumt.
- **Das kleine Display zählt.** Aufwendige Schauplätze wechseln sich ab. Die Szenen funktionieren auf dem Raspberry Pi, auf schmalen Karten, per Tastatur und mit reduzierter Bewegung.

## 1. Die Welt hinter dem Hügel

Pika entdeckt neue Orte mit eigenen Bewohnern, Wetterlagen und Geheimnissen. Wie beim Ausflug an den Bach kehrt er anschließend nach Hause zurück.

### Der verwunschene Wald

- Pika sammelt Pilze, Eicheln und Tannenzapfen in seinem Rucksack.
- Ein Specht klopft an einen Baum. Pika versucht den Rhythmus nachzumachen.
- An einem alten Ast entdeckt er eine Schaukel.
- Im Nebel leuchten zwei Augen. Irgendwann traut sich ein verschlafener Siebenschläfer heraus.
- Im Herbst springt Pika mit Anlauf in einen Laubhaufen. Nur die Ohren schauen heraus.
- Nachts weisen leuchtende Pilze den Weg zu einer geheimen Lichtung.

### Die Bergstation

Eine kleine Seilbahn bringt Pika hinauf. Seine Nase klebt an der Gondelscheibe. Oben trägt er sich am Gipfelkreuz ins Gipfelbuch ein, ruft ins Tal und erschrickt vor seinem eigenen Echo. Bei Nebel liegt unter ihm ein Meer aus Wolken. Bei guter Sicht entdeckt er durchs Fernrohr seinen winzigen Bau weit unten im Tal. Im Winter bauen Pino und Pika ein Iglu.

### Der Waldsee

Am Ufer stehen ein Holzsteg, Schilf und ein umgekippter Baum. Pika …

- … angelt mit seiner selbst gebauten Angel einen Fisch, einen alten Stiefel oder eine Flaschenpost.
- … lässt Steine übers Wasser springen und beobachtet Libellen und kleine Fische.
- … treibt auf dem Rücken im Schwimmreifen über den See.
- … läuft im Winter mit viel zu großen Schlittschuhen übers Eis.
- … betrachtet bei Windstille sein Spiegelbild. Es winkt eine Sekunde zu spät zurück.

### Die Kristallhöhle

Mit Bergarbeiterhelm verschwindet Pika in einer Felsspalte. Berührst du einen Kristall, leuchtet er auf und eine farbige Note steigt empor. Pika entdeckt, dass er damit Melodien spielen kann. Später bringt er einen Kristall mit nach Hause. Er wird sein Nachtlicht.

### Der eigene Garten

Ein kleines Beet neben dem Zuhause wächst über Tage. Pika findet Samen, pflanzt sie ein und gießt. Langfristig beeinflusst echtes Wetter das Wachstum. Bienen bestäuben die Pflanzen, Sonnenblumen folgen dem Sonnenstand, eine Schnecke knabbert ein Loch in ein Blatt.

Pika erntet Erdbeeren, Möhren, Kürbisse und Kräuter. In der Küche taucht die eigene Ernte wieder auf. Und irgendwann wächst aus einem unbekannten Samen etwas, das wir vorher bewusst geheim halten.

## 2. Pikas Zuhause wird größer

Ein Querschnitt durch den Bau zeigt, wo Pika gerade ist.

```text
                    Sternwarte
                         │
Gewächshaus ─────── Wohnzimmer ─────── Schlafzimmer
                         │
Werkstatt ──────────── Küche ─────── Vorratskammer
                         │
                     Geheimgang?
```

| Raum | Was dort passiert |
|---|---|
| Badezimmer | Schaumbad, Quietscheente, Zähneputzen und völlig aufgeplustertes Fell nach dem Föhnen |
| Küche | Pfannkuchen wenden, Brot backen, Marmelade einkochen und Teig vom Löffel schlecken |
| Werkstatt | Möbel, Spielzeug und andere Werkstücke bauen, die später tatsächlich benutzt werden |
| Bibliothek | Bücher sortieren, auf einer viel zu großen Leiter balancieren und Geschichten vorlesen |
| Sternwarte | Sternbilder entdecken, den Mond beobachten und Sternenkarten zeichnen |
| Vorratskammer | Lebensmittel sammeln, Gläser beschriften und heimlich naschen |
| Atelier | Gemälde, gesammelte Fotos, kleine Skulpturen und misslungene Kunstwerke ausstellen |

Abends geht das Licht in jedem Raum an, den er betritt, und hinter ihm wieder aus. Manchmal vergisst er eines, kommt verschlafen zurück und macht es doch noch aus.

Die anderen Areale bekommen eigene Innenwelten. Im Baumstumpf schläft er in einer hängenden Nussschale, im Felsen wohnt er zwischen Kristallen, im alpinen Areal besitzt er eine Berghütte mit Kamin.

## 3. Pika lernt dich kennen

**Euer geheimes Klopfzeichen.** Du klopfst an seine Tür. *Tok. Tok. Toook.* Er legt den Kopf schief und klopft zurück. Ein paar Tage später kommt er von selbst an die Scheibe. *Tok. Tok.* Er wartet. Du machst den letzten Klopfer. Pika rastet vor Freude aus.

**Die Lieblingsstelle.** Kraulst du ihn oft hinter dem Ohr, dreht er dir beim nächsten Wiedersehen genau dieses Ohr entgegen. Wird besonders häufig der Bauch gestreichelt, wirft er sich schon erwartungsvoll auf den Rücken.

**Pika bringt dir etwas bei.** Er macht eine Bewegung vor und wartet. Er klopft dreimal, zeigt auf eine Wolke, zeichnet einen Kreis oder versteckt etwas, das du suchen kannst.

**Pfote an Pfote.** Du hältst deinen Finger auf die Scheibe. Er kommt näher und legt seine kleine Pfote von innen genau dagegen. Bewegst du den Finger langsam, folgt seine Pfote. Dann lehnt er die Stirn dagegen und schließt die Augen.

## 4. Auf der anderen Seite der Scheibe

| Moment | Szene |
|---|---|
| Fensterputzer | Er wischt die Scheibe mit einem Lappen und hinterlässt versehentlich einen Pfotenabdruck. |
| Beschlagene Scheibe | Pika haucht gegen das Glas und malt ein Herz hinein. Du kannst daneben selbst etwas zeichnen. |
| Kuckuck | Er duckt sich unter den Kartenrand und taucht an unerwarteten Stellen wieder auf. |
| Finger verfolgen | Sein Kopf und die Augen folgen deinem Finger. Irgendwann versucht er, ihn zu fangen. |
| Fotobombe | Er drückt sein Gesicht so nah an die Scheibe, dass nur noch Nase, Augen und Schnurrhaare zu sehen sind. |
| Ausbruchsversuch | Er stellt eine Leiter an den Kartenrand, schaut darüber, verliert das Gleichgewicht und landet im Gras. |
| An der Scheibe einschlafen | Er legt den Kopf auf den unteren Kartenrand und schläft langsam ein. |
| Schattentheater | Mit einer Lampe macht er Tierfiguren aus Pfotenschatten. Sein eigener Schatten macht plötzlich etwas anderes. |
| Wegpusten | Pika pustet gegen die Scheibe. Blätter fliegen scheinbar direkt auf den Betrachter zu. |

**Die Zeichnung von gestern.** Was du auf die beschlagene Scheibe malst, zeichnet er später aus dem Gedächtnis an seiner Staffelei nach. Ein bisschen krumm natürlich. Anschließend hängt es in seinem Wohnzimmer.

## 5. Home Assistant wird Teil seiner Welt

Alle Haus-Signale sind optional. Für die folgenden Reaktionen reicht es, den jeweils eingerichteten Zustand zu lesen.

**Die Sonnenenergie-Manufaktur.** Bei PV-Überschuss sammelt Pika goldene Sonnenstrahlen in Einmachgläsern. Je mehr es tagsüber gab, desto voller ist sein Regal. Abends holt er ein Glas herunter und öffnet es. Winzige Lichtpunkte steigen auf und erhellen den Bau.

**Das Geheimnis der verschwundenen Socke.** Nach einem echten Waschgang findet Pika gelegentlich eine einzelne Socke. Er trägt sie als Mütze. Bei einer späteren Wäsche findet er das Gegenstück. Daraus näht er Handschuhe, einen Schlafsack oder eine Hängematte für Plüsch-Pino.

| Signal | Pikas Reaktion |
|---|---|
| Paket zugestellt | Ein Lieferwagen hält vor seinem Bau. Pika unterschreibt mit einem Pfotenabdruck. |
| Türklingel | Er sprintet zur Tür, rutscht aus und richtet sich schnell wieder auf. |
| Musik läuft | Er setzt Kopfhörer auf und tanzt. Bei ruhiger Musik wiegt er sich mit geschlossenen Augen. |
| Wohnzimmerlicht gedimmt | Er macht es sich mit Decke und eigener kleiner Lampe gemütlich. |
| CO₂-Wert erhöht | Er hält sich einen Fächer vor die Nase und zeigt Richtung Fenster. |
| Hausakku voll | Eine Batterie in der Werkstatt leuchtet grün. Er schließt sein Spielzeugauto an. |
| Regen steht bevor | Er holt eilig die Wäsche herein und rettet sein Buch vor den ersten Tropfen. |
| Auto lädt | Neben dem Bau steht sein winziges Elektroauto mit angeschlossenem Ladekabel. |
| Erste Person kommt nach Hause | Er flitzt mit einem Willkommensschild über die Wiese. |
| Alle schlafen | Er schleicht auf Zehenspitzen durch den Bau und hält sich selbst eine Pfote vor den Mund. |
| 3D-Drucker läuft | In der Werkstatt entsteht parallel eine kleine Figur. |

## 6. Die Freunde bekommen ein eigenes Leben

Pino, Rufus, Katzumi und die anderen bekommen eigene Vorlieben, Geschichten und auf Dauer eigene Zuhause.

### Pino, der beste Freund

- Übernachtungsparty mit Schlafsäcken und Taschenlampen. Beide versuchen, möglichst lange wach zu bleiben.
- Gemeinsam eine Burg aus Kissen bauen.
- Kleine Meinungsverschiedenheit um die letzte Erdbeere. Am Ende teilen sie sie.
- Briefwechsel über einen selbst gebauten Briefkasten.

Und wenn wir irgendwann Pinos Zuhause besuchen, entdecken wir auf seinem Kopfkissen einen **Plüsch-Pika**.

### Rufus, das Chaos auf vier Pfoten

- Er buddelt mit Begeisterung Löcher in die Wiese und findet tatsächlich einen Schatz.
- Er kommt nach dem Regen völlig schlammig an und schüttelt sich direkt neben Pika trocken.
- Er träumt vom Stöckchenholen und rennt dabei im Schlaf mit den Pfoten.

### Katzumi, die heimliche Hausherrin

- Sie setzt sich grundsätzlich in leere Päckchenkartons.
- Sie schiebt ganz langsam etwas von der Werkbank, während Pika zuschaut.
- Sie schläft auf Pikas Buch ein, hinterlässt nachts mysteriöse Pfotenabdrücke und versteckt sich im Wäschekorb.

### Neue Bewohner

| Bewohner | Eigenheit |
|---|---|
| Fiete, der Maulwurf | Gräbt Tunnel und taucht immer an der falschen Stelle auf. |
| Lumi, die kleine Motte | Besucht Pika nachts an seiner Laterne. |
| Oskar, der Waschbär | Ein liebenswerter Sammler, der Dinge mitgehen lässt und später gegen andere tauscht. |
| Tilda, die Schildkröte | Beginnt morgens ihren Besuch und erreicht erst nachmittags die Haustür. |
| Eine winzige Mausfamilie | Hinter dem Aussichtsstein entsteht nach und nach ein vollständiges Mäusehaus. |

## 7. Album 3 und die Kunst des Kombinierens

Die Schätze eröffnen neue Spiele und ganze Szenen. Zehn Kandidaten stehen zur Auswahl. Die spätere Albumgröße ist offen.

| Schatz | Normal | Trick | Gold |
|---|---|---|---|
| Zauberhut | Eine Blume hervorzaubern | Selbst im Hut verschwinden | Ein winziges zweites Ich hüpft heraus |
| Drachenbausatz | Einen Papierdrachen bemalen | Kunstflugfiguren | Leuchtender Nachtdrache |
| Roller | Vorsichtig fahren | Über einen Kiesel springen | Leuchtende Rollen und kleine Stunts |
| Klavier | Einzelne Töne spielen | Du kannst mitspielen | Konzert mit den Freunden |
| Lupe | Insekten beobachten | Versteckte Dinge finden | Eine ganze Miniaturwelt entdecken |
| Zelt | Im Garten zelten | Lagerfeuer und Stockbrot | Übernachtung unter Polarlichtern |
| Modelleisenbahn | Kleine Runde durch den Bau | Durch einen Tunnel unter der Wiese | Transportiert seine gesammelten Schätze |
| Filmprojektor | Zeichentrickfilm anschauen | Eigene Erlebnisse zeigen | Open-Air-Kino mit allen Freunden |
| Nähmaschine | Stoffteile zusammennähen | Kostüme herstellen | Eigene Kuscheltiere erschaffen |
| Kompass | Geheimen Spuren folgen | Schatzkarten lesen | Zugang zu einem verborgenen Ort |

### Alte und neue Schätze zusammen benutzen

| Kombination | Was daraus wird |
|---|---|
| Kamera + Fernrohr | Mondfotografie |
| Wollknäuel + Nähmaschine | Selbst gestrickter Schal |
| Laterne + Zelt | Nächtliche Expedition |
| Radio + Trampolin | Kleine Tanzshow |
| Gießkanne + Lupe | Wachstum einer Pflanze im Zeitraffer |
| Schlitten + Rufus | Hundeschlittenfahrt |
| Filmprojektor + Bettlaken | Improvisiertes Gartenkino |

## 8. Seltene Ereignisse

Diese Geschichten beginnen unangekündigt. Manches entdeckt man vielleicht nur alle paar Wochen.

### Die Begegnung

Nachts erscheint ein seltsamer Lichtpunkt. Pika schaut durchs Fernrohr. Ein kleines Ufo landet auf der Wiese. Ein winziges grünes Wesen steigt aus, schenkt ihm eine außerirdische Pflanze und fliegt wieder davon. Am nächsten Morgen steht die Pflanze auf seiner Fensterbank.

### Der heruntergefallene Stern

Eine Sternschnuppe landet hinter dem Hügel. Pika findet einen kleinen, erschöpften Stern im Gras und päppelt ihn über mehrere Tage auf. An einem klaren Abend klettert er mit ihm auf den Aussichtsstein und wirft ihn zurück in den Himmel. Von da an funkelt dort gelegentlich ein Stern besonders hell, wenn man ihn antippt.

### Die unbekannten Fußspuren

Nach dem ersten Schnee führen fremde Spuren durch die Wiese. Über mehrere Tage kommen neue hinzu. Pika untersucht sie mit der Lupe, zeichnet sie ins Notizbuch und baut eine Beobachtungshütte. Irgendwann lernen wir einen neuen Bewohner kennen.

### Die andere Seite des Regenbogens

Sehr selten liegt nach einem Regenschauer ein Ende des Regenbogens direkt auf der Wiese. Pika gräbt dort. Er findet einen Topf voller goldener Löwenzahnblüten und verteilt sie später an seine Freunde.

### Der Baum, der nur einmal im Jahr blüht

Im Hintergrund steht ein gewöhnlicher Baum. Fast das ganze Jahr passiert nichts. In einer besonderen Nacht öffnet er Hunderte leuchtende Blüten. Alle Freunde setzen sich darunter und schauen schweigend nach oben. Eine Blüte bleibt als Erinnerung in Pikas Tagebuch.

## 9. Kleine Spiele direkt mit Pika

Alle Spiele sind freiwillig, kurz und ohne Druck.

| Spiel | Was du tun kannst |
|---|---|
| Hütchenspiel | Finde die Erdbeere unter drei Nussschalen. |
| High Five | Berühre im richtigen Moment seine ausgestreckte Pfote. |
| Spiel mir nach | Pika spielt eine kurze Melodie, die du nachspielen kannst. |
| Verstecken | Suche ihn in der Landschaft. Manchmal verraten ihn seine Ohren. |
| Volleyball | Stupse ihm einen Ballon zurück. |
| Gemeinsam malen | Du zeichnest einen Strich, er ergänzt etwas daraus. |
| Angeln | Zieht gemeinsam im richtigen Moment die Angel hoch. |
| Puzzle | Setze ein tatsächlich aufgenommenes Pika-Foto zusammen. |
| Friseur | Bürste sein Fell und probiere verschiedene Frisuren aus. |
| Schneeballschlacht | Pika wirft einen Schneeball gegen die Scheibe. Du kannst zurückwerfen. |

Bei der Schneeballschlacht linst Pika gelegentlich hinter dem Aussichtsstein hervor, um nachzuschauen, ob du noch da bist.

## 10. Das Gedächtnis seines Lebens

### Ein Fotoalbum mit echten Erlebnissen

Die vorhandene Kamera hält Erlebnisse dauerhaft fest. Das Bild zeigt die Szene mit dem damaligen Wetter, der Tageszeit und seiner Kleidung. Favoriten bekommen eine Markierung. Eines der Bilder kann man im Bau aufhängen.

- Das erste gemeinsame Foto mit Pino
- Der erste Schnee des Jahres
- Das erste selbst gebaute Holzboot
- Die erste Begegnung mit einem neuen Tier
- Ein besonders schöner Sonnenuntergang
- Das tausendste Streicheln

### Persönliche Jahrestage

> „Heute vor einem Jahr bin ich hier eingezogen!“
>
> „Weißt du noch, als ich meinen ersten Schneemann gebaut habe?“
>
> „Pino und ich kennen uns heute schon 100 Tage!“

### Der Jahresfilm

Am Jahresende holt Pika seinen Filmprojektor heraus. Alle Freunde setzen sich dazu. Auf der Leinwand erscheinen die schönsten Momente, nach Jahreszeiten geordnet und mit handgeschriebenen Kommentaren von Pika. Zum Schluss dreht er sich zur Scheibe um.

*„Schön, dass du da bist.“*

## 11. Fünfzehn kleine Animationen

1. **Statische Aufladung.** Nach ausgiebigem Kraulen steht sein komplettes Fell zu Berge.
2. **Der eigene Schatten.** Er versucht, auf seinen Schatten zu springen, der ihm ständig entwischt.
3. **Der widerspenstige Schal.** Beim Ausziehen bleibt er darin hängen und wickelt sich komplett ein.
4. **Gehirnfrost.** Nach hastigem Eisessen erstarrt er kurz und hält sich den Kopf.
5. **Die Erdbeerdiebe.** Eine Ameisenkolonne trägt seine Erdbeere davon.
6. **Der niesende Schneemann.** Pika baut einen Schnee-Pika. Als er sich umdreht, niest dieser.
7. **Die zu große Beere.** Er stopft sie sich in die Backe. Eine Wange bleibt minutenlang dick.
8. **Schlafwandeln.** Mit geschlossenen Augen holt er sich nachts einen Snack und legt sich wieder hin.
9. **Regentropfen-Orchester.** Er stellt verschieden große Töpfe in den Regen und dirigiert das Getröpfel.
10. **Der verlorene Pantoffel.** Er sucht überall. Irgendwann entdeckt er ihn auf dem eigenen Kopf.
11. **Der kleine Handwerker.** Ein Bild hängt schief. Er richtet es gerade. Es kippt auf die andere Seite. Er schaut dich an.
12. **Der fliegende Teppich.** Eine Windböe hebt die Picknickdecke samt Pika kurz an.
13. **Der erste graue Schnurrbart.** Mehlstaub beim Backen. Im Spiegel betrachtet er sich erschrocken.
14. **Eine sehr kleine Schnecke.** Er wartet geduldig, bis sie seinen Weg überquert hat. Irgendwann holt er sich einen Klappstuhl.
15. **Der geheime Tanz.** Er tanzt völlig ungehemmt. Sobald du ihn antippst, hört er schlagartig auf und tut so, als wäre nichts gewesen.

## 12. Drei große Ideen

### Pika reist zwischen deinen Dashboards

Pika packt seinen Rucksack, winkt dir zu und verschwindet rechts aus dem Küchenbildschirm. Einige Sekunden später kommt er auf dem Flurtablet von links hereingehoppelt. Noch etwas außer Atem.

Er könnte sogar Gegenstände transportieren. Du gibst ihm in der Küche eine Blume mit. Im Flur legt er sie vor die Scheibe.

### Die Geschichte von der anderen Seite des Bachs

Eine erste Fortsetzungsgeschichte in sieben Kapiteln. Jedes Kapitel kann einen eigenen Tag bekommen. Wer Tage verpasst, setzt die Geschichte beim Wiedersehen fort.

| Tag | Was geschieht |
|---|---|
| 1 | Pika findet an seinem Holzboot einen fremden türkisfarbenen Faden. |
| 2 | Am anderen Ufer steht plötzlich ein kleiner Holzpfahl. |
| 3 | Pika beginnt in seiner Werkstatt, Bretter zusammenzunageln. |
| 4 | Vom gegenüberliegenden Ufer wächst ebenfalls eine halbe Brücke heran. Gelegentlich sieht man eine Pfote hinter einem Busch. |
| 5 | Du hilfst ihm, das letzte Brett einzusetzen. |
| 6 | Auf der anderen Seite wartet Pino. |
| 7 | Die beiden überqueren die Brücke. Zum allerersten Mal sehen wir, wo Pino wohnt. |

Pinos Zuhause wird dauerhaft als neuer Ausflugsort zugänglich. Dort wartet der Plüsch-Pika auf seinem Kopfkissen.

### Pika hat selbst eine Pika Card

Pika sitzt wie gewohnt mit seinem Tablet auf der Wiese. Diesmal dreht er es etwas in unsere Richtung. Auf dem Display sieht man ein winziges Dashboard. Darauf ist eine kleine Figur, die vor einem Bildschirm sitzt.

**Das bist du.**

Er tippt auf die Figur. Auf deiner Seite der Scheibe erscheinen Herzchen. Er schiebt dir einen virtuellen Kaffee entgegen. Danach streichelt er die kleine Figur auf seinem Tablet und schaut zufrieden zu dir hoch.

Abends schreibt er ins Tagebuch

> „Heute habe ich mich mal um dich gekümmert.“

## Erster Fahrplan

Die Nummern und groben Aufwände bewahren den ursprünglichen Entwurf. Für die drei aktuellen Favoriten gilt die [neue Reihenfolge nach der Codeprüfung](freunde-ausfluege-garten.md). Es sind keine Releases oder Termine zugesagt.

| Entwurf | Thema | Inhalt | Größenordnung |
|---|---|---|---|
| 0.59 | Ganz nah | Pfote an Pfote, Kuckuck, Fensterputzen, Finger verfolgen | Klein bis mittel |
| 0.60 | Kleine Persönlichkeit | Gewohnheiten, Lieblingsstelle, Klopfzeichen, Eigenheiten | Mittel |
| 0.61 | Zuhause | Haus-Signale, PV-Sonnengläser, Socken-Geschichte | Mittel |
| 0.62 | Erinnerungen | Fotoalbum, Erinnerungsstücke, bleibende Werkstücke | Groß |
| **0.63** | **Grüner Daumen** | Garten, Wachstum, Ernte, Verarbeitung | Groß |
| **0.64** | **Hinter dem Hügel** | Wald, Waldsee, Ausflüge | Groß |
| **0.65** | **Beste Freunde** | Übernachtungen, Freundschaftsgeschichten, neue Bewohner | Mittel bis groß |
| 0.66 | Wunderland | Seltene Ereignisse und mehrtägige Geheimnisse | Groß |
| 0.67 | Schatzsucher | Album 3 und Gegenstandskombinationen | Groß |
| 0.68 | Mein Zuhause | Erweiterter Bau und individuelle Innenwelten | Sehr groß |
| 0.70 | Die andere Seite | Fortsetzungsgeschichten und Pinos Zuhause | Sehr groß |
| 1.0 | Eine lebendige Welt | Reisen zwischen Dashboards, persönliche Lebensgeschichte, Jahresfilm | Sehr groß |

## Zehn Favoriten aus dem ersten Entwurf

1. Pfote an Pfote mit deinem Finger
2. Pikas eigene Pika Card
3. Die Brücke zu Pinos Zuhause
4. Zeichnen auf der beschlagenen Scheibe und späteres Nachmalen
5. Sonnenenergie in Einmachgläsern
6. Der heruntergefallene Stern
7. Ein dauerhaft wachsender Garten
8. Reisen zwischen den Tablets
9. Das persönliche Fotoalbum mit Jahresfilm
10. Der geheime Tanz, bei dem er sich ertappt fühlt

In zwei Jahren öffnest du die Karte und entdeckst überall Spuren eurer gemeinsamen Zeit. Eine Pflanze auf der Fensterbank, ein schiefes Bild von dir, ein alter Schal von Pino, ein selbst gebautes Boot, ein Foto vom letzten Winter.

Und dann kommt er nach vorne an die Scheibe.

*Tok. Tok.*

Er weiß genau, dass du den dritten Klopfer kennst.
