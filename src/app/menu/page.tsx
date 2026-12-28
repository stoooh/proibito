import type { Metadata } from "next";
import Image from "next/image";
import { IndiceMenu } from "@/components/IndiceMenu";
import { Listino } from "@/components/Listino";
import { euro, menu, type Voce } from "@/data/menu";
import { cartellaScene, scene, ULTIMA, type NomeScena } from "@/data/scene";

export const metadata: Metadata = {
  title: "Menu e prezzi",
  description:
    "Il menu di Proibito ad Ariccia con i prezzi: aperitivo, pinse, fritti e taglieri, cocktail, spritz, gin, vini e birre alla spina.",
};

const categorie = menu.map(({ id, nome }) => ({ id, nome }));

function InEvidenza({ voce, scena }: { voce: Voce; scena: NomeScena }) {
  const { larghezza, altezza } = scene[scena];
  const verticale = altezza > larghezza;
  return (
    <div className={`grid items-center gap-5 border-b border-crema/25 py-8 md:grid-cols-[2fr_3fr] md:gap-10 ${verticale ? "grid-cols-[2fr_3fr]" : ""}`}>
      <Image
        src={`${cartellaScene}/${scena}-${ULTIMA}.webp`}
        alt=""
        width={larghezza}
        height={altezza}
        className={`mx-auto max-h-80 ${verticale ? "object-contain" : "aspect-[8/5] object-cover"}`}
      />
      <div>
        <h3 className="text-[clamp(1.625rem,1.2rem+2vw,2.75rem)]">{voce.nome}</h3>
        {voce.nota && <p className="mt-2">{voce.nota}</p>}
        <p className="mt-3 font-titoli text-5xl text-oro">{euro(voce.prezzo)}</p>
        <p className="mt-2 text-sm text-salvia">Immagine illustrativa</p>
      </div>
    </div>
  );
}

export default function PaginaMenu() {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-10 pb-20 md:pt-16 md:pb-28">
      <h1 className="text-2xl">Menu</h1>
      <div className="mt-4 lg:grid lg:grid-cols-[14rem_1fr] lg:gap-16">
        {/* Telefono: striscia che scorre di lato. Desktop: colonna fissa a sinistra. */}
        <IndiceMenu categorie={categorie} />

        <div id="categorie" className="min-w-0 pt-8 lg:pt-0">
          <p className="max-w-prose text-salvia">
            Allergeni: [DA COMPLETARE]. Se hai allergie o intolleranze, chiedi al personale prima di ordinare.
          </p>
          {menu.map((c, i) => {
            const speciale = c.voci.find((v) => v.evidenza);
            const seguente = menu[i + 1];
            return (
              <section key={c.id} id={c.id} aria-labelledby={`titolo-${c.id}`} className="pt-10">
                <h2 id={`titolo-${c.id}`} tabIndex={-1} className="titolo-pagina text-oro">
                  {c.nome}
                </h2>
                {c.nota && <p className="mt-4 max-w-prose text-lg">{c.nota}</p>}
                <div className="doppia-riga mt-8 text-oro" />
                {speciale?.evidenza && <InEvidenza voce={speciale} scena={speciale.evidenza} />}
                <Listino voci={c.voci.filter((v) => v !== speciale)} dueColonne />
                {seguente && (
                  <a href={`#${seguente.id}`} className="pulsante pulsante-vuoto mt-10 w-full md:w-auto">
                    Continua: {seguente.nome}
                  </a>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
