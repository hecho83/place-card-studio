# Report PoC — 4 dicembre 2026

**Stato attuale: GO tecnico locale e GitHub Pages live.** Pubblicazione autorizzata il 4 dicembre 2026 su https://hecho83.github.io/place-card-studio/. Sviluppo completo ancora subordinato a verifica slicer documentata e stampa fisica. Le sezioni iniziali conservano il verbale del primo collaudo; gli aggiornamenti in fondo riportano le verifiche successive.

## Build di produzione e hosting statico

**PASS.** TypeScript e Vite completano la build. Sito provato a http://127.0.0.1:4173/nome-repository/, con un server che legge esclusivamente dist, senza API, fallback SPA o elaborazione applicativa. Worker, WASM e font sono risorse locali correttamente risolte nel sottopercorso. Dist circa 3,93 MB non compressi, inclusi font e precache.

**WARNING.** Bundle principale circa 933 KB e worker circa 394 KB non compressi; Vite segnala un chunk grande e il ramo Node di Manifold esternalizzato. Le prove browser non eseguono quel ramo e passano senza errori. Ottimizzazione rimandata al progetto completo. Versioni fissate e lockfile inclusi. npm install ha riportato 0 vulnerabilità al momento della preparazione, senza costituire una garanzia futura.

## WASM, worker, MIME e header

**PASS locale.** Generazione effettiva nel worker separato con Manifold 3.5.5. Verificati response MIME application/wasm, text/javascript e font/ttf, nessun 404, assenza di COOP/COEP nelle risposte e crossOriginIsolated=false. Quindi la configurazione selezionata funziona senza quegli header nei browser collaudati; non è una promessa per build future con pthread o dipendenze diverse.

**NOT TESTED live.** I MIME e la distribuzione dal dominio github.io non sono stati osservati. Workflow e procedura sono presenti, ma non è stata eseguita una GitHub Action remota.

## Geometrie, SVG e font

**PASS. 8 test Vitest.** Kernel WASM reale: Sofia, Luca, Élise, BØ8, nome lungo 24 caratteri; input invalidi/glifi assenti respinti; 30 rigenerazioni con giochi diversi. Ogni mesh campione ha coordinate finite, triangoli non degeneri, ogni spigolo condiviso da due facce con verso opposto, volume orientato positivo coerente col kernel e status NoError. Queste verifiche non equivalgono a una certificazione di stampabilità di qualsiasi input.

La sede è una vera sottrazione: volume iniziale 14400 mm³, finale 14031,984 mm³ al gioco 0,2 mm per lato; larghezza sede 20,4 mm contro tenone 20 mm. Font TTF incluso e caricato davvero nel worker, curve OpenType estruse. Import SVG dal selettore file provato nei tre browser, oltre alla sagoma SVG predefinita.

**WARNING.** Polilinee campionate da curve, supporto SVG volutamente limitato, nessun controllo completo di contenimento della scritta o del tenone per sagome arbitrarie. Non c'è shaping tipografico avanzato o garanzia di spessore minimo per nomi molto lunghi. Gli oggetti WASM sono liberati in finally; 30 rigenerazioni verificano continuità operativa, non sono una misura di assenza di leak a lungo termine.

## Rendering e download

**PASS. 3 test Playwright su browser reali headless**, in Windows con Node 26.12.1, Playwright 1.57.0: Chromium 143.0.7499.4 desktop, stesso Chromium con emulazione Pixel 7, Firefox 144.0.2 desktop. Controllati canvas WebGL con pixel del modello rosso, vista esplosa, assenza di overflow orizzontale, cambio nome, caricamento SVG, eventi di download effettivi e file scaricati. Screenshot desktop/mobile ispezionati visivamente. Nessun errore JavaScript non gestito o risposta HTTP >=400 durante i test.

**NOT TESTED.** Telefono fisico, Android reale, iOS/Safari, Edge corrente e browser diversi da quelli elencati. I browser preinstallati collaudati non rappresentano automaticamente le ultime versioni disponibili nel 2026.

## STL, ZIP e 3MF

**PASS strutturale locale.** STL binari con conteggio triangoli/lunghezza coerenti; ZIP con basetta.stl, targhetta.stl, nome.stl, segnaposto.3mf e istruzioni. Il 3MF viene riaperto come ZIP: Content Types, relazione al modello e XML ben formato; verificati unità millimeter, tre mesh con conteggi coerenti, due materiali base con colori RGBA, riferimenti dei componenti e un assieme nella build.

**WARNING.** Implementazione 3MF Core, non un progetto Bambu con preset, filamenti o AMS. Validazione XML/strutturale e mesh indipendente eseguite; nessuna certificazione tramite tool ufficiale 3MF Consortium o convalida XSD completa.

**NOT TESTED.** Importazione e slicing in Bambu Studio, mantenimento dei colori da parte dello slicer, stampa sulla Bambu H3C indicata dall'utente, tolleranze fisiche e aderenza tra materiali. Nessuna compatibilità effettiva Bambu Studio dichiarata.

## PWA e offline

**PASS su Chromium desktop e mobile emulato.** Installazione del service worker, precache di tutti gli asset di produzione, rete disattivata, reload completo, rigenerazione con nome Offline e nuovo download ZIP. Sono quindi ricaricati offline anche worker, WASM e font. HTTPS necessario in hosting pubblico; localhost è usato nel test locale. Il service worker non conserva i parametri del modello.

**NOT TESTED.** Offline su Firefox/Safari, installazione come app dal menu del browser, aggiornamento tra due versioni pubblicate, eliminazione automatica delle cache da parte del sistema e primo avvio senza connessione (che non può funzionare senza una visita precedente).

## Blocchi residui e prossima decisione

Nessun blocco tecnico locale osservato. Rimangono tre gate esterni: pubblicazione GitHub Pages autorizzata e smoke test live; import/slicing Bambu Studio documentati; coupon e stampa fisica. README.md contiene i passaggi esatti. PROJECT.md definisce il piano futuro e i criteri go/no-go; AGENTS.md evita che una ripresa in Codex inizi prematuramente lo sviluppo completo.

Le scelte di deploy e struttura 3MF sono state confrontate con la [documentazione GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) e la [specifica 3MF Core](https://github.com/3MFConsortium/spec_core/blob/master/3MF%20Core%20Specification.md). Questo confronto documentale non sostituisce le verifiche live e slicer.


## Aggiornamento — assieme integrato senza incastri, 4 dicembre 2026

Le sezioni precedenti descrivono il collaudo iniziale. Questo aggiornamento introduce due modalità geometriche esplicite; quella predefinita è ora integrata.

**PASS — geometrie ed export.** 9 test Vitest passati in L:/Sviluppo/Place Card Studio. Assieme integrato: basetta piena 14400 mm³, targhetta rettangolare 4620 mm³, retro a Z=6 mm senza vertici del tenone a Z=2. Controllo anche sui vertici del 3MF e sui triangoli dello STL contenuto nello ZIP; mesh chiuse e orientate. Modalità intercambiabile: tenone e sede conservati, volume targhetta 4940 mm³. Entrambe usano tre corpi e due materiali.

**PASS — build e browser.** Build di produzione completata; 3 test Playwright passati su Chromium desktop, Chromium mobile emulato e Firefox desktop. Verificati default integrato, blocco download al cambio modalità, rigenerazione in entrambe le modalità e coordinate del 3MF effettivamente scaricato. Restano passanti rendering, MIME, assenza COOP/COEP, download e test offline Chromium. Evidenze in test-results e campioni correnti copiati in evidence. Gli avvisi di dimensione bundle e ramo Node di Manifold restano invariati.

**EVIDENZA UTENTE — Bambu Studio.** Ricevuto e letto il file Desktop/segnaposto.3mf salvato da BambuStudio-02.09.02.62, con tre mesh e configurazioni native Bambu. Insieme allo screenshot precedente documenta una prima importazione del vecchio campione e lettura dei due colori. Non dimostra lo slicing, la stampa, la riapertura senza dialogo o la compatibilità della nuova modalità: questi punti rimangono NOT TESTED. Nessun preset o dato personale del file ricevuto è stato incorporato nel progetto.

**NOT TESTED — dialogo Bambu e stampa.** Questa modifica corregge la geometria. L'export resta 3MF Core: non è stata ancora implementata l'esportazione di un progetto nativo Bambu e la finestra di associazione colori può ancora apparire. Verifica fisica e GitHub Pages live sempre in attesa.


## Aggiornamento — avviso di rigenerazione, 4 dicembre 2026

**PASS — interfaccia.** Le modifiche a nome, modalità, gioco o SVG segnalano che occorre premere Genera geometrie. Nel box 3D compare un avviso con pulsante; l'ultima anteprima resta visibile ed è indicata come precedente. Il comando principale è evidenziato e i download sono sospesi fino alla generazione. Risposte del worker già superate da nuove modifiche vengono ignorate.

**PASS — verifiche.** Build di produzione e 3 prove Playwright passate (Chromium desktop/mobile emulato, Firefox desktop). Verificati avviso dopo modifica del nome, download disabilitato, rigenerazione tramite il pulsante nel box 3D, scomparsa avviso e riattivazione download. Screenshot dello stato pendente salvati e desktop ispezionato visivamente. Restano passanti i controlli browser di geometrie esportate, rendering e offline Chromium. Kernel ed esportatori non modificati.


## Pubblicazione GitHub Pages e collaudo live — 4 dicembre 2026

**PASS — pubblicazione.** Repository pubblico https://github.com/hecho83/place-card-studio e sito HTTPS https://hecho83.github.io/place-card-studio/. Autorizzazione esplicita dell'utente per sorgenti, documenti, font, screenshot e campioni. La cartella locale è un repository Git con origin e main collegati al repository remoto. Dipendenze installate, dist, risultati temporanei e work esclusi da Git.

**PASS — workflow reale.** Installazione con npm ci, 9 test geometrici, build, 3 prove browser e deploy completati su GitHub Actions. Il primo tentativo ha rilevato che ubuntu-latest era passato a Ubuntu 26.04, non supportato da Playwright 1.57: fissato ubuntu-24.04. Firefox non creava WebGL in modalità headless Linux: introdotto Xvfb con rendering software e browser in modalità headed, mantenendo la verifica dei pixel del modello. Nessuna dipendenza aggiornata e nessun test rimosso.

**PASS — test del sito pubblico da Windows 11.** Tre prove Playwright passate il 4 dicembre 2026 alle 19:23 Europe/Rome su Chromium desktop, Chromium mobile emulato e Firefox desktop. URL effettivo /place-card-studio/, generazione WASM nel worker, font locale, SVG, rendering, cambio modalità, avviso di modifiche pendenti, 3MF/STL/ZIP realmente scaricati. Su Chromium passati anche reload completo senza rete, nuova generazione e download. Nessun errore JavaScript non gestito o HTTP >=400 osservato nelle prove browser. GitHub serve il worker con application/javascript; charset=utf-8, MIME valido ora accettato dal test insieme a text/javascript. WASM application/wasm, font font/ttf; assenza COOP/COEP e crossOriginIsolated=false osservati live.

Evidenze riproducibili: evidence/github-pages-live.json, evidence/github-pages-assets.json e evidence/github-pages-desktop.png. Screenshot e file campione scaricati durante il collaudo sono conservati localmente anche sotto work/live-results (non pubblicato).

**EVIDENZA UTENTE — Bambu Studio.** L'utente riferisce che la versione locale funziona anche in Bambu Studio; il precedente progetto allegato documenta BambuStudio-02.09.02.62. Non è stato osservato direttamente lo slicing o eseguita una stampa. Per il 3MF scaricato dal sito pubblico, importazione/slicing manuali restano da ripetere e documentare. Export ancora 3MF Core: nessuna promessa di assenza della finestra colori.

**NOT TESTED.** Telefono fisico, Safari/iOS, installazione PWA dal menu, coupon meccanico e stampa su H3C. Restano i limiti PoC per SVG arbitrari e tipografia. Il successo Pages autorizza a proseguire il collaudo, non avvia automaticamente lo sviluppo completo.

Workflow finale verificato: https://github.com/hecho83/place-card-studio/actions/runs/47397218784 — commit applicativo/test 2e1b2da284920d12ec8a02b2c8bca75abc313ee4. Dopo il deploy finale, confermato che l'asset principale pubblicato coincide con quello usato nel collaudo live. Metadati in evidence/github-pages-deployment.json.



## Categorie e primo pinguino natalizio completo — 4 dicembre 2026

**Ambito autorizzato.** L'utente ha richiesto di passare dal campione tecnico al primo pinguino completo e al catalogo per festività. Categorie implementate: Natale, Pasqua, Halloween e altre festività; il solo modello completo iniziale è il pinguino di Natale. Le altre categorie mostrano uno stato vuoto esplicito, senza modelli o download fittizi. Il campione tecnico resta nel selettore Modello.

**PASS — geometrie.** Pinguino a sagoma estrusa e strati frontali, altezza 93 mm e base 80 × 30 mm. Otto corpi: basetta, targhetta, nome, corpo/ali, viso/ventre, sciarpa/cuffie, becco/zampe, occhi. Quattro materiali: rosso, avorio, antracite, arancione. Nome adattato entro 52 × 9 mm. In integrato nessun incastro; in intercambiabile tenone/sede alla base e tenone posteriore/sede per la targhetta. Questi sono solidi effettivi esportati, non decorazioni della scena.

**PASS — 11 test Vitest.** Regressione del campione tecnico e nuovi controlli per entrambe le modalità del pinguino: numero/materiali, vertici finiti, facce non degeneri, chiusura e orientamento degli spigoli, volume coerente col kernel, ingombro, geometria posteriore della targhetta e sede della base. Mesh ricostruite dai dati di export con status NoError; intersezioni di tutte le coppie sotto soglia 0,01 mm³, ciascuna con status NoError. 3MF riaperti e controllati per otto mesh, quattro materiali e assieme; tutti gli STL nel pacchetto ZIP.

**PASS — build e 6 prove browser locali.** Chromium desktop, Chromium mobile emulato e Firefox desktop in Windows: due suite per browser. Coperti categorie vuote e ritorno a Natale senza risultati obsoleti, pinguino di default, quattro colori, nomi, due costruzioni, file 3MF scaricati e coordinate degli incastri, viste Fronte e Retro, modello tecnico e import SVG, avvisi di rigenerazione, rendering, MIME e assenza COOP/COEP. Offline Chromium ora ricarica e rigenera il pinguino completo e scarica lo ZIP. Screenshot desktop/mobile del nuovo modello ispezionati. Illuminazione a facce piane per evitare artefatti di normali sulle superfici estruse.

**WARNING / NOT TESTED — stampa.** Il pinguino ha superato la validazione geometrica, non una stampa fisica. Supporti e orientamento, tenuta dei due incastri, spessori per nomi lunghi, slicing/assegnazione filamenti in Bambu Studio per questo nuovo modello restano da verificare. PRINTING.md documenta le parti da mantenere allineate e i limiti. Nessun export nativo Bambu implementato. La prova Bambu riferita dall'utente riguarda il PoC precedente.


**PASS — pubblicazione e collaudo live del pinguino.** Commit 30bf4ab542f7828ac7b0b3818dcdf6dba30d997e, workflow https://github.com/hecho83/place-card-studio/actions/runs/47401617866: 11 test geometrici, build, 6 prove browser e deploy completati con successo. Sul vero https://hecho83.github.io/place-card-studio/ altre 6 prove passate da Windows: categorie, pinguino, due costruzioni e 3MF scaricati, regressione tecnica, font/worker/WASM, avvisi, download e offline Chromium. Evidenze in evidence/penguin-live-results.json e evidence/penguin-live.png. Nessuna stampa fisica o prova dello slicer del nuovo modello effettuata.
