// Contatti, orari e dati legali: modifica qui, la grafica si aggiorna da sola.

export const locale = {
  // true = mockup nascosto ai motori di ricerca. Metti false per il sito vero.
  bozza: true,

  nome: "Proibito",
  descrizione:
    "Cocktail bar, vineria e pub ad Ariccia. Aperitivo dalle 18:00 alle 20:00, cocktail, vini, birre alla spina e pinse.",

  indirizzo: { via: "Via Flora 6", cap: "00072", citta: "Ariccia", provincia: "RM" },
  mappa: "https://www.google.com/maps/search/?api=1&query=Proibito%2C+Via+Flora+6%2C+00072+Ariccia+RM",

  telefono: { testo: "06 8897 7663", link: "tel:+390688977663" },
  whatsapp: { testo: "392 578 4293", numero: "393925784293" },
  email: "proibito.ariccia@gmail.com",
  instagram: "https://www.instagram.com/proibito_ariccia/",

  orari: {
    giorni: "Dal mercoledì alla domenica",
    chiusura: "Lunedì e martedì chiuso",
    apre: "18:00",
    chiude: "01:00",
    // Nomi in inglese richiesti da schema.org (dati per Google)
    giorniSchema: ["Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  },

  ragioneSociale: "[DA COMPLETARE]",
  partitaIva: "[DA COMPLETARE]",
};

/** Link WhatsApp con un messaggio già scritto. */
export const linkWhatsapp = (messaggio: string) =>
  `https://wa.me/${locale.whatsapp.numero}?text=${encodeURIComponent(messaggio)}`;

/** Indirizzo completo del sito, dai valori in .env.local (vedi .env.example). */
export const indirizzoSito = `${process.env.SITE_URL || "http://localhost:3000"}${process.env.BASE_PATH || ""}`;
