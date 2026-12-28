# Proibito: progetto e piano

**Scopo:** mockup del nuovo sito, da mostrare al titolare. In pochi secondi: che posto è, menu, prenotazione. Visite soprattutto da telefono.

**Approccio scelto:** Next.js esportato come sito statico su GitHub Pages. Scartati: Vercel (piano gratuito solo non commerciale), modulo di prenotazione finto (sembrerebbe funzionare).

## Decisioni
- Pulsante principale "Prenota un tavolo", sempre verso `/prenota`. Oggi la pagina offre telefono, poi WhatsApp per ultimo. In futuro ospiterà il modulo con database.
- Identità: arco della volta, cornici come gli specchi della sala, doppia riga del logo. Logo ufficiale con O barrata; nessun altro richiamo al divieto.
- Colori: verde petrolio, crema, ottone, cuoio. Rosso solo nel logo.
- Foto: ritagli delle schermate fornite. La sala è segnata "Contenuti IA": da sostituire nel sito vero.
- `bozza: true` in `src/data/locale.ts` nasconde il sito ai motori di ricerca.
- Eventi: breve blocco con link WhatsApp, senza modulo. Nessuna recensione.
- Dati mancanti: `[DA COMPLETARE]`.

## Piano
1. **Home** (dati, logo, testata, barra telefono, sezioni, footer). Verifica: lint, build, 375 e 1440 px. Poi ci si ferma per l'ok.
2. `/menu`: 18 categorie, indice fisso.
3. `/prenota`, `/privacy`, pagina 404.
4. SEO: sitemap, Open Graph, dati strutturati BarOrPub.
5. README, `.env.example`, pubblicazione su GitHub Pages, controllo di tutti i link.

## Da non rompere
- Percorsi sotto `/<repo>/` su GitHub Pages (immagini e link).
- Prezzi in home letti da `menu.ts`: se una voce sparisce, la build fallisce.
- Barra fissa che non copra footer o elementi a fuoco.
- Testi lunghi a 320-375 px senza scroll orizzontale.
- `[DA COMPLETARE]` mai dentro link o dati strutturati.
