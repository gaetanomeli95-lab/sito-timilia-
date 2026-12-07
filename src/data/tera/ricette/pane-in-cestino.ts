import type { Recipe } from "./types";
import { PENDING_SOURCE } from "./source";

export const paneInCestino: Recipe = {
  slug: "pane-in-cestino",
  order: 3,
  name: "Pane in cestino",
  short: "La formatura nel cestino sostiene l'impasto morbido mentre cresce.",
  intro: "La formatura nel cestino accompagna l'impasto morbido durante la lievitazione.",
  family: "pane",
  plate: "cestino",
  blendId: "mix-gluten-free",
  hydration: "95%",
  baseGrams: 1000,
  ingredients: [
    { id: "mix", name: "Mix Gluten Free TERA", quantity: { kind: "fixed", value: 1000 }, unit: "g", isBase: true },
    { id: "acqua", name: "Acqua", quantity: { kind: "fixed", value: 950 }, unit: "g" },
    { id: "olio", name: "Olio extravergine d'oliva", quantity: { kind: "fixed", value: 50 }, unit: "g" },
    { id: "zucchero", name: "Zucchero", quantity: { kind: "fixed", value: 20 }, unit: "g" },
    { id: "lievito", name: "Lievito di birra secco", quantity: { kind: "fixed", value: 15 }, unit: "g" },
    { id: "sale", name: "Sale aggiuntivo", quantity: { kind: "fixed", value: 5 }, unit: "g" },
    { id: "riso", name: "Farina di riso", quantity: { kind: "qb" }, unit: "g", note: "per la formatura e il cestino" },
  ],
  timeline: [
    { phase: "impasto", label: "Impasto", duration: { min: 8, max: 10 } },
    { phase: "riposo", label: "Riposo in vasca", duration: { min: 25, max: 30 } },
    { phase: "lievitazione", label: "Lievitazione in cestino", duration: { min: 35, max: 60 }, temperature: "26–28 °C" },
    { phase: "cottura", label: "Cottura", duration: { min: 40, max: 55 }, temperature: "220 → 190–200 °C" },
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
      body: "Versare il Mix TERA nella planetaria con la foglia, incorporare gradualmente i liquidi e aggiungere il sale. Lavorare inizialmente a bassa velocità, aumentando progressivamente, per 8–10 minuti.",
      timers: [{ label: "Impastamento", duration: { min: 8, max: 10 } }],
    },
    {
      id: "riposo",
      phase: "riposo",
      title: "Riposo",
      body: "Lasciare riposare l'impasto omogeneo, morbido e ben amalgamato nella vasca, coperto, per 25–30 minuti.",
      timers: [{ label: "Riposo in vasca", duration: { min: 25, max: 30 } }],
    },
    {
      id: "formatura",
      phase: "formatura",
      title: "Formatura",
      body: "Rivestire i cestini da lievitazione con un telo spolverato di farina di riso. Trasferire delicatamente l'impasto sul banco e dargli forma rotonda con le mani leggermente infarinate; sistemarlo nel cestino.",
    },
    {
      id: "lievitazione",
      phase: "lievitazione",
      title: "Lievitazione",
      body: "Lasciare lievitare a 26–28 °C fino al volume desiderato. Tempo indicativo 35–60 minuti, da verificare in base alla temperatura e alla risposta dell'impasto.",
      temperature: "26–28 °C",
      timers: [{ label: "Lievitazione", duration: { min: 35, max: 60 } }],
    },
    {
      id: "cottura",
      phase: "cottura",
      title: "Cottura e raffreddamento",
      body: "Preriscaldare a 220 °C. Capovolgere delicatamente il pane sulla superficie di cottura, incidere leggermente se la struttura lo consente e infornare con vapore iniziale. Proseguire a 190–200 °C. Raffreddare completamente su griglia.",
      temperature: "220 → 190–200 °C",
      timers: [
        { label: "Pezzatura 500 g", duration: { min: 40, max: 45 } },
        { label: "Pezzatura 750 g", duration: { min: 45, max: 55 } },
      ],
    },
  ],
  baking: {
    temperatures: [
      { label: "Inizio", value: "220 °C" },
      { label: "Poi", value: "190–200 °C" },
    ],
    rows: [
      { size: "500 g", duration: { min: 40, max: 45 } },
      { size: "750 g", duration: { min: 45, max: 55 } },
    ],
    note: "Infornare con vapore iniziale, poi proseguire a temperatura più bassa.",
  },
  notes: [
    "In impastamento, partire a bassa velocità e aumentare progressivamente.",
    "Il tempo di lievitazione è indicativo: osservare la risposta dell'impasto e la temperatura.",
    "Incidere leggermente solo se la struttura dell'impasto lo consente.",
  ],
  media: {
    atmosphere: {
      src: "/images/tera-creazioni/creazione-13.png",
      alt: "Pagnotta TERA con la crosta infarinata e incisa, appena sfornata",
      ratio: 1.2496,
      verified: false,
      position: "50% 50%",
    },
  },
  status: PENDING_SOURCE,
};
