"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { EASE } from "./tokens";

/* Le stesse entrate della pagina TERA: lente, brevi, una volta sola. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px -6% 0px" }}
      transition={{ duration: reduce ? 0.4 : 0.9, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* Le cifre cambiano scivolando: si capisce che cosa è cambiato, senza
   distrarre. Con movimento ridotto, cambiano e basta. */
export function AnimatedNumber({ value, className = "" }: { value: string; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <span className={className}>{value}</span>;
  return (
    <span className={`relative inline-flex overflow-hidden align-bottom ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "55%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-55%", opacity: 0 }}
          transition={{ duration: 0.38, ease: EASE }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Chapter({ number, title, tone = "dark" }: { number: string; title: string; tone?: "dark" | "light" }) {
  const light = tone === "light";
  return (
    <div className="flex items-center gap-4">
      <span className={`text-[11px] tabular-nums tracking-[0.2em] ${light ? "text-[#c9d3c2]" : "text-[#5a6957]"}`}>{number}</span>
      <span className={`h-px w-10 ${light ? "bg-white/30" : "bg-[#262b25]/20"}`} />
      <span
        className={`text-[10px] font-medium uppercase tracking-[0.34em] md:text-xs ${
          light ? "text-[#f4f1ea]/70" : "text-[#262b25]/60"
        }`}
      >
        {title}
      </span>
    </div>
  );
}
