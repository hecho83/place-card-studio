# Pinguino natalizio — primo collaudo di stampa

Modello a sagoma estrusa con dettagli frontali, non una scultura a tutto tondo. Ingombro assemblato: base 80 × 30 mm, altezza totale 93 mm. Corpo spesso 4 mm, dettagli frontali 1,1 mm, targhetta 62 × 16 × 3 mm con angoli arrotondati, nome in rilievo 0,8 mm. Nome adattato entro 52 × 9 mm. Unità mm, XY orizzontale, Z verticale; fronte rivolto verso -Y.

## Corpi e colori

| Corpo nel 3MF / STL | Colore |
|---|---|
| basetta | Rosso |
| targhetta | Avorio |
| nome | Rosso |
| corpo | Antracite |
| viso-ventre | Avorio |
| sciarpa-cuffie | Rosso |
| becco-zampe | Arancione |
| occhi | Antracite |

Un corpo può contenere più isole, per esempio occhi, lettere, becco e zampe. Questi dettagli vanno stampati con il loro supporto geometrico: non sono componenti progettati per essere stampati singolarmente e incollati. Tutti i file mantengono le coordinate assemblate; nessun nesting o orientamento automatico è stato applicato agli export.

## Assieme integrato

Nessun tenone e nessuna sede. I corpi sono adiacenti e separati per materiale nel 3MF, per ottenere un unico oggetto dopo la stampa. Nel programma di slicing mantenere l'allineamento originale, assegnare i quattro filamenti e valutare orientamento e supporti. La targhetta sporgente e l'archetto delle cuffie richiedono attenzione alla strategia di supporto. Non è stato eseguito uno slicing del nuovo pinguino o una stampa fisica.

## Parti intercambiabili

Due collegamenti: personaggio alla basetta e targhetta al personaggio. Il personaggio è l'insieme di corpo, viso-ventre, sciarpa-cuffie, becco-zampe e occhi; la targhetta è l'insieme di targhetta e nome. Conservare l'allineamento dei dettagli dentro ciascun insieme; separare questi due insiemi e la basetta per orientarli sul piatto. Stampare i dettagli colorati insieme al loro corpo di appoggio.

- Tenone alla base: 20 × 4 mm in XY, lungo 4 mm in Z; sede con gioco configurabile per lato e 0,1 mm sotto il tenone.
- Tenone dietro la targhetta: 12 × 3 mm in XZ, profondità 3 mm in Y; sede nel personaggio allargata del gioco configurabile per lato. Collegamento rettilineo a pressione, senza scatto o fermo; la tenuta non è stata collaudata.
- Il gioco 0,2 mm per lato è un valore iniziale, non una calibrazione per la H3C. Provare almeno più giochi con lo stesso materiale, orientamento e profilo prima della produzione.

## Verifica in Bambu Studio

Importare il 3MF come modello, confermare otto corpi e quattro colori, poi associare i filamenti. Il formato resta 3MF Core: può comparire la finestra Simplify Colors/Filament Matching. Non sono incorporati profili stampante, preset filamento o assegnazioni AMS. Selezionare personalmente il profilo della stampante effettiva.

Controllare dimensioni, tenoni/sedi coerenti con la modalità scelta, isole supportate e anteprima layer. Per nomi lunghi controllare lo spessore dei tratti: l'adattamento automatico non certifica la leggibilità con qualunque ugello. Registrare versione dello slicer, orientamento, supporti, materiale e risultato della prova in REPORT.md. Il funzionamento riferito dall'utente per la targhetta del PoC non dimostra ancora la stampabilità del nuovo pinguino.
