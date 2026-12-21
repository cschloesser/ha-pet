# Beide Versionen im Wechsel

[Einzeldaten](versionswechsel.json) · [Leistung mit 0.67.0](vorher-60hz.md) · [Leistung mit 0.67.1](desktop-60hz.md)

Hier bezeichnet 0.67.1 den Zwischenstand mit den neuen Wolkenhüllen. Der [Vergleich aller drei Dateien](abschluss/vergleich.md) stellt die später ergänzte Rauchkorrektur getrennt dar.

Zusätzlich zu den ersten vier freien Messpaaren und den getrennten Paint-Spuren liefen die beiden Pakete abwechselnd auf demselben 60-Hz-Desktop mit Software-Rasterung. Pro Version und Profil gab es zwei weitere vollständige Seitenladungen. Runde 5 begann mit 0.67.0, jeweils Standard vor Pi-Profil. Runde 6 begann mit 0.67.1, jeweils Pi-Profil vor Standard. Die Kartendatei wurde über `--karte` aus der Sicherung oder direkt aus dem Projekt geladen. Die Prüfung kontrollierte bei jeder Ladung Version, SHA-256, Messbedingungen und Zeichenwege.

Alle Zellen zeigen **0.67.0 → 0.67.1**, gewichtet nach der Dauer. Die Rohdaten halten zusätzlich die einzelnen p95, Maxima, verpassten Takte, Heap-Stichproben und Zeitanteile fest. Diese Zusatzreihe läuft ohne Chrome-Spur.

| Szene | Standard ms/s | Pi-Profil ms/s | Standard rAF/s | Pi-Profil rAF/s |
|---|---:|---:|---:|---:|
| Ruhe bei Tag | 55,1 → 59,3 | 50,8 → 40,2 | 60,0 → 60,0 | 60,0 → 60,0 |
| Spaziergang | 70,1 → 76,0 | 76,6 → 67,9 | 60,0 → 60,0 | 60,0 → 60,0 |
| Sprünge am Stein | 78,4 → 83,5 | 80,2 → 73,8 | 60,0 → 60,0 | 60,0 → 60,0 |
| Fangen mit Pino | 82,3 → 87,8 | 80,3 → 79,0 | 60,0 → 60,0 | 60,0 → 60,0 |
| Ruhe bei Nacht | 66,4 → 71,2 | 58,6 → 50,8 | 60,0 → 60,0 | 60,0 → 60,0 |
| Laternenlauf | 91,9 → 91,9 | 85,0 → 82,2 | 60,0 → 60,0 | 60,0 → 60,0 |
| Tür und Bau öffnen | 134,6 → 122,5 | 115,8 → 119,3 | 56,5 → 59,6 | 59,6 → 59,2 |
| Lesen im Bett | 93,9 → 81,7 | 90,3 → 67,8 | 60,0 → 60,0 | 60,0 → 60,0 |
| Bau schließen | 143,5 → 134,5 | 129,6 → 127,4 | 56,2 → 59,0 | 59,5 → 58,1 |
| Sprung aus dem Bau | 125,6 → 115,5 | 115,3 → 111,4 | 59,7 → 60,0 | 60,0 → 60,0 |
| Starkregen | 92,7 → 90,7 | 88,1 → 60,5 | 60,0 → 60,0 | 59,9 → 60,0 |
| Schneefall | 64,9 → 66,8 | 61,9 → 43,6 | 48,0 → 56,1 | 56,0 → 54,0 |
| Ruhe bei Wärme | 48,6 → 48,7 | 46,5 → 32,8 | 60,0 → 60,0 | 60,0 → 60,0 |
| Wenden · Pika | 87,4 → 82,3 | 79,4 → 78,6 | 60,0 → 60,0 | 60,0 → 60,0 |
| Wenden · Pino | 83,1 → 76,3 | 76,2 → 71,6 | 60,0 → 60,0 | 60,0 → 60,0 |
