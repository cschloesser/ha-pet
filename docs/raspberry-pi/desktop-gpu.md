# Desktopvergleich · Pika 0.67.0

**Standard / Raspberry Pi** in jeder Zelle. Chrome/159.0.8154.113, AMD Ryzen 9 7950X3D 16-Core Processor, NVIDIA GeForce RTX 4090.

Je Profil 2 freie Läufe und 2 separate Läufe für die Paint-Spur. Die Bildabstände stammen aus requestAnimationFrame. p95 ist der höchste p95 der freien Läufe. Max ist der größte Einzelabstand. Raten und Zeiten pro Sekunde sind nach Dauer gewichtet. Heap bezeichnet das größte Stichprobenergebnis am Szenenanfang oder -ende.

| Szene | rAF/s | p95 ms | Max ms | Verpasst/s | Hauptthread ms/s | Paint ms/s | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ruhe bei Tag | 183,0 / 182,4 | 6,0 / 6,1 | 7 / 7 | 0,00 / 0,00 | 116,5 / 96,2 | 9,73 / 3,21 | 10,4 / 6,5 |
| Spaziergang | 182,9 / 183,1 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 139,8 / 129,3 | 13,45 / 11,59 | 6,6 / 6,5 |
| Sprünge am Stein | 183,2 / 183,0 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 149,0 / 145,8 | 13,99 / 10,99 | 6,6 / 6,5 |
| Fangen mit Pino | 182,0 / 182,7 | 6,0 / 6,0 | 128 / 7 | 0,26 / 0,00 | 153,6 / 152,1 | 16,49 / 13,90 | 6,7 / 6,7 |
| Ruhe bei Nacht | 182,9 / 182,7 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 119,7 / 141,1 | 9,25 / 2,92 | 6,5 / 6,6 |
| Laternenlauf | 181,9 / 182,6 | 6,0 / 6,0 | 149 / 17 | 0,29 / 0,00 | 151,1 / 165,0 | 15,05 / 12,80 | 6,7 / 6,8 |
| Tür und Bau öffnen | 168,4 / 182,9 | 6,0 / 6,0 | 143 / 12 | 4,42 / 0,00 | 209,5 / 208,2 | 19,86 / 15,58 | 6,5 / 6,4 |
| Lesen im Bett | 182,8 / 182,6 | 6,0 / 6,0 | 17 / 11 | 0,00 / 0,00 | 174,6 / 173,8 | 14,49 / 14,53 | 6,8 / 6,9 |
| Bau schließen | 184,3 / 181,5 | 6,0 / 6,1 | 7 / 11 | 0,00 / 0,00 | 257,1 / 248,1 | 20,48 / 22,66 | 6,4 / 7,0 |
| Sprung aus dem Bau | 182,7 / 182,8 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 223,3 / 196,3 | 18,17 / 10,95 | 6,4 / 6,4 |
| Starkregen | 182,6 / 182,6 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 188,0 / 178,4 | 13,59 / 4,44 | 6,6 / 6,6 |
| Schneefall | 182,8 / 182,3 | 6,0 / 6,0 | 10 / 7 | 0,00 / 0,00 | 140,3 / 154,7 | 10,64 / 2,91 | 6,6 / 6,6 |
| Ruhe bei Wärme | 183,0 / 182,8 | 6,0 / 6,0 | 20 / 7 | 0,00 / 0,00 | 85,6 / 108,5 | 2,22 / 3,03 | 6,5 / 6,5 |
| Wenden · Pika | 182,8 / 182,9 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 127,4 / 114,5 | 8,44 / 8,74 | 6,8 / 7,3 |
| Wenden · Pino | 182,9 / 182,6 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 117,8 / 106,4 | 8,09 / 7,75 | 7,1 / 6,8 |
