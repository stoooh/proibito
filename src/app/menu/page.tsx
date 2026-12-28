import type { Metadata } from "next";
import { IndiceMenu } from "@/components/IndiceMenu";
import { Listino } from "@/components/Listino";
import { menu } from "@/data/menu";

export const metadata: Metadata = {
  title: "Menu e prezzi",
  description:
    "Il menu di Proibito ad Ariccia con i prezzi: aperitivo, pinse, fritti e taglieri, cocktail, spritz, gin, vini e birre alla spina.",
};

const categorie = menu.map(({ id, nome }) => ({ id, nome }));

export default function PaginaMenu() {
  return (
    <div className="bg-crema text-notte">
      <div className="mx-auto max-w-6xl px-5 pt-10 pb-16 md:pt-14 md:pb-24">
        <h1 className="text-[clamp(2.375rem,1.5rem+3.9vw,4rem)]">Menu</h1>
        <p className="mt-3 max-w-prose">
          Allergeni: [DA COMPLETARE]. Se hai allergie o intolleranze, chiedi al personale prima di ordinare.
        </p>

        <div className="mt-6 lg:grid lg:grid-cols-[15rem_1fr] lg:gap-12">
          {/* Telefono: striscia che scorre di lato. Desktop: colonna fissa a sinistra. */}
          <IndiceMenu categorie={categorie} />

          <div className="min-w-0">
            {menu.map((c) => (
              <section key={c.id} id={c.id} aria-labelledby={`titolo-${c.id}`} className="-scroll-mt-7 pt-10 lg:-scroll-mt-12 lg:pt-0 lg:pb-14">
                <h2 id={`titolo-${c.id}`} className="text-[clamp(1.875rem,1.4rem+2vw,2.75rem)]">
                  {c.nome}
                </h2>
                {c.nota && <p className="mt-2 max-w-prose">{c.nota}</p>}
                <div className="doppia-riga mt-4 text-ottone-scuro" />
                <Listino voci={c.voci} dueColonne />
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
