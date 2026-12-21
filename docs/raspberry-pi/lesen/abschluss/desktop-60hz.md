# Desktopvergleich · Pika 0.67.1

**Standard / Raspberry Pi** in jeder Zelle. Chrome/159.0.8154.113, AMD Ryzen 9 7950X3D 16-Core Processor, Software-Rasterung.

Je Profil 4 freie Läufe und 2 separate Läufe für die Paint-Spur. Die Bildabstände stammen aus requestAnimationFrame. p95 ist der höchste p95 der freien Läufe. Max ist der größte Einzelabstand. Raten und Zeiten pro Sekunde sind nach Dauer gewichtet. Heap bezeichnet das größte Stichprobenergebnis am Szenenanfang oder -ende.

| Szene | rAF/s | p95 ms | Max ms | Verpasst/s | Hauptthread ms/s | Paint ms/s | Heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ruhe bei Tag | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 49,1 / 34,2 | 5,04 / 1,64 | 10,5 / 6,4 |
| Spaziergang | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 65,1 / 60,1 | 6,49 / 5,03 | 10,5 / 6,4 |
| Sprünge am Stein | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 73,7 / 66,9 | 6,55 / 5,49 | 6,5 / 6,4 |
| Fangen mit Pino | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 76,7 / 69,4 | 7,82 / 6,55 | 6,6 / 6,6 |
| Ruhe bei Nacht | 60,0 / 60,0 | 16,8 / 16,7 | 17 / 17 | 0,00 / 0,00 | 61,5 / 44,5 | 4,96 / 1,39 | 6,4 / 6,4 |
| Laternenlauf | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 78,7 / 74,3 | 7,41 / 6,25 | 6,5 / 6,5 |
| Tür und Bau öffnen | 59,0 / 59,4 | 16,8 / 16,8 | 50 / 33 | 1,04 / 0,62 | 116,0 / 106,4 | 8,87 / 8,01 | 6,5 / 6,4 |
| Lesen im Bett | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 75,2 / 54,7 | 6,78 / 6,73 | 6,6 / 6,6 |
| Bau schließen | 58,8 / 58,8 | 16,8 / 16,8 | 33 / 33 | 1,21 / 1,21 | 131,2 / 114,2 | 10,66 / 9,66 | 6,6 / 6,5 |
| Sprung aus dem Bau | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 109,1 / 99,1 | 8,83 / 6,72 | 6,4 / 6,4 |
| Starkregen | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 78,7 / 51,4 | 6,21 / 1,24 | 6,5 / 6,6 |
| Schneefall | 55,1 / 52,8 | 33,4 / 33,4 | 50 / 34 | 4,86 / 7,24 | 60,1 / 39,2 | 5,36 / 1,37 | 6,4 / 6,4 |
| Ruhe bei Wärme | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 45,3 / 30,5 | 1,21 / 1,54 | 6,4 / 6,4 |
| Wenden · Pika | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 76,1 / 70,3 | 7,18 / 7,12 | 6,9 / 6,9 |
| Wenden · Pino | 60,0 / 60,0 | 16,8 / 16,8 | 17 / 17 | 0,00 / 0,00 | 71,9 / 61,0 | 7,41 / 7,20 | 7,2 / 7,3 |
