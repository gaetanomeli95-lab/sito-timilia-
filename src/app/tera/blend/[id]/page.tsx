import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Permanent packaging identifiers: never rename or reuse these IDs.
const blends = {
  "1": { name: "Blend 01", description: null },
  "2": { name: "Blend 02", description: null },
  "3": { name: "Blend 03", description: null },
} as const;

type BlendId = keyof typeof blends;
type Props = { params: { id: string } };

function getBlend(id: string) {
  if (!Object.prototype.hasOwnProperty.call(blends, id)) notFound();
  return blends[id as BlendId];
}

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(blends).map((id) => ({ id }));
}

export function generateMetadata({ params }: Props): Metadata {
  const product = getBlend(params.id);
  return {
    title: `TERA – ${product.name} | TIMILIA`,
    description: "Scheda della miscela TERA. Informazioni sul prodotto in preparazione.",
    alternates: { canonical: `/tera/blend/${params.id}` },
    robots: { index: false, follow: true },
  };
}

export default function BlendPage({ params }: Props) {
  const product = getBlend(params.id);
  return (
    <div className="flex min-h-screen flex-col bg-[#f4f1ea] text-[#262b25]">
      <Navbar />
      <main className="flex-1 px-6 pb-20 pt-32 md:px-12 md:pt-40">
        <div className="mx-auto max-w-5xl">
          <Link href="/tera" className="text-sm text-[#5a6957] underline underline-offset-4">
            Scopri il progetto TERA
          </Link>
          <div className="mt-10 grid items-stretch gap-8 md:grid-cols-2 md:gap-14">
            <div className="relative flex min-h-[300px] flex-col items-center justify-center overflow-hidden bg-[#c9d3c2] p-10 text-center md:min-h-[440px]">
              <Image src="/images/tera-logo-transparent.png" alt="TERA — Pura Natura" width={1983} height={793} className="h-auto w-52" priority />
              <span aria-hidden="true" className="mt-8 text-8xl font-light tracking-tight text-[#3a463a]">0{params.id}</span>
              <span className="mt-4 text-xs uppercase tracking-[0.3em] text-[#3a463a]">La collezione</span>
            </div>
            <div className="flex flex-col justify-center py-4">
              <p className="text-xs font-medium uppercase tracking-[0.3em] text-[#5a6957]">TERA · Miscele di farine</p>
              <h1 className="mt-5 text-5xl font-light tracking-tight md:text-6xl">{product.name}</h1>
              <p className="mt-6 text-lg leading-relaxed text-[#3a463a]">
                {product.description ?? "Stiamo preparando la scheda di questa miscela TERA. Qui troverai le informazioni sul prodotto e le indicazioni per utilizzarlo."}
              </p>
              <div className="mt-8 border-y border-[#5a6957]/25 py-6">
                <h2 className="text-sm font-medium uppercase tracking-widest">Informazioni sul prodotto</h2>
                <p className="mt-3 text-sm leading-relaxed text-[#3a463a]">Ingredienti, allergeni, valori nutrizionali, peso e modalità di preparazione saranno inseriti dopo la conferma dei dati ufficiali.</p>
              </div>
              <button type="button" disabled className="mt-8 w-full cursor-not-allowed bg-[#3a463a] px-6 py-4 text-sm font-medium uppercase tracking-widest text-white opacity-70">
                Acquisto online non disponibile
              </button>
              <p className="mt-3 text-sm text-[#5a6957]">La vendita online non è ancora attiva.</p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
