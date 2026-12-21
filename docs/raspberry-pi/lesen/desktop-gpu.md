# Desktopvergleich · Pika 0.67.1

**Standard / Raspberry Pi** in jeder Zelle. Chrome/159.0.8154.113, AMD Ryzen 9 7950X3D 16-Core Processor, NVIDIA GeForce RTX 4090.

Je Profil 4 freie Läufe und 2 separate Läufe für die Paint-Spur. Die Bildabstände stammen aus requestAnimationFrame. p95 ist der höchste p95 der freien Läufe. Max ist der größte Einzelabstand. Raten und Zeiten pro Sekunde sind nach Dauer gewichtet. Heap bezeichnet das größte Stichprobenergebnis am Szenenanfang oder -ende.

| Szene | rAF/s | p95 ms | Max ms | Verpasst/s | Hauptthread ms/s | Paint ms/s | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ruhe bei Tag | 239,8 / 239,8 | 4,3 / 4,3 | 21 / 12 | 0,00 / 0,00 | 205,4 / 97,9 | 18,01 / 5,87 | 10,4 / 6,6 |
| Spaziergang | 237,6 / 240,0 | 4,3 / 4,3 | 92 / 5 | 0,40 / 0,00 | 255,5 / 188,2 | 23,24 / 20,04 | 6,6 / 6,6 |
| Sprünge am Stein | 239,4 / 239,6 | 4,3 / 4,3 | 29 / 50 | 0,03 / 0,06 | 272,3 / 212,7 | 23,59 / 20,33 | 6,7 / 6,7 |
| Fangen mit Pino | 239,0 / 239,5 | 4,3 / 4,3 | 163 / 80 | 0,20 / 0,09 | 300,8 / 223,8 | 28,77 / 25,64 | 6,9 / 6,8 |
| Ruhe bei Nacht | 239,9 / 240,0 | 4,3 / 4,3 | 8 / 5 | 0,00 / 0,00 | 279,8 / 123,8 | 17,34 / 5,31 | 6,7 / 6,6 |
| Laternenlauf | 239,0 / 240,0 | 4,3 / 4,3 | 196 / 5 | 0,20 / 0,00 | 280,4 / 232,8 | 25,48 / 23,08 | 7,0 / 6,9 |
| Tür und Bau öffnen | 225,3 / 238,8 | 4,3 / 4,3 | 196 / 13 | 2,96 / 0,00 | 354,5 / 288,8 | 30,75 / 24,99 | 6,6 / 6,5 |
| Lesen im Bett | 239,9 / 240,0 | 4,3 / 4,3 | 21 / 5 | 0,00 / 0,00 | 347,7 / 174,5 | 24,49 / 25,91 | 7,0 / 6,9 |
| Bau schließen | 237,5 / 238,0 | 4,3 / 4,3 | 17 / 13 | 0,00 / 0,00 | 439,1 / 340,6 | 35,86 / 31,59 | 6,6 / 6,4 |
| Sprung aus dem Bau | 239,5 / 239,8 | 4,3 / 4,3 | 9 / 8 | 0,00 / 0,00 | 376,8 / 251,2 | 30,56 / 20,08 | 6,5 / 6,4 |
| Starkregen | 239,9 / 239,9 | 4,3 / 4,3 | 13 / 13 | 0,00 / 0,00 | 359,1 / 154,9 | 24,17 / 6,68 | 6,7 / 6,7 |
| Schneefall | 240,0 / 239,4 | 4,3 / 4,3 | 5 / 33 | 0,00 / 0,04 | 306,7 / 114,4 | 20,37 / 6,02 | 6,7 / 6,7 |
| Ruhe bei Wärme | 239,9 / 239,8 | 4,3 / 4,3 | 8 / 13 | 0,00 / 0,00 | 224,4 / 87,4 | 6,01 / 5,51 | 6,7 / 6,7 |
| Wenden · Pika | 239,9 / 239,8 | 4,3 / 4,3 | 12 / 17 | 0,00 / 0,00 | 232,6 / 142,7 | 13,51 / 13,92 | 7,3 / 6,9 |
| Wenden · Pino | 240,0 / 240,0 | 4,3 / 4,3 | 5 / 5 | 0,00 / 0,00 | 219,8 / 126,1 | 12,28 / 12,84 | 7,0 / 7,3 |
