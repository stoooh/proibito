# Proibito, sito vetrina

Mockup del nuovo sito di Proibito, cocktail bar e vineria ad Ariccia. Next.js, TypeScript e Tailwind CSS, esportato come sito statico.

## Avviarlo sul tuo computer

Serve Node.js 24 (o almeno 20.9).

```bash
npm install
npm run dev
```

Apri http://localhost:3000. Le modifiche ai file si vedono subito.

## Cambiare i contenuti

| Cosa | Dove |
|---|---|
| Piatti, drink, prezzi | `src/data/menu.ts` |
| Orari, indirizzo, telefono, WhatsApp, P. IVA | `src/data/locale.ts` |
| Voci in evidenza (home e menu) | `evidenza` nella riga della voce, in `src/data/menu.ts` |
| Testo della privacy | `src/app/privacy/page.tsx` |
| Immagini delle scene della home | `public/scene/` (si creano con `blender/`) |
| Foto | `src/foto/`, stesso nome del file che sostituisci |
| Colori | in cima a `src/app/globals.css` |

### Aggiornare il menu

Ogni voce è una riga. Il prezzo è un numero, con il punto per i decimali; `nota` è facoltativa.

```ts
{ nome: "Boscaiola", prezzo: 11, nota: "Mozzarella, funghi, salsiccia" },
```

- **Cambiare un prezzo:** modifica il numero. Home e menu si aggiornano insieme.
- **Aggiungere:** copia una riga e cambiala.
- **Togliere:** cancella la riga.

### Voci in evidenza

Tre voci compaiono grandi in home e in cima alla loro categoria. Le riconosci da `evidenza`:

```ts
{ nome: "Negroni", prezzo: 8, evidenza: "negroni" },
```

I valori sono tre, uno per immagine: `"negroni"`, `"vino"`, `"pinsa"`. Per cambiare voce sposta `evidenza` su un'altra riga, scegliendone una che somigli all'immagine. Se una delle tre manca, la build si ferma e dice quale.

Gli orari dell'aperitivo compaiono anche nel titolo della home (`src/app/page.tsx`) e nella descrizione in `locale.ts`.

### Foto

Il sito è statico, quindi le foto non vengono ridimensionate da sole. Le immagini delle scene (`public/scene/`) sono calcolate con Blender, non sono foto del locale: per questo hanno la scritta "Immagine illustrativa". Come rifarle è scritto in `blender/LEGGIMI.md`.

Per le foto usa file WebP larghi circa 1200 px, sotto i 200 KB.

## Controllare prima di pubblicare

```bash
npm run lint
npm run build
npm run controlla
```

`controlla` apre il sito finito in Chrome, a 375, 820 e 1440 px, e prova scorrimento, animazioni, trascinamento, link, prezzi e menu. Serve Google Chrome installato. Le schermate finiscono in `controllo/`.

La build crea la cartella `out/`, che contiene il sito finito.

## Pubblicare

Ogni push sul ramo `main` pubblica da solo su GitHub Pages (`.github/workflows/pages.yml`). Lo stato si vede nella scheda "Actions" del repository.

La prima volta: Settings, Pages, Source, "GitHub Actions".

`.env.example` elenca i valori che dipendono dall'indirizzo del sito. Su GitHub arrivano da soli; in locale non servono.

## Dal mockup al sito vero

1. Completa tutti i `[DA COMPLETARE]` (`grep -rn "DA COMPLETARE" src`).
2. Fai verificare la pagina privacy.
3. Sostituisci foto e logo con gli originali del locale. `sala.webp` viene da un post segnato "Contenuti IA".
4. In `src/data/locale.ts` metti `bozza: false`: il sito diventa visibile ai motori di ricerca e sparisce la scritta "Bozza".

Le prenotazioni con database andranno in `src/app/prenota/page.tsx`. GitHub Pages ospita solo file statici, quindi serviranno un servizio esterno o un altro hosting.
