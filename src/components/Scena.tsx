"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

const ULTIMO = 39; // ogni scena ha 40 immagini, da 0 a 39
const FINE = 0.56; // oltre questo punto la scena è completa e sale la successiva

type Props = {
  /** Anche il nome delle immagini: <cartella>/<id>-0…39.webp */
  id: string;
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
      voluta = Math.round(q * ULTIMO);
      chiedi();
    };

    // Scarica le immagini solo quando la scena si avvicina.
    const osservatore = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return;
        osservatore.disconnect();
        for (let i = fermo ? ULTIMO : 0; i <= ULTIMO; i++) {
          foto[i] = new Image();
          foto[i].onload = chiedi;
          foto[i].src = `${cartella}/${id}-${i}.webp`;
        }
      },
      { rootMargin: "150% 0px" },
    );
    osservatore.observe(el);
    aggiorna();
    addEventListener("scroll", aggiorna, { passive: true });
    addEventListener("resize", aggiorna);
    return () => {
      osservatore.disconnect();
      cancelAnimationFrame(attesa);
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
          <img src={`${cartella}/${id}-${ULTIMO}.webp`} alt="" width={larghezza} height={altezza} className="scena-immagine" />
        </noscript>
      </div>
    </section>
  );
}
