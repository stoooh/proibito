// Le immagini della home, in public/scene/ (come rifarle: blender/LEGGIMI.md):
//   <nome>-0.webp … <nome>-39.webp   si riempie scorrendo
//   <nome>-gira-<n>.webp             si muove trascinando (la posizione di partenza è la 39)
//   <nome>-grande.webp               l'immagine finale, più nitida, quando è ferma

/** Numero dell'ultima immagine, quella completa. */
export const ULTIMA = 39;

/** Misure di ogni immagine. */
export const LARGHEZZA = 800;
export const ALTEZZA = 1200;

/** Trascinando: "giro" fa un giro completo in 36 immagini, "inclina" va da tutto a sinistra (0) a tutto a destra (16). */
export const scene = {
  negroni: { gesto: "giro" },
  vino: { gesto: "inclina" },
  pinsa: { gesto: "giro" },
} as const;
export type NomeScena = keyof typeof scene;
export type Gesto = (typeof scene)[NomeScena]["gesto"];

/** Cartella delle immagini, valida anche nella sottocartella di GitHub Pages. Solo per il codice che gira in build: nel browser BASE_PATH non esiste. */
export const cartellaScene = `${process.env.BASE_PATH || ""}/scene`;
