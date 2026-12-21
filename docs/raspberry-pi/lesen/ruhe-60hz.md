# Desktopvergleich · Pika 0.67.1

**Standard / Raspberry Pi** in jeder Zelle. Chrome/159.0.8154.113, AMD Ryzen 9 7950X3D 16-Core Processor, Software-Rasterung.

Je Profil 4 freie Läufe und 2 separate Läufe für die Paint-Spur. Die Bildabstände stammen aus requestAnimationFrame. p95 ist der höchste p95 der freien Läufe. Max ist der größte Einzelabstand. Raten und Zeiten pro Sekunde sind nach Dauer gewichtet. Heap bezeichnet das größte Stichprobenergebnis am Szenenanfang oder -ende.

| Szene | rAF/s | p95 ms | Max ms | Verpasst/s | Hauptthread ms/s | Paint ms/s | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Warmer Tag | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 54,0 / 32,0 | 1,58 / 1,94 | 10,6 / 10,5 |
| Kalter Tag | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 75,6 / 38,9 | 8,96 / 1,30 | 10,7 / 10,5 |
| Nacht | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 77,7 / 49,2 | 6,23 / 1,70 | 8,9 / 8,9 |
