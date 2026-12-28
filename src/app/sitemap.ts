import type { MetadataRoute } from "next";
import { indirizzoSito } from "@/data/locale";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/menu", "/prenota", "/privacy"].map((pagina) => ({ url: indirizzoSito + pagina }));
}
