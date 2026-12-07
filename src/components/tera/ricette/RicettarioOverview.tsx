"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { Recipe } from "@/data/tera/ricette/types";
import { formatDuration, formatOven } from "@/lib/tera/scale";
import Grain from "@/components/tera/Grain";
import { Chapter, Reveal } from "./motion";
import { EASE, MINERAL, MINERAL_DEEP, container, pad2 } from "./tokens";

const HERO = {
  src: "/images/tera-hero-2.png",
  alt: "Mani che lavorano un impasto sul banco infarinato, accanto a ciotole di farina",
};
const STILL_LIFE = {
  src: "/images/tera-hero-1.png",
  alt: "Farine, impasto e ciotole su un tavolo di legno davanti a una parete verde salvia",
};

const oven = (r: Recipe) => formatOven(r.baking.temperatures.map((t) => t.value));
const rising = (r: Recipe) => r.timeline.find((p) => p.phase === "lievitazione");

/* ------------------------------------------------------------------ */
/* Hero — chi arriva dal QR deve trovare subito la ricetta             */
/* ------------------------------------------------------------------ */

function Hero({ recipes }: { recipes: Recipe[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [0, 120]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-[#2b312a] text-[#f4f1ea]">
      <motion.div style={reduce ? undefined : { y: imgY }} className="absolute inset-0">
        <motion.div
          initial={{ scale: reduce ? 1 : 1.07 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.6, ease: EASE }}
          className="absolute inset-0"
        >
          <Image
            src={HERO.src}
            alt={HERO.alt}
            fill
            priority
            sizes="100vw"
            quality={82}
            className="object-cover object-[30%_50%] md:object-[50%_50%]"
          />
        </motion.div>
      </motion.div>

      {/* il testo vive nell'ombra; su telefono l'indice sale dal basso */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(28,34,27,0.72)_0%,rgba(28,34,27,0.38)_30%,rgba(28,34,27,0.55)_55%,rgba(28,34,27,0.94)_100%)] md:bg-[linear-gradient(90deg,rgba(28,34,27,0.86)_0%,rgba(28,34,27,0.5)_42%,rgba(28,34,27,0.35)_60%,rgba(28,34,27,0.82)_100%)]" />
      <Grain light />

      <div className={`${container} relative z-10 grid min-h-[100svh] content-between gap-7 pb-14 pt-[6.25rem] md:gap-10 md:pb-24 md:pt-36 lg:grid-cols-[1.15fr_0.85fr] lg:content-end lg:items-end lg:gap-20`}>
        <div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.1, delay: reduce ? 0 : 0.15 }}>
            <Image
              src="/images/tera-logo-transparent.png"
              alt="TERA — Pura Natura"
              width={1983}
              height={793}
              priority
              sizes="(max-width: 768px) 36vw, 208px"
              className="h-auto w-[min(32vw,7.5rem)] md:w-[13rem]"
            />
          </motion.div>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: reduce ? 0 : 0.35 }}
            className="mt-5 block text-[10px] font-medium uppercase tracking-[0.36em] text-[#f4f1ea]/72 md:mt-10 md:text-xs"
          >
            Il ricettario della miscela
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: reduce ? 0 : 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.15, delay: reduce ? 0 : 0.45, ease: EASE }}
            className="mt-3 text-[clamp(2.15rem,6.2vw,5.4rem)] font-light leading-[1.04] tracking-[-0.025em] text-[#f7f5ee] md:mt-5"
          >
            La ricerca continua.
            <br />
            <span className="text-[#c9d3c2]">Nelle tue mani.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: reduce ? 0 : 0.65, ease: EASE }}
            className="mt-4 max-w-md text-[0.92rem] font-light leading-[1.65] text-[#f4f1ea]/80 md:mt-7 md:text-base md:leading-[1.75]"
          >
            Le ricette professionali del laboratorio TERA, con le dosi calcolate sulla miscela che hai in cucina. Un passaggio
            alla volta.
          </motion.p>
        </div>

        {/* L'indice: la scelta della ricetta è già nella prima schermata */}
        <motion.nav
          aria-label="Scegli la ricetta"
          initial={{ opacity: 0, y: reduce ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: reduce ? 0 : 0.85, ease: EASE }}
          className="lg:pb-2"
        >
          <p className="flex items-center gap-4 text-[10px] font-medium uppercase tracking-[0.32em] text-[#c9d3c2]">
            Scegli la ricetta
            <span className="h-px flex-1 bg-white/20" />
          </p>
          <ul className="mt-2">
            {recipes.map((r) => (
              <li key={r.slug} className="border-b border-white/14">
                <Link
                  href={`/tera/ricette/${r.slug}`}
                  className="group grid min-h-[3.25rem] grid-cols-[2.2rem_1fr_auto] items-center gap-x-3 py-2.5 outline-none focus-visible:bg-white/5 md:min-h-[4.25rem]"
                >
                  <span className="text-[11px] tabular-nums tracking-[0.2em] text-[#f4f1ea]/50">{pad2(r.order)}</span>
                  <span className="text-[1.15rem] font-light leading-snug tracking-[-0.01em] text-[#f7f5ee] transition-colors duration-500 group-hover:text-[#c9d3c2] md:text-[1.4rem]">
                    {r.name}
                  </span>
                  <span className="flex items-center gap-3 text-[11px] tabular-nums text-[#f4f1ea]/55">
                    <span className="hidden sm:inline">{r.hydration}</span>
                    <span aria-hidden className="text-base text-[#c9d3c2] transition-transform duration-500 group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </motion.nav>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-12 md:h-20" style={{ background: `linear-gradient(to bottom, transparent, ${MINERAL_DEEP})` }} />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Le preparazioni — tavole a tutta larghezza, alternate               */
/* ------------------------------------------------------------------ */

function Spread({ recipe, index }: { recipe: Recipe; index: number }) {
  const flip = index % 2 === 1;
  const rise = rising(recipe);
  const photo = recipe.media.result?.verified ? recipe.media.result : recipe.media.atmosphere;
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-28, 28]);

  return (
    <li className="border-t border-white/10 first:border-t-0">
      <Link
        href={`/tera/ricette/${recipe.slug}`}
        className="group grid items-center gap-8 py-12 outline-none md:grid-cols-12 md:gap-14 md:py-20"
        aria-label={`${recipe.name}: apri la ricetta`}
      >
        <Reveal className={`md:col-span-7 ${flip ? "md:order-2" : ""}`}>
          <figure>
            <div
              ref={ref}
              className="edge-fade-soft relative aspect-[4/3] overflow-hidden bg-[#2b312a] group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-[#c9d3c2] md:aspect-[5/4]"
            >
              {photo && (
                <motion.div style={reduce ? undefined : { y }} className="absolute -inset-y-8 inset-x-0">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 56vw"
                    quality={80}
                    className="object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-[1.04]"
                    style={{ objectPosition: recipe.media.atmosphere?.position }}
                  />
                </motion.div>
              )}
              <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(28,34,27,0.35)_0%,transparent_40%)]" />
              <span className="absolute left-4 top-4 text-[10px] uppercase tracking-[0.3em] text-[#f4f1ea]/85 md:left-6 md:top-6">
                Tav. {pad2(recipe.order)}
              </span>
            </div>
            {photo && !photo.verified && (
              <figcaption className="mt-3 text-[10px] uppercase tracking-[0.22em] text-[#f4f1ea]/40">
                Archivio TERA · immagine indicativa
              </figcaption>
            )}
          </figure>
        </Reveal>

        <div className={`md:col-span-5 ${flip ? "md:order-1" : ""}`}>
          <Reveal>
            <span className="block text-[clamp(3rem,6vw,5rem)] font-light leading-none tracking-[-0.05em] text-[#c9d3c2]/70 tabular-nums">
              {pad2(recipe.order)}
            </span>
          </Reveal>
          <Reveal delay={0.06}>
            <h3 className="mt-4 max-w-[14ch] text-[clamp(1.9rem,3.6vw,3.1rem)] font-light leading-[1.06] tracking-[-0.025em] text-[#f7f5ee]">
              {recipe.name}
            </h3>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-4 max-w-sm text-[0.98rem] font-light leading-[1.75] text-[#f4f1ea]/72">{recipe.short}</p>
          </Reveal>
          <Reveal delay={0.14}>
            <dl className="mt-8 grid grid-cols-[1fr_1fr_1.35fr] gap-4 border-t border-white/15 pt-5">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.22em] text-[#c9d3c2]/75">Idratazione</dt>
                <dd className="mt-1.5 text-base font-light tabular-nums text-[#f7f5ee] md:text-lg">{recipe.hydration}</dd>
              </div>
              {rise && (
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.22em] text-[#c9d3c2]/75">Lievitazione</dt>
                  <dd className="mt-1.5 text-base font-light tabular-nums text-[#f7f5ee] md:text-lg">{formatDuration(rise.duration)}</dd>
                </div>
              )}
              <div>
                <dt className="text-[10px] uppercase tracking-[0.22em] text-[#c9d3c2]/75">Forno</dt>
                <dd className="mt-1.5 text-base font-light tabular-nums text-[#f7f5ee] md:text-lg">{oven(recipe)}</dd>
              </div>
            </dl>
          </Reveal>
          <Reveal delay={0.18}>
            <span className="mt-8 inline-flex h-14 items-center gap-3 bg-[#f4f1ea] px-7 text-[11px] font-medium uppercase tracking-[0.26em] text-[#262e26] transition-colors duration-500 group-hover:bg-[#c9d3c2]">
              Apri la ricetta
              <span aria-hidden className="transition-transform duration-500 group-hover:translate-x-1.5">
                →
              </span>
            </span>
          </Reveal>
        </div>
      </Link>
    </li>
  );
}

function Preparations({ recipes }: { recipes: Recipe[] }) {
  return (
    <section
      id="ricette"
      className="relative scroll-mt-20 overflow-hidden text-[#f4f1ea]"
      style={{ background: `linear-gradient(180deg, ${MINERAL_DEEP} 0%, ${MINERAL} 45%, ${MINERAL_DEEP} 100%)` }}
    >
      <Grain light />
      <div className={`${container} relative pb-[6svh] pt-[10svh] md:pt-[14svh]`}>
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-end lg:gap-24">
          <div>
            <Reveal>
              <Chapter number="01" title="Le preparazioni" tone="light" />
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="mt-8 text-[clamp(2.1rem,5vw,4.4rem)] font-light leading-[1.05] tracking-[-0.025em] text-[#f7f5ee]">
                Una miscela.
                <br />
                <span className="text-[#c9d3c2]">Quattro pani.</span>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.12}>
            <p className="max-w-md text-[0.98rem] font-light leading-[1.85] text-[#f4f1ea]/74 md:text-lg">
              Ogni ricetta nasce da una scheda professionale: dosi per 1 kg di miscela, impasto, riposi, lievitazione e
              cottura per pezzatura. Qui le trovi ricalcolate per la quantità che usi.
            </p>
          </Reveal>
        </div>
        <ol className="mt-10 md:mt-12">
          {recipes.map((r, i) => (
            <Spread key={r.slug} recipe={r} index={i} />
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Prima di iniziare — il metodo comune                                 */
/* ------------------------------------------------------------------ */

const METHOD = [
  {
    title: "Pesa tutto",
    body: "Le dosi sono in grammi, acqua compresa. Scegli la quantità di miscela: ogni ingrediente si ricalcola da solo.",
  },
  {
    title: "Planetaria con la foglia",
    body: "Tutte le ricette sono scritte per l'impastamento in planetaria con la foglia: prima i liquidi, poi la miscela.",
  },
  {
    title: "Il tempo lo decide l'impasto",
    body: "Le lievitazioni sono indicate tra 24 e 28 °C. Con temperature diverse i tempi cambiano: guarda il volume, non solo l'orologio.",
  },
  {
    title: "Modalità cucina",
    body: "In ogni ricetta: un passaggio alla volta, testo grande, timer facoltativi e, dove il browser lo permette, lo schermo che resta acceso.",
  },
];

function Method() {
  return (
    <section className="relative overflow-hidden bg-[#f4f1ea] text-[#262b25]">
      <Grain />
      <div className={`${container} relative grid gap-14 py-[10svh] md:py-[14svh] lg:grid-cols-[0.9fr_1.1fr] lg:gap-24`}>
        <div>
          <Reveal>
            <Chapter number="02" title="Prima di iniziare" />
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="mt-8 max-w-[14ch] text-[clamp(2rem,4.4vw,3.8rem)] font-light leading-[1.08] tracking-[-0.02em]">
              Cambia la materia. <span className="text-[#5a6957]">Non cambia l'attenzione.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.14} className="mt-12 hidden lg:block">
            <div className="edge-fade relative aspect-[4/3] overflow-hidden">
              <Image
                src={STILL_LIFE.src}
                alt={STILL_LIFE.alt}
                fill
                sizes="(max-width: 1024px) 0px, 40vw"
                quality={78}
                className="object-cover object-[72%_70%]"
              />
            </div>
          </Reveal>
        </div>
        <ol className="border-t border-[#262b25]/12 lg:mt-24">
          {METHOD.map((m, i) => (
            <li key={m.title} className="border-b border-[#262b25]/12">
              <Reveal delay={i * 0.07} className="grid grid-cols-[2.5rem_1fr] gap-x-4 py-7 md:grid-cols-[3.5rem_1fr] md:py-9">
                <span className="pt-1.5 text-xs tabular-nums tracking-[0.2em] text-[#262b25]/45">{pad2(i + 1)}</span>
                <div>
                  <h3 className="text-[1.35rem] font-light leading-tight tracking-[-0.01em] md:text-[1.7rem]">{m.title}</h3>
                  <p className="mt-3 max-w-[48ch] text-[0.98rem] font-light leading-[1.8] text-[#262b25]/72">{m.body}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Chiusura                                                             */
/* ------------------------------------------------------------------ */

function Closing() {
  const reduce = useReducedMotion();
  const lines = ["Una miscela.", "Un metodo.", "La tua creazione."];
  return (
    <section className="relative overflow-hidden text-[#f4f1ea]" style={{ background: `linear-gradient(180deg, ${MINERAL} 0%, ${MINERAL_DEEP} 100%)` }}>
      <Grain light />
      <div className={`${container} relative flex flex-col items-center py-[14svh] text-center md:py-[18svh]`}>
        {lines.map((line, i) => (
          <motion.p
            key={line}
            initial={{ opacity: 0, y: reduce ? 0 : 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-16% 0px" }}
            transition={{ duration: 1.1, delay: i * 0.22, ease: EASE }}
            className={`text-[clamp(1.9rem,5vw,4.6rem)] font-light leading-[1.14] tracking-[-0.02em] ${
              i === 2 ? "text-[#c9d3c2]" : "text-[#f7f5ee]"
            }`}
          >
            {line}
          </motion.p>
        ))}
        <Reveal delay={0.5} className="mt-12 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 md:mt-16">
          <a
            href="#ricette"
            className="group inline-flex items-center gap-3 border-b border-white/25 pb-2 text-[11px] font-medium uppercase tracking-[0.26em] text-[#f4f1ea]/80 transition-colors duration-500 hover:border-[#c9d3c2] hover:text-[#c9d3c2] md:text-xs"
          >
            Torna alle ricette <span aria-hidden>↑</span>
          </a>
          <Link
            href="/tera"
            className="group inline-flex items-center gap-3 border-b border-white/25 pb-2 text-[11px] font-medium uppercase tracking-[0.26em] text-[#f4f1ea]/80 transition-colors duration-500 hover:border-[#c9d3c2] hover:text-[#c9d3c2] md:text-xs"
          >
            Il progetto TERA
            <span aria-hidden className="transition-transform duration-500 group-hover:translate-x-1.5">
              →
            </span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export default function RicettarioOverview({ recipes }: { recipes: Recipe[] }) {
  return (
    <div className="relative overflow-x-clip bg-[#f4f1ea] text-[#262b25]">
      <Hero recipes={recipes} />
      <Preparations recipes={recipes} />
      <Method />
      <Closing />
    </div>
  );
}
