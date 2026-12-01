# Binder Johto

La collezione Johto di Leo: 56 pagine da 9 tasche, carte e stampe, progressi in tempo reale, mancolista, «Controlla una carta», e i messaggi degli amici («Ce l'ho», suggerimenti).

Web app gratuita: sito su GitHub Pages, dati su Firebase (piano Spark, gratuito). Si installa sul telefono con «Aggiungi a schermata Home» e funziona anche senza rete.

## Chi fa cosa
- **Leo** accede con email e password («Sei Leo? Accedi») e vede tutto: spunte, mancoliste, prezzi, proposte degli amici. Può anche cambiare la carta di una tasca dall'app («Cambia carta» nella scheda della tasca, oppure «Cambia la carta» su un suggerimento ricevuto).
- **Gli amici** non devono accedere: vedono il binder e i progressi, segnano le carte che hanno e mandano suggerimenti a Leo.

## File
- `viaggio.html` — «Il viaggio di Johto»: la vista per chi inquadra il QR nel binder (sola lettura, nessun accesso); `qr-viaggio.png` è la stampa 63×88 col QR
- `arte.js` — illustrazioni delle stampe, condivise tra app e viaggio
- `index.html` — l'app
- `collezione.js` — il contenuto di partenza del binder; i cambi fatti dall'app stanno in `binder/modifiche` e si sovrappongono a questo file
- `firebase-config.js` — configurazione del progetto Firebase e UID di Leo
- `adapter.js` — collegamento a Firebase
- `firestore.rules` — regole di sicurezza da incollare in Firestore → Regole
- `stato-iniziale.js` — spunte importate dalla prima versione (usate una volta)
- `sw.js`, `manifest.webmanifest`, `icons/` — installazione come app e uso offline

## Dati in Firestore
- `binder/state` — stato delle tasche e date di arrivo (leggibile da tutti, scrive solo Leo)
- `binder/modifiche` — carte cambiate da Leo, tasca per tasca, con la carta che c'era prima per poterla rimettere (leggibile da tutti, scrive solo Leo)
- `privato/wants` — priorità, prezzo massimo, note, condizione (`c`: M, NM, EX, GD, LP, PL, P) e prezzo scritto a mano (`v`) per tasca (solo Leo)
- `privato/valore` — coefficienti della stima (`cfg.lang` per epoca, `cfg.cond` per condizione) e storico giornaliero dei totali (`storia`) (solo Leo)

Prezzi: tendenza Cardmarket in euro letta da TCGdex (`/v2/en/cards/{set}-{numero}`), salvata sul dispositivo per 20 ore.
- `binder/immagini` — indice delle immagini caricate da Leo (leggibile da tutti)
- `stampe/<tasca>` — l'immagine caricata per quella tasca, JPG 744×1039 compresso (leggibile da tutti, scrive solo Leo)
- `messaggi/*` — messaggi degli amici, con stato e risposta di Leo (li crea chiunque; li gestisce Leo; ogni amico rilegge i propri)

Le immagini delle carte vengono da TCGdex (assets.tcgdex.net), in italiano quando esistono; la ricerca usa l'API pubblica di TCGdex (api.tcgdex.net). In `binder/immagini` ogni tasca può avere: `doc:<id>` (immagine caricata, in `stampe/<id>`), `url:<indirizzo TCGdex>` (immagine scelta) o un numero (formato precedente, `stampe/<tasca>`).

## Come si pubblica

Le modifiche vanno sul ramo `dev`. GitHub Actions (`.github/workflows/prove.yml`) fa girare tutte le prove in `tests/`
(Firebase finto, TCGdex finto, OCR, iPhone): solo se passano il codice viene portato su `main`, che è il ramo pubblicato
da GitHub Pages. Per provare in locale: `cd tests && npm ci && node run-all.js`.
Ad ogni rilascio si alzano insieme `CACHE` in `sw.js` e `APPV` in `index.html`.
