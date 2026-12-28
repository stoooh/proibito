import Image, { type StaticImageData } from "next/image";
import { euro, type Voce } from "@/data/menu";

type Props = {
  foto: StaticImageData;
  alt: string;
  nome: string;
  voce: Voce;
  /** Forma e posizione della cornice, diverse per ogni specchio. */
  forma: string;
};

/** Una foto incorniciata come gli specchi alla parete della sala. */
export function Specchio({ foto, alt, nome, voce, forma }: Props) {
  return (
    <figure>
      <Image src={foto} alt={alt} className={`cornice appeso w-full object-cover ${forma}`} />
      <figcaption className="mt-5 text-center">
        <span className="block font-semibold">{nome}</span>
        <span className="text-ottone">{euro(voce.prezzo)}</span>
      </figcaption>
    </figure>
  );
}
