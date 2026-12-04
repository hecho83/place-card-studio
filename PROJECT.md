# Place Card Studio — stato e piano

## Ambito autorizzato

Il 4 dicembre 2026 l'utente ha richiesto il catalogo per Natale, Pasqua, Halloween e altre festività e il primo pinguino natalizio completo. Questo supera il precedente limite del solo PoC tecnico. Il pinguino è ora il modello iniziale; le altre categorie non contengono ancora modelli e lo dichiarano esplicitamente. Il campione tecnico originale resta disponibile per regressioni e import SVG.

Applicazione statica React/TypeScript/Vite, Three.js e Manifold WASM nel worker. Nessun backend, CDN runtime o requisito COOP/COEP. Font Noto Sans locale sotto OFL. Sito: https://hecho83.github.io/place-card-studio/. Repository: https://github.com/hecho83/place-card-studio. Pubblicazione su questa destinazione già autorizzata.

## Catalogo e geometrie

src/catalog.ts definisce categorie e modelli con identificatori stabili, descrizione e palette. src/penguin.ts costruisce il personaggio a sagoma estrusa con dettagli frontali. Non è una scultura a tutto tondo. Il modello include corpo/ali, viso/ventre, occhi sorridenti, becco/zampe, cuffie/sciarpa, targhetta e nome, oltre alla basetta.

| Modello | Ingombro e costruzione | Export |
|---|---|---|
| Pinguino natalizio | Base 80 × 30 × 6 mm, altezza 93 mm; corpo 4 mm, dettagli 1,1 mm; targhetta 62 × 16 × 3 mm; testo entro 52 × 9 mm, rilievo 0,8 mm | 8 corpi, 4 materiali |
| Campione tecnico | Base 80 × 30 × 6 mm; targhetta 70 × 22 × 3 mm; testo entro 60 × 14 mm | 3 corpi, 2 materiali |

Unità mm; XY orizzontale, Z verticale. Il pinguino guarda -Y, con sagoma su XZ. Fronti colorati disgiunti, senza sovrapposizioni di volume significative. Un corpo può contenere più isole. Vedere PRINTING.md per i gruppi da mantenere allineati e per i limiti di stampa.

## Due modalità reali

- Assieme integrato: nessun tenone e nessuna sede. I corpi a contatto mantengono materiali separati nel 3MF.
- Parti intercambiabili: nel pinguino ci sono tenone personaggio/basetta e tenone posteriore targhetta/personaggio, con sedi sottratte dai solidi riceventi. Nel campione tecnico c'è il solo incastro targhetta/basetta. Gioco regolabile 0,1–0,6 mm per lato.

Ogni modifica richiede Genera geometrie: avviso nel box 3D e download bloccati fino alla rigenerazione. Cambio categoria annulla i risultati precedenti per evitare download di un altro modello. Viste 3D, Fronte, Retro ed esplosa; la vista non modifica gli export. 3MF e ZIP utilizzano le stesse mesh mostrate. Lo STL targhetta esclude il nome.

## Architettura e continuità

src/geometry.ts gestisce font, testo, kernel e serializzazione delle mesh. src/penguin.ts possiede tutte le temporanee attraverso il registro own: ogni oggetto Manifold/CrossSection viene liberato in finally. Risultati trasferiti come typed array. Il font resta nel worker. La UI converte SVG solo per il campione tecnico; la targhetta del pinguino ha una sagoma arrotondata controllata, per garantire il contenimento del nome e del tenone.

3MF Core standard con oggetti, componenti e basematerials. Nessun profilo Bambu o mapping AMS; il dialogo di associazione colori può apparire. JSZip genera sia 3MF sia archivio STL. Precache di produzione integrale, cache versionata a contenuto; offline dopo una prima visita completata. Un reload riparte dal pinguino Sofia in modalità integrata, senza conservare configurazioni.

## Verifiche e gate

- PASS locale: 11 test geometrici, mesh chiuse orientate, volumi, due tipi di incastro, assenza di tenoni in integrato, intersezioni tra tutte le coppie di corpi sotto 0,01 mm³ e kernel senza errori anche ricostruendo le mesh esportate.
- PASS locale: build e 6 prove browser desktop/mobile emulato, categorie vuote, due modelli, download, worker/font/MIME, assenza COOP/COEP e offline Chromium. Screenshot desktop/mobile ispezionati.
- PASS hosting: nuovo pinguino e categorie pubblicati e collaudati sul vero GitHub Pages; 11 test e 6 prove browser passati in Actions, deploy riuscito, 6 prove live passate. Verbale e link in REPORT.md.
- NOT TESTED: slicing e stampa fisica del nuovo pinguino, calibrazione H3C, uso su telefoni fisici e Safari. L'importazione riuscita del vecchio PoC non dimostra questi punti.

## Passi successivi

1. Stampare il pinguino pilota e coupon dei due incastri; registrare slicer, supporti, orientamento, filamenti, ugello e profilo effettivamente usati. Correggere gli spessori solo sulla base di risultati osservati.
2. Dopo scelta dell'utente, aggiungere un modello per una delle altre festività rispettando catalogo, worker, separazione materiali e test di geometria/export.
3. Estendere gestione dei colori e schemi del catalogo, poi salvataggi e produzione multipla quando richiesti.

Non avviare automaticamente batch, dieci personaggi o export proprietari Bambu: il nuovo ambito autorizzato riguarda categorie e primo pinguino.
