# Desktopvergleich · Pika 0.67.1

**Standard / Raspberry Pi** in jeder Zelle. Chrome/159.0.8154.113, AMD Ryzen 9 7950X3D 16-Core Processor, Software-Rasterung.

Je Profil 4 freie Läufe und 2 separate Läufe für die Paint-Spur. Die Bildabstände stammen aus requestAnimationFrame. p95 ist der höchste p95 der freien Läufe. Max ist der größte Einzelabstand. Raten und Zeiten pro Sekunde sind nach Dauer gewichtet. Heap bezeichnet das größte Stichprobenergebnis am Szenenanfang oder -ende.

| Szene | rAF/s | p95 ms | Max ms | Verpasst/s | Hauptthread ms/s | Paint ms/s | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ruhe bei Tag | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 57,8 / 41,5 | 5,72 / 1,81 | 10,5 / 6,4 |
| Spaziergang | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 74,8 / 70,9 | 7,16 / 6,01 | 10,5 / 6,4 |
| Sprünge am Stein | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 85,6 / 77,5 | 7,33 / 6,24 | 6,4 / 6,4 |
| Fangen mit Pino | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 88,5 / 82,1 | 8,84 / 7,50 | 6,6 / 6,6 |
| Ruhe bei Nacht | 60,0 / 60,0 | 16,7 / 16,8 | 17 / 17 | 0,00 / 0,00 | 76,4 / 49,8 | 5,70 / 1,68 | 6,4 / 6,4 |
| Laternenlauf | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 94,9 / 84,7 | 8,31 / 7,28 | 6,5 / 6,5 |
| Tür und Bau öffnen | 57,0 / 58,9 | 33,3 / 16,8 | 50 / 50 | 3,00 / 1,13 | 130,5 / 121,9 | 10,69 / 8,08 | 6,4 / 6,4 |
| Lesen im Bett | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 88,7 / 71,5 | 7,76 / 8,40 | 6,6 / 6,6 |
| Bau schließen | 56,4 / 57,4 | 33,4 / 33,3 | 50 / 50 | 3,63 / 2,64 | 139,4 / 131,8 | 12,68 / 10,64 | 6,6 / 6,4 |
| Sprung aus dem Bau | 60,0 / 60,0 | 16,8 / 16,7 | 17 / 17 | 0,00 / 0,00 | 126,5 / 114,5 | 10,38 / 6,78 | 6,6 / 6,4 |
| Starkregen | 59,9 / 60,0 | 16,8 / 16,7 | 33 / 17 | 0,13 / 0,00 | 97,4 / 60,7 | 7,24 / 1,65 | 6,5 / 6,5 |
| Schneefall | 52,0 / 51,5 | 33,4 / 33,4 | 50 / 50 | 8,01 / 8,53 | 63,2 / 43,8 | 5,39 / 0,88 | 6,5 / 6,4 |
| Ruhe bei Wärme | 60,0 / 60,0 | 16,7 / 16,8 | 17 / 17 | 0,00 / 0,00 | 52,8 / 34,0 | 1,49 / 1,55 | 6,4 / 6,4 |
| Wenden · Pika | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 90,6 / 80,0 | 8,36 / 8,32 | 6,9 / 7,0 |
| Wenden · Pino | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 81,2 / 69,9 | 8,26 / 7,93 | 7,1 / 7,1 |
