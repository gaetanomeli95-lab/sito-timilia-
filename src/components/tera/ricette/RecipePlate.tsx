"use client";

/* ------------------------------------------------------------------ */
/* Tavole tecniche                                                     */
/*                                                                     */
/* Finché non esistono fotografie verificate dei risultati, ogni       */
/* ricetta si riconosce da un disegno al tratto, come in un manuale    */
/* di laboratorio: la forma, il gesto chiave, le pezzature. Non        */
/* finge di essere il prodotto finito.                                 */
/* ------------------------------------------------------------------ */

import { createContext, useContext } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { Recipe } from "@/data/tera/ricette/types";
import { EASE } from "./tokens";

type PlateKind = Recipe["plate"];

/* Punti di farina sempre uguali tra server e client */
function dots(seed: number, count: number, inside: (x: number, y: number) => boolean, box: [number, number, number, number]) {
  let s = seed;
  const rand = () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out: { x: number; y: number; r: number }[] = [];
  let guard = 0;
  while (out.length < count && guard++ < count * 30) {
    const x = box[0] + rand() * (box[2] - box[0]);
    const y = box[1] + rand() * (box[3] - box[1]);
    if (inside(x, y)) out.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, r: 0.6 + rand() * 0.9 });
  }
  return out;
}

/** Profilo a cupola appoggiato sulla linea di base */
function dome(x: number, w: number, h: number, base: number, flat = 0.18) {
  const k = w * flat;
  return `M${x},${base} C${x},${base - h * 0.78} ${x + k},${base - h} ${x + w / 2},${base - h} C${x + w - k},${base - h} ${x + w},${base - h * 0.78} ${x + w},${base}`;
}

function Label({ x, y, children, anchor = "start" }: { x: number; y: number; children: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={9.5} letterSpacing={1.8} fill="currentColor" opacity={0.72} style={{ fontFamily: "inherit" }}>
      {children}
    </text>
  );
}

const DrawContext = createContext(true);

function Line({ d, delay = 0, dashed = false, opacity = 1 }: { d: string; delay?: number; dashed?: boolean; opacity?: number }) {
  const draw = useContext(DrawContext);
  return (
    draw && !dashed ? (
      <motion.path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        opacity={opacity}
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 1.6, delay, ease: EASE }}
      />
    ) : (
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        strokeDasharray={dashed ? "3 4" : undefined}
        opacity={opacity}
      />
    )
  );
}

function Dust({ points }: { points: { x: number; y: number; r: number }[] }) {
  const draw = useContext(DrawContext);
  return (
    <motion.g
      initial={draw ? { opacity: 0 } : false}
      whileInView={{ opacity: 0.55 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 1.2, delay: 0.9 }}
      opacity={draw ? undefined : 0.55}
    >
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="currentColor" />
      ))}
    </motion.g>
  );
}

export default function RecipePlate({
  kind,
  className = "",
  label,
  animate = true,
}: {
  kind: PlateKind;
  className?: string;
  label: string;
  animate?: boolean;
}) {
  const reduce = useReducedMotion();
  const draw = animate && !reduce;

  let body: JSX.Element;

  if (kind === "pagnotta") {
    const base = 228;
    const big = dome(70, 230, 92, base, 0.24);
    const small = dome(322, 112, 58, base, 0.24);
    const flour = dots(
      7,
      110,
      (x, y) => {
        const inBig = x > 80 && x < 290 && y > base - 92 && y < base - 60 + Math.abs(x - 185) * 0.25;
        const inSmall = x > 330 && x < 426 && y > base - 58 && y < base - 38 + Math.abs(x - 378) * 0.3;
        return inBig || inSmall;
      },
      [70, base - 96, 440, base - 30]
    );
    body = (
      <>
        <Line d={`M30,${base} H450`} opacity={0.5} />
        <Line d={big} delay={0.15} />
        <Line d={small} delay={0.35} />
        {/* taglio netto delle pezzature */}
        <Line d={`M300,${base} L300,${base - 64}`} dashed opacity={0.6} />
        <Dust points={flour} />
        {/* annotazioni */}
        <Line d={`M215,${base - 86} L246,${base - 132} H330`} delay={1} opacity={0.6} />
        <Label x={334} y={base - 129}>SUPERFICIE INFARINATA</Label>
        <Line d={`M70,${base + 22} H300 M70,${base + 17} V${base + 27} M300,${base + 17} V${base + 27} M322,${base + 22} H434 M322,${base + 17} V${base + 27} M434,${base + 17} V${base + 27}`} delay={0.8} opacity={0.45} />
        <Label x={185} y={base + 44} anchor="middle">750 g</Label>
        <Label x={378} y={base + 44} anchor="middle">250 g</Label>
      </>
    );
  } else if (kind === "cassetta") {
    const top = 104;
    const bottom = 244;
    const tin = `M128,${top} L150,${bottom} H330 L352,${top}`;
    const inner = `M136,${top + 4} L156,${bottom - 6} H324 L344,${top + 4}`;
    const loaf = `M141,${top + 30} C150,${top + 10} 200,${top + 8} 240,${top + 8} C280,${top + 8} 330,${top + 10} 339,${top + 30}`;
    const crumb = dots(11, 70, (x, y) => y > top + 30 && y < bottom - 12 && x > 162 + (y - top) * 0.1 && x < 318 - (y - top) * 0.1, [150, top + 30, 330, bottom - 10]);
    body = (
      <>
        <Line d={`M40,${bottom} H440`} opacity={0.5} />
        <Line d={tin} delay={0.1} />
        <Line d={inner} delay={0.25} opacity={0.5} />
        <Line d={loaf} delay={0.45} />
        <Dust points={crumb} />
        {/* il bordo dello stampo: il limite della lievitazione */}
        <Line d={`M60,${top} H122 M358,${top} H420`} dashed opacity={0.7} />
        <Label x={60} y={top - 10}>BORDO DELLO STAMPO</Label>
        <Line d={`M372,${top + 8} V${top + 34} M368,${top + 12} L372,${top + 6} L376,${top + 12}`} delay={1} opacity={0.6} />
        <Label x={382} y={top + 30}>NON OLTRE</Label>
        <Label x={240} y={bottom + 26} anchor="middle">STAMPO UNTO · IMPASTO LIVELLATO</Label>
      </>
    );
  } else if (kind === "cestino") {
    const cx = 210;
    const cy = 160;
    const rings = [118, 104, 90, 76];
    const flour = dots(23, 120, (x, y) => (x - cx) ** 2 + (y - cy) ** 2 < 64 ** 2, [cx - 66, cy - 66, cx + 66, cy + 66]);
    body = (
      <>
        {rings.map((r, i) => (
          <Line key={r} d={`M${cx - r},${cy} a${r},${r} 0 1,0 ${r * 2},0 a${r},${r} 0 1,0 ${-r * 2},0`} delay={0.1 + i * 0.12} opacity={i === 0 ? 1 : 0.42} />
        ))}
        <Line d={`M${cx - 64},${cy} a64,64 0 1,0 128,0 a64,64 0 1,0 -128,0`} dashed opacity={0.75} />
        <Dust points={flour} />
        <Line d={`M${cx + 84},${cy - 70} L${cx + 128},${cy - 108} H${cx + 236}`} delay={1} opacity={0.6} />
        <Label x={cx + 132} y={cy - 114}>TELO · FARINA DI RISO</Label>
        <Line d={`M${cx + 40},${cy + 40} L${cx + 128},${cy + 96} H${cx + 236}`} delay={1.1} opacity={0.6} />
        <Label x={cx + 132} y={cy + 90}>FORMA ROTONDA</Label>
        <Label x={cx + 132} y={cy + 110}>VISTA DALL'ALTO</Label>
      </>
    );
  } else {
    const base = 210;
    const pieces = [
      { w: 40, h: 26, label: "100 g" },
      { w: 50, h: 32, label: "150 g" },
      { w: 110, h: 28, label: "300 g", flat: 0.08 },
      { w: 82, h: 48, label: "500 g" },
      { w: 100, h: 58, label: "750 g" },
    ];
    let x = 16;
    const placed = pieces.map((p) => {
      const at = x;
      x += p.w + 12;
      return { ...p, x: at };
    });
    body = (
      <>
        <Line d={`M8,${base} H472`} opacity={0.5} />
        {placed.map((p, i) => (
          <g key={p.label}>
            <Line d={dome(p.x, p.w, p.h, base, p.flat ?? 0.22)} delay={0.1 + i * 0.14} />
            <Line d={`M${p.x + p.w / 2},${base + 8} V${base + 16}`} opacity={0.4} />
            <Label x={p.x + p.w / 2} y={base + 32} anchor="middle">{p.label}</Label>
          </g>
        ))}
        <Label x={placed[0].x + 45} y={base + 52} anchor="middle">PANINI</Label>
        <Label x={placed[2].x + placed[2].w / 2} y={base + 52} anchor="middle">FILONCINO</Label>
        <Label x={placed[3].x + 91} y={base + 52} anchor="middle">PAGNOTTE</Label>
      </>
    );
  }

  return (
    <DrawContext.Provider value={draw}>
      <svg viewBox="0 0 480 300" className={className} role="img" aria-label={label}>
        {body}
      </svg>
    </DrawContext.Provider>
  );
}
