import { euro, type Voce } from "@/data/menu";

/** Elenco di voci con prezzo a destra. Prende i colori dalla sezione che lo contiene. */
export function Listino({ voci, dueColonne = false }: { voci: Voce[]; dueColonne?: boolean }) {
  return (
    <ul className={dueColonne ? "xl:grid xl:grid-cols-2 xl:gap-x-16" : undefined}>
      {voci.map((v) => (
        <li key={v.nome} className="border-b border-current/25 py-4">
          <div className="flex items-baseline justify-between gap-4 text-lg">
            <span className="font-semibold">{v.nome}</span>
            <span className="shrink-0 font-semibold tabular-nums">{euro(v.prezzo)}</span>
          </div>
          {v.nota && <p className="max-w-prose pr-14 leading-snug opacity-85">{v.nota}</p>}
        </li>
      ))}
    </ul>
  );
}
