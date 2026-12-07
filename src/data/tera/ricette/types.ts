/* ------------------------------------------------------------------ */
/* Ricettario TERA — modello dei dati                                  */
/*                                                                     */
/* L'interfaccia legge solo questi tipi: aggiungere una ricetta        */
/* (pizza, focaccia, brioche…) significa aggiungere un file di dati    */
/* e registrarlo in ./index.ts, senza toccare i componenti.            */
/* ------------------------------------------------------------------ */

/** Testo che in futuro potrà essere tradotto. Oggi solo italiano. */
export type Text = string;

/** Fotografia o video con il suo stato di verifica. */
export type RecipeMedia = {
  src: string;
  alt: Text;
  /** rapporto larghezza/altezza dell'originale */
  ratio: number;
  /**
   * true solo se la foto mostra davvero il risultato di QUESTA ricetta,
   * realizzata con la miscela TERA e approvata dal cliente.
   */
  verified: boolean;
  credit?: Text;
};

export type RecipeVideo = {
  /** URL di un file ospitato sul sito (mai servizi esterni non verificati) */
  src: string;
  poster?: string;
  title: Text;
  durationSeconds?: number;
};

/** Quantità espressa sulla dose originale di 1.000 g di miscela. */
export type Quantity =
  | { kind: "fixed"; value: number }
  | { kind: "range"; min: number; max: number }
  /** quanto basta: non si scala */
  | { kind: "qb" };

export type Unit = "g";

export type Ingredient = {
  id: string;
  name: Text;
  quantity: Quantity;
  unit: Unit;
  /** la miscela è l'ingrediente di riferimento del calcolatore */
  isBase?: boolean;
  /** precisazione mostrata sotto il nome (es. "per la lavorazione") */
  note?: Text;
};

/** Durata in minuti. max assente = durata singola. */
export type Duration = { min: number; max?: number };

/** Il nome di ciascuna fase serve anche alla linea del tempo. */
export type PhaseKind = "liquidi" | "impasto" | "riposo" | "formatura" | "lievitazione" | "cottura";

export type TimerPreset = {
  label: Text;
  duration: Duration;
};

export type Step = {
  id: string;
  phase: PhaseKind;
  title: Text;
  body: Text;
  /** timer facoltativi proposti nella Modalità cucina */
  timers?: TimerPreset[];
  /** temperatura ambiente o del forno, se pertinente */
  temperature?: Text;
};

export type BakeRow = {
  /** pezzatura o formato (es. "500 g", "Stampi medi") */
  size: Text;
  duration: Duration;
};

export type Baking = {
  /** sequenza delle temperature del forno */
  temperatures: { label: Text; value: Text }[];
  rows: BakeRow[];
  /** indicazioni sul forno (vapore, valvola…) */
  note?: Text;
};

/** Le fasi in sintesi, nell'ordine in cui avvengono. Non si scalano. */
export type Timeline = {
  phase: PhaseKind;
  label: Text;
  duration: Duration;
  temperature?: Text;
}[];

export type RecipeStatus = {
  /** dati verificati sul PDF originale del cliente */
  sourceVerified: boolean;
  /** fonte da cui sono stati trascritti */
  source: Text;
};

export type Recipe = {
  /** slug permanente: compare nell'URL /tera/ricette/<slug>. Mai rinominare. */
  slug: string;
  /** ordine nell'indice */
  order: number;
  name: Text;
  /** riga breve per l'indice */
  short: Text;
  intro: Text;
  /** famiglia di preparazione: utile per filtri futuri */
  family: "pane" | "pizza" | "focaccia" | "lievitati-dolci" | "dolci";
  /** forma disegnata nella tavola tecnica */
  plate: "pagnotta" | "cassetta" | "cestino" | "pezzature";
  /** miscela usata, vedi ../blends.ts */
  blendId: string;
  hydration: Text;
  /** grammi di miscela su cui sono scritte le dosi originali */
  baseGrams: number;
  ingredients: Ingredient[];
  timeline: Timeline;
  steps: Step[];
  baking: Baking;
  /** indicazioni professionali originali, riportate dai documenti */
  notes: Text[];
  media: {
    /** foto del risultato: solo se verificata */
    result?: RecipeMedia;
    /**
     * fotografia d'atmosfera dall'archivio TERA (verified: false): dà materia
     * alla pagina finché non esiste la foto del risultato. Viene sempre
     * accompagnata da una didascalia che la dichiara indicativa.
     */
    atmosphere?: RecipeMedia & { position?: string };
    video?: RecipeVideo;
  };
  status: RecipeStatus;
};
