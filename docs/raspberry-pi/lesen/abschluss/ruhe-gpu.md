# Desktopvergleich · Pika 0.67.1

**Standard / Raspberry Pi** in jeder Zelle. Chrome/159.0.8154.113, AMD Ryzen 9 7950X3D 16-Core Processor, NVIDIA GeForce RTX 4090.

Je Profil 4 freie Läufe und 2 separate Läufe für die Paint-Spur. Die Bildabstände stammen aus requestAnimationFrame. p95 ist der höchste p95 der freien Läufe. Max ist der größte Einzelabstand. Raten und Zeiten pro Sekunde sind nach Dauer gewichtet. Heap bezeichnet das größte Stichprobenergebnis am Szenenanfang oder -ende.

| Szene | rAF/s | p95 ms | Max ms | Verpasst/s | Hauptthread ms/s | Paint ms/s | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Warmer Tag | 225,4 / 239,9 | 6,0 / 4,3 | 9 / 8 | 0,00 / 0,00 | 164,8 / 67,3 | 2,65 / 2,51 | 10,4 / 10,2 |
| Kalter Tag | 225,5 / 240,0 | 6,0 / 4,3 | 7 / 5 | 0,00 / 0,00 | 161,9 / 75,3 | 9,49 / 1,76 | 9,5 / 9,2 |
| Nacht | 225,5 / 240,0 | 6,0 / 4,4 | 7 / 5 | 0,00 / 0,00 | 201,1 / 109,7 | 10,00 / 2,97 | 9,4 / 9,4 |
