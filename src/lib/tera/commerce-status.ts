/* ------------------------------------------------------------------ */
/* Stato commerciale del ricettario                                    */
/*                                                                     */
/* La vendita online di TERA non è autorizzata. Il ricettario non      */
/* mostra pulsanti di acquisto finché:                                 */
/*   1. RECIPE_PURCHASE_ENABLED non diventa true, E                    */
/*   2. la miscela ha un productId confermato in data/tera/blends.ts,  */
/*      E il prodotto esiste in data/teraProducts.ts.                  */
/* Questo flag NON abilita il checkout: /api/checkout resta chiuso     */
/* lato server finché non viene riattivato lì, intenzionalmente.       */
/* ------------------------------------------------------------------ */

import { teraProducts } from "@/data/teraProducts";
import { getBlend } from "@/data/tera/blends";

export const RECIPE_PURCHASE_ENABLED = false;

export type BlendPurchase = {
  productId: string;
  productName: string;
};

/** Restituisce il prodotto da proporre accanto alla ricetta, oppure null. */
export function getBlendPurchase(blendId: string): BlendPurchase | null {
  if (!RECIPE_PURCHASE_ENABLED) return null;
  const productId = getBlend(blendId)?.commerce.productId;
  if (!productId) return null;
  const product = teraProducts.find((p) => p.id === productId);
  return product ? { productId: product.id, productName: product.name } : null;
}
