import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Facts, Icon, toast } from '../components/ui';
import { CalorieBars } from '../components/charts';
import { MacroBars, Ring } from '../components/viz';
import { AddFood, mealNow } from '../components/AddFood';
import { FoodThumb } from '../components/FoodThumb';
import { useStore, useTargets } from '../lib/store';
import { foodOn, kcalByDay, totals } from '../lib/history';
import { addDays, dayKey, longDay, relDay } from '../lib/dates';
import { n0 } from '../lib/format';
import { MEALS, type Meal } from '../data/recipes';
import { FOOD, FOODS } from '../data/foods';
import { BRANDS } from '../data/restaurants';
import { inCountry, isDesi, menuCountry } from '../lib/region';

const isMeal = (x: string | null): x is Meal => MEALS.some((m) => m.id === x);
const PK = FOODS.filter((f) => f.cuisine === 'pk').length;
const MENU = FOODS.filter((f) => f.brand).length;
const CUISINES = new Set(FOODS.map((f) => f.cuisine).filter(Boolean)).size;
/** what the search holds, said for the person's country: their own restaurants by name where we have them */
function searchNote(country: string) {
  const home = menuCountry(country);
  const local = BRANDS.filter((b) => b.country === home);
  const foods = isDesi(country) ? `${FOODS.length} foods to search, with ${PK} Pakistani dishes` : `${FOODS.length} foods to search from ${CUISINES} cuisines`;
  const menus = local.length
    ? `menus from ${local.length} restaurant ${local.length === 1 ? 'chain' : 'chains'} in ${inCountry(country)}, such as ${local.slice(0, 3).map((b) => b.short).join(', ')}`
    : `${MENU} items from ${BRANDS.length} restaurant menus`;
  return `${foods}, and ${menus}. Add your own for anything missing.`;
}

export function FoodPage() {
  const [params, setParams] = useSearchParams();
  const asked = params.get('add');
  const today = dayKey();
  const [date, setDate] = useState(today);
  // ?add=now (the installed app's Log food shortcut) opens the meal for this time of day
  const [sheet, setSheet] = useState<{ open: boolean; meal: Meal; n: number }>({ open: isMeal(asked) || asked === 'now', meal: isMeal(asked) ? asked : mealNow(), n: 0 });
  const country = useStore((s) => s.country);
  const food = useStore((s) => s.food);
  const removeFood = useStore((s) => s.removeFood);
  const restoreFood = useStore((s) => s.restoreFood);
  const myFoods = useStore((s) => s.myFoods);
  const t = useTargets();

  useEffect(() => {
    if (asked) setParams({}, { replace: true });
  }, [asked, setParams]);

  const entries = foodOn(food, date);
  const eaten = totals(entries);
  const left = Math.round(t.kcal - eaten.kcal);
  const days = kcalByDay(food, 14, date);
  const loggedDays = days.filter((d) => d.logged);
  const avg = loggedDays.length ? loggedDays.reduce((a, d) => a + d.kcal, 0) / loggedDays.length : 0;

  const open = (meal: Meal) => setSheet((x) => ({ open: true, meal, n: x.n + 1 }));
  const remove = (id: string) => {
    const e = removeFood(id);
    if (e) toast(`Removed ${e.name}`, { label: 'Undo', run: () => restoreFood(e) });
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <div className="eyebrow">{longDay(date)}</div>
          <h1 style={{ marginTop: 6 }}>Food diary</h1>
        </div>
        <div className="datebar">
          <button type="button" className="btn btn--ghost btn--icon btn--sm" aria-label="Previous day" onClick={() => setDate(addDays(date, -1))}><Icon name="left" /></button>
          <span>{relDay(date, today)}</span>
          <button type="button" className="btn btn--ghost btn--icon btn--sm" aria-label="Next day" disabled={date >= today} onClick={() => setDate(addDays(date, 1))}><Icon name="right" /></button>
        </div>
      </header>

      <section className="card food-hero">
        <Ring value={eaten.kcal} max={t.kcal} size={176} stroke={14} over={left < 0} label={`Calories eaten ${relDay(date, today).toLowerCase()}`}>
          <b className="num">{n0(Math.abs(left))}</b>
          <span>{left >= 0 ? 'kcal left' : 'kcal over'}</span>
        </Ring>
        <div className="food-hero__mid">
          <div className="food-sum__eaten"><b className="num">{n0(eaten.kcal)}</b><span className="muted">of {n0(t.kcal)} kcal eaten</span></div>
          <MacroBars eaten={eaten} target={t} />
        </div>
        <div className="food-hero__cta">
          <button type="button" className="btn btn--primary btn--lg" onClick={() => open(mealNow())}><Icon name="plus" size="sm" />Add food</button>
          <p className="tiny muted">{searchNote(country)}</p>
        </div>
      </section>

      <div className="grid grid--2 meals">
        {MEALS.map((m) => {
          const items = entries.filter((e) => e.meal === m.id);
          const sum = totals(items);
          return (
            <section key={m.id} className="card meal-card">
              <div className="card__head">
                <div className="grow">
                  <h2>{m.label}</h2>
                  <div className="label">{items.length ? `${n0(sum.kcal)} kcal · ${n0(sum.p)} g protein` : 'Nothing logged'}</div>
                </div>
                <button type="button" className="btn btn--tint btn--icon btn--sm" aria-label={`Add to ${m.label.toLowerCase()}`} onClick={() => open(m.id)}><Icon name="plus" size="sm" /></button>
              </div>
              {items.length ? (
                <ul className="list">
                  {items.map((e) => (
                    <li key={e.id} className="item entry">
                      <FoodThumb food={e.foodId ? FOOD[e.foodId] ?? myFoods.find((f) => f.id === e.foodId) : null} kind={e.recipeId ? 'recipe' : 'quick'} size={36} />
                      <span className="item__main">
                        <span className="item__title clamp2">{e.name}</span>
                        <Facts className="item__sub" items={[e.detail, `${n0(e.p)} g protein`]} />
                      </span>
                      <span className="item__end"><b className="num">{n0(e.kcal)}</b> <span className="tiny muted">kcal</span></span>
                      <button type="button" className="btn btn--ghost btn--icon btn--sm entry__rm" aria-label={`Remove ${e.name}`} onClick={() => remove(e.id)}><Icon name="trash" size="sm" /></button>
                    </li>
                  ))}
                </ul>
              ) : (
                <button type="button" className="add-slot" onClick={() => open(m.id)}><Icon name="plus" size="sm" />Add {m.id === 'snack' ? 'a snack' : m.label.toLowerCase()}</button>
              )}
            </section>
          );
        })}
      </div>

      <section className="card section">
        <div className="card__head">
          <div className="grow">
            <h2>The last 14 days</h2>
            <div className="label">{loggedDays.length ? `Average ${n0(avg)} kcal on the ${loggedDays.length} days you logged` : 'Days you log show up here'}</div>
          </div>
        </div>
        <CalorieBars days={days} target={t.kcal} today={date} />
      </section>

      <p className="tiny muted" style={{ marginTop: 16, maxWidth: 640 }}>
        Values are typical amounts from food tables and common recipes. Home cooking, restaurants and brands vary, so treat them as good estimates.
      </p>

      <AddFood key={sheet.n} open={sheet.open} meal={sheet.meal} date={date} onClose={() => setSheet((x) => ({ ...x, open: false }))} />
    </div>
  );
}
