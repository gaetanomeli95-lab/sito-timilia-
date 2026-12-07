import type { Recipe } from "./types";
import { PENDING_SOURCE } from "./source";

export const panePugliese: Recipe = {
  slug: "pane-pugliese",
  order: 1,
  name: "Pane pugliese",
  short: "Lievitazione in massa, pezzature tagliate senza formatura.",
  intro:
    "Una lavorazione in massa, con un taglio delicato delle pezzature per preservare la struttura dell'impasto.",
  family: "pane",
  plate: "pagnotta",
  blendId: "mix-gluten-free",
  hydration: "95%",
  baseGrams: 1000,
  ingredients: [
    { id: "mix", name: "Mix Gluten Free TERA", quantity: { kind: "fixed", value: 1000 }, unit: "g", isBase: true },
    { id: "acqua", name: "Acqua", quantity: { kind: "fixed", value: 950 }, unit: "g" },
    { id: "olio", name: "Olio extravergine d'oliva", quantity: { kind: "fixed", value: 50 }, unit: "g" },
    { id: "zucchero", name: "Zucchero", quantity: { kind: "fixed", value: 15 }, unit: "g" },
    { id: "lievito", name: "Lievito di birra secco", quantity: { kind: "fixed", value: 10 }, unit: "g" },
    { id: "sale", name: "Sale aggiuntivo", quantity: { kind: "fixed", value: 5 }, unit: "g" },
    { id: "riso", name: "Farina di riso", quantity: { kind: "qb" }, unit: "g", note: "per la lavorazione" },
  ],
  timeline: [
    { phase: "impasto", label: "Impasto", duration: { min: 8, max: 10 } },
    { phase: "lievitazione", label: "Lievitazione in massa", duration: { min: 45 }, temperature: "24–26 °C" },
    { phase: "riposo", label: "Riposo pezzature", duration: { min: 10 } },
    { phase: "cottura", label: "Cottura", duration: { min: 25, max: 55 }, temperature: "220 °C" },
  ],
  steps: [
    {
      id: "liquidi",
      phase: "liquidi",
      title: "Preparazione dei liquidi",
      body: "Versare l'acqua nella vasca della planetaria. Aggiungere lievito secco e zucchero, mescolare fino a completa dispersione e unire l'olio extravergine d'oliva.",
    },
    {
      id: "impasto",
      phase: "impasto",
      title: "Impastamento",
      body: "Inserire il Mix TERA nella planetaria con la foglia. Incorporare gradualmente i liquidi, aggiungere il sale e lavorare 8–10 minuti, fino a ottenere un impasto omogeneo.",
      timers: [{ label: "Impastamento", duration: { min: 8, max: 10 } }],
    },
    {
      id: "lievitazione",
      phase: "lievitazione",
      title: "Lievitazione in massa",
      body: "Ungere un contenitore capiente, trasferire l'impasto, livellare delicatamente e coprire. Lasciare lievitare circa 45 minuti, fino al raddoppio del volume, a 24–26 °C.",
      temperature: "24–26 °C",
      timers: [{ label: "Lievitazione in massa", duration: { min: 45 } }],
    },
    {
      id: "rovesciamento",
      phase: "formatura",
      title: "Rovesciamento e lavorazione",
      body: "Spolverare abbondantemente il banco e la superficie dell'impasto con farina di riso. Staccare delicatamente dai bordi con un tarocco largo, rovesciare sul banco e spolverare ancora. Tagliare nelle pezzature desiderate senza schiacciare o lavorare eccessivamente l'impasto.",
    },
    {
      id: "riposo",
      phase: "riposo",
      title: "Riposo e preparazione alla cottura",
      body: "Sistemare i pezzi su teglie con carta da forno, coprire con un telo e riposare 10 minuti. Prima di infornare, girare delicatamente ogni pezzo, portando la parte inferiore verso l'alto e lasciando visibile la superficie infarinata.",
      timers: [{ label: "Riposo delle pezzature", duration: { min: 10 } }],
    },
    {
      id: "cottura",
      phase: "cottura",
      title: "Cottura e raffreddamento",
      body: "Preriscaldare a 220 °C, infornare con vapore iniziale se disponibile e terminare con valvola aperta per asciugare la crosta. Lasciare raffreddare completamente su griglia.",
      temperature: "220 °C",
      timers: [
        { label: "Pezzatura 250 g", duration: { min: 25, max: 30 } },
        { label: "Pezzatura 500 g", duration: { min: 35, max: 45 } },
        { label: "Pezzatura 750 g", duration: { min: 45, max: 55 } },
      ],
    },
  ],
  baking: {
    temperatures: [{ label: "Forno", value: "220 °C" }],
    rows: [
      { size: "250 g", duration: { min: 25, max: 30 } },
      { size: "500 g", duration: { min: 35, max: 45 } },
      { size: "750 g", duration: { min: 45, max: 55 } },
    ],
    note: "Vapore iniziale se disponibile; finire con valvola aperta per asciugare la crosta.",
  },
  notes: [
    "Tagliare le pezzature senza schiacciare né lavorare eccessivamente l'impasto.",
    "Prima di infornare, capovolgere ogni pezzo: la superficie infarinata resta in vista.",
    "Lasciare raffreddare completamente su griglia prima del taglio.",
  ],
  media: {
    atmosphere: {
      src: "/images/tera-creazioni/creazione-9.png",
      alt: "Sezione di un pane TERA: l'alveolatura della mollica",
      ratio: 1.2816,
      verified: false,
      position: "50% 55%",
    },
  },
  status: PENDING_SOURCE,
};
