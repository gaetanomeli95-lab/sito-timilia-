/* Palette e misure condivise del ricettario: le stesse della pagina TERA.
   avorio #f4f1ea · inchiostro #262b25 · salvia profonda #5a6957
   minerale #3a463a · verde scuro #262e26 · foschia #c9d3c2 */
export const EASE = [0.16, 1, 0.3, 1] as const;

export const IVORY = "#f4f1ea";
export const MINERAL = "#3a463a";
export const MINERAL_DEEP = "#262e26";

export const container = "mx-auto w-full max-w-7xl px-6 md:px-12 lg:px-20";

/** Riga di intestazione dei capitoli, come nella pagina TERA */
export const kicker = "text-[10px] font-medium uppercase tracking-[0.34em] md:text-xs";

export const pad2 = (n: number) => String(n).padStart(2, "0");
