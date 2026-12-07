// Verifica del calcolatore delle dosi del ricettario TERA: npx tsx scripts/test-tera-ricette.ts
import assert from "node:assert/strict";
import { scaleQuantity, parseMixInput, formatNumber, formatMixLabel, formatDuration, formatOven } from "../src/lib/tera/scale";
import { recipes, getRecipe } from "../src/data/tera/ricette";

const norm = (x: string) => x.replace(/\u2060/g, "").replace(/\u00a0/g, " ");
const p = getRecipe("pane-pugliese")!;
const q = (r: typeof p, id: string, g: number) => scaleQuantity(r.ingredients.find((i) => i.id === id)!.quantity, g, r.baseGrams).text;

// brief: 500 g pugliese → 475 / 25 / 7,5 / 5 / 2,5
assert.equal(q(p, "acqua", 500), "475");
assert.equal(q(p, "olio", 500), "25");
assert.equal(q(p, "zucchero", 500), "7,5");
assert.equal(q(p, "lievito", 500), "5");
assert.equal(q(p, "sale", 500), "2,5");
assert.equal(q(p, "riso", 500), "q.b.");
assert.equal(q(p, "mix", 500), "500");
assert.equal(q(p, "mix", 1000), "1.000");

const f = getRecipe("filoncini-panini-bocconcini")!;
assert.equal(q(f, "acqua", 500), "400–425");
assert.equal(q(f, "acqua", 2000), "1.600–1.700");
const sale = scaleQuantity(f.ingredients.find((i) => i.id === "sale")!.quantity, 500);
assert.equal(sale.kind === "fixed" && sale.zero, true);

assert.equal(q(p, "zucchero", 250), "3,8");
assert.equal(q(p, "sale", 100), "0,5");
assert.equal(q(p, "sale", 60), "0,3");
assert.equal(formatNumber(10000), "10.000");
assert.equal(formatMixLabel(1500), "1,5 kg");
assert.equal(formatMixLabel(2000), "2 kg");
assert.equal(formatMixLabel(750), "750 g");

const ok = (s: string) => { const r = parseMixInput(s); assert.ok(r.ok, s); return r.ok ? r.grams : 0; };
assert.equal(ok("750"), 750);
assert.equal(ok(" 750 g "), 750);
assert.equal(ok("1,5 kg"), 1500);
assert.equal(ok("1.200"), 1200);
assert.equal(ok("1200,5"), 1200.5);
for (const bad of ["", "abc", "-5", "0", "10", "20000", "1e3", "12.34"]) assert.equal(parseMixInput(bad).ok, false, bad);

assert.equal(norm(formatDuration({ min: 8, max: 10 })), "8–10 min");
assert.equal(norm(formatDuration({ min: 45 })), "45 min");
assert.equal(norm(formatDuration({ min: 45, max: 75 })), "45–75 min");
assert.equal(norm(formatOven(["220 °C", "190–200 °C"])), "220 → 190–200 °C");

assert.equal(recipes.length, 4);
assert.equal(new Set(recipes.map((r) => r.slug)).size, 4);
console.log("tutti i test del calcolatore superati");
