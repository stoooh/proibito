import Link from "next/link";
import { locale } from "@/data/locale";

/** Barra fissa in basso, solo su telefono. */
export function BarraAzioni() {
  return (
    <nav
      aria-label="Menu, prenota o chiama"
      className="fixed inset-x-0 bottom-0 z-20 flex gap-2 border-t border-oro/40 bg-notte px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <Link href="/menu" className="pulsante pulsante-vuoto px-5!">
        Menu
      </Link>
      <Link href="/prenota" className="pulsante pulsante-pieno flex-1 px-3!">
        Prenota
      </Link>
      <a href={locale.telefono.link} className="pulsante pulsante-vuoto px-5!">
        Chiama
      </a>
    </nav>
  );
}
