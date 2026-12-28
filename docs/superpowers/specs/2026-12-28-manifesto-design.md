# Proibito "Manifesto": rifacimento completo

Sostituisce la grafica del primo mockup. Contenuti, dati e regole di `2026-12-28-sito-proibito-design.md` restano validi dove questo documento non dice altro.

## Problem Statement

Il mockup attuale funziona ma sembra statico e banale: chi lo apre non ricorda niente del locale e il titolare non vede perché cambiare sito.

## Solution

Un sito con tre parole giganti, "Cocktail", "Vino", "Pinse". Scorrendo, il cocktail e il calice si riempiono dall'alto e la pinsa si compone. Si finisce nella sala, a tutto schermo, con l'invito a prenotare. Il menu ha lo stesso stile, più calmo: verde scuro e oro, una categoria alla volta. Prezzi e telefono sono sempre fermi e leggibili.

## User Stories

1. Da visitatore al telefono, voglio capire dalla prima schermata che è un posto per cocktail, vino e pinse ad Ariccia, senza scorrere.
2. Da visitatore, voglio vedere nella prima schermata giorni e orari, per sapere se è aperto.
3. Da visitatore, voglio vedere il drink che si riempie mentre scorro, avanti e indietro, al mio ritmo.
4. Da visitatore, voglio vedere nome e prezzo di ciò che è mostrato, per farmi un'idea dei costi.
5. Da visitatore, voglio sapere che l'immagine è illustrativa, per non aspettarmi un piatto identico.
6. Da visitatore con fretta, voglio aprire il menu o prenotare in ogni momento senza attraversare le animazioni.
7. Da visitatore, voglio vedere la sala, per capire l'atmosfera.
8. Da visitatore, voglio trovare la formula aperitivo con i prezzi.
9. Da visitatore, voglio orari, indirizzo e mappa nella stessa pagina.
10. Da chi organizza una festa, voglio chiedere informazioni con un tocco.
11. Da cliente, voglio scegliere una categoria del menu e vedere solo quella, senza una lista infinita.
12. Da cliente, voglio passare alla categoria successiva quando arrivo in fondo.
13. Da cliente, voglio mandare a un amico il link alle pinse, e che si apra sulle pinse.
14. Da cliente, voglio che "indietro" mi riporti alla categoria precedente.
15. Da cliente, voglio trovare una voce con la ricerca del browser anche se è in un'altra categoria.
16. Da cliente, voglio leggere bene i prezzi in un locale buio.
17. Da cliente con allergie, voglio vedere l'avviso allergeni in ogni categoria.
18. Da cliente, voglio prenotare chiamando, oppure con WhatsApp come ultima scelta.
19. Da persona sensibile al movimento, voglio un sito fermo ma completo.
20. Da persona che usa la tastiera o un lettore di schermo, voglio raggiungere e capire tutto.
21. Da visitatore con rete lenta, voglio vedere subito testo e pulsanti, anche se le immagini tardano.
22. Da titolare, voglio cambiare un prezzo in un solo posto.
23. Da titolare, voglio scegliere quali voci mettere in evidenza.

## Implementation Decisions

### Stile
- Colori: turchese (`#0f9a93` nelle scene, `#077572` dove ci sono testi, per il contrasto), oro (`#e7c273`, `#d9ac55`), panna (`#fdf6e6`), verde scuro (`#04302f`, `#0a4a47`), vino (`#4a0f1c`) per i testi sull'oro. Rosso solo nel logo.
- Caratteri: Federo per i titoli, Albert Sans per il testo. Nessun richiamo al divieto oltre al logo.
- Ogni scena copre la precedente con un arco, come la volta della sala.

### Home, nell'ordine
1. Scena Cocktail. Nella prima schermata: testata, parola, "Cocktail, vino e pinse ad Ariccia", giorni e orari.
2. Scena Vino.
3. Scena Pinse.
4. Sala a tutto schermo: "Accomodati" e "Prenota un tavolo".
5. Aperitivo con i prezzi, eventi, orari e dove siamo: fermi e leggibili.

Escono dalla home gli specchi con le foto dei drink e i due elenchi brevi: li sostituiscono le scene.

### Scene
- Una scena è una sequenza di 40 immagini trasparenti. La posizione dello scorrimento sceglie l'immagine; la sequenza finisce al 56% della scena (valore deciso con il prototipo), poi sale la scena seguente.
- Le immagini si scaricano solo quando la scena si avvicina. La prima arriva subito. Peso totale massimo 4 MB.
- Gli indirizzi delle immagini rispettano la sottocartella di GitHub Pages.
- Con "riduci movimento" si vede solo l'ultima immagine e la scena occupa una schermata.
- Senza JavaScript si vedono parola, nome, prezzo e l'immagine finale.
- Nel codice del sito restano solo le immagini. Il programma che le calcola resta sul ramo del prototipo.

### Menu
- Fondo verde scuro, titoli grandi oro, molto spazio.
- Una categoria alla volta, scelta dall'indice: striscia in alto su telefono, colonna su desktop. All'apertura si vede la prima categoria.
- L'indirizzo `/menu#pinse` apre le pinse. "Indietro" funziona. In fondo c'è il link alla categoria seguente.
- Le categorie nascoste restano trovabili dalla ricerca del browser, dove il browser lo consente. Senza JavaScript sono tutte visibili.
- Voci in evidenza provvisorie, in attesa del titolare: Negroni, Calice di Syrah, Mortadella pistacchio e stracciatella. Hanno l'immagine finale della loro scena e la scritta "Immagine illustrativa".
- L'evidenza è un dato della voce nel file del menu, letto sia dalla home sia dal menu.

### Prenotazione, privacy, 404, testata, piè di pagina
- Stessi contenuti e collegamenti di oggi, nuovo stile. Telefono prima, WhatsApp ultimo.
- La barra "Menu / Prenota / Chiama" su telefono resta sempre visibile in home e menu. "Menu" serve a uscire dalle scene in ogni momento (storia 6).

## Testing Decisions

- Un solo punto di prova: il sito già costruito, aperto in un browser vero. Si controlla ciò che vede chi lo visita, non come è scritto il codice.
- Uno script nel progetto, senza nuove dipendenze, usa il Chrome già installato e controlla a 375, 820 e 1440 px:
  - nessuno scorrimento orizzontale, nessun errore, nessuna immagine o link interno rotto;
  - le scene avanzano e tornano indietro con lo scorrimento;
  - con "riduci movimento" si vede l'immagine finale;
  - `/menu#pinse` mostra solo le pinse; il cambio di categoria e "indietro" funzionano;
  - i prezzi in home sono uguali a quelli del menu;
  - tutto funziona anche nella sottocartella di GitHub Pages.
- Lint e build come oggi. Oggi nel progetto non ci sono altri test.
- A mano: contrasto dei testi, tastiera, aspetto delle schermate.

## Out of Scope

Prenotazione con database, modulo eventi, recensioni, lingue straniere, video, suoni, pagina per ogni piatto, pannello per il titolare.

## Further Notes

- Dati ancora mancanti: ragione sociale, P. IVA, allergeni, dettagli privacy, foto e logo originali, voci in evidenza definitive, descrizione del Nero d'Avola, origine del Maker's Mark, testo di conferma della prenotazione.
- La foto della sala viene da un post segnato "Contenuti IA": va sostituita nel sito vero.
- Il prototipo resta sul ramo `prototipo-apertura` e non va pubblicato.
