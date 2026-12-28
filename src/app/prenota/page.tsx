import type { Metadata } from "next";
import { linkWhatsapp, locale } from "@/data/locale";

export const metadata: Metadata = {
  title: "Prenota un tavolo",
  description: "Prenota un tavolo da Proibito, in Via Flora 6 ad Ariccia: chiama o scrivi su WhatsApp.",
};

const { orari, telefono, whatsapp } = locale;

// Quando ci sarà il database, il modulo di prenotazione va qui, sopra "Chiamaci".
export default function Prenota() {
  return (
    <div data-senza-barra className="bg-turchese">
      <div className="mx-auto max-w-6xl px-5 pt-14 pb-20 md:pt-24 md:pb-32">
        <h1 className="titolo-pagina">Prenota un tavolo</h1>
        <p className="mt-6 max-w-prose text-lg">
          Tieni pronti giorno, ora, numero di persone e un nome. {orari.giorni} siamo aperti dalle {orari.apre} alle{" "}
          {orari.chiude}.
        </p>

        <div className="doppia-riga mt-10 text-oro" />
        <div className="grid gap-12 pt-10 md:grid-cols-2 md:gap-16">
          <section>
            <h2 className="titolo">Chiamaci</h2>
            <p className="mt-3 max-w-prose">Il modo più diretto per sapere se c’è posto.</p>
            <a href={telefono.link} className="pulsante pulsante-pieno mt-6 w-full text-xl md:w-auto">
              Chiama {telefono.testo}
            </a>
          </section>
          <section>
            <h2 className="titolo">Oppure scrivici</h2>
            <p className="mt-3 max-w-prose">
              Il messaggio è già impostato, completa i puntini. Il tavolo è prenotato solo quando ricevi la conferma.
            </p>
            <a
              href={linkWhatsapp("Ciao! Vorrei prenotare un tavolo da Proibito.\nGiorno: …\nOra: …\nPersone: …\nNome: …")}
              className="pulsante pulsante-vuoto mt-6 w-full md:w-auto"
            >
              WhatsApp {whatsapp.testo}
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}
