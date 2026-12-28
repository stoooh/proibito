import Link from "next/link";
import { Logo } from "./Logo";

export function Testata() {
  return (
    <header>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" aria-label="Proibito, pagina iniziale" className="py-1">
          <Logo className="h-9 w-auto md:h-11" />
        </Link>
        <nav aria-label="Principale" className="flex items-center gap-2 md:gap-4">
          <Link href="/menu" className="-mr-3 flex min-h-11 md:mr-0 items-center px-3 font-semibold underline-offset-4 hover:underline">
            Menu
          </Link>
          <Link href="/#dove" className="hidden min-h-11 items-center px-3 font-semibold underline-offset-4 hover:underline md:flex">
            Dove siamo
          </Link>
          <Link href="/prenota" className="pulsante pulsante-pieno hidden! md:inline-flex!">
            Prenota un tavolo
          </Link>
        </nav>
      </div>
    </header>
  );
}
