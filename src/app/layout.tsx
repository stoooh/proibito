import type { Metadata, Viewport } from "next";
import { Albert_Sans, Federo } from "next/font/google";
import { BarraAzioni } from "@/components/BarraAzioni";
import { Piede } from "@/components/Piede";
import { Testata } from "@/components/Testata";
import { locale } from "@/data/locale";
import "./globals.css";

const federo = Federo({ weight: "400", subsets: ["latin"], variable: "--font-federo" });
const albert = Albert_Sans({ subsets: ["latin"], variable: "--font-albert" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: { default: "Proibito, cocktail bar e vineria ad Ariccia", template: "%s | Proibito Ariccia" },
  description: locale.descrizione,
  openGraph: { type: "website", locale: "it_IT", siteName: "Proibito" },
  robots: locale.bozza ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = { themeColor: "#04302f", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it" className={`${federo.variable} ${albert.variable} antialiased`}>
      <body className="pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
        <a href="#contenuto" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-crema focus:p-3 focus:text-notte">
          Vai al contenuto
        </a>
        <Testata />
        <main id="contenuto">{children}</main>
        <Piede />
        <BarraAzioni />
      </body>
    </html>
  );
}
