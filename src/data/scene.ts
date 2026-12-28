// Le immagini che si riempiono scorrendo: public/scene/<nome>-0.webp … <nome>-39.webp

/** Numero dell'ultima immagine, quella completa. */
export const ULTIMA = 39;

export const scene = {
  negroni: { larghezza: 540, altezza: 810 },
  vino: { larghezza: 540, altezza: 810 },
  pinsa: { larghezza: 640, altezza: 640 },
};
export type NomeScena = keyof typeof scene;

/** Cartella delle immagini, valida anche nella sottocartella di GitHub Pages. Solo per il codice che gira in build: nel browser BASE_PATH non esiste. */
export const cartellaScene = `${process.env.BASE_PATH || ""}/scene`;
