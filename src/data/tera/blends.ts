/* ------------------------------------------------------------------ */
/* Miscele TERA                                                        */
/*                                                                     */
/* I nomi commerciali definitivi, le confezioni e le grammature non    */
/* sono ancora confermati: qui c'è solo il nome usato nei documenti    */
/* tecnici ("Mix Gluten Free Tera"). Nessun prezzo, nessuna            */
/* composizione, nessun valore nutrizionale.                           */
/* ------------------------------------------------------------------ */

export type Blend = {
  /** identificativo permanente: le ricette lo usano come chiave */
  id: string;
  /** nome mostrato nelle dosi */
  name: string;
  /** false finché il cliente non conferma nome e confezione */
  confirmed: boolean;
  /** foto della confezione reale, quando disponibile */
  packshot?: { src: string; alt: string; ratio: number };
  commerce: {
    /**
     * id del prodotto nell'e-commerce esistente (src/data/teraProducts.ts).
     * null finché la miscela non è associata a un prodotto confermato.
     */
    productId: string | null;
  };
};

export const blends: Record<string, Blend> = {
  "mix-gluten-free": {
    id: "mix-gluten-free",
    name: "Mix Gluten Free TERA",
    confirmed: false,
    commerce: { productId: null },
  },
};

export function getBlend(id: string): Blend | undefined {
  return blends[id];
}
