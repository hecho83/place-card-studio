# Report PoC — 4 dicembre 2026

**Decisione: GO tecnico locale; sviluppo completo subordinato ai gate live, slicer e stampa.** Nessun repository remoto creato e nessun sito pubblicato. Il PoC è codice eseguibile, non un mockup.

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
