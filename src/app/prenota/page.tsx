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
    <div data-senza-barra className="mx-auto max-w-6xl px-5 pt-10 pb-16 md:pt-14 md:pb-24">
      <h1 className="text-[clamp(2.375rem,1.5rem+3.9vw,4rem)]">Prenota un tavolo</h1>
      <p className="mt-4 max-w-prose text-lg text-salvia">
        Tieni pronti giorno, ora, numero di persone e un nome. {orari.giorni} siamo aperti dalle {orari.apre} alle{" "}
        {orari.chiude}.
      </p>

      <div className="doppia-riga mt-10 text-ottone" />
      <div className="grid gap-12 pt-10 md:grid-cols-2 md:gap-16">
        <section>
          <h2 className="text-3xl">Chiamaci</h2>
          <p className="mt-3 max-w-prose text-salvia">Il modo più diretto per sapere se c’è posto.</p>
          <a href={telefono.link} className="pulsante pulsante-pieno mt-6 w-full text-xl md:w-auto">
            Chiama {telefono.testo}
          </a>
        </section>
        <section>
          <h2 className="text-3xl">Oppure scrivici</h2>
          <p className="mt-3 max-w-prose text-salvia">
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
  );
}
