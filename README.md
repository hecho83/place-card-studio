# Place Card Studio — segnaposto per ogni festa

**Sito online:** https://hecho83.github.io/place-card-studio/  
**Repository:** https://github.com/hecho83/place-card-studio

Pubblicazione iniziale autorizzata ed eseguita il 4 dicembre 2026. La cartella locale è collegata al remote origin e al branch main. Ogni push su main esegue test e pubblicazione. Per aggiornare il sito, creare un commit delle modifiche desiderate e inviarlo con git push; non serve caricare ZIP.

Applicazione statica con catalogo per festività: Natale, Pasqua, Halloween e altre festività. Il primo modello completo è il pinguino natalizio, con nome personalizzabile, otto corpi e quattro materiali. Le altre categorie sono navigabili e dichiarano esplicitamente l’assenza di modelli per ora. Il campione tecnico originale resta nel selettore Modello. Esportazioni effettive STL / 3MF / ZIP. Leggere [REPORT.md](REPORT.md) per le verifiche effettive e [PROJECT.md](PROJECT.md) per i gate futuri.

## Modalità di costruzione

- **Assieme integrato · senza incastri** (predefinita): nessun tenone o sede, per stampa insieme in più colori. Il pinguino ha otto corpi e quattro materiali; il campione tecnico tre corpi e due materiali.
- **Parti intercambiabili · con tenone e sede**: nel pinguino basetta e targhetta sono rimovibili, con due collegamenti a tenone e sede. Nel campione tecnico è presente il solo incastro targhetta/basetta. Il gioco per lato è configurabile.

Scegliere la modalità e premere **Genera geometrie**. Ogni modifica a nome, modalità, gioco o SVG mostra un avviso anche nel box 3D e disabilita i download finché non premi Genera geometrie. La precedente anteprima può restare visibile, esplicitamente segnalata come non aggiornata. 3MF, ZIP e STL esportano tutti la modalità mostrata; il solo STL targhetta non contiene il nome. Vista assemblata/esplosa non cambia il tipo di costruzione.

Dopo aggiornamenti locali, ricaricare la pagina per installare il nuovo service worker, attendere qualche secondo e ricaricare di nuovo. Se compare ancora la vecchia versione, cancellare i dati del sito dalla sezione Application degli strumenti del browser.

Il pinguino è una sagoma 3D a strati con corpo, ali, viso, ventre, occhi, becco, zampe, cuffie, sciarpa, targhetta e basetta. Altezza 93 mm, base 80 × 30 mm. Viste 3D, Fronte, Retro ed esplosa; tutte le mesh esportate sono nella posizione assemblata. Leggere [PRINTING.md](PRINTING.md) per parti e orientamento: il nuovo modello richiede ancora slicing e stampa di prova.

## Avvio Windows 11

Installare Node.js 24 LTS (o una versione successiva supportata da Vite). Estrarre lo ZIP e aprire PowerShell nella cartella che contiene package.json. Se PowerShell blocca npm.ps1, usare npm.cmd al posto di npm nei comandi.

```powershell
npm ci
npm test
npm run build
npm run preview
```

Aprire **http://127.0.0.1:4173/nome-repository/**. Il server distribuisce soltanto dist: nessuna API o elaborazione server. Terminare con Ctrl+C. Non aprire index.html con doppio clic (file:// non supporta questo flusso worker/PWA).

Per modificare il sorgente: npm run dev e aprire l'URL stampato da Vite con /nome-repository/. Per offline e distribuzione testare sempre la build di produzione; il precache viene creato soltanto da npm run build.

## Test ripetibili

```powershell
npx playwright install chromium firefox
npm run build
npm run test:browser
```

I browser test avviano/chiudono il server statico sulla porta 4173. Chiudere prima una preview di build diversa. Screenshot ed evidenze asset vengono scritti in test-results. Chromium mobile è un'emulazione Pixel 7 su Windows, non un telefono fisico. Firefox verifica rendering/download; l'offline automatico è collaudato su Chromium.

L'app include Noto Sans (SIL OFL 1.1, licenza in public/fonts/OFL.txt). Tutti i file runtime sono locali: nessuna CDN. I nomi non vengono inviati a servizi remoti. Import SVG disponibile selezionando Targhetta tecnica. SVG semplici fino a 100 KB: contorno pieno, largo al centro, senza immagini/script/riferimenti esterni. Le sagome vengono normalizzate a 70 × 22 mm. Non c'è ancora controllo automatico che testo e tenone siano contenuti in una sagoma arbitraria. Font complessi, emoji e shaping multilingua avanzato non sono obiettivi del PoC.

## Pubblicazione gratuita GitHub Pages — da eseguire soltanto quando autorizzata

Il repository attuale è già pubblico e Pages è attivo. I passaggi seguenti documentano la configurazione per eventuali nuove installazioni.

1. Creare sul proprio account GitHub un repository **pubblico** chiamato per esempio place-card-studio. Per seguire esattamente questo flusso usare un repository di progetto, non nomeutente.github.io, senza dominio personalizzato.
2. Caricare il contenuto della cartella del repository alla radice: package.json, package-lock.json, src, public, scripts, tests e **.github/workflows/pages.yml**, oltre ai documenti. Non caricare node_modules. In alternativa usare GitHub Desktop, Add existing repository / Create a repository here, poi Publish repository pubblico. Assicurarsi che il branch sia main.
3. Su GitHub: **Settings → Pages → Build and deployment → Source → GitHub Actions**. Se Actions richiede abilitazione, abilitarlo per questo repository.
4. Nella scheda Actions aprire **Test and deploy Pages**, scegliere **Run workflow → main**. Il workflow esegue npm ci, test kernel, build, prove browser, poi ricostruisce con BASE_PATH derivato dal nome reale del repository. Il deploy avviene solo dopo i controlli; le pull request eseguono verifiche senza deploy.
5. Attendere entrambi i job verdi e aprire il link del deployment github-pages: https://NOMEUTENTE.github.io/place-card-studio/. Mantenere lo slash finale. Repository pubblico e hosting Pages rientrano nell'offerta gratuita; verificare i termini correnti prima di un uso commerciale o intensivo.
6. Ogni successivo push su main ripete test e pubblicazione. Gli artefatti browser-evidence del workflow aiutano a diagnosticare errori. Il workflow è stato eseguito con successo su GitHub. Il runner è fissato a Ubuntu 24.04 per Playwright 1.57; i browser usano un display virtuale Xvfb per verificare anche WebGL in Firefox.

Per simulare localmente un altro nome di repository:

```powershell
$env:BASE_PATH='/place-card-studio/'
npm run build
npm run preview
```

Aprire http://127.0.0.1:4173/place-card-studio/. Per tornare ai test standard: Remove-Item Env:BASE_PATH; npm run build. I test automatici usano intenzionalmente /nome-repository/. Per un repository nomeutente.github.io usare BASE_PATH=/ e adattare il workflow: questa variante non è stata collaudata qui.

## Checklist live, distinta dai test locali

- Aprire l'URL github.io in un profilo pulito. Generare Sofia ed Élise; ruotare l'anteprima, alternare assemblata/esplosa, scaricare i tre formati.
- In DevTools → Network: nessun 404, worker JavaScript, WASM application/wasm, font font/ttf; richieste dentro il sottopercorso. In Console: crossOriginIsolated deve poter essere false e l'app deve funzionare comunque. Non aggiungere soluzioni COOP/COEP tramite service worker.
- Aspettare “Risorse salvate”, ricaricare una volta; disattivare la rete, ricaricare, generare un nome diverso e scaricare lo ZIP. Riattivare la rete. Non limitarsi a tenere aperta una pagina già caricata.
- Ripetere su browser desktop e telefoni fisici disponibili, annotando versioni. Per un aggiornamento che mostri risorse vecchie: DevTools → Application → Service Workers → Unregister e Clear site data, poi ricaricare online.
- Registrare URL, commit, data, browser e risultati nel report. La verifica live iniziale è registrata in REPORT.md; ripetere questi controlli dopo cambiamenti rilevanti.

## Prova Bambu Studio / H3C ancora necessaria

Importare il 3MF come modello, verificare scala e otto corpi/quattro materiali per il pinguino (tre/due per il campione tecnico), poi assegnare i filamenti alle parti. Verificare che il nome resti a contatto con la targhetta e che non venga spostato automaticamente sul piatto. Non esiste un mapping AMS o un profilo H3C incorporato. Se il programma ignora displaycolor, annotarlo: i colori Core sono metadati di materiale, non una garanzia di assegnazione automatica dei filamenti. Per gli STL separati mantenere l'allineamento quando necessario; per stampare parti separate posizionarle e orientarle nello slicer. Stampare prima coupon dell'incastro. Non è stata dichiarata compatibilità effettiva con Bambu Studio.

## Riferimenti ufficiali

- [Workflow personalizzati GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Manifold: inizializzazione e gestione memoria](https://manifoldcad.org/docs/jsapi/documents/Using_Manifold.html)
- [3MF Core: oggetti, componenti e materiali base](https://github.com/3MFConsortium/spec_core/blob/master/3MF%20Core%20Specification.md)
- [Origine Noto Sans e OFL](https://github.com/google/fonts/tree/main/ofl/notosans)
