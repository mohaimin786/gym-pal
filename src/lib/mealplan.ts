/** Meal plans fitted to the user's calorie target, and the shopping list for them. */
import { FOOD, unitOf, type Food, type Macros } from '../data/foods';
import { RECIPE, dayTotals, type PlanDay } from '../data/recipes';
import { n0, nd } from './format';

/** a plan day with every portion scaled so the day lands near `kcal`, in quarter servings (half at least) */
export function fitDay(day: PlanDay, kcal: number): PlanDay {
  const base = dayTotals(day).kcal;
  const k = Math.min(1.8, Math.max(0.6, kcal / base));
  const meals = Object.fromEntries(
    Object.entries(day.meals).map(([meal, items]) => [meal, items.map(([id, n]) => [id, Math.max(0.5, Math.round(n * k * 4) / 4)])]),
  ) as PlanDay['meals'];
  return { ...day, meals };
}

/** grams (or ml) of each food for these days, the biggest first */
/** foods bought in another form: boiled potatoes are bought raw, at about the same weight */
const BUY_AS: Record<string, string> = { 'potato-boiled': 'potato-raw' };

export function shoppingList(days: PlanDay[]): { food: Food; g: number }[] {
  const out = new Map<string, number>();
  for (const d of days) {
    for (const items of Object.values(d.meals)) {
      for (const [rid, n] of items) {
        const r = RECIPE[rid];
        if (!r) continue;
        for (const [fid, g] of r.items) {
          const buy = BUY_AS[fid] ?? fid;
          out.set(buy, (out.get(buy) ?? 0) + (g / r.serves) * n);
        }
      }
    }
  }
  return [...out.entries()].filter(([fid]) => FOOD[fid]).map(([fid, g]) => ({ food: FOOD[fid], g })).sort((a, b) => b.g - a.g);
}

const plural = (w: string) => (/(o)$/.test(w) ? `${w}es` : /(s|x|ch|sh)$/.test(w) ? `${w}es` : `${w}s`);

/** "about 3 large eggs", "about 2 medium bananas", for foods counted in ones */
export function countText(food: Food, g: number): string {
  const s = food.servings[0];
  if (!s || !/^1 /.test(s.label)) return '';
  const n = g / s.g;
  if (n < 0.75 || n > 40) return '';
  const r = n < 2 ? Math.round(n * 2) / 2 : Math.round(n);
  let noun = s.label.slice(2);
  if (/^(small|medium|large)$/.test(noun)) noun = `${noun} ${food.name.split(/[ ,(]/)[0].toLowerCase()}`;
  const words = noun.split(' ');
  if (r > 1) words[words.length - 1] = plural(words[words.length - 1]);
  return `about ${nd(r, 1)} ${words.join(' ')}`;
}

/** "450 g", "1.2 kg", "300 ml", "1.5 litres" */
export function amountText(food: Food, g: number): string {
  const ml = unitOf(food) === 'ml';
  if (g >= 1000) return `${nd(g / 1000, 1)} ${ml ? 'litres' : 'kg'}`;
  const r = g >= 100 ? Math.round(g / 10) * 10 : g >= 20 ? Math.round(g / 5) * 5 : Math.max(1, Math.round(g));
  return `${n0(r)} ${ml ? 'ml' : 'g'}`;
}

export const scaleMacros = (m: Macros, n: number): Macros => ({ kcal: m.kcal * n, p: m.p * n, c: m.c * n, f: m.f * n });
