# Desktopvergleich · Pika 0.67.1

**Standard / Raspberry Pi** in jeder Zelle. Chrome/159.0.8154.113, AMD Ryzen 9 7950X3D 16-Core Processor, NVIDIA GeForce RTX 4090.

Je Profil 4 freie Läufe und 2 separate Läufe für die Paint-Spur. Die Bildabstände stammen aus requestAnimationFrame. p95 ist der höchste p95 der freien Läufe. Max ist der größte Einzelabstand. Raten und Zeiten pro Sekunde sind nach Dauer gewichtet. Heap bezeichnet das größte Stichprobenergebnis am Szenenanfang oder -ende.

| Szene | rAF/s | p95 ms | Max ms | Verpasst/s | Hauptthread ms/s | Paint ms/s | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ruhe bei Tag | 182,5 / 182,8 | 6,0 / 6,0 | 8 / 11 | 0,00 / 0,00 | 111,9 / 56,8 | 10,22 / 3,38 | 10,4 / 6,6 |
| Spaziergang | 182,0 / 182,8 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 133,9 / 117,3 | 14,45 / 12,13 | 6,5 / 6,6 |
| Sprünge am Stein | 182,5 / 182,8 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 157,0 / 126,7 | 14,48 / 12,92 | 6,6 / 6,6 |
| Fangen mit Pino | 182,0 / 182,3 | 6,0 / 6,0 | 123 / 17 | 0,11 / 0,00 | 167,6 / 138,7 | 16,89 / 16,02 | 6,7 / 6,9 |
| Ruhe bei Nacht | 182,9 / 182,8 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 140,6 / 75,5 | 10,03 / 2,80 | 6,6 / 6,6 |
| Laternenlauf | 181,6 / 182,3 | 6,0 / 6,0 | 165 / 17 | 0,16 / 0,00 | 169,7 / 148,9 | 16,09 / 14,73 | 6,7 / 6,8 |
| Tür und Bau öffnen | 174,1 / 182,2 | 6,0 / 6,0 | 154 / 11 | 2,32 / 0,00 | 233,5 / 188,9 | 20,68 / 17,39 | 6,5 / 6,5 |
| Lesen im Bett | 182,3 / 182,5 | 6,0 / 6,0 | 16 / 7 | 0,00 / 0,00 | 185,1 / 105,1 | 14,93 / 15,17 | 6,8 / 6,8 |
| Bau schließen | 182,4 / 180,7 | 6,0 / 6,1 | 11 / 11 | 0,00 / 0,00 | 260,0 / 233,0 | 22,88 / 22,19 | 6,4 / 6,4 |
| Sprung aus dem Bau | 182,4 / 182,1 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 227,9 / 166,1 | 19,13 / 14,40 | 6,4 / 6,4 |
| Starkregen | 182,4 / 182,3 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 196,3 / 87,8 | 14,41 / 3,57 | 6,7 / 6,7 |
| Schneefall | 182,8 / 182,6 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 163,7 / 65,7 | 11,29 / 2,34 | 6,7 / 6,6 |
| Ruhe bei Wärme | 182,8 / 182,4 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 101,1 / 52,1 | 2,40 / 2,10 | 6,6 / 6,6 |
| Wenden · Pika | 182,3 / 182,1 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 128,2 / 96,5 | 9,77 / 8,58 | 7,3 / 7,2 |
| Wenden · Pino | 182,9 / 182,6 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 111,2 / 80,7 | 9,20 / 9,28 | 7,0 / 7,2 |
