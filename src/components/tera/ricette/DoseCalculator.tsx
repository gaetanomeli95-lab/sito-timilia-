"use client";

import { useEffect, useId, useState } from "react";
import type { Recipe } from "@/data/tera/ricette/types";
import { MIX_PRESETS, formatMixLabel, parseMixInput, scaleQuantity, formatNumber } from "@/lib/tera/scale";
import { AnimatedNumber } from "./motion";

/* Elenco degli ingredienti per la quantità scelta. Riusato anche nella
   Modalità cucina, in versione compatta. */
export function IngredientLedger({
  recipe,
  grams,
  tone = "dark",
  compact = false,
}: {
  recipe: Recipe;
  grams: number;
  tone?: "dark" | "light";
  compact?: boolean;
}) {
  const light = tone === "light";
  const rule = light ? "border-white/12" : "border-[#262b25]/12";
  return (
    <table className="w-full border-collapse">
      <caption className="sr-only">
        Ingredienti per {formatMixLabel(grams)} di miscela
      </caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Ingrediente</th>
          <th scope="col">Quantità</th>
        </tr>
      </thead>
      <tbody>
        {recipe.ingredients.map((ing) => {
          const q = scaleQuantity(ing.quantity, grams, recipe.baseGrams);
          const zero = q.kind === "fixed" && q.zero;
          const note = zero ? "nessuna aggiunta in questa ricetta" : ing.note;
          return (
            <tr key={ing.id} className={`border-b ${rule} ${ing.isBase ? (light ? "text-[#c9d3c2]" : "text-[#5a6957]") : ""}`}>
              <th scope="row" className={`text-left align-baseline font-light ${compact ? "py-3" : "py-4 md:py-5"}`}>
                <span className={`block ${compact ? "text-base" : "text-[1.02rem] md:text-lg"} ${zero ? "opacity-55" : ""}`}>{ing.name}</span>
                {note && (
                  <span className={`mt-1 block text-[11px] uppercase tracking-[0.16em] ${light ? "text-[#f4f1ea]/50" : "text-[#262b25]/50"}`}>
                    {note}
                  </span>
                )}
              </th>
              <td className={`whitespace-nowrap pl-4 text-right align-baseline tabular-nums ${zero ? "opacity-45" : ""}`}>
                {q.kind === "qb" ? (
                  <span className={`${compact ? "text-lg" : "text-xl md:text-2xl"} font-light italic`}>q.b.</span>
                ) : (
                  <>
                    <span className={`${compact ? "text-xl" : "text-[1.6rem] md:text-[2rem]"} font-light leading-none tracking-[-0.02em]`}>
                      <AnimatedNumber value={q.text} />
                    </span>
                    <span className={`ml-1.5 text-xs ${light ? "text-[#f4f1ea]/55" : "text-[#262b25]/50"}`}>g</span>
                  </>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default function DoseCalculator({
  recipe,
  grams,
  onChange,
}: {
  recipe: Recipe;
  grams: number;
  onChange: (grams: number) => void;
}) {
  const id = useId();
  const isPreset = (MIX_PRESETS as readonly number[]).includes(grams);
  const [custom, setCustom] = useState(!isPreset);
  const [draft, setDraft] = useState(isPreset ? "" : formatNumber(grams));
  const [error, setError] = useState<string | null>(null);

  // quantità ripresa dalla memoria locale dopo il primo render
  useEffect(() => {
    if (!(MIX_PRESETS as readonly number[]).includes(grams)) {
      setCustom(true);
      setDraft(formatNumber(grams));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const apply = () => {
    const result = parseMixInput(draft);
    if (result.ok) {
      setError(null);
      onChange(result.grams);
    } else {
      setError(result.error);
    }
  };

  const option =
    "relative flex h-12 cursor-pointer select-none items-center justify-center whitespace-nowrap border px-1 text-[13px] tracking-[0.02em] sm:px-3 sm:text-sm transition-colors duration-300 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#5a6957] md:h-14";
  const on = "border-[#262b25] bg-[#262b25] text-[#f4f1ea]";
  const off = "border-[#262b25]/18 text-[#262b25]/80 hover:border-[#262b25]/45";

  return (
    <div>
      <fieldset>
        <legend className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#262b25]/60 md:text-[11px]">
          Miscela da usare
        </legend>

        <p className="mt-4 flex items-baseline gap-3 text-[#262b25]" aria-live="polite">
          <span className="text-[clamp(3.4rem,10vw,6rem)] font-light leading-[0.9] tracking-[-0.04em] tabular-nums">
            <AnimatedNumber value={formatMixLabel(grams).replace(/ (g|kg)$/, "")} />
          </span>
          <span className="text-xl font-light text-[#5a6957] md:text-2xl">{formatMixLabel(grams).endsWith("kg") ? "kg" : "g"}</span>
          <span className="sr-only">di miscela</span>
        </p>

        <div className="mt-7 grid grid-cols-5 gap-1.5 sm:gap-2">
          {MIX_PRESETS.map((g) => {
            const checked = !custom && grams === g;
            return (
              <label key={g} className="block">
                <input
                  type="radio"
                  name={`${id}-mix`}
                  className="peer sr-only"
                  checked={checked}
                  onChange={() => {
                    setCustom(false);
                    setError(null);
                    onChange(g);
                  }}
                />
                <span className={`${option} ${checked ? on : off}`}>{formatMixLabel(g)}</span>
              </label>
            );
          })}
          <label className="block">
            <input
              type="radio"
              name={`${id}-mix`}
              className="peer sr-only"
              checked={custom}
              onChange={() => {
                setCustom(true);
                setDraft(formatNumber(grams));
              }}
            />
            <span className={`${option} ${custom ? on : off}`}>Altro</span>
          </label>
        </div>

        {custom && (
          <div className="mt-4">
            <label htmlFor={`${id}-custom`} className="text-[11px] uppercase tracking-[0.2em] text-[#262b25]/60">
              Quantità personalizzata, in grammi
            </label>
            <div className="mt-2 flex items-stretch gap-2">
              <div className="relative flex-1">
                <input
                  id={`${id}-custom`}
                  inputMode="decimal"
                  autoComplete="off"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      apply();
                    }
                  }}
                  onBlur={apply}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={`${id}-help`}
                  placeholder="es. 750"
                  className="h-12 w-full border border-[#262b25]/30 bg-transparent px-4 pr-10 text-lg font-light tabular-nums text-[#262b25] outline-none transition-colors placeholder:text-[#262b25]/35 focus:border-[#262b25] md:h-14"
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#262b25]/50">g</span>
              </div>
              <button
                type="button"
                onClick={apply}
                className="h-12 border border-[#262b25] px-5 text-[11px] font-medium uppercase tracking-[0.24em] text-[#262b25] transition-colors hover:bg-[#262b25] hover:text-[#f4f1ea] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5a6957] md:h-14"
              >
                Calcola
              </button>
            </div>
            <p id={`${id}-help`} className={`mt-2 text-sm ${error ? "text-[#8a3b2e]" : "text-[#262b25]/55"}`} aria-live="polite">
              {error ?? "Da 50 g a 10 kg. Puoi scrivere anche 1,5 kg."}
            </p>
          </div>
        )}
      </fieldset>

      <p className="mt-7 max-w-md text-sm font-light leading-[1.75] text-[#262b25]/62">
        Le dosi originali sono scritte per 1 kg di miscela. Il valore di partenza è solo un riferimento per iniziare:
        non indica il formato della confezione.
      </p>
    </div>
  );
}
