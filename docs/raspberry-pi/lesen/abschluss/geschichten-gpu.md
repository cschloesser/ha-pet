# Desktopvergleich · Pika 0.67.1

**Standard / Raspberry Pi** in jeder Zelle. Chrome/159.0.8154.113, AMD Ryzen 9 7950X3D 16-Core Processor, NVIDIA GeForce RTX 4090.

Je Profil 4 freie Läufe und 2 separate Läufe für die Paint-Spur. Die Bildabstände stammen aus requestAnimationFrame. p95 ist der höchste p95 der freien Läufe. Max ist der größte Einzelabstand. Raten und Zeiten pro Sekunde sind nach Dauer gewichtet. Heap bezeichnet das größte Stichprobenergebnis am Szenenanfang oder -ende.

| Szene | rAF/s | p95 ms | Max ms | Verpasst/s | Hauptthread ms/s | Paint ms/s | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| briefkasten · Tipp | 182,7 / 183,0 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 124,2 / 76,9 | 12,44 / 7,40 | 13,7 / 13,6 |
| erdbeere · Zuschauen | 183,2 / 183,0 | 6,0 / 6,0 | 17 / 7 | 0,00 / 0,00 | 118,9 / 65,6 | 10,91 / 3,68 | 13,6 / 13,6 |
| flaschenpost · Tipp | 182,9 / 182,9 | 6,0 / 6,0 | 11 / 7 | 0,00 / 0,00 | 83,4 / 85,6 | 24,07 / 28,51 | 12,1 / 12,1 |
| schatz · Tipp | 182,6 / 182,8 | 6,0 / 6,0 | 7 / 13 | 0,00 / 0,00 | 129,2 / 80,1 | 14,42 / 10,27 | 13,6 / 13,6 |
| verkehrt · Zuschauen | 183,0 / 182,6 | 6,0 / 6,0 | 7 / 7 | 0,00 / 0,00 | 83,9 / 81,6 | 21,15 / 24,67 | 11,7 / 11,7 |
