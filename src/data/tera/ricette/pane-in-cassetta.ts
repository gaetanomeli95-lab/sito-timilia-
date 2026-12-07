import type { Recipe } from "./types";
import { PENDING_SOURCE } from "./source";

export const paneInCassetta: Recipe = {
  slug: "pane-in-cassetta",
  order: 2,
  name: "Pane in cassetta",
  short: "Un impasto cremoso che lievita e cuoce direttamente nello stampo.",
  intro: "Un impasto cremoso e omogeneo, da trasferire direttamente negli stampi.",
  family: "pane",
  plate: "cassetta",
  blendId: "mix-gluten-free",
  hydration: "100%",
  baseGrams: 1000,
  ingredients: [
    { id: "mix", name: "Mix Gluten Free TERA", quantity: { kind: "fixed", value: 1000 }, unit: "g", isBase: true },
    { id: "acqua", name: "Acqua", quantity: { kind: "fixed", value: 1000 }, unit: "g" },
    { id: "olio", name: "Olio extravergine d'oliva", quantity: { kind: "fixed", value: 30 }, unit: "g" },
    { id: "zucchero", name: "Zucchero", quantity: { kind: "fixed", value: 25 }, unit: "g" },
    { id: "lievito", name: "Lievito di birra secco", quantity: { kind: "fixed", value: 15 }, unit: "g" },
    { id: "sale", name: "Sale aggiuntivo", quantity: { kind: "fixed", value: 5 }, unit: "g" },
  ],
  timeline: [
    { phase: "impasto", label: "Impasto", duration: { min: 10 } },
    { phase: "lievitazione", label: "Lievitazione in stampo", duration: { min: 35, max: 60 }, temperature: "26–28 °C" },
    { phase: "cottura", label: "Cottura", duration: { min: 30, max: 60 }, temperature: "200–210 °C" },
  ],
  steps: [
    {
      id: "liquidi",
      phase: "liquidi",
      title: "Preparazione dei liquidi",
      body: "Versare l'acqua nella planetaria. Aggiungere lievito secco e zucchero, mescolare fino a completa dispersione e unire l'olio extravergine d'oliva.",
    },
    {
      id: "impasto",
      phase: "impasto",
      title: "Impastamento",
      body: "Inserire il Mix TERA con la foglia, incorporare gradualmente i liquidi, aggiungere il sale e lavorare circa 10 minuti fino a ottenere un impasto cremoso, omogeneo e senza grumi.",
      timers: [{ label: "Impastamento", duration: { min: 10 } }],
    },
    {
      id: "stampi",
      phase: "formatura",
      title: "Preparazione degli stampi",
      body: "Ungere accuratamente gli stampi da pane in cassetta. Trasferire direttamente l'impasto, distribuirlo con una spatola leggermente bagnata e livellare.",
    },
    {
      id: "lievitazione",
      phase: "lievitazione",
      title: "Lievitazione",
      body: "Lasciare lievitare a 26–28 °C per circa 35–60 minuti, fino a un volume prossimo al raddoppio, senza superare il bordo dello stampo.",
      temperature: "26–28 °C",
      timers: [{ label: "Lievitazione", duration: { min: 35, max: 60 } }],
    },
    {
      id: "cottura",
      phase: "cottura",
      title: "Cottura e raffreddamento",
      body: "Preriscaldare a 200–210 °C. Infornare gli stampi e cuocere fino a ottenere una mollica ben cotta e asciutta. Raffreddare completamente prima di estrarre dagli stampi e tagliare.",
      temperature: "200–210 °C",
      timers: [
        { label: "Stampi piccoli", duration: { min: 30, max: 35 } },
        { label: "Stampi medi", duration: { min: 40, max: 50 } },
        { label: "Stampi grandi", duration: { min: 50, max: 60 } },
      ],
    },
  ],
  baking: {
    temperatures: [{ label: "Forno", value: "200–210 °C" }],
    rows: [
      { size: "Stampi piccoli", duration: { min: 30, max: 35 } },
      { size: "Stampi medi", duration: { min: 40, max: 50 } },
      { size: "Stampi grandi", duration: { min: 50, max: 60 } },
    ],
    note: "Cuocere fino a ottenere una mollica ben cotta e asciutta.",
  },
  notes: [
    "L'impasto deve risultare cremoso, omogeneo e senza grumi.",
    "In lievitazione l'impasto non deve superare il bordo dello stampo.",
    "Raffreddare completamente prima di estrarre dagli stampi e tagliare.",
  ],
  media: {
    atmosphere: {
      src: "/images/tera-hero-1.png",
      alt: "Farine, impasto e ciotole su un tavolo di legno davanti a una parete verde salvia",
      ratio: 1.7768,
      verified: false,
      position: "70% 72%",
    },
  },
  status: PENDING_SOURCE,
};
