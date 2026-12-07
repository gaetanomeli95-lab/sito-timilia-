import type { Recipe } from "./types";
import { PENDING_SOURCE } from "./source";

export const filonciniPaniniBocconcini: Recipe = {
  slug: "filoncini-panini-bocconcini",
  order: 4,
  name: "Filoncini, panini e bocconcini",
  short: "Un solo impasto per molte pezzature, dal panino al pane grande.",
  intro: "Una ricetta per diverse pezzature, dai panini ai filoncini e alle pagnotte.",
  family: "pane",
  plate: "pezzature",
  blendId: "mix-gluten-free",
  hydration: "80–85%",
  baseGrams: 1000,
  ingredients: [
    { id: "mix", name: "Mix Gluten Free TERA", quantity: { kind: "fixed", value: 1000 }, unit: "g", isBase: true },
    {
      id: "acqua",
      name: "Acqua",
      quantity: { kind: "range", min: 800, max: 850 },
      unit: "g",
      note: "partire dalla quantità minore",
    },
    { id: "olio", name: "Olio extravergine d'oliva", quantity: { kind: "fixed", value: 30 }, unit: "g" },
    { id: "zucchero", name: "Zucchero", quantity: { kind: "fixed", value: 50 }, unit: "g" },
    { id: "lievito", name: "Lievito di birra secco", quantity: { kind: "fixed", value: 10 }, unit: "g" },
    { id: "sale", name: "Sale aggiuntivo", quantity: { kind: "fixed", value: 0 }, unit: "g" },
  ],
  timeline: [
    { phase: "impasto", label: "Impasto", duration: { min: 8, max: 10 } },
    { phase: "riposo", label: "Riposo", duration: { min: 15, max: 20 } },
    { phase: "lievitazione", label: "Lievitazione", duration: { min: 45, max: 75 }, temperature: "26–28 °C" },
    { phase: "cottura", label: "Cottura", duration: { min: 20, max: 55 }, temperature: "220 → 190–200 °C" },
  ],
  steps: [
    {
      id: "liquidi",
      phase: "liquidi",
      title: "Preparazione dei liquidi",
      body: "Versare la quantità inferiore di acqua indicata nella vasca. Aggiungere lievito secco e zucchero, mescolare fino a completa dispersione e unire l'olio extravergine d'oliva. Tenere da parte l'eventuale acqua rimanente per correggere l'idratazione.",
    },
    {
      id: "impasto",
      phase: "impasto",
      title: "Impastamento",
      body: "Versare il Mix TERA nella planetaria con la foglia. Avviare a bassa velocità, incorporare gradualmente i liquidi e aumentare progressivamente la velocità. Lavorare 8–10 minuti fino a ottenere un impasto omogeneo, morbido e ben strutturato, più appiccicoso di quello tradizionale.",
      timers: [{ label: "Impastamento", duration: { min: 8, max: 10 } }],
    },
    {
      id: "riposo",
      phase: "riposo",
      title: "Riposo",
      body: "Lasciare riposare coperto 15–20 minuti per consentire al mix di assorbire l'acqua.",
      timers: [{ label: "Riposo", duration: { min: 15, max: 20 } }],
    },
    {
      id: "formatura",
      phase: "formatura",
      title: "Formatura",
      body: "Suddividere in panini da 100 g, panini grandi da 150 g, filoncini da 300 g, pagnotte da 500 g o pane grande da 750 g. Modellare delicatamente con mani leggermente bagnate o unte e utilizzare stampi o cestini adatti alla panificazione senza glutine.",
    },
    {
      id: "lievitazione",
      phase: "lievitazione",
      title: "Lievitazione",
      body: "Lasciare lievitare a 26–28 °C per circa 45–75 minuti. L'impasto deve aumentare sensibilmente di volume senza arrivare a una sovralievitazione.",
      temperature: "26–28 °C",
      timers: [{ label: "Lievitazione", duration: { min: 45, max: 75 } }],
    },
    {
      id: "cottura",
      phase: "cottura",
      title: "Cottura e raffreddamento",
      body: "In forno professionale ventilato o statico: iniziare a 220 °C con vapore per 10 minuti, poi proseguire a 190–200 °C. Verificare i tempi in base al forno e al peso. Terminare con valvola aperta o senza vapore per asciugare la crosta. Raffreddare completamente su griglia prima del taglio.",
      temperature: "220 → 190–200 °C",
      timers: [
        { label: "Vapore iniziale a 220 °C", duration: { min: 10 } },
        { label: "Panini", duration: { min: 20, max: 25 } },
        { label: "Filoncini", duration: { min: 30, max: 35 } },
        { label: "Pagnotte 500 g", duration: { min: 40, max: 45 } },
        { label: "Pagnotte 750 g", duration: { min: 45, max: 55 } },
      ],
    },
  ],
  baking: {
    temperatures: [
      { label: "Primi 10 min, con vapore", value: "220 °C" },
      { label: "Poi", value: "190–200 °C" },
    ],
    rows: [
      { size: "Panini", duration: { min: 20, max: 25 } },
      { size: "Filoncini", duration: { min: 30, max: 35 } },
      { size: "Pagnotte 500 g", duration: { min: 40, max: 45 } },
      { size: "Pagnotte 750 g", duration: { min: 45, max: 55 } },
    ],
    note: "Indicazioni per forno professionale ventilato o statico. Verificare i tempi in base al forno e al peso.",
  },
  notes: [
    "Iniziare con la quantità minore di acqua e tenere da parte il resto per correggere l'idratazione.",
    "L'impasto è più appiccicoso di quello tradizionale: modellarlo con mani leggermente bagnate o unte.",
    "Pezzature: panini 100 g, panini grandi 150 g, filoncini 300 g, pagnotte 500 g, pane grande 750 g.",
    "Il volume deve crescere sensibilmente, senza arrivare alla sovralievitazione.",
  ],
  media: {
    atmosphere: {
      src: "/images/tera-creazioni/creazione-8.png",
      alt: "Filoni di pane TERA con crosta dorata su una griglia",
      ratio: 0.7500,
      verified: false,
      position: "50% 40%",
    },
  },
  status: PENDING_SOURCE,
};
