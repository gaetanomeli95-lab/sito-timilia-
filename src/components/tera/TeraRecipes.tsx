"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, Droplets, Clock3, Thermometer, Printer } from "lucide-react";
import Grain from "@/components/tera/Grain";
import { heroImages, strip } from "@/data/teraStoryData";
import { teraRecipes } from "@/data/teraRecipes";

const wrap = "mx-auto w-full max-w-7xl px-6 md:px-12 lg:px-20";
const fmt = (n: number) => new Intl.NumberFormat("it-IT", { maximumFractionDigits: 2 }).format(n);

function Recipe({ recipe, index }: { recipe: (typeof teraRecipes)[number]; index: number }) {
  const [grams, setGrams] = useState(500);
  const amount = (n: number) => fmt(n * grams / 1000);
  const water = recipe.water[0] === recipe.water[1] ? amount(recipe.water[0]) : amount(recipe.water[0]) + "–" + amount(recipe.water[1]);
  const ingredients = [
    ["Mix Gluten Free Tera", fmt(grams) + " g"],
    ["Acqua", water + " g"],
    ["Olio extravergine d’oliva", amount(recipe.oil) + " g"],
    ["Zucchero", amount(recipe.sugar) + " g"],
    ["Lievito di birra secco", amount(recipe.yeast) + " g"],
    ["Sale aggiuntivo", amount(recipe.salt) + " g"],
    ...(recipe.rice ? [["Farina di riso per lavorazione", "q.b."]] : []),
  ];
  return (
    <article id={recipe.id} className="scroll-mt-24 print:break-before-page">
      <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.3em] text-[#5a6957]">
        <span>0{index + 1}</span><span className="h-px w-9 bg-[#5a6957]/40" /> Ricetta professionale
      </div>
      <h2 className="mt-5 max-w-[20ch] text-[clamp(2rem,4.5vw,4rem)] font-light leading-[1.08] tracking-[-0.025em]">{recipe.name}</h2>
      <p className="mt-5 max-w-2xl text-base font-light leading-relaxed text-[#3a463a] md:text-lg">{recipe.intro}</p>
      <div className="mt-8 grid grid-cols-2 gap-5 border-y border-[#5a6957]/25 py-6 sm:grid-cols-3">
        {[[Droplets,"Idratazione",recipe.hydration],[Clock3,"Riposo / lievitazione",recipe.rest],[Thermometer,"Forno",recipe.temp]].map(([Icon,label,value]) => {
          const Symbol = Icon as typeof Droplets;
          return <div key={String(label)}><Symbol size={20} strokeWidth={1.4} className="text-[#5a6957]" /><p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-[#5a6957]">{String(label)}</p><p className="mt-1 text-lg font-light">{String(value)}</p></div>;
        })}
      </div>
      <div className="mt-10 grid items-start gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="bg-[#e7e9df] p-5 sm:p-8 lg:sticky lg:top-28 print:static print:bg-white">
          <h3 className="text-2xl font-light">Gli ingredienti</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#3a463a]">Scegli quanto mix utilizzare: le dosi si adattano automaticamente.</p>
          <div className="mt-6 grid grid-cols-4 gap-1 print:hidden" aria-label="Quantità di mix">
            {[250,500,1000,2000].map(g => (
              <button key={g} type="button" aria-pressed={grams===g} onClick={()=>setGrams(g)} className={"min-h-12 border px-1 text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3a463a] " + (grams===g ? "border-[#3a463a] bg-[#3a463a] text-white" : "border-[#5a6957]/35 text-[#3a463a] hover:bg-[#c9d3c2]")}>{g===1000 ? "1 kg" : g===2000 ? "2 kg" : g+" g"}</button>
            ))}
          </div>
          <dl aria-live="polite" className="mt-6 divide-y divide-[#5a6957]/20 border-y border-[#5a6957]/20">
            {ingredients.map(([label,value]) => <div key={label} className="flex items-baseline justify-between gap-3 py-3.5 text-sm"><dt>{label}</dt><dd className="shrink-0 font-medium tabular-nums">{value}</dd></div>)}
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-[#3a463a]">Ricetta originale per 1 kg di mix. Le altre quantità sono proporzioni matematiche; i tempi non vengono ricalcolati. Sale aggiuntivo: non indica il sale totale del prodotto.</p>
          <button type="button" onClick={()=>window.print()} className="mt-6 flex min-h-11 items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#3a463a] underline underline-offset-4 print:hidden"><Printer size={16}/> Stampa la ricetta</button>
        </div>
        <div>
          <h3 className="text-3xl font-light tracking-tight">Il procedimento</h3>
          <ol className="mt-6">
            {recipe.steps.map(([title,description],i) => (
              <li key={title} className="grid grid-cols-[2rem_1fr] gap-3 border-t border-[#5a6957]/25 py-5 md:gap-5">
                <span className="pt-1 text-xs tabular-nums tracking-widest text-[#5a6957]">{String(i+1).padStart(2,"0")}</span>
                <div><h4 className="text-xl font-light">{title}</h4><p className="mt-2 text-sm leading-[1.8] text-[#3a463a] md:text-base">{description}</p></div>
              </li>
            ))}
          </ol>
          <h3 className="mt-8 text-2xl font-light">Tempi di cottura</h3>
          <dl className="mt-4 divide-y divide-[#5a6957]/20 border-y border-[#5a6957]/20">
            {recipe.baking.map(([size,time]) => <div key={size} className="flex justify-between gap-3 py-3 text-sm"><dt>{size}</dt><dd className="font-medium tabular-nums">{time}</dd></div>)}
          </dl>
          <p className="mt-3 text-xs text-[#5a6957]">Tempi indicativi, da verificare in base al forno e alla pezzatura.</p>
        </div>
      </div>
    </article>
  );
}

export default function TeraRecipes() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  useEffect(()=>{
    const sync = () => {
      const index = teraRecipes.findIndex(r=>"#"+r.id===window.location.hash);
      if(index>=0) setActive(index);
    };
    sync();
    window.addEventListener("hashchange",sync);
    return ()=>window.removeEventListener("hashchange",sync);
  },[]);
  const select = (i: number) => {
    setActive(i);
    window.history.replaceState(null,"","#"+teraRecipes[i].id);
    requestAnimationFrame(()=>document.getElementById("ricetta")?.scrollIntoView({behavior:reduce?"instant":"smooth",block:"start"}));
  };
  return (
    <div className="bg-[#f4f1ea] text-[#262b25]">
      <section className="relative isolate flex min-h-[72svh] items-end overflow-hidden bg-[#3a463a] text-[#f4f1ea] print:hidden">
        <Image src={heroImages.hands.src} alt={heroImages.hands.alt} fill priority sizes="100vw" className="object-cover object-[62%_50%]" quality={84}/>
        <div className="absolute inset-0 bg-gradient-to-t from-[#262e26] via-[#262e26]/70 to-[#262e26]/25"/>
        <Grain light/>
        <motion.div initial={reduce?false:{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:0.9}} className={wrap+" relative pb-12 pt-32 md:pb-20 md:pt-40"}>
          <Link href="/tera" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#f4f1ea]/90 underline underline-offset-4">Il progetto TERA</Link>
          <Image src="/images/tera-logo-transparent.png" alt="TERA — Pura Natura" width={1983} height={793} priority className="mt-8 h-auto w-44 md:w-56"/>
          <p className="mt-9 text-[10px] uppercase tracking-[0.34em] text-[#c9d3c2]">Il ricettario · senza glutine</p>
          <h1 className="mt-4 max-w-[18ch] text-[clamp(2.6rem,6.8vw,5.6rem)] font-light leading-[1.02] tracking-[-0.03em]">La materia.<br/><span className="text-[#c9d3c2]">Le mani. Il pane.</span></h1>
          <p className="mt-5 max-w-lg text-base font-light leading-[1.8] text-[#f4f1ea]/90">Quattro preparazioni, il metodo TERA. Scegli la tua ricetta, adatta le dosi e segui ogni passaggio.</p>
          <a href="#scegli" className="mt-7 inline-flex min-h-12 items-center gap-3 border-b border-[#c9d3c2]/60 text-xs uppercase tracking-[0.22em]">Scopri le ricette <ArrowDown size={16}/></a>
        </motion.div>
      </section>
      <section id="scegli" className="relative scroll-mt-20 print:hidden">
        <Grain/>
        <div className={wrap+" relative py-14 md:py-24"}>
          <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.3em] text-[#5a6957]"><span className="h-px w-10 bg-[#5a6957]/50"/> La scelta</div>
          <h2 className="mt-6 text-[clamp(2rem,4.5vw,3.8rem)] font-light leading-tight tracking-tight">Da quale pane cominciamo?</h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#3a463a] md:text-base">Scegli la preparazione corrispondente alla tua miscela. I nomi riportati sono quelli delle ricette professionali.</p>
          <div className="mt-8 grid gap-2 md:grid-cols-2">
            {teraRecipes.map((r,i)=><button type="button" key={r.id} onClick={()=>select(i)} aria-pressed={active===i} className={"group flex min-h-[94px] items-center gap-4 border p-4 text-left transition-colors md:p-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3a463a] "+(active===i?"border-[#3a463a] bg-[#3a463a] text-[#f4f1ea]":"border-[#5a6957]/30 hover:bg-[#e2e6d9]")}><span className="text-xs tabular-nums opacity-70">0{i+1}</span><span className="flex-1"><span className="block text-xl font-light md:text-2xl">{r.name}</span><span className="mt-1 block text-xs opacity-80">Idratazione {r.hydration}</span></span><ArrowRight size={20} strokeWidth={1.4} className="shrink-0 transition-transform group-hover:translate-x-1"/></button>)}
          </div>
        </div>
      </section>
      <section id="ricetta" className="relative scroll-mt-24 border-t border-[#5a6957]/20">
        <Grain/>
        <div className={wrap+" relative py-12 md:py-20 print:py-0"}>
          <Recipe key={teraRecipes[active].id} recipe={teraRecipes[active]} index={active}/>
          <a href="#scegli" className="mt-10 inline-flex items-center gap-2 border-b border-[#5a6957]/40 pb-2 text-xs uppercase tracking-[0.2em] text-[#3a463a] print:hidden">Scegli un’altra ricetta <ArrowRight size={16}/></a>
        </div>
      </section>
      <section className="relative overflow-hidden bg-[#262e26] text-[#f4f1ea] print:hidden">
        <Grain light/>
        <div className={wrap+" relative py-16 md:py-24"}>
          <p className="text-xs uppercase tracking-[0.3em] text-[#c9d3c2]">Dalla ricerca alla tavola</p>
          <h2 className="mt-5 max-w-[22ch] text-[clamp(2rem,4.8vw,4rem)] font-light leading-tight">Ogni impasto è un gesto da imparare.</h2>
          <div className="mt-9 grid grid-cols-2 gap-3 md:gap-6">
            {[strip.photos[0],strip.photos[7]].map(p=><div key={p.src} className="relative aspect-[4/3] overflow-hidden"><Image src={p.src} alt={p.alt} fill sizes="(max-width: 768px) 45vw, 40vw" className="object-cover" quality={80}/></div>)}
          </div>
          <p className="mt-4 text-xs text-[#c9d3c2]">Immagini dal progetto TERA.</p>
          <p className="mt-10 text-sm leading-relaxed text-[#f4f1ea]/85">La vendita online delle miscele non è ancora disponibile.</p>
          <Link href="/tera" className="mt-6 inline-flex min-h-12 items-center gap-3 border-b border-white/30 text-xs uppercase tracking-[0.2em]">Scopri la storia di TERA <ArrowRight size={16}/></Link>
        </div>
      </section>
    </div>
  );
}
