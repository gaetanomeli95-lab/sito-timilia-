/* ------------------------------------------------------------------ */
/* Registro delle ricette TERA                                         */
/*                                                                     */
/* Per aggiungere una ricetta: creare un file accanto a questo con un  */
/* oggetto Recipe e aggiungerlo all'elenco. Lo slug è permanente:      */
/* /tera/ricette/<slug> può finire su confezioni, messaggi e stampe.   */
/* ------------------------------------------------------------------ */

import type { Recipe } from "./types";
import { panePugliese } from "./pane-pugliese";
import { paneInCassetta } from "./pane-in-cassetta";
import { paneInCestino } from "./pane-in-cestino";
import { filonciniPaniniBocconcini } from "./filoncini-panini-bocconcini";

export type { Recipe } from "./types";

export const recipes: Recipe[] = [panePugliese, paneInCassetta, paneInCestino, filonciniPaniniBocconcini].sort(
  (a, b) => a.order - b.order
);

export function getRecipe(slug: string): Recipe | undefined {
  return recipes.find((r) => r.slug === slug);
}

export function getNeighbours(slug: string) {
  const i = recipes.findIndex((r) => r.slug === slug);
  return {
    prev: i > 0 ? recipes[i - 1] : undefined,
    next: i >= 0 && i < recipes.length - 1 ? recipes[i + 1] : undefined,
  };
}

/** Indirizzo stampato sul QR Code delle confezioni. Non cambiarlo. */
export const QR_PATH = "/tera/ricette";
export const SITE_URL = "https://pizzeriatimilia.com";
