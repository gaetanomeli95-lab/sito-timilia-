/* ------------------------------------------------------------------ */
/* Calcolatore delle dosi                                              */
/*                                                                     */
/* quantità = quantità originale × grammi di miscela / grammi base     */
/* I tempi non si scalano mai: restano quelli della ricetta.           */
/* ------------------------------------------------------------------ */

import type { Duration, Quantity } from "@/data/tera/ricette/types";

export const MIX_PRESETS = [250, 500, 1000, 2000] as const;
/** Valore di partenza del calcolatore. Non è la grammatura della confezione. */
export const DEFAULT_MIX_GRAMS = 500;
export const MIN_MIX_GRAMS = 50;
export const MAX_MIX_GRAMS = 10000;

/** Arrotonda in modo leggibile in cucina: 2 decimali sotto il grammo, 1 sopra. */
export function roundGrams(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const factor = Math.abs(value) < 1 ? 100 : 10;
  return Math.round(value * factor) / factor;
}

/** Formattazione italiana: punto per le migliaia, virgola per i decimali. */
export function formatNumber(value: number): string {
  const rounded = roundGrams(value);
  const negative = rounded < 0;
  const [intPart, decPart] = Math.abs(rounded).toString().split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${negative ? "−" : ""}${grouped}${decPart ? `,${decPart}` : ""}`;
}

/** "500 g", "1 kg", "1,5 kg": per indicare la quantità di miscela scelta. */
export function formatMixLabel(grams: number): string {
  if (grams >= 1000 && grams % 100 === 0) return `${formatNumber(grams / 1000)} kg`;
  return `${formatNumber(grams)} g`;
}

export function scaleValue(value: number, mixGrams: number, baseGrams = 1000): number {
  return roundGrams((value * mixGrams) / baseGrams);
}

export type ScaledQuantity =
  | { kind: "fixed"; value: number; text: string; zero: boolean }
  | { kind: "range"; min: number; max: number; text: string }
  | { kind: "qb"; text: string };

export function scaleQuantity(q: Quantity, mixGrams: number, baseGrams = 1000): ScaledQuantity {
  switch (q.kind) {
    case "qb":
      return { kind: "qb", text: "q.b." };
    case "range": {
      const min = scaleValue(q.min, mixGrams, baseGrams);
      const max = scaleValue(q.max, mixGrams, baseGrams);
      return { kind: "range", min, max, text: `${formatNumber(min)}–${formatNumber(max)}` };
    }
    case "fixed": {
      const value = scaleValue(q.value, mixGrams, baseGrams);
      return { kind: "fixed", value, text: formatNumber(value), zero: q.value === 0 };
    }
  }
}

export type ParseResult = { ok: true; grams: number } | { ok: false; error: string };

/**
 * Legge ciò che l'utente scrive: "750", "750 g", "1,5 kg", "1.200".
 * Il punto è inteso come separatore delle migliaia, la virgola come decimale.
 */
export function parseMixInput(raw: string): ParseResult {
  const text = raw.trim().toLowerCase().replace(/\s+/g, "");
  if (!text) return { ok: false, error: "Scrivi quanti grammi di miscela vuoi usare." };

  const match = text.match(/^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(kg|g)?$/);
  if (!match) return { ok: false, error: "Usa solo numeri, ad esempio 750 oppure 1,5 kg." };

  const intPart = match[1].replace(/\./g, "");
  const value = Number(`${intPart}${match[2] ? `.${match[2]}` : ""}`);
  const grams = roundGrams(match[3] === "kg" ? value * 1000 : value);

  if (!Number.isFinite(grams) || grams <= 0) return { ok: false, error: "La quantità deve essere maggiore di zero." };
  if (grams < MIN_MIX_GRAMS) return { ok: false, error: `Il minimo è ${MIN_MIX_GRAMS} g di miscela.` };
  if (grams > MAX_MIX_GRAMS) return { ok: false, error: `Il massimo è ${formatMixLabel(MAX_MIX_GRAMS)} di miscela.` };
  return { ok: true, grams };
}

export function isValidMixGrams(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= MIN_MIX_GRAMS && value <= MAX_MIX_GRAMS;
}

/** "8–10 min", "45 min", "45–75 min": in cucina si ragiona in minuti. */
export function formatDuration(d: Duration): string {
  if (d.max === undefined || d.max === d.min) return `${d.min}\u00a0min`;
  return `${d.min}–\u2060${d.max}\u00a0min`;
}

/** Temperature del forno in sequenza: "220 → 190–200 °C", senza a capo prima di °C. */
export function formatOven(values: string[]): string {
  return values.map((v) => v.replace(/\s*°C$/, "").replace("–", "–\u2060")).join(" → ") + "\u00a0°C";
}
