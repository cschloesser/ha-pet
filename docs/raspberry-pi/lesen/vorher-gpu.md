# Desktopvergleich · Pika 0.67.0

**Standard / Raspberry Pi** in jeder Zelle. Chrome/159.0.8154.113, AMD Ryzen 9 7950X3D 16-Core Processor, NVIDIA GeForce RTX 4090.

Je Profil 4 freie Läufe und 2 separate Läufe für die Paint-Spur. Die Bildabstände stammen aus requestAnimationFrame. p95 ist der höchste p95 der freien Läufe. Max ist der größte Einzelabstand. Raten und Zeiten pro Sekunde sind nach Dauer gewichtet. Heap bezeichnet das größte Stichprobenergebnis am Szenenanfang oder -ende.

| Szene | rAF/s | p95 ms | Max ms | Verpasst/s | Hauptthread ms/s | Paint ms/s | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ruhe bei Tag | 238,2 / 240,0 | 4,3 / 4,3 | 81 / 5 | 0,25 / 0,00 | 195,2 / 198,1 | 17,32 / 4,55 | 10,4 / 6,6 |
| Spaziergang | 240,0 / 240,0 | 4,3 / 4,4 | 5 / 5 | 0,00 / 0,00 | 244,3 / 212,4 | 23,55 / 16,27 | 6,6 / 6,6 |
| Sprünge am Stein | 239,9 / 240,0 | 4,4 / 4,3 | 17 / 5 | 0,00 / 0,00 | 256,6 / 232,1 | 22,90 / 16,62 | 6,7 / 6,7 |
| Fangen mit Pino | 239,2 / 239,9 | 4,3 / 4,3 | 167 / 29 | 0,17 / 0,02 | 274,2 / 256,6 | 27,48 / 23,09 | 6,9 / 6,9 |
| Ruhe bei Nacht | 240,0 / 240,0 | 4,3 / 4,3 | 5 / 5 | 0,00 / 0,00 | 265,1 / 262,5 | 16,00 / 4,50 | 6,7 / 6,6 |
| Laternenlauf | 239,1 / 240,0 | 4,3 / 4,3 | 196 / 5 | 0,20 / 0,00 | 270,2 / 257,8 | 21,81 / 19,51 | 7,0 / 6,8 |
| Tür und Bau öffnen | 227,1 / 239,3 | 4,3 / 4,4 | 196 / 8 | 2,64 / 0,00 | 404,6 / 325,5 | 26,58 / 20,12 | 6,6 / 6,4 |
| Lesen im Bett | 239,9 / 239,1 | 4,3 / 4,3 | 21 / 84 | 0,00 / 0,12 | 358,4 / 311,8 | 21,64 / 21,77 | 7,0 / 6,9 |
| Bau schließen | 237,3 / 237,8 | 4,4 / 4,3 | 13 / 13 | 0,00 / 0,00 | 427,1 / 389,5 | 27,70 / 26,43 | 6,4 / 6,4 |
| Sprung aus dem Bau | 239,4 / 239,9 | 4,3 / 4,3 | 8 / 8 | 0,00 / 0,00 | 365,9 / 345,5 | 24,44 / 13,34 | 6,5 / 6,4 |
| Starkregen | 240,0 / 239,6 | 4,3 / 4,3 | 8 / 21 | 0,00 / 0,00 | 359,7 / 315,1 | 19,22 / 6,09 | 6,7 / 6,7 |
| Schneefall | 240,0 / 238,3 | 4,3 / 4,3 | 5 / 46 | 0,00 / 0,25 | 302,3 / 270,8 | 17,14 / 4,66 | 6,7 / 6,6 |
| Ruhe bei Wärme | 240,0 / 229,3 | 4,3 / 4,3 | 5 / 91 | 0,00 / 2,08 | 188,0 / 162,4 | 4,92 / 5,26 | 6,7 / 6,6 |
| Wenden · Pika | 240,0 / 240,0 | 4,3 / 4,3 | 6 / 5 | 0,00 / 0,00 | 205,0 / 194,8 | 10,81 / 11,93 | 6,9 / 6,9 |
| Wenden · Pino | 240,0 / 240,0 | 4,3 / 4,4 | 5 / 5 | 0,00 / 0,00 | 195,6 / 190,7 | 9,46 / 10,45 | 7,3 / 7,3 |
