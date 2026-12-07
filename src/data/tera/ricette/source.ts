import type { RecipeStatus } from "./types";

/**
 * I PDF originali non erano disponibili durante lo sviluppo: i dati sono
 * trascritti dal file della PR #14 (PDF ricevuti il 7 dicembre 2026) e dal
 * riepilogo del brief. Prima della pubblicazione vanno confrontati riga per
 * riga con i documenti originali; poi impostare sourceVerified a true.
 */
export const PENDING_SOURCE: RecipeStatus = {
  sourceVerified: false,
  source: "Trascrizione da PR #14 e brief — da verificare sui PDF originali",
};
