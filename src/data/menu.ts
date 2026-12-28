// Il menu completo. Per cambiare un prezzo modifica il numero dopo "prezzo".
// Fonte: menu online del locale (leggimenu.it), letto il 28/12/2026.
// Le descrizioni lunghe di gin, birre e vini sono state accorciate.

/** Le immagini disponibili per le voci in evidenza: public/scene/<nome>-0…39.webp */
export type Scena = "negroni" | "vino" | "pinsa";
/** evidenza: la voce va in home e in cima alla sua categoria, con quell'immagine. Una sola voce per immagine. */
export type Voce = { nome: string; prezzo: number; nota?: string; evidenza?: Scena };
export type Categoria = {
  id: string; // usato nell'indirizzo, es. /menu#pinse
  nome: string;
  nota?: string;
  voci: Voce[];
};

export const menu: Categoria[] = [
  {
    id: "promo",
    nome: "Promo cocktail",
    voci: [
      {
        nome: "3 cocktail a scelta",
        prezzo: 21,
        nota: "Tra gin tonic o lemon, vodka tonic, lemon o Red Bull, Americano, Negroni, Negroski, Negroni sbagliato, Cuba libre, whisky e cola, Boulevardier",
      },
    ],
  },
  {
    id: "aperitivo",
    nome: "Formule aperitivo",
    nota: "Dalle 18:00 alle 20:00",
    voci: [
      { nome: "Fritto mix + drink", prezzo: 12, nota: "Spritz, birra, calice di vino o prosecco" },
      { nome: "Tagliere misto + drink", prezzo: 15, nota: "Spritz, birra, calice di vino o prosecco" },
      { nome: "Fritto mix + cocktail", prezzo: 15, nota: "Un cocktail classico o signature" },
      { nome: "Tagliere misto + cocktail", prezzo: 18, nota: "Un cocktail classico o signature, con salumi e formaggi" },
    ],
  },
  {
    id: "fritti-taglieri",
    nome: "Fritti e taglieri",
    voci: [
      { nome: "Gran tagliere misto", prezzo: 18, nota: "Salumi e formaggi scelti, verdure grigliate e focaccia bianca. Consigliato per due" },
      { nome: "Fritti mix", prezzo: 8, nota: "Patatine crispers, bocconcini di Camembert, mini supplì, patatine dolci, pollo croccante, crocchetta di patate, bocconcini di alghe e anelli di cipolla. Consigliato per una persona" },
      { nome: "Patatine crispers", prezzo: 5, nota: "Taglio ondulato a V, con buccia e rivestimento croccante" },
      { nome: "Patatine americane fritte", prezzo: 5, nota: "Patate dolci" },
      { nome: "Bocconcini di Camembert", prezzo: 6, nota: "In panatura croccante" },
      { nome: "Filetti di pollo croccanti", prezzo: 6, nota: "In panatura croccante" },
      { nome: "Frittelle di alghe", prezzo: 5 },
      { nome: "Onion rings", prezzo: 5 },
      { nome: "Supplì", prezzo: 3.5, nota: "4 mini supplì" },
    ],
  },
  {
    id: "pinse",
    nome: "Pinse",
    voci: [
      { nome: "Pinsa bianca", prezzo: 5 },
      { nome: "Margherita", prezzo: 9 },
      { nome: "Napoli", prezzo: 10, nota: "Margherita con alici" },
      { nome: "Margherita bufala", prezzo: 11, nota: "Con mozzarella di latte di bufala" },
      { nome: "Diavola", prezzo: 10, nota: "Margherita con salame piccante" },
      { nome: "Diavola e stracciatella", prezzo: 12, nota: "Base rossa, mozzarella, spianata piccante, stracciatella di burrata a crudo" },
      { nome: "Vegetariana", prezzo: 10 },
      { nome: "Crostino classico", prezzo: 10, nota: "Mozzarella e prosciutto cotto" },
      { nome: "Cotto e scamorza", prezzo: 11, nota: "Mozzarella, scamorza affumicata e prosciutto cotto" },
      { nome: "Cotto e tartufo", prezzo: 11, nota: "Mozzarella, prosciutto cotto, salsa tartufata" },
      { nome: "Boscaiola", prezzo: 11, nota: "Base bianca o rossa, mozzarella, funghi, salsiccia" },
      { nome: "Tartufo, scamorza e mortadella", prezzo: 12, nota: "Mozzarella, scamorza affumicata, a crudo salsa tartufata e mortadella" },
      { nome: "Pomodori secchi", prezzo: 11, nota: "Mozzarella, a crudo pomodori secchi, stracciatella di burrata, rucola e tarallo sbriciolato" },
      { nome: "Mortadella, pistacchio e stracciatella", prezzo: 13, nota: "Mozzarella, a crudo mortadella, stracciatella di burrata, granella di pistacchio", evidenza: "pinsa" },
      { nome: "Crudo e bufala", prezzo: 12, nota: "Prosciutto crudo, mozzarella di bufala" },
      { nome: "Crudo e scamorza", prezzo: 11, nota: "Mozzarella, scamorza affumicata, prosciutto crudo fuori cottura" },
      { nome: "Fiori di zucca", prezzo: 10, nota: "Mozzarella e fiori di zucca" },
      { nome: "Fiori e stracciatella", prezzo: 12 },
      { nome: "Fiori e alici", prezzo: 11, nota: "Mozzarella, fiori di zucca, alici" },
      { nome: "Fiori, alici e stracciatella", prezzo: 13 },
      { nome: "Fiori, cotto e stracciatella", prezzo: 13, nota: "Mozzarella, fiori di zucca, prosciutto cotto, stracciatella a crudo" },
    ],
  },
  {
    id: "dolci",
    nome: "Dolci",
    voci: [
      { nome: "Tiramisù classico", prezzo: 5 },
      { nome: "Cheesecake", prezzo: 5 },
      { nome: "Tortino al cioccolato", prezzo: 5 },
      { nome: "Waffle", prezzo: 6, nota: "Con gelato alla crema e topping a scelta" },
    ],
  },
  {
    id: "spritz",
    nome: "I nostri spritz",
    voci: [
      { nome: "Aperol", prezzo: 7 },
      { nome: "Campari", prezzo: 7 },
      { nome: "Venturo", prezzo: 7, nota: "Rosmarino, camomilla blu, limone siciliano e sale marino di Trapani" },
      { nome: "Biancosarti", prezzo: 7 },
      { nome: "Cynar", prezzo: 7 },
      { nome: "Limoncello", prezzo: 7 },
      { nome: "Select", prezzo: 7, nota: "Per lo spritz veneziano, dolce e amaro" },
      { nome: "Lychee", prezzo: 7, nota: "Con liquore al lychee" },
      { nome: "Passoã", prezzo: 7, nota: "Con liquore al frutto della passione" },
      { nome: "Midori", prezzo: 7, nota: "Con liquore al melone" },
      { nome: "Hugo con St-Germain", prezzo: 8, nota: "Con liquore ai fiori di sambuco" },
    ],
  },
  {
    id: "cocktail",
    nome: "Cocktail classici e amari",
    voci: [
      { nome: "Hugo con St-Germain", prezzo: 8 },
      { nome: "Negroni", prezzo: 8, evidenza: "negroni" },
      { nome: "Negroski", prezzo: 8 },
      { nome: "Negroni sbagliato", prezzo: 8 },
      { nome: "Americano", prezzo: 8 },
      { nome: "Milano-Torino", prezzo: 8 },
      { nome: "Boulevardier", prezzo: 8 },
      { nome: "Caipiroska", prezzo: 8 },
      { nome: "Caipiroska passion fruit o fragola", prezzo: 9 },
      { nome: "Gin tonic", prezzo: 8 },
      { nome: "Gin fizz", prezzo: 8 },
      { nome: "Gin lemon", prezzo: 8 },
      { nome: "Vodka tonic", prezzo: 8 },
      { nome: "Vodka Red Bull", prezzo: 8 },
      { nome: "Vodka lemon", prezzo: 8 },
      { nome: "Whisky sour", prezzo: 9 },
      { nome: "Disaronno sour", prezzo: 9 },
      { nome: "Cuba libre", prezzo: 8 },
      { nome: "Daiquiri", prezzo: 8 },
      { nome: "Cosmopolitan", prezzo: 9 },
      { nome: "Manhattan", prezzo: 10 },
      { nome: "Moscow mule", prezzo: 8 },
      { nome: "Jägerbomb", prezzo: 6 },
      { nome: "Mojito", prezzo: 9 },
      { nome: "Martini cocktail", prezzo: 9 },
      { nome: "Vesper Martini", prezzo: 10 },
      { nome: "Aviation", prezzo: 9 },
      { nome: "Margarita", prezzo: 9 },
      { nome: "Sazerac", prezzo: 10 },
      { nome: "Shot", prezzo: 3 },
      { nome: "Amari e grappe", prezzo: 4, nota: "Amaro del Capo, Jägermeister, Cynar, Montenegro, Unicum, Genziana, Limoncello, Sambuca Molinari, grappa bianca morbida Franciacorta, grappa barricata Bocchino" },
      { nome: "Amaro Jefferson, Clandestino o Illegale", prezzo: 5 },
    ],
  },
  {
    id: "spina",
    nome: "Birre alla spina",
    voci: [
      { nome: "Goose Island IPA 0,3 l", prezzo: 5, nota: "5,9%. Ambrata, note di pompelmo e pesca, finale amaro" },
      { nome: "Goose Island IPA 0,5 l", prezzo: 7 },
      { nome: "St. Benoit Ambrée 0,3 l", prezzo: 5, nota: "5,9%. Note fruttate, liquirizia e caramello" },
      { nome: "St. Benoit Ambrée 0,5 l", prezzo: 7 },
      { nome: "Agricola bionda 0,3 l", prezzo: 5, nota: "5%. Lager chiara, amaro bilanciato" },
      { nome: "Agricola bionda 0,4 l", prezzo: 6 },
      { nome: "Agricola bionda 0,5 l", prezzo: 7 },
      { nome: "Boccale da 1 litro", prezzo: 13, nota: "A scelta tra le birre alla spina" },
    ],
  },
  {
    id: "gin",
    nome: "Gin",
    nota: "Serviti con tonica Schweppes a parte. Con tonica J. Gasco Mediterranea, 1 € in più",
    voci: [
      { nome: "Beefeater", prezzo: 9 },
      { nome: "Tanqueray", prezzo: 9, nota: "Classico London Dry" },
      { nome: "Bombay", prezzo: 9 },
      { nome: "Bulldog", prezzo: 9 },
      { nome: "Tanqueray N. 10", prezzo: 10 },
      { nome: "Sir Edmond", prezzo: 11, nota: "Infuso alla vaniglia Bourbon" },
      { nome: "Cubical Kiss", prezzo: 10, nota: "Ai frutti rossi" },
      { nome: "Elephant", prezzo: 12 },
      { nome: "Elephant cacao e arancia", prezzo: 12, nota: "Arance spagnole e fave di cacao tostate" },
      { nome: "Mare", prezzo: 10 },
      { nome: "Martin Miller's Summerful", prezzo: 10, nota: "Rosmarino e timo artico" },
      { nome: "Hendrick's", prezzo: 10 },
      { nome: "Malfy pompelmo rosa", prezzo: 9 },
      { nome: "Mirabeau", prezzo: 10, nota: "Rosa, lavanda, gelsomino e agrumi" },
      { nome: "Jin Jiji", prezzo: 10, nota: "India. Secco e leggermente speziato, con tè nero e coriandolo" },
      { nome: "Wild Garden", prezzo: 10, nota: "Biologico, 14 botaniche europee" },
      { nome: "The Illusionist", prezzo: 11, nota: "Con la tonica passa dall'azzurro al rosa" },
      { nome: "Caorunn", prezzo: 10, nota: "Scozia. Bacche di sorbo, mela ed erica" },
      { nome: "Nordés", prezzo: 10, nota: "Con uva Albariño" },
      { nome: "Monkey 47", prezzo: 12 },
      { nome: "Aqva di Gin Speziata", prezzo: 10, nota: "Galanga, fava tonka e pepe rosa" },
      { nome: "Aqva di Gin Floreale", prezzo: 10, nota: "Lavanda e boccioli di rosa" },
      { nome: "Scapegrace Black", prezzo: 11, nota: "Nuova Zelanda. Naturalmente nero, agrumato e speziato" },
      { nome: "Etsu Ocean Water", prezzo: 11 },
      { nome: "Arte", prezzo: 10 },
      { nome: "Amázzoni", prezzo: 10, nota: "Brasile. Pulito e speziato" },
      { nome: "Cross Keys Botanical", prezzo: 10, nota: "Camomilla, tiglio, rosmarino e ginepro" },
    ],
  },
  {
    id: "bottiglia",
    nome: "Birre in bottiglia",
    voci: [
      { nome: "Ichnusa non filtrata 33 cl", prezzo: 3.5 },
      { nome: "Gin tonic Tanqueray in lattina", prezzo: 5, nota: "6,5%" },
      { nome: "Pilsner Urquell 33 cl", prezzo: 4, nota: "Repubblica Ceca. Dorata, luppolata, note di miele e caramello" },
    ],
  },
  {
    id: "bianchi",
    nome: "Vini bianchi",
    voci: [
      { nome: "Calice di Bellone", prezzo: 5, nota: "Casa Divina Provvidenza, Lazio" },
      { nome: "Gewürztraminer", prezzo: 26, nota: "Cantine Isera, Trentino. Aromatico, note tropicali e di rosa" },
      { nome: "Pecorino", prezzo: 20, nota: "Cantina Tollo, Abruzzo. Agrumi e frutta tropicale" },
      { nome: "Moscato di Terracina secco Oppidum", prezzo: 25, nota: "Cantina Sant'Andrea. Albicocca, pesca e zagara" },
      { nome: "Cacchione", prezzo: 20, nota: "Casa Divina Provvidenza, Lazio. Vivace e sapido" },
      { nome: "Sicilia Bianco DOC Anthìlia", prezzo: 23, nota: "Donnafugata. Pera, pesca bianca e pompelmo" },
      { nome: "Grillo Talìa", prezzo: 23, nota: "Tenute Mokarta, Sicilia. Zagara, agrumi ed erbe aromatiche" },
    ],
  },
  {
    id: "rossi",
    nome: "Vini rossi",
    voci: [
      { nome: "Calice di Syrah", prezzo: 5, nota: "Casa Divina Provvidenza, Lazio", evidenza: "vino" },
      { nome: "Amarone della Valpolicella 2015", prezzo: 60, nota: "Veneto" },
      { nome: "Montepulciano d'Abruzzo", prezzo: 21, nota: "Cantina Tollo, Abruzzo. Biologico, fragoline e liquirizia" },
      { nome: "Rosso di Montalcino", prezzo: 29, nota: "Villa I Cipressi, Toscana. Ciliegie, lamponi e prugne mature" },
      { nome: "Cabernet Sauvignon Merum", prezzo: 20, nota: "Cantine Vannelli, Lazio. Frutti rossi maturi, morbido" },
      { nome: "Tufaliccio", prezzo: 26, nota: "Marco Carpineti, Lazio. Montepulciano e Cesanese" },
      { nome: "Syrah Ule", prezzo: 21, nota: "Federici, Lazio. Frutti di bosco, viola e pepe" },
      { nome: "Cesanese del Piglio Sapiens", prezzo: 25, nota: "Federici, Lazio. Consigliato dallo chef" },
      // Sul menu online ha la stessa descrizione del Rosso di Montalcino: da verificare.
      { nome: "Nero d'Avola", prezzo: 20, nota: "Nicosia, Sicilia" },
    ],
  },
  {
    id: "bollicine",
    nome: "Bollicine",
    voci: [
      { nome: "Flûte di prosecco", prezzo: 3 },
      { nome: "Calice di prosecco", prezzo: 5 },
      { nome: "Prosecco Cadoro Treviso extra dry", prezzo: 20, nota: "Frutta fresca e fiori bianchi" },
      { nome: "Berlucchi Cuvée Imperiale Brut", prezzo: 25, nota: "Franciacorta" },
      { nome: "Veuve Clicquot Brut", prezzo: 59, nota: "Champagne" },
    ],
  },
  {
    id: "rum",
    nome: "Rum",
    voci: [
      { nome: "Bacardi Carta Blanca", prezzo: 7, nota: "Porto Rico" },
      { nome: "Bacardi Carta Oro", prezzo: 7, nota: "Porto Rico" },
      { nome: "Kraken", prezzo: 7, nota: "Trinidad e Tobago" },
      { nome: "Secha de la Silva cacao e caffè", prezzo: 8, nota: "Guatemala" },
      { nome: "Bumbu", prezzo: 9, nota: "Barbados" },
      { nome: "Zacapa 23", prezzo: 9, nota: "Guatemala" },
      { nome: "Eminente", prezzo: 11, nota: "Cuba" },
    ],
  },
  {
    id: "whisky",
    nome: "Whisky",
    voci: [
      { nome: "Jim Beam", prezzo: 7, nota: "Kentucky" },
      { nome: "J&B", prezzo: 7, nota: "Scozia" },
      { nome: "Jameson", prezzo: 7, nota: "Irlanda" },
      { nome: "Jim Beam Honey", prezzo: 7, nota: "Aromatizzato al miele" },
      { nome: "Jack Daniel's Fire", prezzo: 7, nota: "Tennessee. Spezie e cannella" },
      { nome: "Talisker", prezzo: 8, nota: "Skye, Scozia" },
      // Il menu online indica "Tennessee", ma è un bourbon del Kentucky: origine da verificare.
      { nome: "Maker's Mark", prezzo: 8, nota: "Bourbon" },
      { nome: "Laphroaig 10", prezzo: 8, nota: "Scozia" },
      { nome: "Laphroaig Oak Selection", prezzo: 8 },
      { nome: "Bowmore 12 anni", prezzo: 9, nota: "Scozia" },
      { nome: "Lagavulin 8", prezzo: 10, nota: "Scozia" },
      { nome: "Caol Ila 12 anni", prezzo: 10, nota: "Scozia" },
      { nome: "Bruichladdich", prezzo: 11, nota: "Scozia" },
      { nome: "Kasei", prezzo: 8, nota: "Giappone" },
    ],
  },
  {
    id: "tequila",
    nome: "Tequila e mezcal",
    voci: [
      { nome: "Espolòn Blanco", prezzo: 7 },
      { nome: "Espolòn Reposado", prezzo: 7 },
      { nome: "Tequila Vecindad", prezzo: 8 },
      { nome: "Mezcal Benevá con gusano", prezzo: 7 },
      { nome: "Mezcal La Herencia de Sánchez", prezzo: 8 },
      { nome: "Mezcal Alipús San Baltazar", prezzo: 9 },
      { nome: "Mezcal Ilegal Reposado", prezzo: 11 },
    ],
  },
  {
    id: "analcolici",
    nome: "Analcolici e mocktail",
    voci: [
      { nome: "Virgin Hugo", prezzo: 5, nota: "Sciroppo ai fiori di sambuco, menta, acqua tonica" },
      { nome: "Virgin Colada", prezzo: 6, nota: "Succo di ananas, sciroppo e purea di cocco" },
      { nome: "Passion Orange", prezzo: 6, nota: "Succo di arancia, sciroppo passion fruit, Schweppes al pompelmo" },
      { nome: "Analcolico Special", prezzo: 6, nota: "Succo d'arancia, sciroppo di fragola, granatina, Schweppes al limone" },
      { nome: "Gin tonic Tanqueray 0% alcol", prezzo: 7 },
      { nome: "Gin Tanqueray 0% alcol, 0 zuccheri", prezzo: 6 },
    ],
  },
  {
    id: "bibite",
    nome: "Bibite e caffetteria",
    voci: [
      { nome: "Coca-Cola 33 cl", prezzo: 3.5, nota: "In vetro" },
      { nome: "Coca-Cola Zero 33 cl", prezzo: 3.5, nota: "In vetro" },
      { nome: "Fanta aranciata", prezzo: 3.5 },
      { nome: "Schweppes pompelmo rosa", prezzo: 3 },
      { nome: "Schweppes lemon, tonic o ginger beer", prezzo: 3 },
      { nome: "Crodino XL", prezzo: 3 },
      { nome: "Tè o tisana", prezzo: 5, nota: "Con biscottini" },
      { nome: "Caffè", prezzo: 1.5 },
      { nome: "Caffè corretto", prezzo: 2 },
      { nome: "Acqua frizzante microfiltrata", prezzo: 2.5 },
      { nome: "Acqua liscia microfiltrata", prezzo: 2.5 },
    ],
  },
];

/** La voce in evidenza per una scena e la sua categoria. Se manca, la build si ferma con questo messaggio. */
export function inEvidenza(scena: Scena) {
  for (const categoria of menu) {
    const voce = categoria.voci.find((v) => v.evidenza === scena);
    if (voce) return { voce, categoria };
  }
  throw new Error(`Nessuna voce del menu ha evidenza: "${scena}"`);
}

/** Cartella delle immagini, valida anche nella sottocartella di GitHub Pages. */
export const cartellaScene = `${process.env.BASE_PATH || ""}/scene`;

/** 8 → "8 €", 3.5 → "3,50 €" */
export const euro = (n: number) =>
  `${n.toLocaleString("it-IT", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 })}\u00a0€`;
