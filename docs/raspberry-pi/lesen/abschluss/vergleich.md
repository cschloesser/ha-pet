# Entwicklung der Hauptthread-Zeit in 15 Szenen

[Prüfbericht](../../../raspberry-pi-pruefbericht.md) · [Ursache beim Lesen](../ursache.md) · [Verdeckter Rauch](rauch.md)

Die ersten drei Zahlenspalten zeigen **Standard → Pi-Profil** in ms/s. Es folgen der relative Unterschied zwischen den beiden Profilen der Endfassung und die Anzahl der vier freien Paare, in denen das Pi-Profil der Endfassung weniger Zeit brauchte. Die letzte Spalte enthält die Paint-Zeit der Endfassung aus zwei weiteren, instrumentierten Paaren. Die Reihen liefen nacheinander. Nur die beiden Profile einer Fassung teilen sich jeweils die Browserinstanz eines Paars.

Die Ausgangskopie ist die noch nicht eingecheckte 0.67.0 vor dem ersten Build. Von 0.67.1 gab es vor Abschluss der Prüfung einen lokalen Zwischenstand mit den neuen Wolkenhüllen. Die Endfassung enthält zusätzlich die Sichtbarkeitsregel für die drei pausierten Rauchflächen. Die Prüfsummen in den Messdateien unterscheiden die beiden Fassungen.

## Desktop mit Software-Rasterung bei 60 Hz

Die mittleren Browseraufrufe je Sekunde reichten in der Ausgangskopie von 52,5 bis 60,0, im Zwischenstand von 51,5 bis 60,0 und in der Endfassung von 52,8 bis 60,0. Die Tabellen mit allen Bildabständen und Speicherwerten sind für [0.67.0](../vorher-60hz.md), den [Zwischenstand](../desktop-60hz.md) und die [Endfassung](desktop-60hz.md) getrennt verfügbar.

| Szene | 0.67.0 | 0.67.1 mit Wolkenhüllen | 0.67.1 endgültig | Änderung zum Standard | Paare günstiger | Paint ms/s |
|---|---:|---:|---:|---:|---:|---:|
| Ruhe bei Tag | 53,9 → 49,2 | 57,8 → 41,5 | 49,1 → 34,2 | −30,5 % | 4 / 4 | 5,04 → 1,64 |
| Spaziergang | 70,2 → 70,3 | 74,8 → 70,9 | 65,1 → 60,1 | −7,7 % | 4 / 4 | 6,49 → 5,03 |
| Sprünge am Stein | 76,0 → 77,3 | 85,6 → 77,5 | 73,7 → 66,9 | −9,3 % | 4 / 4 | 6,55 → 5,49 |
| Fangen mit Pino | 78,5 → 79,3 | 88,5 → 82,1 | 76,7 → 69,4 | −9,5 % | 4 / 4 | 7,82 → 6,55 |
| Ruhe bei Nacht | 62,9 → 63,5 | 76,4 → 49,8 | 61,5 → 44,5 | −27,7 % | 4 / 4 | 4,96 → 1,39 |
| Laternenlauf | 83,2 → 86,1 | 94,9 → 84,7 | 78,7 → 74,3 | −5,6 % | 4 / 4 | 7,41 → 6,25 |
| Tür und Bau öffnen | 123,2 → 128,8 | 130,5 → 121,9 | 116,0 → 106,4 | −8,3 % | 4 / 4 | 8,87 → 8,01 |
| **Lesen im Bett** | **81,4 → 92,3** | **88,7 → 71,5** | **75,2 → 54,7** | **−27,3 %** | **4 / 4** | **6,78 → 6,73** |
| Bau schließen | 138,8 → 135,2 | 139,4 → 131,8 | 131,2 → 114,2 | −13,0 % | 4 / 4 | 10,66 → 9,66 |
| Sprung aus dem Bau | 111,4 → 111,5 | 126,5 → 114,5 | 109,1 → 99,1 | −9,1 % | 3 / 4 | 8,83 → 6,72 |
| Starkregen | 86,0 → 80,2 | 97,4 → 60,7 | 78,7 → 51,4 | −34,7 % | 4 / 4 | 6,21 → 1,24 |
| Schneefall | 60,6 → 68,9 | 63,2 → 43,8 | 60,1 → 39,2 | −34,7 % | 4 / 4 | 5,36 → 1,37 |
| Ruhe bei Wärme | 48,6 → 49,9 | 52,8 → 34,0 | 45,3 → 30,5 | −32,7 % | 4 / 4 | 1,21 → 1,54 |
| Wenden · Pika | 88,4 → 84,1 | 90,6 → 80,0 | 76,1 → 70,3 | −7,6 % | 4 / 4 | 7,18 → 7,12 |
| Wenden · Pino | 80,0 → 75,3 | 81,2 → 69,9 | 71,9 → 61,0 | −15,2 % | 4 / 4 | 7,41 → 7,20 |

Für das Lesen blieben die folgenden [Einzelwerte der Endfassung](desktop-60hz.json) in ihrer ursprünglichen zeitlichen Reihenfolge. Die Differenz ist Pi minus Standard.

| Paar | Zuerst | Standard ms/s | Pi-Profil ms/s | Differenz ms/s | Standard Stil ms/s | Pi Stil ms/s |
|---:|---|---:|---:|---:|---:|---:|
| 1 | Standard | 73,15 | 52,89 | −20,26 | 34,39 | 15,00 |
| 2 | Pi-Profil | 77,71 | 54,32 | −23,39 | 37,96 | 15,39 |
| 3 | Standard | 74,96 | 55,14 | −19,82 | 35,06 | 15,94 |
| 4 | Pi-Profil | 75,16 | 56,57 | −18,58 | 35,26 | 16,16 |

## Desktop mit RTX 4090

Die mittleren Browseraufrufe je Sekunde reichten in der Ausgangskopie von 227,1 bis 240,0, im Zwischenstand von 225,3 bis 240,0 und in der Endfassung von 174,1 bis 182,9. Die Tabellen mit allen Bildabständen und Speicherwerten sind für [0.67.0](../vorher-gpu.md), den [Zwischenstand](../desktop-gpu.md) und die [Endfassung](desktop-gpu.md) getrennt verfügbar.

| Szene | 0.67.0 | 0.67.1 mit Wolkenhüllen | 0.67.1 endgültig | Änderung zum Standard | Paare günstiger | Paint ms/s |
|---|---:|---:|---:|---:|---:|---:|
| Ruhe bei Tag | 195,2 → 198,1 | 205,4 → 97,9 | 111,9 → 56,8 | −49,2 % | 4 / 4 | 10,22 → 3,38 |
| Spaziergang | 244,3 → 212,4 | 255,5 → 188,2 | 133,9 → 117,3 | −12,4 % | 4 / 4 | 14,45 → 12,13 |
| Sprünge am Stein | 256,6 → 232,1 | 272,3 → 212,7 | 157,0 → 126,7 | −19,3 % | 4 / 4 | 14,48 → 12,92 |
| Fangen mit Pino | 274,2 → 256,6 | 300,8 → 223,8 | 167,6 → 138,7 | −17,2 % | 4 / 4 | 16,89 → 16,02 |
| Ruhe bei Nacht | 265,1 → 262,5 | 279,8 → 123,8 | 140,6 → 75,5 | −46,3 % | 4 / 4 | 10,03 → 2,80 |
| Laternenlauf | 270,2 → 257,8 | 280,4 → 232,8 | 169,7 → 148,9 | −12,3 % | 4 / 4 | 16,09 → 14,73 |
| Tür und Bau öffnen | 404,6 → 325,5 | 354,5 → 288,8 | 233,5 → 188,9 | −19,1 % | 4 / 4 | 20,68 → 17,39 |
| **Lesen im Bett** | **358,4 → 311,8** | **347,7 → 174,5** | **185,1 → 105,1** | **−43,2 %** | **4 / 4** | **14,93 → 15,17** |
| Bau schließen | 427,1 → 389,5 | 439,1 → 340,6 | 260,0 → 233,0 | −10,4 % | 4 / 4 | 22,88 → 22,19 |
| Sprung aus dem Bau | 365,9 → 345,5 | 376,8 → 251,2 | 227,9 → 166,1 | −27,1 % | 4 / 4 | 19,13 → 14,40 |
| Starkregen | 359,7 → 315,1 | 359,1 → 154,9 | 196,3 → 87,8 | −55,3 % | 4 / 4 | 14,41 → 3,57 |
| Schneefall | 302,3 → 270,8 | 306,7 → 114,4 | 163,7 → 65,7 | −59,9 % | 4 / 4 | 11,29 → 2,34 |
| Ruhe bei Wärme | 188,0 → 162,4 | 224,4 → 87,4 | 101,1 → 52,1 | −48,4 % | 4 / 4 | 2,40 → 2,10 |
| Wenden · Pika | 205,0 → 194,8 | 232,6 → 142,7 | 128,2 → 96,5 | −24,8 % | 4 / 4 | 9,77 → 8,58 |
| Wenden · Pino | 195,6 → 190,7 | 219,8 → 126,1 | 111,2 → 80,7 | −27,4 % | 4 / 4 | 9,20 → 9,28 |

Für das Lesen blieben die folgenden [Einzelwerte der Endfassung](desktop-gpu.json) in ihrer ursprünglichen zeitlichen Reihenfolge. Die Differenz ist Pi minus Standard.

| Paar | Zuerst | Standard ms/s | Pi-Profil ms/s | Differenz ms/s | Standard Stil ms/s | Pi Stil ms/s |
|---:|---|---:|---:|---:|---:|---:|
| 1 | Standard | 202,95 | 103,26 | −99,69 | 119,79 | 28,75 |
| 2 | Pi-Profil | 189,29 | 105,84 | −83,45 | 110,87 | 29,64 |
| 3 | Standard | 171,00 | 107,24 | −63,76 | 96,02 | 29,37 |
| 4 | Pi-Profil | 177,01 | 103,87 | −73,14 | 102,89 | 28,97 |
