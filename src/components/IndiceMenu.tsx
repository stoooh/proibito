"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const ascolta = (avvisa: () => void) => {
  addEventListener("hashchange", avvisa);
  addEventListener("popstate", avvisa);
  return () => {
    removeEventListener("hashchange", avvisa);
    removeEventListener("popstate", avvisa);
  };
};

/** Indice delle categorie. L'indirizzo (/menu#pinse) decide quale si vede; le altre restano trovabili con la ricerca del browser. */
export function IndiceMenu({ categorie }: { categorie: { id: string; nome: string }[] }) {
  const ancora = useSyncExternalStore(ascolta, () => location.hash.slice(1), () => "");
  const attiva = categorie.some((c) => c.id === ancora) ? ancora : categorie[0].id;
  const lista = useRef<HTMLUListElement>(null);
  const trovata = useRef(false); // la categoria si è aperta per una ricerca nella pagina

  useEffect(() => {
    const contenitore = document.getElementById("categorie")!;
    for (const sezione of contenitore.querySelectorAll<HTMLElement>(":scope > section")) {
      // React non conosce il valore "until-found", quindi l'attributo si scrive a mano.
      if (sezione.id === attiva) sezione.removeAttribute("hidden");
      else sezione.setAttribute("hidden", "until-found");
    }
    contenitore.dataset.pronte = "";
    if (location.hash.slice(1) === attiva && !trovata.current) contenitore.scrollIntoView({ behavior: "instant" });
    trovata.current = false;

    // Tiene visibile la categoria nell'indice: scrollIntoView muoverebbe anche la pagina.
    const ul = lista.current!;
    const link = ul.querySelector<HTMLElement>("[aria-current]")!;
    ul.scrollTo(link.offsetLeft - (ul.clientWidth - link.offsetWidth) / 2, link.offsetTop - (ul.clientHeight - link.offsetHeight) / 2);
  }, [attiva]);

  useEffect(() => {
    const contenitore = document.getElementById("categorie")!;
    const apri = (e: Event) => {
      const id = (e.target as HTMLElement).id;
      if (location.hash === `#${id}`) return; // aperta da un link, non dalla ricerca
      trovata.current = true;
      history.replaceState(history.state, "", `#${id}`);
      dispatchEvent(new Event("hashchange"));
    };
    contenitore.addEventListener("beforematch", apri);
    return () => contenitore.removeEventListener("beforematch", apri);
  }, []);

  return (
    <nav
      aria-label="Categorie del menu"
      className="sticky top-0 z-10 -mx-5 self-start border-y border-oro/40 bg-notte lg:top-28 lg:mx-0 lg:border-0"
    >
      <ul
        ref={lista}
        className="relative flex overflow-x-auto px-2 motion-safe:scroll-smooth lg:max-h-[calc(100dvh-8rem)] lg:flex-col lg:overflow-y-auto lg:px-1"
      >
        {categorie.map((c) => (
          <li key={c.id} className="shrink-0">
            <a
              href={`#${c.id}`}
              aria-current={c.id === attiva || undefined}
              className="flex min-h-12 items-center px-3 font-semibold underline-offset-4 hover:underline focus-visible:-outline-offset-3 aria-[current]:bg-oro aria-[current]:text-notte aria-[current]:focus-visible:outline-vino lg:min-h-10"
            >
              {c.nome}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
