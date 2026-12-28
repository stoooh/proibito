import Image from "next/image";
import Link from "next/link";
import { Listino } from "@/components/Listino";
import { Specchio } from "@/components/Specchio";
import { indirizzoSito, linkWhatsapp, locale } from "@/data/locale";
import { menu, voce } from "@/data/menu";
import disaronno from "@/foto/disaronno-sour.webp";
import mojito from "@/foto/mojito.webp";
import passoa from "@/foto/passoa-spritz.webp";
import sala from "@/foto/sala.webp";
import specchi from "@/foto/specchi.webp";
import stBenoit from "@/foto/st-benoit.webp";
import tagliere from "@/foto/tagliere.webp";

// Cosa mostrare in home: categoria e nome esatto presi da src/data/menu.ts
const pinse = [
  voce("pinse", "Mortadella, pistacchio e stracciatella"),
  voce("pinse", "Fiori e alici"),
  voce("pinse", "Boscaiola"),
  voce("pinse", "Diavola"),
];
const calici = [
  voce("bianchi", "Calice di Bellone"),
  voce("rossi", "Calice di Syrah"),
  voce("bollicine", "Calice di prosecco"),
  voce("spina", "Agricola bionda 0,4 l"),
];
const aperitivo = menu.find((c) => c.id === "aperitivo")!;

const { orari, indirizzo, telefono } = locale;
const titolo = "text-[clamp(2rem,1.4rem+2.6vw,3.25rem)]";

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

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datiGoogle).replace(/</g, "\\u003c") }} />
      <section className="mx-auto grid max-w-6xl items-center gap-7 px-5 pb-14 md:grid-cols-2 md:gap-14 md:pt-6 md:pb-24">
        <div className="md:order-2">
          <Image
            src={sala}
            alt="La sala di Proibito: volta turchese, parete verde con specchi dorati e una lunga tavolata apparecchiata"
            preload
            className="luci aspect-square max-h-[calc(100svh-28rem)] min-h-48 w-full rounded-t-full object-cover object-bottom md:aspect-[1179/1280] md:max-h-none"
          />
        </div>
        <div>
          <h1 className="text-[clamp(2.375rem,1.5rem+3.9vw,4.5rem)]">Cocktail, vino e pinse ad Ariccia</h1>
          <p className="sali mt-4 text-lg text-salvia">
            {orari.giorni}
            <br />
            <span className="whitespace-nowrap">
              Dalle {orari.apre} alle {orari.chiude}
            </span>
            <br />
            <a href={locale.mappa} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-crema">
              {indirizzo.via}, {indirizzo.citta}
            </a>
          </p>
          <div className="sali mt-4 flex flex-wrap gap-3">
            <Link href="/prenota" className="pulsante pulsante-pieno hidden! md:inline-flex!">
              Prenota un tavolo
            </Link>
            <Link href="/menu" className="pulsante pulsante-vuoto w-full md:w-auto">
              Guarda il menu
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-crema text-notte">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:gap-16 md:py-24">
          <div>
            <h2 className={titolo}>L’aperitivo, dalle 18:00 alle 20:00</h2>
            <p className="mt-4 max-w-prose">Scegli cosa mangiare e cosa bere: il prezzo comprende entrambi.</p>
            <div className="doppia-riga disegna mt-8 text-ottone-scuro" />
            <Listino voci={aperitivo.voci} />
          </div>
          <Image
            src={tagliere}
            alt="Tagliere di legno con salumi, formaggi, mozzarelle, olive, bruschette e verdure grigliate"
            className="affiora aspect-[4/5] w-full object-cover"
          />
        </div>
      </section>

      <section className="mattoni">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-24">
          <h2 className={`${titolo} max-w-xl`}>Dal bancone</h2>
          <div className="mt-10 grid grid-cols-2 items-end gap-x-7 gap-y-12 md:grid-cols-4 md:gap-x-10">
            <Specchio foto={mojito} alt="Mojito con menta fresca e due cannucce" nome="Mojito" voce={voce("cocktail", "Mojito")} forma="aspect-[3/4] rounded-[50%]" />
            <Specchio foto={passoa} alt="Spritz arancione in calice, con menta e fetta d'arancia" nome="Passoã Spritz" voce={voce("spritz", "Passoã")} forma="aspect-[4/5]" />
            <Specchio foto={disaronno} alt="Disaronno sour con schiuma e una foglia di salvia" nome="Disaronno sour" voce={voce("cocktail", "Disaronno sour")} forma="aspect-[4/5]" />
            <Specchio foto={stBenoit} alt="Due calici di birra ambrata St. Benoit" nome="St. Benoit 0,3 l" voce={voce("spina", "St. Benoit Ambrée 0,3 l")} forma="aspect-[3/4] rounded-t-full" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <div className="grid gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className={titolo}>Pinse</h2>
            <div className="doppia-riga disegna mt-6 text-ottone" />
            <Listino voci={pinse} />
          </div>
          <div>
            <h2 className={titolo}>Al calice e alla spina</h2>
            <div className="doppia-riga disegna mt-6 text-ottone" />
            <Listino voci={calici} />
          </div>
        </div>
        <Link href="/menu" className="pulsante pulsante-vuoto mt-10 w-full md:w-auto">
          Tutto il menu con i prezzi
        </Link>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-16 md:grid-cols-[2fr_3fr] md:gap-16 md:pb-24">
        <Image
          src={specchi}
          alt="Angolo della sala con tavolo, sedie color cuoio e specchi con cornice dorata"
          className="cornice appeso aspect-[4/5] w-full object-cover"
        />
        <div>
          <h2 className={titolo}>Feste ed eventi privati</h2>
          <p className="mt-4 max-w-prose text-lg text-salvia">
            Compleanni, lauree e serate con gli amici. Scrivici la data e quante persone siete.
          </p>
          <a
            href={linkWhatsapp("Ciao! Vorrei organizzare un evento da Proibito. Data: … Persone: …")}
            className="pulsante pulsante-vuoto mt-6 w-full md:w-auto"
          >
            Chiedi su WhatsApp
          </a>
        </div>
      </section>

      <section id="dove" className="bg-petrolio">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-2 md:gap-16 md:py-20">
          <div>
            <h2 className={titolo}>Quando siamo aperti</h2>
            <p className="mt-4 text-lg">{orari.giorni}</p>
            <p className="font-titoli text-4xl text-ottone">
              {orari.apre}-{orari.chiude}
            </p>
            <p className="mt-1 text-salvia">{orari.chiusura}</p>
          </div>
          <div>
            <h2 className={titolo}>Dove siamo</h2>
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
