# Place Card Studio — piano dopo il PoC

## Ambito consegnato

PoC tecnico React/TypeScript/Vite, Three.js, Manifold WASM nel Web Worker dedicato, conversione SVG e OpenType.js, Noto Sans locale, JSZip, STL binario, 3MF Core multicorpo con due materiali base, service worker minimale. Nessun pinguino, catalogo, batch creator o backend.

## Geometria campione

La modalità predefinita è **Assieme integrato**: basetta piena, targhetta piatta senza tenone, nome in rilievo. Tre corpi a contatto per conservare i due materiali. La modalità **Parti intercambiabili** aggiunge tenone e sede; le misure di incastro riportate sotto si applicano solo a questa modalità. La vista esplosa è soltanto una visualizzazione e non cambia modalità o file esportati. Tutti gli export, inclusi ZIP e STL, usano le mesh generate nella modalità scelta.

Basetta 80 × 30 × 6 mm. Sede ottenuta mediante differenza booleana, profonda 4,1 mm. Tenone 20 × 4 × 4 mm collegato alla targhetta 70 × 22 × 3 mm. Gioco configurabile 0,1–0,6 mm per lato in XY; 0,1 mm sotto il tenone. Nome alto al massimo 14 mm e largo al massimo 60 mm, rilievo 0,8 mm. Nome, targhetta e basetta sono tre oggetti; il testo può avere più componenti disconnesse (lettere e punti).

Il testo poggia sulla superficie della targhetta; non ci sono volumi di colori diversi sovrapposti. Le parti restano in coordinate assemblate anche negli STL. Il posizionamento per la stampa richiede lo slicer. Gioco nominale e mesh chiusa non dimostrano l'accoppiamento fisico o l'adesione tra colori.

## Architettura e decisioni

UI: parsing SVG con SVGLoader, invio contorni e parametri al worker. Worker: carica WASM tramite URL riscritto da Vite e font locale; OpenType.js converte le curve in polilinee, Manifold estrude/unisce/sottrae. Mesh restituite come typed array trasferiti. Gli oggetti WASM sono liberati in finally. Nessun pthread e nessuna memoria condivisa richiesta dalla configurazione scelta; test browser con crossOriginIsolated=false.

3MF: pacchetto OPC con Content Types, relazione al modello, tre mesh, due basematerials e un assieme di componenti. Nessun formato proprietario Bambu, profilo stampante, preset filamento o mapping AMS. JSZip usato per 3MF e archivio dei singoli STL. PWA: precache integrale al build, cache versionata a contenuto; offline solo dopo installazione completa del service worker. Nessun salvataggio dei parametri: un reload riparte da Sofia.

## Go / no-go

| Gate | Condizione | Stato alla consegna |
|---|---|---|
| Kernel e static hosting equivalente | Build, worker, font, MIME, booleane e download passano senza backend/COOP/COEP | GO tecnico locale |
| Hosting reale | Actions verde e smoke test su HTTPS github.io/sottopercorso/ | GO: pubblicato su hecho83.github.io/place-card-studio/ e test live passati |
| Scambio slicer | Bambu Studio importa 3 corpi, scala mm, colori riassociabili, slicing senza riparazioni inattese | In attesa |
| Prova H3C | Coupon con più giochi, stampa e montaggio ripetibili; testo aderente e dettagli leggibili | In attesa |
| Applicazione completa | Tutti i gate sopra e autorizzazione di ambito | NO-GO per ora |

## Piano futuro Codex

1. Pubblicazione autorizzata completata su hecho83/place-card-studio; verbale live in REPORT.md. Mantenere smoke test, MIME e offline dopo modifiche rilevanti.
2. Registrare versione Bambu Studio, screenshot albero corpi/colori, dimensioni importate e risultato slicing. Stampare coupon dei giochi 0,15/0,20/0,25/0,30 mm per lato e annotare materiale, orientamento, ugello e profilo effettivamente usati sulla H3C indicata dall'utente.
3. Dopo approvazione: fissare standard meccanico, sagoma del pinguino e schema dei modelli. Separare interfacce di basetta e targhetta.
4. Irrobustire import SVG (contenimento testo e tenone, autointersezioni, errori comprensibili), shaping testuale, spessori minimi, tolleranza di discretizzazione, cancellazione e limiti del worker. Aggiungere prove su telefoni fisici e memoria prolungata.
5. Implementare il solo pinguino pilota con dettagli separati per materiale e export slicer verificato.
6. Dopo prova stampata: catalogo, nomi multipli, salvataggi locali, raggruppamento per colore e ottimizzazione piatto.

Ogni fase deve avere campioni esportati e criteri osservabili; nessuna fase grafica sostituisce la validazione meccanica.
