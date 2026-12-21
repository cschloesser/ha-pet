# Desktopvergleich · Pika 0.67.0

**Standard / Raspberry Pi** in jeder Zelle. Chrome/159.0.8154.113, AMD Ryzen 9 7950X3D 16-Core Processor, Software-Rasterung.

Je Profil 4 freie Läufe und 2 separate Läufe für die Paint-Spur. Die Bildabstände stammen aus requestAnimationFrame. p95 ist der höchste p95 der freien Läufe. Max ist der größte Einzelabstand. Raten und Zeiten pro Sekunde sind nach Dauer gewichtet. Heap bezeichnet das größte Stichprobenergebnis am Szenenanfang oder -ende.

| Szene | rAF/s | p95 ms | Max ms | Verpasst/s | Hauptthread ms/s | Paint ms/s | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ruhe bei Tag | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 53,9 / 49,2 | 5,48 / 1,89 | 10,5 / 6,4 |
| Spaziergang | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 70,2 / 70,3 | 7,08 / 6,26 | 10,5 / 6,4 |
| Sprünge am Stein | 60,0 / 60,0 | 16,8 / 16,7 | 17 / 17 | 0,00 / 0,00 | 76,0 / 77,3 | 7,39 / 6,65 | 6,4 / 6,4 |
| Fangen mit Pino | 60,0 / 60,0 | 16,7 / 16,8 | 17 / 17 | 0,00 / 0,00 | 78,5 / 79,3 | 8,54 / 7,50 | 6,6 / 6,6 |
| Ruhe bei Nacht | 60,0 / 60,0 | 16,8 / 16,7 | 17 / 17 | 0,00 / 0,00 | 62,9 / 63,5 | 5,25 / 1,47 | 6,4 / 6,3 |
| Laternenlauf | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 83,2 / 86,1 | 7,68 / 6,46 | 6,5 / 6,5 |
| Tür und Bau öffnen | 59,7 / 59,3 | 16,8 / 16,8 | 50 / 33 | 0,31 / 0,73 | 123,2 / 128,8 | 10,14 / 9,16 | 6,4 / 6,3 |
| Lesen im Bett | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 81,4 / 92,3 | 7,49 / 8,75 | 6,5 / 6,6 |
| Bau schließen | 59,0 / 59,5 | 16,8 / 16,8 | 33 / 33 | 0,96 / 0,48 | 138,8 / 135,2 | 11,62 / 11,16 | 6,5 / 6,3 |
| Sprung aus dem Bau | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 111,4 / 111,5 | 9,48 / 7,82 | 6,4 / 6,4 |
| Starkregen | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 86,0 / 80,2 | 6,32 / 1,32 | 6,5 / 6,5 |
| Schneefall | 52,5 / 56,9 | 33,4 / 33,3 | 50 / 50 | 7,47 / 3,08 | 60,6 / 68,9 | 5,40 / 1,24 | 6,4 / 6,4 |
| Ruhe bei Wärme | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 48,6 / 49,9 | 1,48 / 1,50 | 6,4 / 6,4 |
| Wenden · Pika | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 88,4 / 84,1 | 7,72 / 7,93 | 7,0 / 6,7 |
| Wenden · Pino | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 80,0 / 75,3 | 8,40 / 7,93 | 7,3 / 7,1 |
