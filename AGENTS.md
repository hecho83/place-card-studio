# Istruzioni per continuare in Codex

Leggere PROJECT.md, REPORT.md e README.md prima di modificare il progetto.
Questo repository è un proof of concept tecnico: non avviare automaticamente lo sviluppo completo o la modellazione del pinguino.

- Conservare il funzionamento statico, senza backend, CDN runtime o dipendenze da COOP/COEP.
- Le dipendenze sono fissate da package-lock.json. Usare npm ci, non aggiornare versioni incidentalmente.
- Geometrie in mm, XY orizzontale, Z verticale. Kernel Manifold nel worker; ogni oggetto WASM posseduto deve avere delete() in finally.
- Three.js visualizza; gli export usano le stesse mesh del worker e non la scena esplosa.
- Font incluso sotto OFL: conservare public/fonts/OFL.txt e attribuzione.
- Non dichiarare compatibilità Bambu Studio/H3C, calibrazione incastri o GitHub Pages live senza evidenza specifica.
- Per modifiche a geometrie/export: npm test; npm run build; npm run test:browser. Per modifiche ai percorsi/caching: ripetere anche offline e MIME dalla build.
- Registrare PASS/WARNING/FAIL/NOT TESTED in REPORT.md con ambiente e limiti. Un test locale non è una pubblicazione live.
- Richiedere autorizzazione esplicita prima di creare repository remoti, inviare codice a un account o pubblicare. Il 4 dicembre 2026 l'utente ha chiesto di gestire la pubblicazione tramite Git. Destinazione proposta: hecho83/place-card-studio, repository pubblico e GitHub Pages. La revisione automatica richiede conferma esplicita della destinazione pubblica e dei contenuti prima di procedere; nessuna pubblicazione è avvenuta.

Prossima attività suggerita: verifica live autorizzata, quindi importazione manuale del campione 3MF in Bambu Studio e coupon di incastro. Solo dopo un GO esplicito, sviluppare il modello pilota.
