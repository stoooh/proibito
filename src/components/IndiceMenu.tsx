"use client";

import { useEffect, useRef, useState } from "react";

/** Indice delle categorie: evidenzia quella che si sta leggendo e la tiene visibile. */
export function IndiceMenu({ categorie }: { categorie: { id: string; nome: string }[] }) {
  const [attiva, setAttiva] = useState("");
  const lista = useRef<HTMLUListElement>(null);

  useEffect(() => {
    // Una riga invisibile al 20% dello schermo: è attiva la categoria che la attraversa.
    const osservatore = new IntersectionObserver(
      (voci) => voci.forEach((v) => v.isIntersecting && setAttiva(v.target.id)),
      { rootMargin: "-20% 0px -80% 0px" },
    );
    categorie.forEach((c) => osservatore.observe(document.getElementById(c.id)!));
    return () => osservatore.disconnect();
  }, [categorie]);

  useEffect(() => {
    // Scorre solo l'indice: scrollIntoView muoverebbe anche la pagina.
    const ul = lista.current;
    const link = ul?.querySelector<HTMLElement>("[aria-current]");
    if (!ul || !link) return;
    ul.scrollTo(link.offsetLeft - (ul.clientWidth - link.offsetWidth) / 2, link.offsetTop - (ul.clientHeight - link.offsetHeight) / 2);
  }, [attiva]);

  return (
    <nav
      aria-label="Categorie del menu"
      className="sticky top-0 z-10 -mx-5 self-start border-y border-notte/20 bg-crema lg:top-6 lg:mx-0 lg:border-0"
    >
      <ul
        ref={lista}
        className="flex overflow-x-auto px-2 motion-safe:scroll-smooth lg:max-h-[calc(100dvh-3rem)] lg:flex-col lg:overflow-y-auto lg:px-1"
      >
        {categorie.map((c) => (
          <li key={c.id} className="shrink-0">
            <a
              href={`#${c.id}`}
              aria-current={c.id === attiva || undefined}
              className="flex min-h-12 items-center px-3 font-semibold underline-offset-4 hover:underline focus-visible:-outline-offset-3 aria-[current]:bg-notte aria-[current]:text-crema aria-[current]:focus-visible:outline-volta lg:min-h-10"
            >
              {c.nome}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
