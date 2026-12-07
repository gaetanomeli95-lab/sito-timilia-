import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TeraRecipes from "@/components/tera/TeraRecipes";

export const metadata: Metadata = {
  title: "TERA — Le ricette senza glutine | TIMILIA",
  description: "Il ricettario TERA: pane pugliese, pane in cassetta, pane in cestino, filoncini e panini. Scopri il metodo e calcola le dosi.",
  alternates: { canonical: "/tera/ricette" },
  openGraph: {
    title: "TERA — Le ricette senza glutine",
    description: "Quattro preparazioni, il metodo TERA.",
    url: "/tera/ricette",
    images: ["/images/tera-hero-2.png"],
  },
};

export default function TeraRecipesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f4f1ea]">
      <div className="print:hidden"><Navbar /></div>
      <main className="flex-1"><TeraRecipes /></main>
      <div className="print:hidden"><Footer /></div>
    </div>
  );
}
