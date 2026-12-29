import Image from "next/image";
import Link from "next/link";
import { preload } from "react-dom";
import { Listino } from "@/components/Listino";
import { Scena } from "@/components/Scena";
import { indirizzoSito, linkWhatsapp, locale } from "@/data/locale";
import { euro, inEvidenza, menu } from "@/data/menu";
import { cartellaScene, scene, type NomeScena } from "@/data/scene";
import sala from "@/foto/sala.webp";
import specchi from "@/foto/specchi.webp";
import tagliere from "@/foto/tagliere.webp";

const aperitivo = menu.find((c) => c.id === "aperitivo")!;

const { orari, indirizzo, telefono } = locale;

// Dati strutturati per Google: tipo di locale, indirizzo, orari.
const datiGoogle = {
  "@context": "https://schema.org",
  "@type": "BarOrPub",
  name: locale.nome,
  description: locale.descrizione,
  url: indirizzoSito,
  image: `${indirizzoSito}/opengraph-image.jpg`,
  telephone: telefono.link.replace("tel:", ""),
  email: locale.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: indirizzo.via,
    postalCode: indirizzo.cap,
    addressLocality: indirizzo.citta,
    addressRegion: indirizzo.provincia,
    addressCountry: "IT",
  },
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: orari.giorniSchema,
    opens: orari.apre,
    closes: orari.chiude,
  },
  hasMenu: `${indirizzoSito}/menu`,
  sameAs: [locale.instagram],
};

const manifesto: { nome: NomeScena; parola: string; colori: string; invito: string }[] = [
  { nome: "negroni", parola: "Cocktail", colori: "scena-turchese text-crema", invito: "Trascina per girarlo" },
  { nome: "vino", parola: "Vino", colori: "scena-oro chiaro text-vino", invito: "Trascina per inclinarlo" },
  { nome: "pinsa", parola: "Pinse", colori: "scena-panna chiaro text-petrolio", invito: "Trascina per girarla" },
];

export default function Home() {
  preload(`${cartellaScene}/negroni-0.webp`, { as: "image" });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datiGoogle).replace(/</g, "\\u003c") }} />

      {manifesto.map(({ nome, parola, colori, invito }, i) => {
        const { voce, categoria } = inEvidenza(nome);
        return (
          <Scena key={nome} id={nome} cartella={cartellaScene} gesto={scene[nome].gesto} className={colori}>
            {i === 0 && (
              <div className="presentazione">
                <h1 className="font-testo! font-semibold!">Cocktail, vino e pinse ad Ariccia</h1>
                <p>
                  {orari.giorni}, {orari.apre}-{orari.chiude}
                </p>
              </div>
            )}
            {i === 0 ? <p className="parola">{parola}</p> : <h2 className="parola">{parola}</h2>}
            <div data-voce className="scena-voce">
              <p className="flex items-baseline gap-3 md:block">
                <span className="font-semibold md:text-xl">{voce.nome}</span>{" "}
                <span className="shrink-0 font-titoli text-3xl leading-[1.1] md:block md:text-[4rem]">{euro(voce.prezzo)}</span>
              </p>
              <p className="flex flex-wrap items-center gap-x-4">
                <Link href={`/menu#${categoria.id}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
                  Vedi {categoria.nome}
                </Link>
                <span className="text-xs">Immagine illustrativa</span>
              </p>
            </div>
            <p className="invito" aria-hidden="true">
              {invito}
            </p>
          </Scena>
        );
      })}

      <section className="sala">
        <Image
          src={sala}
          alt="La sala di Proibito: volta turchese, parete verde con specchi dorati e una lunga tavolata apparecchiata"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="relative w-full bg-linear-to-t from-notte to-transparent px-5 pt-40 pb-32 text-center md:pb-20">
          <h2 className="parola text-[clamp(3.5rem,11vw,9rem)]">Accomodati</h2>
          <Link href="/prenota" className="pulsante pulsante-pieno mt-6">
            Prenota un tavolo
          </Link>
        </div>
      </section>

      <section className="chiaro bg-crema text-petrolio">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-2 md:gap-16 md:py-28">
          <div>
            <h2 className="titolo text-turchese">L’aperitivo, dalle 18:00 alle 20:00</h2>
            <p className="mt-4 max-w-prose text-lg">Scegli cosa mangiare e cosa bere: il prezzo comprende entrambi.</p>
            <div className="doppia-riga mt-8 text-turchese" />
            <Listino voci={aperitivo.voci} />
          </div>
          <Image
            src={tagliere}
            alt="Tagliere di legno con salumi, formaggi, mozzarelle, olive, bruschette e verdure grigliate"
            className="affiora aspect-[4/5] w-full rounded-t-full object-cover"
          />
        </div>
      </section>

      <section className="bg-oro chiaro text-vino">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-[2fr_3fr] md:gap-16 md:py-28">
          <Image
            src={specchi}
            alt="Angolo della sala con tavolo, sedie color cuoio e specchi con cornice dorata"
            className="affiora aspect-[4/5] w-full rounded-t-full object-cover"
          />
          <div>
            <h2 className="titolo">Feste ed eventi privati</h2>
            <p className="mt-4 max-w-prose text-lg">Compleanni, lauree e serate con gli amici. Scrivici la data e quante persone siete.</p>
            <a
              href={linkWhatsapp("Ciao! Vorrei organizzare un evento da Proibito. Data: … Persone: …")}
              className="pulsante mt-6 w-full bg-vino text-crema md:w-auto"
            >
              Chiedi su WhatsApp
            </a>
          </div>
        </div>
      </section>

      <section id="dove" className="bg-turchese">
        <div className="mx-auto grid max-w-6xl gap-14 px-5 py-20 md:grid-cols-2 md:gap-16 md:py-28">
          <div>
            <h2 className="titolo">Quando siamo aperti</h2>
            <p className="mt-4 text-lg">{orari.giorni}</p>
            <p className="font-titoli text-6xl text-oro">
              {orari.apre}-{orari.chiude}
            </p>
            <p className="mt-2">{orari.chiusura}</p>
          </div>
          <div>
            <h2 className="titolo">Dove siamo</h2>
            <address className="mt-4 text-lg not-italic">
              {indirizzo.via}
              <br />
              {indirizzo.cap} {indirizzo.citta} ({indirizzo.provincia})
            </address>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={locale.mappa} className="pulsante pulsante-vuoto">
                Apri in Google Maps
              </a>
              <a href={telefono.link} className="pulsante pulsante-vuoto">
                Chiama {telefono.testo}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
