"use client";

import type { PhaseKind, Recipe } from "@/data/tera/ricette/types";
import { formatDuration } from "@/lib/tera/scale";
import { Reveal } from "./motion";
import { pad2 } from "./tokens";

export const PHASE_LABEL: Record<PhaseKind, string> = {
  liquidi: "Liquidi",
  impasto: "Impasto",
  riposo: "Riposo",
  formatura: "Formatura",
  lievitazione: "Lievitazione",
  cottura: "Cottura",
};

/* Intensità della salvia per fase: dal chiaro della materia al
   minerale del forno. */
const PHASE_TONE: Record<PhaseKind, string> = {
  liquidi: "bg-[#c9d3c2]",
  impasto: "bg-[#c9d3c2]",
  riposo: "bg-[#9aa894]",
  formatura: "bg-[#9aa894]",
  lievitazione: "bg-[#5a6957]",
  cottura: "bg-[#262e26]",
};

/* ------------------------------------------------------------------ */
/* Il tempo — le fasi in proporzione                                   */
/* ------------------------------------------------------------------ */

export function PhaseTimeline({ recipe }: { recipe: Recipe }) {
  const longest = Math.max(...recipe.timeline.map((p) => p.duration.max ?? p.duration.min));
  return (
    <Reveal className="mt-12 md:mt-16">
    <ol className="border-b border-[#262b25]/12">
      {recipe.timeline.map((p, i) => {
        const minW = (p.duration.min / longest) * 100;
        const maxW = ((p.duration.max ?? p.duration.min) / longest) * 100;
        return (
            <li key={p.label} className="grid grid-cols-[1fr_auto] items-end gap-x-6 gap-y-3 border-t border-[#262b25]/12 py-5 md:grid-cols-[14rem_1fr_10rem] md:items-center md:py-6">
              <div>
                <span className="block text-[10px] tabular-nums tracking-[0.2em] text-[#262b25]/45">{pad2(i + 1)}</span>
                <span className="mt-1 block text-lg font-light tracking-[-0.01em] md:text-xl">{p.label}</span>
              </div>
              <div className="text-right md:order-3">
                <span className="block text-lg font-light tabular-nums md:text-xl">{formatDuration(p.duration)}</span>
                {p.temperature && <span className="mt-0.5 block text-xs tabular-nums text-[#262b25]/55">{p.temperature}</span>}
              </div>
              {/* barra: il tratto pieno è il minimo, il tratto chiaro l'intervallo */}
              <div className="relative col-span-2 h-[3px] w-full bg-[#262b25]/[0.07] md:order-2 md:col-span-1" aria-hidden>
                <span className={`absolute inset-y-0 left-0 opacity-35 ${PHASE_TONE[p.phase]}`} style={{ width: `${Math.max(maxW, 2)}%` }} />
                <span className={`absolute inset-y-0 left-0 ${PHASE_TONE[p.phase]}`} style={{ width: `${Math.max(minW, 2)}%` }} />
              </div>
            </li>
        );
      })}
    </ol>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* Il procedimento                                                     */
/* ------------------------------------------------------------------ */

export function RecipeSteps({ recipe, onCook }: { recipe: Recipe; onCook: (stepIndex: number) => void }) {
  return (
    <ol className="mt-12 border-b border-[#262b25]/12 md:mt-16">
      {recipe.steps.map((step, i) => (
        <li key={step.id} className="border-t border-[#262b25]/12">
          <Reveal className="grid grid-cols-[3.2rem_1fr] gap-x-4 py-8 md:grid-cols-[7rem_1fr_15rem] md:gap-x-10 md:py-12">
            <span className="text-[2.2rem] font-light leading-none tracking-[-0.04em] text-[#5a6957] tabular-nums md:text-[3.6rem]">
              {pad2(i + 1)}
            </span>
            <div>
              <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#262b25]/50">{PHASE_LABEL[step.phase]}</span>
              <h3 className="mt-2 text-[1.35rem] font-light leading-[1.2] tracking-[-0.015em] md:text-[1.75rem]">{step.title}</h3>
              <p className="mt-4 max-w-[62ch] text-[1rem] font-light leading-[1.85] text-[#262b25]/78 md:text-[1.06rem]">{step.body}</p>
            </div>
            <div className="col-start-2 mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 md:col-start-3 md:mt-1 md:flex-col md:items-start">
              {step.temperature && (
                <span className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-[0.24em] text-[#262b25]/45">Temperatura</span>
                  <span className="mt-1 text-base font-light tabular-nums">{step.temperature}</span>
                </span>
              )}
              {step.timers && step.timers.length > 0 && (
                <span className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-[0.24em] text-[#262b25]/45">Tempo</span>
                  <span className="mt-1 text-base font-light tabular-nums">
                    {step.timers.length === 1 ? formatDuration(step.timers[0].duration) : "secondo la pezzatura"}
                  </span>
                </span>
              )}
              <button
                type="button"
                onClick={() => onCook(i)}
                className="group inline-flex items-center gap-2 border-b border-[#262b25]/25 pb-1 text-[10px] font-medium uppercase tracking-[0.24em] text-[#262b25]/70 transition-colors hover:border-[#5a6957] hover:text-[#5a6957] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5a6957]"
              >
                Segui da qui
                <span aria-hidden className="transition-transform duration-500 group-hover:translate-x-1">→</span>
              </button>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------ */
/* La cottura — temperature e pezzature                                */
/* ------------------------------------------------------------------ */

export function BakingTable({ recipe }: { recipe: Recipe }) {
  const longest = Math.max(...recipe.baking.rows.map((r) => r.duration.max ?? r.duration.min));
  return (
    <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
      <div>
        <ol className="flex flex-wrap items-end gap-x-6 gap-y-6">
          {recipe.baking.temperatures.map((t, i) => (
            <li key={t.label} className="flex items-end gap-6">
              {i > 0 && (
                <span aria-hidden className="mb-4 text-2xl font-light text-[#c9d3c2]/60">
                  →
                </span>
              )}
              <span className="flex flex-col">
                <span className="text-[10px] uppercase tracking-[0.26em] text-[#c9d3c2]/80">{t.label}</span>
                <span className="mt-2 text-[clamp(2.6rem,7vw,4.6rem)] font-light leading-none tracking-[-0.04em] tabular-nums text-[#f7f5ee]">
                  {t.value}
                </span>
              </span>
            </li>
          ))}
        </ol>
        {recipe.baking.note && (
          <p className="mt-8 max-w-md text-[0.98rem] font-light leading-[1.8] text-[#f4f1ea]/72">{recipe.baking.note}</p>
        )}
      </div>

      <table className="w-full border-collapse self-end">
        <caption className="sr-only">Tempi indicativi di cottura per pezzatura</caption>
        <thead>
          <tr className="border-b border-white/15 text-left">
            <th scope="col" className="pb-3 text-[10px] font-medium uppercase tracking-[0.26em] text-[#c9d3c2]/80">
              Pezzatura
            </th>
            <th scope="col" className="pb-3 text-right text-[10px] font-medium uppercase tracking-[0.26em] text-[#c9d3c2]/80">
              Tempo indicativo
            </th>
          </tr>
        </thead>
        <tbody>
          {recipe.baking.rows.map((r) => (
            <tr key={r.size} className="border-b border-white/10">
              <th scope="row" className="py-5 pr-4 text-left align-middle text-lg font-light text-[#f7f5ee] md:text-xl">
                {r.size}
                <span aria-hidden className="mt-3 block h-[2px] w-full bg-white/[0.06]">
                  <span
                    className="block h-full bg-[#c9d3c2]/70"
                    style={{ width: `${((r.duration.max ?? r.duration.min) / longest) * 100}%` }}
                  />
                </span>
              </th>
              <td className="whitespace-nowrap py-5 text-right align-top text-lg font-light tabular-nums text-[#f7f5ee] md:text-xl">
                {formatDuration(r.duration)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
