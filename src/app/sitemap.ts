import type { MetadataRoute } from "next";
import { recipes } from "@/data/tera/ricette";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://pizzeriatimilia.com/",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: "https://pizzeriatimilia.com/la-nostra-pizza",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://pizzeriatimilia.com/tera",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: "https://pizzeriatimilia.com/tera/ricette",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...recipes.map((r) => ({
      url: `https://pizzeriatimilia.com/tera/ricette/${r.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    {
      url: "https://pizzeriatimilia.com/faq",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: "https://pizzeriatimilia.com/privacy",
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: "https://pizzeriatimilia.com/cookie",
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: "https://pizzeriatimilia.com/termini",
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
