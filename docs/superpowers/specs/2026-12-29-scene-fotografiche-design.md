# Proibito: scene fotografiche

Sostituisce le scene della home descritte in `2026-12-28-manifesto-design.md`. Tutto il resto di quel documento resta valido.

## Problem Statement

Le immagini delle scene si riconoscono come disegnate al computer. Il titolare deve vedere qualcosa che sembra vero, e deve poterlo muovere con il dito.

## Solution

Le stesse tre scene, "Cocktail", "Vino" e "Pinse", con immagini che sembrano fotografie da studio. Scorrendo, il bicchiere si riempie, il calice si riempie, la pinsa si compone. A scena completa si trascina: il Negroni e la pinsa girano, il calice si inclina e il vino resta in piano.

## User Stories

1. Da visitatore, voglio che drink e pinsa sembrino veri, per averne voglia.
2. Da visitatore, voglio vedere il drink che si riempie mentre scorro, avanti e indietro.
3. Da visitatore al telefono, voglio girare il drink con il dito senza che la pagina scappi, e scorrere la pagina senza che il drink mi blocchi.
4. Da visitatore, voglio che il drink torni a posto da solo quando lo lascio.
5. Da visitatore, voglio che nome, prezzo e orari non coprano mai il drink.
6. Da visitatore con rete lenta o con il risparmio dati, voglio scaricare solo ciò che guardo.
7. Da persona sensibile al movimento, voglio vedere l'immagine finale ferma.
8. Da visitatore senza JavaScript, voglio vedere immagine finale, nome e prezzo.
9. Da visitatore, voglio sapere che le immagini sono illustrative.

## Approaches

- **3D dal vivo con Three.js**: provato (ramo `prototipo-three`), si gira liberamente ma non sembra vero. Scartato dal titolare del progetto: "il realismo al 100%, deve essere VERO".
- **Riprese vere**: il massimo del realismo, ma servono una giornata di riprese nel locale. Resta la strada consigliata dopo l'approvazione del titolare.
- **Immagini calcolate con Blender**: scelto. Realismo da fotografia, nessun peso per il telefono di chi visita.

## Implementation Decisions

- Ogni scena ha 40 immagini per il riempimento e una serie per il gesto: 36 posizioni di giro per Negroni e pinsa, 17 inclinazioni per il calice. In più, un'immagine finale grande, mostrata quando la scena è ferma.
- Le immagini sono opache e comprendono il fondale, così ombre, riflessi e rifrazioni sono quelli veri. Il sito allunga i bordi del fondale fino ai lati dello schermo: una sola serie vale per telefono e computer.
- Telefono: drink al centro, testo sotto, sul piano del tavolo. Schermo largo: testo a sinistra, drink a destra.
- La presentazione (che cosa è il locale, giorni e orari) sta nella prima schermata e lascia il posto a nome e prezzo.
- Le immagini del gesto e quella grande si scaricano solo quando la scena sta per completarsi; quelle del gesto no, se è attivo il risparmio dati: in quel caso non compare nemmeno l'invito a trascinare.
- Con "riduci movimento" niente gesto e niente riempimento.
- Three.js non serve più e non entra nel sito.
- Peso massimo: 4 MB per le immagini che scorrono, 9 MB in tutto. Una visita normale ne scarica solo una parte.
- I programmi di Blender stanno nel progetto, i fotogrammi originali no.

## Testing Decisions

Stesso punto di prova di prima: il sito costruito, aperto in Chrome dallo script di controllo. In più: trascinando di lato, con il mouse e con il dito, il drink si muove e la pagina resta ferma, con il dito in verticale la pagina scorre, lasciandolo torna a posto, nome, prezzo e link si toccano anche su telefoni bassi e girati di lato, ci sono tutte le immagini, il peso è nei limiti.

## Out of Scope

Riprese vere, altri drink, suoni, giro libero in tutte le direzioni.

## Further Notes

- Da provare su un telefono vero, su Safari e su Firefox.
- La pubblicazione aspetta l'approvazione: il sito online resta quello precedente.
