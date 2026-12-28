import Link from "next/link";
import { locale } from "@/data/locale";

/** Barra fissa in basso, solo su telefono. */
export function BarraAzioni() {
  return (
    <nav
      aria-label="Prenota o chiama"
      className="fixed inset-x-0 bottom-0 z-20 flex gap-3 border-t border-ottone/40 bg-notte px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <Link href="/prenota" className="pulsante pulsante-pieno flex-1 px-3!">
        Prenota un tavolo
      </Link>
      <a href={locale.telefono.link} className="pulsante pulsante-vuoto">
        Chiama
      </a>
    </nav>
  );
}
