"use client";

/* ------------------------------------------------------------------ */
/* Timer della Modalità cucina                                         */
/*                                                                     */
/* Facoltativi e locali: contano sul dispositivo, sopravvivono alla    */
/* chiusura della Modalità cucina e al ricaricamento della pagina      */
/* (si basa sull'ora di avvio, non su un contatore). Per le durate     */
/* con un intervallo (35–60 min) avvisa al minimo e al massimo: la     */
/* decisione resta all'occhio di chi impasta.                          */
/* ------------------------------------------------------------------ */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { TimerPreset } from "@/data/tera/ricette/types";
import { readLocal, writeLocal } from "@/lib/tera/storage";

export type KitchenTimer = {
  id: string;
  stepId: string;
  label: string;
  minMs: number;
  maxMs: number | null;
  /** epoch ms dell'ultimo avvio; null se in pausa */
  runningSince: number | null;
  /** millisecondi già trascorsi prima dell'ultimo avvio */
  elapsedBefore: number;
  firedMin: boolean;
  firedMax: boolean;
};

export type TimerView = KitchenTimer & {
  elapsed: number;
  /** "running" | "paused" | "window" (tra minimo e massimo) | "done" */
  state: "running" | "paused" | "window" | "done";
  /** ms al prossimo traguardo (minimo, poi massimo); negativo = oltre */
  remaining: number;
};

type Ctx = {
  timers: TimerView[];
  start: (stepId: string, preset: TimerPreset) => void;
  pause: (id: string) => void;
  resume: (id: string) => void;
  remove: (id: string) => void;
  announcement: string;
};

const TimersContext = createContext<Ctx | null>(null);

const isTimerList = (v: unknown): v is KitchenTimer[] =>
  Array.isArray(v) && v.every((t) => t && typeof t === "object" && typeof (t as KitchenTimer).id === "string" && typeof (t as KitchenTimer).minMs === "number");

function view(t: KitchenTimer, now: number): TimerView {
  const elapsed = t.elapsedBefore + (t.runningSince ? now - t.runningSince : 0);
  const end = t.maxMs ?? t.minMs;
  let state: TimerView["state"] = t.runningSince ? "running" : "paused";
  if (elapsed >= end) state = "done";
  else if (t.maxMs && elapsed >= t.minMs) state = "window";
  const target = elapsed < t.minMs ? t.minMs : end;
  return { ...t, elapsed, state, remaining: target - elapsed };
}

export function formatClock(ms: number) {
  const sign = ms < 0 ? "+" : "";
  const total = Math.floor(Math.abs(ms) / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(h ? 2 : 1, "0");
  return `${sign}${h ? `${h}:` : ""}${mm}:${String(s).padStart(2, "0")}`;
}

export function TimerProvider({ storageKey, children }: { storageKey: string; children: ReactNode }) {
  const [list, setList] = useState<KitchenTimer[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [announcement, setAnnouncement] = useState("");
  const hydrated = useRef(false);
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => {
    const saved = readLocal(`timers:${storageKey}`, isTimerList);
    if (saved) setList(saved);
    hydrated.current = true;
  }, [storageKey]);

  useEffect(() => {
    if (hydrated.current) writeLocal(`timers:${storageKey}`, list);
  }, [list, storageKey]);

  const anyRunning = list.some((t) => t.runningSince);
  useEffect(() => {
    if (!anyRunning) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [anyRunning]);

  const signal = useCallback((message: string) => {
    setAnnouncement(message);
    try {
      navigator.vibrate?.([220, 120, 220, 120, 220]);
    } catch {
      /* vibrazione non disponibile */
    }
    const ctx = audio.current;
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime;
      [0, 0.32, 0.64].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.0001, t0 + offset);
        gain.gain.exponentialRampToValueAtTime(0.18, t0 + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + offset + 0.26);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t0 + offset);
        osc.stop(t0 + offset + 0.3);
      });
    } catch {
      /* audio non disponibile */
    }
  }, []);

  /* Traguardi: minimo e massimo, una sola volta ciascuno */
  useEffect(() => {
    let changed = false;
    const next = list.map((t) => {
      const v = view(t, now);
      if (!t.firedMin && v.elapsed >= t.minMs) {
        changed = true;
        signal(t.maxMs ? `${t.label}: tempo minimo raggiunto. Controlla l'impasto.` : `${t.label}: tempo terminato.`);
        return { ...t, firedMin: true, firedMax: t.maxMs ? t.firedMax : true };
      }
      if (t.maxMs && !t.firedMax && v.elapsed >= t.maxMs) {
        changed = true;
        signal(`${t.label}: tempo massimo raggiunto.`);
        return { ...t, firedMax: true };
      }
      return t;
    });
    if (changed) setList(next);
  }, [now, list, signal]);

  const unlockAudio = () => {
    try {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!audio.current && AC) audio.current = new AC();
      audio.current?.resume().catch(() => undefined);
    } catch {
      /* audio non disponibile */
    }
  };

  const start = useCallback((stepId: string, preset: TimerPreset) => {
    unlockAudio();
    const id = `${stepId}:${preset.label}`;
    const at = Date.now();
    setNow(at);
    setList((prev) => {
      const without = prev.filter((t) => t.id !== id);
      return [
        ...without,
        {
          id,
          stepId,
          label: preset.label,
          minMs: preset.duration.min * 60_000,
          maxMs: preset.duration.max && preset.duration.max !== preset.duration.min ? preset.duration.max * 60_000 : null,
          runningSince: at,
          elapsedBefore: 0,
          firedMin: false,
          firedMax: false,
        },
      ];
    });
  }, []);

  const pause = useCallback((id: string) => {
    const at = Date.now();
    setList((prev) => prev.map((t) => (t.id === id && t.runningSince ? { ...t, elapsedBefore: t.elapsedBefore + at - t.runningSince, runningSince: null } : t)));
  }, []);

  const resume = useCallback((id: string) => {
    unlockAudio();
    const at = Date.now();
    setNow(at);
    setList((prev) => prev.map((t) => (t.id === id && !t.runningSince ? { ...t, runningSince: at } : t)));
  }, []);

  const remove = useCallback((id: string) => setList((prev) => prev.filter((t) => t.id !== id)), []);

  const value = useMemo<Ctx>(
    () => ({ timers: list.map((t) => view(t, now)), start, pause, resume, remove, announcement }),
    [list, now, start, pause, resume, remove, announcement]
  );

  return (
    <TimersContext.Provider value={value}>
      {children}
      <p className="sr-only" role="status" aria-live="assertive">
        {announcement}
      </p>
    </TimersContext.Provider>
  );
}

export function useTimers() {
  const ctx = useContext(TimersContext);
  if (!ctx) throw new Error("useTimers va usato dentro TimerProvider");
  return ctx;
}
