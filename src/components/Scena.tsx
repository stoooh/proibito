"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { ULTIMA, type NomeScena } from "@/data/scene";

const FINE = 0.56; // oltre questo punto la scena è completa e sale la successiva

type Props = {
  /** Anche il nome delle immagini: <cartella>/<id>-0.webp, … */
  id: NomeScena;
  cartella: string;
  larghezza: number;
  altezza: number;
  className: string;
  children: ReactNode;
};

/** Una schermata fissa in cui lo scorrimento sceglie l'immagine da mostrare. */
export function Scena({ id, cartella, larghezza, altezza, className, children }: Props) {
  const sezione = useRef<HTMLElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = sezione.current!;
    const penna = tela.current!.getContext("2d")!;
    const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const foto: HTMLImageElement[] = [];
    let voluta = 0;
    let attesa = 0;

    const disegna = () => {
      attesa = 0;
      // Se l'immagine giusta non è ancora arrivata, usa la più vicina tra le precedenti.
      let i = voluta;
      while (i > 0 && !foto[i]?.naturalWidth) i--;
      if (!foto[i]?.naturalWidth) return;
      penna.clearRect(0, 0, larghezza, altezza);
      penna.drawImage(foto[i], 0, 0, larghezza, altezza);
      el.dataset.fotogramma = String(i);
    };
    const chiedi = () => {
      attesa ||= requestAnimationFrame(disegna);
    };
    const aggiorna = () => {
      const r = el.getBoundingClientRect();
      const q = fermo ? 1 : Math.min(1, Math.max(0, -r.top / (r.height - innerHeight) / FINE));
      el.style.setProperty("--q", q.toFixed(4));
      el.toggleAttribute("data-piena", q > 0.82);
      voluta = Math.round(q * ULTIMA);
      chiedi();
    };

    // Scarica le immagini solo quando la scena si avvicina.
    const osservatore = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return;
        osservatore.disconnect();
        for (let i = fermo ? ULTIMA : 0; i <= ULTIMA; i++) {
          foto[i] = new Image();
          foto[i].onload = chiedi;
          foto[i].src = `${cartella}/${id}-${i}.webp`;
        }
      },
      { rootMargin: "150% 0px" },
    );
    // Con la tastiera si può arrivare al link mentre la scena è vuota o coperta: la si porta a fine riempimento.
    const mostra = (e: FocusEvent) => {
      if (!(e.target as HTMLElement).matches(":focus-visible")) return;
      const r = el.getBoundingClientRect();
      scrollBy({ top: r.top + (r.height - innerHeight) * FINE, behavior: "instant" });
    };

    osservatore.observe(el);
    aggiorna();
    el.addEventListener("focusin", mostra);
    addEventListener("scroll", aggiorna, { passive: true });
    addEventListener("resize", aggiorna);
    return () => {
      osservatore.disconnect();
      cancelAnimationFrame(attesa);
      el.removeEventListener("focusin", mostra);
      removeEventListener("scroll", aggiorna);
      removeEventListener("resize", aggiorna);
    };
  }, [cartella, id, larghezza, altezza]);

  return (
    <section ref={sezione} id={id} className="scena" style={{ "--q": 0 } as CSSProperties}>
      <div className={`scena-quadro ${className}`}>
        {children}
        <canvas ref={tela} width={larghezza} height={altezza} className="scena-immagine" aria-hidden="true" />
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${cartella}/${id}-${ULTIMA}.webp`} alt="" width={larghezza} height={altezza} className="scena-immagine" />
        </noscript>
      </div>
    </section>
  );
}
