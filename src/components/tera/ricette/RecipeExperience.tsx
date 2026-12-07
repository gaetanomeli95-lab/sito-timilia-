"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { Recipe } from "@/data/tera/ricette/types";
import { DEFAULT_MIX_GRAMS, formatDuration, formatMixLabel, formatOven, isValidMixGrams } from "@/lib/tera/scale";
import { readLocal, writeLocal } from "@/lib/tera/storage";
import { getBlendPurchase } from "@/lib/tera/commerce-status";
import Grain from "@/components/tera/Grain";
import DoseCalculator, { IngredientLedger } from "./DoseCalculator";
import KitchenMode from "./KitchenMode";
import RecipePlate from "./RecipePlate";
import { BakingTable, PhaseTimeline, RecipeSteps } from "./RecipeSections";
import { Chapter, Reveal } from "./motion";
import { TimerProvider, formatClock, useTimers } from "./timers";
import { EASE, IVORY, MINERAL, container, pad2 } from "./tokens";

type Neighbour = { slug: string; name: string; order: number; plate: Recipe["plate"] } | null;

const SECTIONS = [
  { id: "dosi", label: "Dosi" },
  { id: "tempi", label: "Tempi" },
  { id: "procedimento", label: "Procedimento" },
  { id: "cottura", label: "Cottura" },
  { id: "note", label: "Note" },
] as const;

function useMixGrams() {
  const [grams, setGrams] = useState(DEFAULT_MIX_GRAMS);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const saved = readLocal("mix-grams", isValidMixGrams);
    if (saved) setGrams(saved);
    setReady(true);
  }, []);
  const update = useCallback((g: number) => {
    setGrams(g);
    writeLocal("mix-grams", g);
  }, []);
  return { grams, setGrams: update, ready };
}

/* ------------------------------------------------------------------ */
/* Intestazione della ricetta                                          */
/* ------------------------------------------------------------------ */

function Fact({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="border-t border-white/15 pt-4">
      <dt className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#c9d3c2]/80">{label}</dt>
      <dd className="mt-2 text-[1.35rem] font-light leading-tight tabular-nums text-[#f7f5ee] md:text-2xl">{value}</dd>
      {sub && <dd className="mt-1 text-xs tabular-nums text-[#f4f1ea]/55">{sub}</dd>}
    </div>
  );
}

function RecipeHeader({
  recipe,
  total,
  onCook,
  headerRef,
}: {
  recipe: Recipe;
  total: number;
  onCook: () => void;
  headerRef: React.RefObject<HTMLElement>;
}) {
  const reduce = useReducedMotion();
  const kneading = recipe.timeline.find((p) => p.phase === "impasto");
  const rising = recipe.timeline.find((p) => p.phase === "lievitazione");
  const oven = formatOven(recipe.baking.temperatures.map((t) => t.value));
  const photo = recipe.media.result?.verified ? recipe.media.result : recipe.media.atmosphere;
  const { scrollYProgress } = useScroll({ target: headerRef, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [0, 110]);

  return (
    <header ref={headerRef} className="tera-print-ink relative overflow-hidden bg-[#2b312a] text-[#f4f1ea]">
      {photo && (
        <motion.div style={reduce ? undefined : { y: imgY }} className="absolute inset-0 print:hidden">
          <motion.div
            initial={{ scale: reduce ? 1 : 1.06 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.4, ease: EASE }}
            className="absolute inset-0"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              priority
              sizes="100vw"
              quality={82}
              className="object-cover"
              style={{ objectPosition: recipe.media.atmosphere?.position }}
            />
          </motion.div>
        </motion.div>
      )}
      {/* come nella pagina TERA: il testo vive nell'ombra */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(28,34,27,0.55)_0%,rgba(28,34,27,0.35)_30%,rgba(38,46,38,0.86)_62%,rgba(38,46,38,0.97)_100%)] md:bg-[linear-gradient(90deg,rgba(38,46,38,0.95)_0%,rgba(38,46,38,0.78)_40%,rgba(38,46,38,0.25)_72%,rgba(38,46,38,0.1)_100%)] print:hidden" />
      <Grain light />

      <div className={`${container} relative flex min-h-[80svh] flex-col justify-end pb-20 pt-[8rem] md:min-h-[94svh] md:pb-28 md:pt-40`}>
        <motion.nav
          aria-label="Percorso"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="flex items-center gap-4 text-[10px] font-medium uppercase tracking-[0.32em] md:text-[11px]"
        >
          <Link href="/tera/ricette" className="text-[#f4f1ea]/75 underline-offset-4 transition-colors hover:text-[#c9d3c2] hover:underline print:hidden">
            Ricettario TERA
          </Link>
          <span className="h-px w-8 bg-white/30 print:hidden" />
          <span className="tabular-nums text-[#c9d3c2]">
            {pad2(recipe.order)} / {pad2(total)}
          </span>
        </motion.nav>

        <motion.h1
          initial={{ opacity: 0, y: reduce ? 0 : 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.1, ease: EASE }}
          className="mt-6 max-w-[13ch] text-[clamp(2.6rem,7.4vw,5.8rem)] font-light leading-[1.02] tracking-[-0.03em] text-[#f7f5ee]"
        >
          {recipe.name}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: reduce ? 0 : 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.25, ease: EASE }}
          className="mt-5 max-w-lg text-[1rem] font-light leading-[1.75] text-[#f4f1ea]/82 md:text-lg"
        >
          {recipe.intro}
        </motion.p>

        <motion.dl
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.45 }}
          className="mt-9 grid max-w-3xl grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4"
        >
          <Fact label="Idratazione" value={recipe.hydration} />
          {kneading && <Fact label="Impasto" value={formatDuration(kneading.duration)} />}
          {rising && <Fact label="Lievitazione" value={formatDuration(rising.duration)} sub={rising.temperature} />}
          <Fact label="Forno" value={oven} />
        </motion.dl>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5 print:hidden"
        >
          <button
            type="button"
            onClick={onCook}
            className="group inline-flex h-14 items-center gap-3 bg-[#f4f1ea] px-7 text-[11px] font-medium uppercase tracking-[0.26em] text-[#262e26] transition-colors duration-500 hover:bg-[#c9d3c2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c9d3c2]"
          >
            Modalità cucina
            <span aria-hidden className="transition-transform duration-500 group-hover:translate-x-1">
              →
            </span>
          </button>
          <a
            href="#dosi"
            className="inline-flex items-center gap-3 border-b border-white/30 pb-1.5 text-[11px] font-medium uppercase tracking-[0.26em] text-[#f4f1ea]/85 transition-colors hover:border-[#c9d3c2] hover:text-[#c9d3c2]"
          >
            Calcola le dosi <span aria-hidden>↓</span>
          </a>
        </motion.div>

        {photo && !photo.verified && (
          <p className="absolute bottom-8 right-6 hidden text-[10px] uppercase tracking-[0.22em] text-[#f4f1ea]/45 md:right-12 md:block lg:right-20 print:hidden">
            Archivio TERA · immagine indicativa
          </p>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-16 print:hidden" style={{ background: `linear-gradient(to bottom, transparent, ${IVORY})` }} />
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Indice delle sezioni, fisso sotto il menu                           */
/* ------------------------------------------------------------------ */

function SectionNav({ active, onCook }: { active: string; onCook: () => void }) {
  return (
    <div className="sticky top-20 z-30 border-b border-[#262b25]/10 bg-[#f4f1ea] print:hidden">
      <div className={`${container} flex h-14 items-center justify-between gap-6`}>
        <nav aria-label="Sezioni della ricetta" className="-mx-2 flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={active === s.id ? "true" : undefined}
              className={`relative shrink-0 px-2 py-3 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 ${
                active === s.id ? "text-[#262b25]" : "text-[#262b25]/45 hover:text-[#262b25]/80"
              }`}
            >
              {s.label}
              <span
                className={`absolute inset-x-2 bottom-1.5 h-px bg-[#5a6957] transition-transform duration-500 ${
                  active === s.id ? "scale-x-100" : "scale-x-0"
                } origin-left`}
              />
            </a>
          ))}
        </nav>
        <button
          type="button"
          onClick={onCook}
          className="hidden h-10 shrink-0 items-center gap-2 bg-[#262b25] px-5 text-[10px] font-medium uppercase tracking-[0.24em] text-[#f4f1ea] transition-colors hover:bg-[#5a6957] md:inline-flex"
        >
          Modalità cucina
        </button>
      </div>
    </div>
  );
}

/* Su telefono, i comandi principali restano a portata di pollice */
function MobileDock({
  visible,
  grams,
  stepIds,
  onCook,
}: {
  visible: boolean;
  grams: number;
  stepIds: string[];
  onCook: (step?: number) => void;
}) {
  const { timers } = useTimers();
  const reduce = useReducedMotion();
  const live = timers.filter((t) => t.runningSince || t.state === "done" || t.state === "window");
  const first = live[0];
  const showDock = visible || !!first;

  return (
    <AnimatePresence>
      {showDock && (
        <motion.div
          initial={{ y: reduce ? 0 : 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: reduce ? 0 : 90, opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="fixed inset-x-0 bottom-0 z-40 print:hidden md:inset-x-auto md:bottom-6 md:right-6"
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          {first && (
            <button
              type="button"
              onClick={() => onCook(Math.max(0, stepIds.indexOf(first.stepId)))}
              className={`flex w-full items-center justify-between gap-4 px-5 py-3 text-left md:w-80 ${
                first.state === "done" || first.state === "window" ? "bg-[#c9d3c2] text-[#262e26]" : "bg-[#262e26] text-[#f4f1ea]"
              }`}
            >
              <span className="min-w-0">
                <span className="block text-[10px] font-medium uppercase tracking-[0.26em] opacity-70">
                  Timer{live.length > 1 ? ` · ${live.length} attivi` : ""}
                </span>
                <span className="block truncate text-sm font-light">{first.label}</span>
              </span>
              <span className="text-2xl font-light tabular-nums">
                {formatClock(first.state === "window" ? (first.maxMs ?? 0) - first.elapsed : first.remaining)}
              </span>
            </button>
          )}
          <div className="flex items-center justify-between gap-4 border-t border-[#262b25]/10 bg-[#f4f1ea] px-5 py-3 md:hidden">
            <span className="text-xs font-light text-[#262b25]/70">
              Dosi per <span className="tabular-nums text-[#262b25]">{formatMixLabel(grams)}</span>
            </span>
            <button
              type="button"
              onClick={() => onCook()}
              className="inline-flex h-12 items-center gap-2 bg-[#262b25] px-5 text-[10px] font-medium uppercase tracking-[0.24em] text-[#f4f1ea]"
            >
              Modalità cucina <span aria-hidden>→</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Pagina della ricetta                                                */
/* ------------------------------------------------------------------ */

function Experience({
  recipe,
  total,
  prev,
  next,
  reviewNotice,
}: {
  recipe: Recipe;
  total: number;
  prev: Neighbour;
  next: Neighbour;
  reviewNotice: boolean;
}) {
  const { grams, setGrams } = useMixGrams();
  const [kitchen, setKitchen] = useState<{ open: boolean; startAt: number | null }>({ open: false, startAt: null });
  const [active, setActive] = useState<string>("dosi");
  const [headerGone, setHeaderGone] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const purchase = getBlendPurchase(recipe.blendId);

  const openKitchen = useCallback((startAt: number | null = null) => setKitchen({ open: true, startAt }), []);
  const closeKitchen = useCallback(() => setKitchen({ open: false, startAt: null }), []);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setHeaderGone(!entry.isIntersecting), { rootMargin: "-80px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-35% 0px -60% 0px" }
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  /* ?cucina=1 apre direttamente la Modalità cucina (utile da un link condiviso) */
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("cucina") === "1") openKitchen();
  }, [openKitchen]);

  return (
    <div className="relative overflow-x-clip bg-[#f4f1ea] text-[#262b25]">
      <RecipeHeader recipe={recipe} total={total} onCook={() => openKitchen()} headerRef={headerRef} />
      <SectionNav active={active} onCook={() => openKitchen()} />

      {reviewNotice && !recipe.status.sourceVerified && (
        <div className={`${container} pt-8 print:hidden`}>
          <p className="border-l-2 border-[#5a6957] pl-4 text-xs leading-relaxed text-[#262b25]/70">
            Anteprima di revisione: dosi e procedimento sono trascritti dalle schede tecniche e vanno confrontati con i PDF
            originali prima della pubblicazione. Questo avviso non compare sul sito pubblico.
          </p>
        </div>
      )}

      {/* 01 — Le dosi */}
      <section id="dosi" className="relative scroll-mt-36">
        <Grain />
        <div className={`${container} relative grid gap-14 py-[9svh] md:py-[12svh] lg:grid-cols-[0.85fr_1.15fr] lg:gap-24`}>
          <div>
            <Reveal>
              <Chapter number="01" title="Le dosi" />
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="mt-8 max-w-[14ch] text-[clamp(2rem,4.4vw,3.6rem)] font-light leading-[1.08] tracking-[-0.02em]">
                Quanta miscela <span className="text-[#5a6957]">usi oggi?</span>
              </h2>
            </Reveal>
            <Reveal delay={0.14} className="mt-10">
              <DoseCalculator recipe={recipe} grams={grams} onChange={setGrams} />
            </Reveal>
          </div>
          <Reveal delay={0.1} className="lg:pt-24">
            <div className="flex items-baseline justify-between border-b border-[#262b25]/25 pb-3">
              <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#262b25]/60 md:text-[11px]">Ingredienti</span>
              <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#262b25]/60 md:text-[11px]">Grammi</span>
            </div>
            <IngredientLedger recipe={recipe} grams={grams} />
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
              <p className="text-xs text-[#262b25]/55">Idratazione {recipe.hydration} · i tempi non cambiano con le dosi</p>
              <button
                type="button"
                onClick={() => window.print()}
                className="border-b border-[#262b25]/25 pb-1 text-[10px] font-medium uppercase tracking-[0.24em] text-[#262b25]/70 transition-colors hover:border-[#5a6957] hover:text-[#5a6957]"
              >
                Stampa con queste dosi
              </button>
            </div>
            {purchase && (
              /* Attivo solo quando la vendita sarà autorizzata: vedi lib/tera/commerce-status.ts */
              <p className="mt-8 text-sm text-[#262b25]/70">{purchase.productName}</p>
            )}
          </Reveal>
        </div>
      </section>

      {/* 02 — I tempi */}
      <section id="tempi" className="relative scroll-mt-36 bg-[#dfe4d9]">
        <Grain />
        <div className={`${container} relative py-[9svh] md:py-[12svh]`}>
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
            <div>
              <Reveal>
                <Chapter number="02" title="I tempi" />
              </Reveal>
              <Reveal delay={0.08}>
                <h2 className="mt-8 max-w-[14ch] text-[clamp(2rem,4.4vw,3.6rem)] font-light leading-[1.08] tracking-[-0.02em]">
                  Le dosi cambiano. <span className="text-[#5a6957]">I tempi no.</span>
                </h2>
              </Reveal>
            </div>
            <Reveal delay={0.12} className="lg:pt-20">
              <p className="max-w-lg text-[0.98rem] font-light leading-[1.85] text-[#262b25]/78 md:text-lg">
                Raddoppiare la miscela non raddoppia la lievitazione: i tempi restano quelli della ricetta. Sono indicativi
                e dipendono dalla temperatura dell'ambiente: osserva l'impasto, non solo l'orologio.
              </p>
            </Reveal>
          </div>
          <PhaseTimeline recipe={recipe} />
        </div>
      </section>

      {/* 03 — Il procedimento */}
      <section id="procedimento" className="relative scroll-mt-36">
        <Grain />
        <div className={`${container} relative pb-[9svh] md:pb-[12svh]`}>
          <div className="flex flex-col gap-8 pt-[9svh] md:flex-row md:items-end md:justify-between md:pt-[12svh]">
            <div>
              <Reveal>
                <Chapter number="03" title="Il procedimento" />
              </Reveal>
              <Reveal delay={0.08}>
                <h2 className="mt-8 text-[clamp(2rem,4.4vw,3.6rem)] font-light leading-[1.08] tracking-[-0.02em]">
                  {recipe.steps.length} passaggi, <span className="text-[#5a6957]">uno alla volta.</span>
                </h2>
              </Reveal>
            </div>
            <Reveal delay={0.12} className="print:hidden">
              <button
                type="button"
                onClick={() => openKitchen(0)}
                className="group inline-flex h-14 items-center gap-3 border border-[#262b25] px-6 text-[11px] font-medium uppercase tracking-[0.24em] transition-colors duration-500 hover:bg-[#262b25] hover:text-[#f4f1ea]"
              >
                Segui in Modalità cucina
                <span aria-hidden className="transition-transform duration-500 group-hover:translate-x-1">→</span>
              </button>
            </Reveal>
          </div>
          <Reveal className="mt-12 grid items-center gap-6 border-t border-[#262b25]/12 pt-10 text-[#5a6957] md:mt-16 md:grid-cols-[1fr_16rem] md:gap-16 print:hidden">
            <RecipePlate kind={recipe.plate} label={`Schema di lavorazione: ${recipe.name}`} className="h-auto w-full max-w-[40rem]" />
            <p className="text-[11px] uppercase leading-[1.8] tracking-[0.22em] text-[#262b25]/55">
              Tav. {pad2(recipe.order)} · Schema di lavorazione. Il disegno riassume il gesto chiave della ricetta.
            </p>
          </Reveal>
          <RecipeSteps recipe={recipe} onCook={(i) => openKitchen(i)} />
        </div>
      </section>

      {/* 04 — La cottura */}
      <section
        id="cottura"
        className="tera-print-ink relative scroll-mt-36 overflow-hidden text-[#f4f1ea]"
        style={{ background: `linear-gradient(180deg, ${MINERAL} 0%, #2c362c 100%)` }}
      >
        <Grain light />
        <div className={`${container} relative py-[10svh] md:py-[14svh]`}>
          <Reveal>
            <Chapter number="04" title="La cottura" tone="light" />
          </Reveal>
          <Reveal delay={0.08} className="mt-8 md:mt-10">
            <h2 className="max-w-[18ch] text-[clamp(2rem,4.4vw,3.6rem)] font-light leading-[1.08] tracking-[-0.02em] text-[#f7f5ee]">
              Il tempo dipende <span className="text-[#c9d3c2]">dalla pezzatura.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.14} className="mt-12 md:mt-16">
            <BakingTable recipe={recipe} />
          </Reveal>
        </div>
      </section>

      {/* 05 — Dal laboratorio */}
      <section id="note" className="relative scroll-mt-36">
        <Grain />
        <div className={`${container} relative py-[10svh] md:py-[14svh]`}>
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
            <div>
              <Reveal>
                <Chapter number="05" title="Dal laboratorio" />
              </Reveal>
              <Reveal delay={0.08}>
                <h2 className="mt-8 max-w-[14ch] text-[clamp(2rem,4.4vw,3.6rem)] font-light leading-[1.08] tracking-[-0.02em]">
                  Una ricetta si scrive. <span className="text-[#5a6957]">Un impasto si osserva.</span>
                </h2>
              </Reveal>
              <Reveal delay={0.14} className="mt-10 print:hidden">
                <figure>
                  <div className="edge-fade relative aspect-[4/3] overflow-hidden">
                    <Image
                      src="/images/tera-hero-2.png"
                      alt="Mani che lavorano un impasto sul banco infarinato"
                      fill
                      sizes="(max-width: 1024px) 90vw, 36vw"
                      quality={78}
                      className="object-cover object-[38%_50%]"
                    />
                  </div>
                  <figcaption className="mt-3 text-[10px] uppercase tracking-[0.22em] text-[#262b25]/45">Archivio TERA</figcaption>
                </figure>
              </Reveal>
            </div>
            <ol className="border-t border-[#262b25]/12">
              {recipe.notes.map((note, i) => (
                <li key={note} className="border-b border-[#262b25]/12">
                  <Reveal delay={i * 0.06} className="grid grid-cols-[2.5rem_1fr] gap-4 py-6 md:py-7">
                    <span className="pt-1 text-xs tabular-nums tracking-[0.2em] text-[#262b25]/45">{pad2(i + 1)}</span>
                    <p className="text-[1.08rem] font-light leading-[1.6] tracking-[-0.005em] md:text-[1.3rem]">{note}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>

          {recipe.media.video && (
            <Reveal className="mt-20">
              <figure>
                <video
                  controls
                  preload="none"
                  playsInline
                  poster={recipe.media.video.poster}
                  className="aspect-video w-full bg-[#262e26]"
                >
                  <source src={recipe.media.video.src} />
                </video>
                <figcaption className="mt-4 text-[11px] uppercase tracking-[0.22em] text-[#262b25]/55">{recipe.media.video.title}</figcaption>
              </figure>
            </Reveal>
          )}
        </div>
      </section>

      {/* Le altre preparazioni */}
      <nav aria-label="Altre ricette" className="relative border-t border-[#262b25]/12 print:hidden">
        <div className={`${container} grid md:grid-cols-2`}>
          {[prev, next].map((n, i) =>
            n ? (
              <Link
                key={n.slug}
                href={`/tera/ricette/${n.slug}`}
                className={`group flex items-center gap-6 py-10 md:py-14 ${i === 1 ? "md:flex-row-reverse md:text-right" : ""} ${
                  i === 1 && prev ? "border-t border-[#262b25]/12 md:border-l md:border-t-0 md:pl-12" : ""
                } ${i === 0 ? "md:pr-12" : ""}`}
              >
                <div className="w-28 shrink-0 text-[#5a6957] transition-transform duration-700 group-hover:-translate-y-1 md:w-40">
                  <RecipePlate kind={n.plate} label="" animate={false} className="h-auto w-full" />
                </div>
                <div>
                  <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#262b25]/50">
                    {i === 0 ? "← Precedente" : "Successiva →"} · {pad2(n.order)}
                  </span>
                  <span className="mt-2 block text-xl font-light leading-snug tracking-[-0.01em] md:text-2xl">{n.name}</span>
                </div>
              </Link>
            ) : (
              <div key={i} className="hidden md:block" />
            )
          )}
        </div>
        <div className={`${container} flex justify-center border-t border-[#262b25]/12 py-10`}>
          <Link
            href="/tera/ricette#ricette"
            className="group inline-flex items-center gap-3 border-b border-[#262b25]/30 pb-2 text-[11px] font-medium uppercase tracking-[0.26em] text-[#262b25]/75 transition-colors hover:border-[#5a6957] hover:text-[#5a6957]"
          >
            Tutte le ricette
          </Link>
        </div>
      </nav>

      <MobileDock
        visible={headerGone && !kitchen.open}
        grams={grams}
        stepIds={recipe.steps.map((s) => s.id)}
        onCook={(s) => openKitchen(s ?? null)}
      />

      <AnimatePresence>
        {kitchen.open && <KitchenMode recipe={recipe} grams={grams} startAt={kitchen.startAt} onClose={closeKitchen} />}
      </AnimatePresence>

      {/* spazio per la barra mobile in fondo alla pagina */}
      <div className="h-20 md:hidden" aria-hidden />
    </div>
  );
}

export default function RecipeExperience(props: {
  recipe: Recipe;
  total: number;
  prev: Neighbour;
  next: Neighbour;
  reviewNotice: boolean;
}) {
  return (
    <TimerProvider storageKey={props.recipe.slug}>
      <Experience {...props} />
    </TimerProvider>
  );
}
