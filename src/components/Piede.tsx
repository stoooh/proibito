import Link from "next/link";
import { locale } from "@/data/locale";
import { Logo } from "./Logo";

export function Piede() {
  return (
    <footer className="mx-auto max-w-6xl px-5 py-12 text-salvia">
      <Logo className="h-10 w-auto text-crema" />
      <p className="mt-3">Vineria, pub e cocktail bar</p>
      <p className="mt-6 text-sm">
        Ragione sociale: {locale.ragioneSociale}
        <br />
        P. IVA: {locale.partitaIva}
      </p>
      <ul className="mt-2 flex flex-wrap gap-x-6 text-sm">
        <li>
          <Link href="/privacy" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-crema">
            Privacy
          </Link>
        </li>
        <li>
          <a href={locale.instagram} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-crema">
            Instagram
          </a>
        </li>
      </ul>
      {locale.bozza && <p className="mt-4 text-sm">Bozza dimostrativa, non è il sito ufficiale del locale.</p>}
    </footer>
  );
}
