"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { ALTEZZA, LARGHEZZA, ULTIMA, type Gesto, type NomeScena } from "@/data/scene";

const FINE = 0.56; // oltre questo punto la scena è completa e sale la successiva
const GIRO = 36; // immagini di un giro completo
const DRITTO = 8; // immagine del bicchiere dritto, tra le 17 inclinate

type Props = {
  /** Anche il nome delle immagini: <cartella>/<id>-0.webp, … */
  id: NomeScena;
  cartella: string;
  gesto: Gesto;
  className: string;
  children: ReactNode;
};

const pronta = (f?: HTMLImageElement) => !!f?.complete && f.naturalWidth > 0;

/** Una schermata fissa: lo scorrimento sceglie l'immagine e, a scena completa, trascinando si muove ciò che si vede. */
export function Scena({ id, cartella, gesto, className, children }: Props) {
  const sezione = useRef<HTMLElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = sezione.current!;
    const quadro = tela.current!;
    const penna = quadro.getContext("2d")!; // trasparente finché la prima foto non arriva
    // Il bordo della foto rimpicciolito: allungato fino al lato dello schermo resta liscio, senza righe.
    const bordo = document.createElement("canvas");
    bordo.width = 2;
    bordo.height = 40;
    const matita = bordo.getContext("2d", { alpha: false })!;
    const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const foto: HTMLImageElement[] = [];
    const mosse: HTMLImageElement[] = [];
    let grande: HTMLImageElement | undefined;
    let voluta = 0; // immagine chiesta dallo scorrimento
    let mostrata = 0; // la raggiunge con dolcezza
    let mossa = 0; // spostamento dato dal dito, in immagini
    let spinta = 0;
    let dito: { id: number; x: number; ora: number } | undefined;
    let attesa = 0;
    let prima = 0;
    let scala = 1;
    let cima = 0;

    const carica = (nome: string) => {
      const f = new Image();
      f.onload = chiedi;
      f.src = `${cartella}/${id}-${nome}.webp`;
      return f;
    };

    /** L'immagine giusta per questo momento o, se non è ancora arrivata, la più vicina. */
    const scegli = () => {
      const i = Math.round(mostrata);
      const quanto = Math.round(mossa);
      if (i === ULTIMA && quanto === 0 && pronta(grande)) return grande;
      if (i === ULTIMA && quanto !== 0)
        for (let k = 0; k < GIRO; k++)
          for (const n of gesto === "giro" ? [quanto + k, quanto - k].map((v) => ((v % GIRO) + GIRO) % GIRO) : [quanto + DRITTO + k, quanto + DRITTO - k])
            if (pronta(mosse[n])) return mosse[n];
      for (let k = i; k >= 0; k--) if (pronta(foto[k])) return foto[k];
    };
    const disegna = () => {
      const f = scegli();
      if (!f) return;
      const { width: w, height: h } = quadro;
      // Su schermo largo il drink sta a destra e più grande, il testo a sinistra. Su telefono è al centro, sopra il testo.
      const largo = w > h;
      const alta = h * (largo ? scala : Math.min(scala, w / (h * 0.467)));
      const ampia = (alta * LARGHEZZA) / ALTEZZA;
      const x = Math.round(w * (largo ? 0.7 : 0.5) - ampia / 2);
      const y = Math.round(h * cima);
      const destra = x + Math.round(ampia);
      const { naturalWidth: fw, naturalHeight: fh } = f;
      // Il fondale è liscio: i bordi della foto si allungano fino ai lati dello schermo, senza giunture.
      const allunga = (da: number, inizio: number, quanto: number) => {
        matita.drawImage(f, da, 0, 8, fh, 0, 0, 2, 40);
        penna.drawImage(bordo, 0.5, 0, 1, 40, inizio, y, quanto, alta);
      };
      penna.imageSmoothingQuality = "high";
      if (x > 0) allunga(0, 0, x + 1);
      if (destra < w) allunga(fw - 8, destra - 1, w - destra + 1);
      penna.drawImage(f, x, y, Math.round(ampia), alta);
      if (y > 0) penna.drawImage(quadro, 0, y + 1, w, 1, 0, 0, w, y + 1);
      const sotto = Math.floor(y + alta) - 1;
      if (sotto + 1 < h) penna.drawImage(quadro, 0, sotto - 1, w, 1, 0, sotto, w, h - sotto);
      el.dataset.fotogramma = String(Math.round(mostrata));
      el.dataset.mossa = String(Math.round(mossa));
    };

    const passo = (ora: number) => {
      attesa = 0;
      const dt = Math.min(0.05, (ora - prima) / 1000 || 0.016);
      prima = ora;
      mostrata += (voluta - mostrata) * (fermo ? 1 : 1 - Math.exp(-dt * 14));
      if (Math.abs(voluta - mostrata) < 0.02) mostrata = voluta;
      if (!dito) {
        if (gesto === "inclina") {
          // Una molla: il bicchiere torna dritto oscillando un po'.
          spinta += (-60 * mossa - 5 * spinta) * dt;
          mossa = Math.max(-DRITTO, Math.min(DRITTO, mossa + spinta * dt));
        } else {
          // Continua per inerzia e poi torna alla posizione di partenza per la via più breve.
          const casa = Math.round(mossa / GIRO) * GIRO;
          mossa += spinta * dt + (Math.abs(spinta) < 12 ? (casa - mossa) * (1 - Math.exp(-dt * 2)) : 0);
          spinta *= Math.exp(-dt * 2.5);
        }
        const casa = gesto === "giro" ? Math.round(mossa / GIRO) * GIRO : 0;
        if (Math.abs(mossa - casa) < 0.3 && Math.abs(spinta) < 1) mossa = spinta = 0;
      }
      disegna();
      if (mostrata !== voluta || (!dito && (mossa || spinta))) attesa = requestAnimationFrame(passo);
    };
    const chiedi = () => {
      if (attesa) return;
      prima = performance.now();
      attesa = requestAnimationFrame(passo);
    };

    const aggiorna = () => {
      const r = el.getBoundingClientRect();
      const q = fermo ? 1 : Math.min(1, Math.max(0, -r.top / (r.height - innerHeight) / FINE));
      el.style.setProperty("--q", q.toFixed(4));
      const piena = q > 0.82;
      el.toggleAttribute("data-piena", piena);
      voluta = Math.round(q * ULTIMA);
      if (fermo) mostrata = voluta;
      // Le immagini del gesto e quella grande servono solo a chi arriva fin qui.
      if (piena && foto.length && !grande) {
        grande = carica("grande");
        const risparmia = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
        if (!fermo && !risparmia) {
          const dritta = gesto === "giro" ? 0 : DRITTO; // questa c'è già: è l'ultima del riempimento
          for (let i = 0; i < (gesto === "giro" ? GIRO : 2 * DRITTO + 1); i++) mosse[i] = i === dritta ? foto[ULTIMA] : carica(`gira-${i}`);
        }
      }
      // Si può trascinare solo a scena completa e se le immagini del gesto ci sono.
      el.toggleAttribute("data-mobile", voluta === ULTIMA && mosse.length > 0);
      if (voluta < ULTIMA && !dito) mossa = spinta = 0;
      chiedi();
    };
    const misura = () => {
      const densita = Math.min(devicePixelRatio, 2);
      quadro.width = Math.round(quadro.clientWidth * densita);
      quadro.height = Math.round(quadro.clientHeight * densita);
      const stile = getComputedStyle(quadro);
      scala = Number(stile.getPropertyValue("--foto"));
      cima = Number(stile.getPropertyValue("--cima"));
      aggiorna();
      disegna(); // cambiare misura svuota la tela
    };

    // Il dito in orizzontale muove il drink, in verticale scorre la pagina (touch-action nel CSS).
    const premi = (e: PointerEvent) => {
      if (dito || e.button !== 0 || !el.hasAttribute("data-mobile")) return;
      dito = { id: e.pointerId, x: e.clientX, ora: e.timeStamp };
      spinta = 0;
      quadro.setPointerCapture(e.pointerId);
    };
    const trascina = (e: PointerEvent) => {
      if (e.pointerId !== dito?.id) return;
      const d = (e.clientX - dito.x) / (gesto === "giro" ? 13 : 16);
      const dt = Math.max(0.008, (e.timeStamp - dito.ora) / 1000);
      dito.x = e.clientX;
      dito.ora = e.timeStamp;
      mossa += d;
      if (gesto === "inclina") mossa = Math.max(-DRITTO, Math.min(DRITTO, mossa));
      spinta = Math.max(-60, Math.min(60, d / dt));
      el.toggleAttribute("data-mosso", true);
      chiedi();
    };
    const lascia = (e: PointerEvent) => {
      if (e.pointerId !== dito?.id) return;
      // L'inerzia vale solo se il dito si stava ancora muovendo.
      if (gesto === "inclina" || e.timeStamp - dito.ora > 80) spinta = 0;
      dito = undefined;
      chiedi();
    };

    // Scarica le immagini solo quando la scena si avvicina.
    const osservatore = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return;
        osservatore.disconnect();
        for (let i = fermo ? ULTIMA : 0; i <= ULTIMA; i++) foto[i] = carica(String(i));
        aggiorna();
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
    const misure = new ResizeObserver(misura);
    misure.observe(quadro);
    el.addEventListener("focusin", mostra);
    quadro.addEventListener("pointerdown", premi);
    quadro.addEventListener("pointermove", trascina);
    quadro.addEventListener("pointerup", lascia);
    quadro.addEventListener("pointercancel", lascia);
    addEventListener("scroll", aggiorna, { passive: true });
    return () => {
      osservatore.disconnect();
      misure.disconnect();
      cancelAnimationFrame(attesa);
      el.removeEventListener("focusin", mostra);
      quadro.removeEventListener("pointerdown", premi);
      quadro.removeEventListener("pointermove", trascina);
      quadro.removeEventListener("pointerup", lascia);
      quadro.removeEventListener("pointercancel", lascia);
      removeEventListener("scroll", aggiorna);
    };
  }, [cartella, id, gesto]);

  return (
    <section ref={sezione} id={id} className="scena" style={{ "--q": 0 } as CSSProperties}>
      <div className={`scena-quadro ${className}`}>
        <canvas ref={tela} className="scena-tela" aria-hidden="true" />
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${cartella}/${id}-${ULTIMA}.webp`} alt="" width={LARGHEZZA} height={ALTEZZA} className="scena-foto" />
        </noscript>
        {children}
      </div>
    </section>
  );
}
