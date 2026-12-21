# Desktopvergleich · Pika 0.67.0

**Standard / Raspberry Pi** in jeder Zelle. Chrome/159.0.8154.113, AMD Ryzen 9 7950X3D 16-Core Processor, Software-Rasterung.

Je Profil 4 freie Läufe und 2 separate Läufe für die Paint-Spur. Die Bildabstände stammen aus requestAnimationFrame. p95 ist der höchste p95 der freien Läufe. Max ist der größte Einzelabstand. Raten und Zeiten pro Sekunde sind nach Dauer gewichtet. Heap bezeichnet das größte Stichprobenergebnis am Szenenanfang oder -ende.

| Szene | rAF/s | p95 ms | Max ms | Verpasst/s | Hauptthread ms/s | Paint ms/s | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ruhe bei Tag | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 51,6 / 48,9 | 4,89 / 1,67 | 10,5 / 6,4 |
| Spaziergang | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 65,9 / 68,7 | 6,25 / 5,93 | 10,5 / 6,4 |
| Sprünge am Stein | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 72,8 / 73,8 | 7,01 / 6,20 | 6,4 / 6,4 |
| Fangen mit Pino | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 75,4 / 75,3 | 8,33 / 7,33 | 6,6 / 6,6 |
| Ruhe bei Nacht | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 60,2 / 55,4 | 5,00 / 1,43 | 6,4 / 6,3 |
| Laternenlauf | 60,0 / 60,0 | 16,7 / 16,8 | 17 / 17 | 0,00 / 0,00 | 80,2 / 80,1 | 7,17 / 6,19 | 6,5 / 6,6 |
| Tür und Bau öffnen | 59,5 / 59,4 | 16,8 / 16,8 | 33 / 50 | 0,52 / 0,62 | 115,2 / 114,8 | 9,74 / 8,54 | 6,4 / 6,3 |
| Lesen im Bett | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 77,5 / 90,2 | 7,08 / 7,63 | 6,5 / 6,5 |
| Bau schließen | 58,3 / 58,8 | 33,3 / 16,8 | 33 / 50 | 1,68 / 1,20 | 132,5 / 131,7 | 11,03 / 10,60 | 6,3 / 6,3 |
| Sprung aus dem Bau | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 111,9 / 111,8 | 9,60 / 6,82 | 6,4 / 6,3 |
| Starkregen | 60,0 / 60,0 | 16,8 / 16,7 | 17 / 17 | 0,00 / 0,00 | 82,9 / 77,2 | 6,25 / 1,24 | 6,5 / 6,5 |
| Schneefall | 55,3 / 58,0 | 33,4 / 33,4 | 50 / 33 | 4,70 / 2,00 | 59,0 / 65,4 | 5,47 / 1,45 | 6,4 / 6,4 |
| Ruhe bei Wärme | 60,0 / 60,0 | 16,7 / 16,8 | 17 / 17 | 0,00 / 0,00 | 43,6 / 41,9 | 1,38 / 1,49 | 6,4 / 6,4 |
| Wenden · Pika | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 74,2 / 76,1 | 7,41 / 7,30 | 6,9 / 7,0 |
| Wenden · Pino | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 68,7 / 69,6 | 7,19 / 7,34 | 7,2 / 7,2 |
