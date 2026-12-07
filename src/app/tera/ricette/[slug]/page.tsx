import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RecipeExperience from "@/components/tera/ricette/RecipeExperience";
import { QR_PATH, SITE_URL, getNeighbours, getRecipe, recipes } from "@/data/tera/ricette";
import type { Recipe } from "@/data/tera/ricette/types";

type Props = { params: { slug: string } };

/* Gli slug sono permanenti: un indirizzo sconosciuto risponde 404
   invece di inventare una ricetta. */
export const dynamicParams = false;

export function generateStaticParams() {
  return recipes.map((r) => ({ slug: r.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const recipe = getRecipe(params.slug);
  if (!recipe) return {};
  const url = `${SITE_URL}${QR_PATH}/${recipe.slug}`;
  const description = `${recipe.intro} Idratazione ${recipe.hydration}. Dosi ricalcolate per la quantità di miscela TERA che usi, tempi, cottura e Modalità cucina.`;
  const image = recipe.media.result?.verified ? recipe.media.result.src : "/images/tera-hero-2.png";
  return {
    title: `${recipe.name} – Ricettario TERA | TIMILIA`,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${recipe.name} · Ricettario TERA`,
      description: recipe.intro,
      url,
      type: "article",
      locale: "it_IT",
      siteName: "TIMILIA",
      images: [{ url: image, alt: recipe.name }],
    },
    twitter: { card: "summary_large_image", title: `${recipe.name} · Ricettario TERA`, description: recipe.intro, images: [image] },
  };
}

/* Dati strutturati Recipe: solo con dati verificati sui PDF e una foto
   reale del risultato (Google la richiede). Nessun tempo totale, porzione,
   valore nutrizionale o valutazione inventati. */
function recipeJsonLd(recipe: Recipe) {
  if (!recipe.status.sourceVerified || !recipe.media.result?.verified) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.name,
    description: recipe.intro,
    image: [`${SITE_URL}${recipe.media.result.src}`],
    author: { "@type": "Organization", name: "TIMILIA – TERA" },
    recipeCategory: "Pane",
    recipeIngredient: recipe.ingredients.map((i) =>
      i.quantity.kind === "qb"
        ? `${i.name} q.b.`
        : i.quantity.kind === "range"
          ? `${i.quantity.min}–${i.quantity.max} g ${i.name}`
          : `${i.quantity.value} g ${i.name}`
    ),
    recipeInstructions: recipe.steps.map((s) => ({ "@type": "HowToStep", name: s.title, text: s.body })),
  };
}

export default function RecipePage({ params }: Props) {
  const recipe = getRecipe(params.slug);
  if (!recipe) notFound();
  const { prev, next } = getNeighbours(recipe.slug);
  const pick = (r?: Recipe) => (r ? { slug: r.slug, name: r.name, order: r.order, plate: r.plate } : null);
  const jsonLd = recipeJsonLd(recipe);
  // L'avviso di revisione compare solo nelle anteprime, mai in produzione.
  const reviewNotice = process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f1ea]">
      <div className="print:hidden">
        <Navbar />
      </div>
      <main className="flex-1">
        {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
        <RecipeExperience recipe={recipe} total={recipes.length} prev={pick(prev)} next={pick(next)} reviewNotice={reviewNotice} />
      </main>
      <div className="print:hidden">
        <Footer />
      </div>
    </div>
  );
}
