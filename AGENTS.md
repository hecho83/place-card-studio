# Istruzioni per continuare in Codex

Leggere PROJECT.md, REPORT.md e README.md prima di modificare il progetto.
Il 4 dicembre 2026 l’utente ha autorizzato esplicitamente le categorie Natale, Pasqua, Halloween e altre festività e il primo pinguino natalizio completo. Questo è ora l’ambito corrente: mantenere anche il campione tecnico; non inventare modelli per le categorie ancora vuote né avviare funzionalità ulteriori non richieste.

- Conservare il funzionamento statico, senza backend, CDN runtime o dipendenze da COOP/COEP.
- Le dipendenze sono fissate da package-lock.json. Usare npm ci, non aggiornare versioni incidentalmente.
- Geometrie in mm, XY orizzontale, Z verticale. Kernel Manifold nel worker; ogni oggetto WASM posseduto deve avere delete() in finally.
- Three.js visualizza; gli export usano le stesse mesh del worker e non la scena esplosa.
- Font incluso sotto OFL: conservare public/fonts/OFL.txt e attribuzione.
- Non dichiarare compatibilità Bambu Studio/H3C, calibrazione incastri o GitHub Pages live senza evidenza specifica.
- Per modifiche a geometrie/export: npm test; npm run build; npm run test:browser. Per modifiche ai percorsi/caching: ripetere anche offline e MIME dalla build.
- Registrare PASS/WARNING/FAIL/NOT TESTED in REPORT.md con ambiente e limiti. Un test locale non è una pubblicazione live.
- Richiedere autorizzazione esplicita prima di creare repository remoti, inviare codice a un account o pubblicare. Il 4 dicembre 2026 l'utente ha confermato esplicitamente in chat la creazione del repository pubblico hecho83/place-card-studio e la pubblicazione su GitHub Pages di sorgenti, documentazione, font, screenshot e file campione. L'autorizzazione riguarda questo progetto e questa destinazione.

Il sito è pubblicato su https://hecho83.github.io/place-card-studio/ tramite origin/main. Il workflow richiede Ubuntu 24.04 e Xvfb per WebGL Firefox. Prossima attività suggerita: documentare importazione/slicing del campione 3MF in Bambu Studio e coupon di incastro; ripetere il collaudo live dopo modifiche rilevanti. Il GO al modello pilota e alle categorie è stato dato; slicing e stampa fisica del nuovo modello restano da documentare.
