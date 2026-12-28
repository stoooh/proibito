import { euro, type Voce } from "@/data/menu";

/** Elenco di voci con prezzo a destra. Prende i colori dalla sezione che lo contiene. */
export function Listino({ voci, dueColonne = false }: { voci: Voce[]; dueColonne?: boolean }) {
  return (
    <ul className={dueColonne ? "md:grid md:grid-cols-2 md:gap-x-12" : undefined}>
      {voci.map((v) => (
        <li key={v.nome} className="border-b border-current/25 py-3">
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-semibold">{v.nome}</span>
            <span className="shrink-0 font-semibold tabular-nums">{euro(v.prezzo)}</span>
          </div>
          {v.nota && <p className="max-w-prose pr-14 text-[0.9375rem] leading-snug opacity-85">{v.nota}</p>}
        </li>
      ))}
    </ul>
  );
}
