/* ------------------------------------------------------------------ */
/* /tera/ricette — indirizzo stampato sul QR Code delle confezioni.     */
/* NON cambiare questo percorso e non aggiungere redirect: deve         */
/* rispondere sempre, qualunque cosa cambi nella pagina.               */
/* ------------------------------------------------------------------ */

import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RicettarioOverview from "@/components/tera/ricette/RicettarioOverview";
import { QR_PATH, SITE_URL, recipes } from "@/data/tera/ricette";

const title = "Ricettario TERA – Le ricette della miscela senza glutine | TIMILIA";
const description =
  "Le ricette professionali per la miscela senza glutine TERA: pane pugliese, pane in cassetta, pane in cestino, filoncini e panini. Dosi ricalcolate, tempi e Modalità cucina.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}${QR_PATH}` },
  openGraph: {
    title: "Ricettario TERA",
    description: "La ricerca continua. Nelle tue mani. Le ricette professionali della miscela senza glutine TERA.",
    url: `${SITE_URL}${QR_PATH}`,
    type: "website",
    locale: "it_IT",
    siteName: "TIMILIA",
    images: [{ url: "/images/tera-hero-2.png", width: 1672, height: 941, alt: "Mani che lavorano un impasto TERA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ricettario TERA",
    description,
    images: ["/images/tera-hero-2.png"],
  },
};

export default function RicettarioPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f4f1ea]">
      <div className="print:hidden">
        <Navbar />
      </div>
      <main className="flex-1">
        <RicettarioOverview recipes={recipes} />
      </main>
      <div className="print:hidden">
        <Footer />
      </div>
    </div>
  );
}
