# Desktopvergleich · Pika 0.67.1

**Standard / Raspberry Pi** in jeder Zelle. Chrome/159.0.8154.113, AMD Ryzen 9 7950X3D 16-Core Processor, NVIDIA GeForce RTX 4090.

Je Profil 4 freie Läufe und 2 separate Läufe für die Paint-Spur. Die Bildabstände stammen aus requestAnimationFrame. p95 ist der höchste p95 der freien Läufe. Max ist der größte Einzelabstand. Raten und Zeiten pro Sekunde sind nach Dauer gewichtet. Heap bezeichnet das größte Stichprobenergebnis am Szenenanfang oder -ende.

| Szene | rAF/s | p95 ms | Max ms | Verpasst/s | Hauptthread ms/s | Paint ms/s | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Warmer Tag | 239,5 / 239,8 | 4,3 / 4,3 | 21 / 21 | 0,00 / 0,00 | 301,8 / 119,2 | 5,34 / 6,02 | 10,4 / 10,2 |
| Kalter Tag | 239,6 / 240,0 | 4,3 / 4,3 | 25 / 8 | 0,02 / 0,00 | 336,8 / 131,4 | 19,72 / 4,42 | 9,5 / 9,5 |
| Nacht | 239,9 / 239,9 | 4,3 / 4,3 | 17 / 17 | 0,00 / 0,00 | 379,9 / 185,2 | 20,30 / 5,77 | 9,2 / 9,3 |
