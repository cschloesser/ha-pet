# Messdateien zum Lesen im Bau

Der [Prüfbericht](../../raspberry-pi-pruefbericht.md) enthält das Ergebnis, die Grenzen und den Vorschlag für die Geräteprüfung. Die [Gegenüberstellung der 15 Szenen](abschluss/vergleich.md) zeigt die drei untersuchten Dateien nebeneinander. Alle neuen Messungen stammen vom Windows-Desktop.

| Fassung | Beginn der SHA-256-Prüfsumme | Ablage |
|---|---|---|
| 0.67.0 vor dem ersten Build | `23be679e` | [Historischer Bericht](../../raspberry-pi-pruefbericht-0.67.0.md) und die damaligen Dateien [eine Ebene höher](../). Die erneute Referenzmessung steht in [vorher-60hz.md](vorher-60hz.md) und [vorher-gpu.md](vorher-gpu.md). |
| 0.67.1 mit optimierten Wolken | `41cfd796` | [Zwischenbericht](../../raspberry-pi-pruefbericht-wolken.md) und die Dateien in diesem Ordner. Dazu gehören die [Ursachenprüfung](ursache.md), [Schneeversuche](schneefall.md) und [Kontrollen am Waldsee](waldsee.md). |
| **0.67.1 mit beiden Änderungen** | `34467967` | **[Endfassung](abschluss/)** mit den [Leistungswerten bei 60 Hz](abschluss/desktop-60hz.md), den [separaten GPU-Werten](abschluss/desktop-gpu.md), [Bildprüfungen](abschluss/bildpruefung.md) und der [Rauchkorrektur](abschluss/rauch.md). |

Die Tabellen in `abschluss/` haben je eine gleichnamige JSON-Datei mit den gewichteten Ergebnissen und den freien Einzelpaaren. Die zugehörigen Dateien mit der Endung `-einzeln.json` enthalten die einzelnen Seitenladungen in ihrer ursprünglichen Reihenfolge. Dort kennzeichnet `spur: true` die zusätzlichen Aufnahmen für die Paint-Auswertung. Die Werte der freien und instrumentierten Läufe bleiben getrennt.

Die [15 Lesevergleiche](bildfolge.md) sind für beide lokalen Fassungen von 0.67.1 identisch. Die [Prüfsummen](abschluss/bildpruefsummen.json) bestätigen auch die Gleichheit der Einzelbilder jedes Profils gegenüber 0.67.0 bei Software-Rasterung und DPR 1. Für andere Motive und Grafikpfade gelten die dokumentierten [Grenzen und Warnungen](abschluss/bildpruefung.md).

Die [Anleitung zur Wiederholung](wiederholen.md) führt durch Build, Browserläufe und Auswertung. Für die Ausgangsversion wird die zusätzlich gesicherte Arbeitskopie benötigt, weil der damalige Git-Commit die lokalen Arbeiten noch nicht enthielt.
