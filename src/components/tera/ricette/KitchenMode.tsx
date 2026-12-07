"use client";

/* ------------------------------------------------------------------ */
/* Modalità cucina                                                     */
/*                                                                     */
/* Un passaggio alla volta, testo grande, pulsanti dove arriva il      */
/* pollice. Pensata per chi ha le mani nella farina: si avanza anche   */
/* con uno scorrimento laterale o con le frecce della tastiera.        */
/* ------------------------------------------------------------------ */

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play, Scale, X } from "lucide-react";
import type { Recipe, Step, TimerPreset } from "@/data/tera/ricette/types";
import { formatDuration, formatMixLabel } from "@/lib/tera/scale";
import { readLocal, writeLocal } from "@/lib/tera/storage";
import { useWakeLock } from "@/lib/tera/useWakeLock";
import { NOISE } from "@/components/tera/Grain";
import { IngredientLedger } from "./DoseCalculator";
import { PHASE_LABEL } from "./RecipeSections";
import { formatClock, useTimers, type TimerView } from "./timers";
import { EASE, pad2 } from "./tokens";

type Saved = { step: number; at: number };
const isSaved = (v: unknown): v is Saved =>
  !!v && typeof v === "object" && typeof (v as Saved).step === "number" && typeof (v as Saved).at === "number";
const RESUME_WINDOW_MS = 12 * 60 * 60 * 1000;

function TimerControl({ step, preset }: { step: Step; preset: TimerPreset }) {
  const { timers, start, pause, resume, remove } = useTimers();
  const t: TimerView | undefined = timers.find((x) => x.id === `${step.id}:${preset.label}`);

  if (!t) {
    return (
      <button
        type="button"
        onClick={() => start(step.id, preset)}
        className="group flex min-h-[3.75rem] w-full items-center justify-between gap-4 border border-white/18 px-5 text-left transition-colors hover:border-[#c9d3c2]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9d3c2]"
      >
        <span className="flex flex-col">
          <span className="text-[15px] font-light text-[#f7f5ee]">{preset.label}</span>
          <span className="text-xs tabular-nums text-[#f4f1ea]/55">{formatDuration(preset.duration)}</span>
        </span>
        <span className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9d3c2]">
          <Play className="h-4 w-4" strokeWidth={1.5} aria-hidden />
          Avvia timer
        </span>
      </button>
    );
  }

  const status =
    t.state === "done"
      ? t.maxMs
        ? "Tempo massimo superato"
        : "Tempo terminato"
      : t.state === "window"
        ? "Minimo raggiunto: controlla l'impasto"
        : t.state === "paused"
          ? "In pausa"
          : t.maxMs
            ? "Al tempo minimo"
            : "Tempo rimanente";

  const alert = t.state === "done" || t.state === "window";

  return (
    <div className={`border px-5 py-4 transition-colors ${alert ? "border-[#c9d3c2] bg-[#c9d3c2]/[0.08]" : "border-white/18"}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="block text-[15px] font-light text-[#f7f5ee]">{preset.label}</span>
          <span className={`mt-0.5 block text-xs ${alert ? "text-[#c9d3c2]" : "text-[#f4f1ea]/55"}`}>{status}</span>
        </div>
        <span className="text-[2.4rem] font-light leading-none tracking-[-0.03em] tabular-nums text-[#f7f5ee]" aria-hidden>
          {formatClock(t.state === "window" ? (t.maxMs ?? 0) - t.elapsed : t.remaining)}
        </span>
      </div>
      {t.maxMs && (
        <p className="mt-2 text-xs tabular-nums text-[#f4f1ea]/50">
          Da {formatDuration({ min: t.minMs / 60000 })} a {formatDuration({ min: t.maxMs / 60000 })}
          {t.state === "window" && " · restano fino al massimo"}
        </p>
      )}
      <div className="mt-4 flex gap-2">
        {t.runningSince ? (
          <button
            type="button"
            onClick={() => pause(t.id)}
            className="flex h-12 flex-1 items-center justify-center gap-2 border border-white/20 text-[11px] font-medium uppercase tracking-[0.22em] text-[#f4f1ea] hover:bg-white/5"
          >
            <Pause className="h-4 w-4" strokeWidth={1.5} aria-hidden /> Pausa
          </button>
        ) : (
          <button
            type="button"
            onClick={() => resume(t.id)}
            className="flex h-12 flex-1 items-center justify-center gap-2 border border-white/20 text-[11px] font-medium uppercase tracking-[0.22em] text-[#f4f1ea] hover:bg-white/5"
          >
            <Play className="h-4 w-4" strokeWidth={1.5} aria-hidden /> Riprendi
          </button>
        )}
        <button
          type="button"
          onClick={() => remove(t.id)}
          className="flex h-12 flex-1 items-center justify-center border border-white/20 text-[11px] font-medium uppercase tracking-[0.22em] text-[#f4f1ea]/75 hover:bg-white/5"
        >
          {t.state === "done" ? "Chiudi" : "Annulla"}
        </button>
      </div>
    </div>
  );
}

export default function KitchenMode({
  recipe,
  grams,
  startAt,
  onClose,
}: {
  recipe: Recipe;
  grams: number;
  /** passaggio richiesto esplicitamente ("Segui da qui"), altrimenti si riprende */
  startAt: number | null;
  onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const total = recipe.steps.length;
  const storeKey = `cucina:${recipe.slug}`;
  const [index, setIndex] = useState(() => {
    if (startAt !== null) return startAt;
    const saved = typeof window !== "undefined" ? readLocal(storeKey, isSaved) : null;
    return saved && Date.now() - saved.at < RESUME_WINDOW_MS && saved.step < total ? saved.step : 0;
  });
  const [resumed] = useState(() => startAt === null && index > 0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [dosesOpen, setDosesOpen] = useState(false);
  const [wakeHint, setWakeHint] = useState(false);
  const wake = useWakeLock();
  const dialog = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const finished = index >= total;

  const go = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(total, next));
      setDirection(clamped > index ? 1 : -1);
      setIndex(clamped);
      setDosesOpen(false);
    },
    [index, total]
  );

  useEffect(() => {
    writeLocal(storeKey, { step: Math.min(index, total - 1), at: Date.now() });
  }, [index, storeKey, total]);

  /* pagina sotto ferma, focus nel dialogo, ritorno del focus all'uscita */
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      opener?.focus?.();
    };
  }, []);

  const { release } = wake;
  useEffect(() => () => void release(), [release]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (dosesOpen) setDosesOpen(false);
        else onClose();
      }
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT") return;
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, onClose, dosesOpen]);

  const step = recipe.steps[Math.min(index, total - 1)];

  const toggleWake = async () => {
    if (!wake.supported) {
      setWakeHint((v) => !v);
      return;
    }
    if (wake.active) await wake.release();
    else await wake.request();
  };

  const content = (
    <motion.div
      ref={dialog}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`Modalità cucina: ${recipe.name}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-[130] flex flex-col bg-[#262e26] text-[#f4f1ea] outline-none"
      style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-screen"
        style={{ backgroundImage: NOISE, backgroundSize: "220px 220px" }}
      />

      {/* Intestazione */}
      <header className="relative flex items-center justify-between gap-3 px-5 pt-4 md:px-10 md:pt-6">
        <div className="min-w-0">
          <span className="block text-[10px] font-medium uppercase tracking-[0.32em] text-[#c9d3c2]/80">Modalità cucina</span>
          <span className="mt-1 block truncate text-sm font-light text-[#f4f1ea]/85">
            {recipe.name}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleWake}
            aria-pressed={wake.active}
            className={`flex h-11 items-center gap-2 border px-3 text-[10px] font-medium uppercase tracking-[0.2em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9d3c2] ${
              wake.active ? "border-[#c9d3c2] bg-[#c9d3c2] text-[#262e26]" : "border-white/20 text-[#f4f1ea]/80"
            }`}
          >
            <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${wake.active ? "bg-[#262e26]" : "bg-[#f4f1ea]/40"}`} />
            <span className="hidden min-[380px]:inline">Schermo</span> acceso
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Esci dalla Modalità cucina"
            className="flex h-11 w-11 items-center justify-center border border-white/20 transition-colors hover:bg-[#f4f1ea] hover:text-[#262e26] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9d3c2]"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>
      </header>
      {(wakeHint || wake.error) && (
        <p className="relative mx-5 mt-3 text-xs leading-relaxed text-[#f4f1ea]/65 md:mx-10" role="status">
          {wake.error ??
            "Questo browser non permette di tenere acceso lo schermo. Puoi allungare lo spegnimento automatico dalle impostazioni del telefono."}
        </p>
      )}

      {/* Avanzamento */}
      <div className="relative mt-5 px-5 md:mt-8 md:px-10">
        <div className="flex gap-1" aria-hidden>
          {recipe.steps.map((s, i) => (
            <span key={s.id} className="h-[3px] flex-1 bg-white/12">
              <motion.span
                className="block h-full bg-[#c9d3c2]"
                initial={false}
                animate={{ width: i < index || finished ? "100%" : i === index ? "50%" : "0%" }}
                transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}
              />
            </span>
          ))}
        </div>
        <p className="mt-3 flex items-center justify-between text-[11px] tabular-nums tracking-[0.16em] text-[#f4f1ea]/60">
          <span aria-live="polite">
            {finished ? "Completato" : `Passaggio ${index + 1} di ${total}`}
            <span className="text-[#f4f1ea]/40"> · {formatMixLabel(grams)} di miscela</span>
          </span>
          {resumed && !finished && (
            <button type="button" onClick={() => go(0)} className="underline decoration-white/30 underline-offset-4 hover:text-[#c9d3c2]">
              Ripreso da dove eri · ricomincia
            </button>
          )}
        </p>
      </div>

      {/* Il passaggio */}
      <div
        className="relative flex-1 overflow-y-auto overscroll-contain px-5 pb-8 pt-6 md:px-10 md:pt-10"
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          const start = touch.current;
          touch.current = null;
          if (!start) return;
          const dx = e.changedTouches[0].clientX - start.x;
          const dy = e.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > 70 && Math.abs(dy) < 50) go(index + (dx < 0 ? 1 : -1));
        }}
      >
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={finished ? "fine" : step.id}
            custom={direction}
            initial={{ opacity: 0, x: reduce ? 0 : direction * 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reduce ? 0 : direction * -28 }}
            transition={{ duration: reduce ? 0.15 : 0.4, ease: EASE }}
            className="mx-auto max-w-3xl"
          >
            {finished ? (
              <div className="flex min-h-[50svh] flex-col justify-center">
                <span className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#c9d3c2]/80">Fine del procedimento</span>
                <p className="mt-5 text-[clamp(2.2rem,8vw,4rem)] font-light leading-[1.05] tracking-[-0.02em] text-[#f7f5ee]">
                  Buon lavoro.
                  <br />
                  <span className="text-[#c9d3c2]">Il resto è attesa.</span>
                </p>
                <div className="mt-10 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-14 bg-[#f4f1ea] px-7 text-[11px] font-medium uppercase tracking-[0.24em] text-[#262e26] hover:bg-[#c9d3c2]"
                  >
                    Torna alla ricetta
                  </button>
                  <button
                    type="button"
                    onClick={() => go(0)}
                    className="h-14 border border-white/25 px-7 text-[11px] font-medium uppercase tracking-[0.24em] text-[#f4f1ea] hover:bg-white/5"
                  >
                    Ricomincia
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-baseline gap-4">
                  <span className="text-[3rem] font-light leading-none tracking-[-0.04em] text-[#c9d3c2] tabular-nums md:text-[4.5rem]">
                    {pad2(index + 1)}
                  </span>
                  <span className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#f4f1ea]/60">{PHASE_LABEL[step.phase]}</span>
                </div>
                <h2 className="mt-5 text-[clamp(1.8rem,6vw,3rem)] font-light leading-[1.1] tracking-[-0.02em] text-[#f7f5ee]">
                  {step.title}
                </h2>
                <p className="mt-6 text-[1.22rem] font-light leading-[1.65] text-[#f4f1ea]/90 md:text-[1.45rem]">{step.body}</p>
                {step.temperature && (
                  <p className="mt-6 inline-flex items-baseline gap-3 border-t border-white/15 pt-4">
                    <span className="text-[10px] uppercase tracking-[0.26em] text-[#c9d3c2]/80">Temperatura</span>
                    <span className="text-xl font-light tabular-nums text-[#f7f5ee]">{step.temperature}</span>
                  </p>
                )}
                {step.timers && step.timers.length > 0 && (
                  <section className="mt-9" aria-label="Timer facoltativi">
                    <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#f4f1ea]/55">
                      Timer facoltativi · l'impasto resta il riferimento
                    </p>
                    <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                      {step.timers.map((p) => (
                        <TimerControl key={p.label} step={step} preset={p} />
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Le dosi, sopra il passaggio, senza perderlo */}
      <AnimatePresence>
        {dosesOpen && (
          <motion.section
            aria-label="Dosi"
            initial={{ y: reduce ? 0 : "100%", opacity: reduce ? 0 : 1 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: reduce ? 0 : "100%", opacity: reduce ? 0 : 1 }}
            transition={{ duration: reduce ? 0.15 : 0.45, ease: EASE }}
            className="absolute inset-x-0 bottom-0 z-10 max-h-[78svh] overflow-y-auto border-t border-white/15 bg-[#1f261f] px-5 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-6 md:px-10"
          >
            <div className="mx-auto max-w-3xl">
              <div className="flex items-baseline justify-between">
                <span className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#c9d3c2]/80">Le dosi</span>
                <span className="text-sm font-light tabular-nums text-[#f4f1ea]/70">{formatMixLabel(grams)} di miscela</span>
              </div>
              <div className="mt-3">
                <IngredientLedger recipe={recipe} grams={grams} tone="light" compact />
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Comandi: dove arriva il pollice */}
      <nav aria-label="Passaggi" className="relative z-20 grid grid-cols-[3.5rem_1fr_1.5fr] gap-2 border-t border-white/10 bg-[#262e26] px-4 py-3 md:grid-cols-[auto_1fr_1.5fr] md:px-10 md:py-5">
        <button
          type="button"
          onClick={() => setDosesOpen((v) => !v)}
          aria-expanded={dosesOpen}
          className={`flex h-16 items-center justify-center gap-2 border px-3 text-[10px] font-medium uppercase tracking-[0.22em] transition-colors md:px-6 ${
            dosesOpen ? "border-[#c9d3c2] text-[#c9d3c2]" : "border-white/20 text-[#f4f1ea]/85"
          }`}
        >
          <Scale className="h-5 w-5" strokeWidth={1.4} aria-hidden />
          <span className="sr-only md:not-sr-only">Dosi</span>
        </button>
        <button
          type="button"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          className="flex h-16 items-center justify-center gap-2 border border-white/20 text-[11px] font-medium uppercase tracking-[0.22em] text-[#f4f1ea] transition-colors hover:bg-white/5 disabled:opacity-30"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={1.4} aria-hidden /> Indietro
        </button>
        <button
          type="button"
          onClick={() => (finished ? onClose() : go(index + 1))}
          className="flex h-16 items-center justify-center gap-2 bg-[#f4f1ea] text-[11px] font-medium uppercase tracking-[0.22em] text-[#262e26] transition-colors hover:bg-[#c9d3c2]"
        >
          {finished ? "Chiudi" : index === total - 1 ? "Ho finito" : "Avanti"}
          {!finished && <ChevronRight className="h-5 w-5" strokeWidth={1.4} aria-hidden />}
        </button>
      </nav>
    </motion.div>
  );

  return createPortal(content, document.body);
}
