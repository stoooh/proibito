import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Pagina non trovata" };

export default function NonTrovata() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-20 md:py-32">
      <h1 className="text-[clamp(2.375rem,1.5rem+3.9vw,4rem)]">Questa pagina non c’è</h1>
      <p className="mt-4 text-lg text-salvia">Il link è sbagliato o la pagina è stata spostata.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/menu" className="pulsante pulsante-pieno">
          Guarda il menu
        </Link>
        <Link href="/" className="pulsante pulsante-vuoto">
          Torna alla home
        </Link>
      </div>
    </div>
  );
}
