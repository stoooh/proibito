import type { Metadata } from "next";
import { locale } from "@/data/locale";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Informativa sulla privacy del sito di Proibito, Ariccia.",
};

const h2 = "mt-10 text-2xl";
const p = "mt-3 text-salvia";

export default function Privacy() {
  return (
    <article className="mx-auto max-w-6xl px-5 pt-10 pb-16 md:pt-14 md:pb-24">
      <div className="max-w-prose">
        <h1 className="text-[clamp(2.375rem,1.5rem+3.9vw,4rem)]">Privacy</h1>
        <p className="mt-6 border border-ottone p-4">
          Bozza da far verificare a un professionista prima di pubblicare il sito definitivo.
        </p>

        <h2 className={h2}>Chi tratta i dati</h2>
        <p className={p}>
          Titolare del trattamento: {locale.ragioneSociale}, P. IVA {locale.partitaIva}, {locale.indirizzo.via},{" "}
          {locale.indirizzo.cap} {locale.indirizzo.citta} ({locale.indirizzo.provincia}). Email:{" "}
          <a href={`mailto:${locale.email}`} className="text-crema underline underline-offset-4">
            {locale.email}
          </a>
        </p>

        <h2 className={h2}>Cookie e statistiche</h2>
        <p className={p}>Questo sito non usa cookie, strumenti di statistica o pubblicità, e non ha moduli da compilare.</p>

        <h2 className={h2}>Dati tecnici di navigazione</h2>
        <p className={p}>
          Il sito è ospitato su GitHub Pages. Per motivi di sicurezza GitHub registra l’indirizzo IP di chi lo visita,
          secondo la propria informativa. Base giuridica e trasferimento dei dati fuori dall’Unione europea: [DA
          COMPLETARE]
        </p>

        <h2 className={h2}>Se ci chiami o ci scrivi</h2>
        <p className={p}>
          Usiamo il nome, il numero e le informazioni che ci dai per rispondere e gestire la prenotazione. I messaggi su
          WhatsApp passano anche da quel servizio, che ha una propria informativa. Per quanto tempo li conserviamo: [DA
          COMPLETARE]
        </p>

        <h2 className={h2}>Link ad altri siti</h2>
        <p className={p}>
          I link a Google Maps, Instagram e WhatsApp aprono servizi esterni solo se li tocchi. Da quel momento vale la
          loro informativa.
        </p>

        <h2 className={h2}>I tuoi diritti</h2>
        <p className={p}>
          Puoi chiedere di vedere, correggere o cancellare i tuoi dati, limitarne l’uso o opporti, scrivendo
          all’indirizzo email qui sopra. Puoi anche presentare un reclamo al Garante per la protezione dei dati
          personali.
        </p>

        <p className={`${p} text-sm`}>Ultimo aggiornamento: [DA COMPLETARE]</p>
      </div>
    </article>
  );
}
