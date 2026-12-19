/*
  Meals: a three-day meal plan fitted to the user's calorie target (desi or mixed, for their goal), the recipes it
  is made of, and a shopping list for the three days. Any meal or recipe can go straight into the food diary.
*/
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Facts, Icon, PageHead, Segmented, Sheet, Tick, toast } from '../components/ui';
import { FoodThumb } from '../components/FoodThumb';
import { Preview } from '../components/AddFood';
import { MacroBars } from '../components/viz';
import { useStore, useTargets } from '../lib/store';
import { effectiveGoal } from '../lib/calc';
import { dayKey } from '../lib/dates';
import { n0, nd } from '../lib/format';
import { amountText, countText, fitDay, scaleMacros, shoppingList } from '../lib/mealplan';
import { CAT_LABEL, FOOD, type FoodCat } from '../data/foods';
import {
  MEALS, PLAN_STYLES, RECIPE, RECIPES, dayTotals, perServing, planFor,
  type Goal, type Meal, type PlanDay, type Recipe,
} from '../data/recipes';
import '../styles/meals.css';

type Tab = 'plan' | 'recipes' | 'shop';
const GOAL_LABEL: { id: Goal; label: string }[] = [
  { id: 'lose', label: 'Lose fat' }, { id: 'maintain', label: 'Maintain' }, { id: 'gain', label: 'Build muscle' },
];
const GOAL_DOING: Record<Goal, string> = { lose: 'losing fat', maintain: 'keeping your weight steady', gain: 'building muscle' };
const mealLabel = (m: Meal) => MEALS.find((x) => x.id === m)?.label ?? m;
const servings = (n: number) => `${nd(n, 2)} ${n === 1 ? 'serving' : 'servings'}`;
/** shopping-list order: the way a shop is laid out, roughly */
const AISLES: FoodCat[] = ['veg', 'fruit', 'protein', 'dairy', 'grains', 'fats', 'other', 'sweet', 'drink', 'dish', 'street', 'fast'];

export function Meals() {
  const [tab, setTab] = useState<Tab>('plan');
  const [open, setOpen] = useState<{ recipe: Recipe; n: number; meal?: Meal } | null>(null);
  const profile = useStore((s) => s.profile);
  const planStyle = useStore((s) => s.planStyle);
  const planGoal = useStore((s) => s.planGoal);
  const setPlan = useStore((s) => s.setPlan);
  const t = useTargets();
  const myGoal: Goal = profile ? effectiveGoal(profile) : 'maintain';
  const goal: Goal = planGoal ?? myGoal;
  const plan = planFor(goal, planStyle);
  const days = useMemo(() => plan.days.map((d) => fitDay(d, t.kcal)), [plan, t.kcal]);

  return (
    <div className="page">
      <PageHead title="Meals" sub={`Three days of ${planStyle === 'desi' ? 'desi' : 'international'} meals sized for your ${n0(t.kcal)} kcal a day, the recipes, and the shopping.`} />
      <div className="tabs" role="tablist" aria-label="Meals">
        {([['plan', 'Meal plan'], ['recipes', 'Recipes'], ['shop', 'Shopping list']] as const).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === 'plan' && (
        <PlanTab
          days={days}
          note={plan.note}
          goal={goal}
          myGoal={myGoal}
          onGoal={(g) => setPlan(planStyle, g)}
          onStyle={(st) => setPlan(st, planGoal)}
          onOpen={(recipe, n, meal) => setOpen({ recipe, n, meal })}
        />
      )}
      {tab === 'recipes' && <RecipesTab onOpen={(recipe) => setOpen({ recipe, n: 1 })} />}
      {tab === 'shop' && <ShopTab days={days} planName={`${planStyle === 'desi' ? 'desi' : 'international'} plan for ${GOAL_DOING[goal]}`} />}

      {open && <RecipeSheet recipe={open.recipe} n={open.n} meal={open.meal} onClose={() => setOpen(null)} />}
    </div>
  );
}

/* ---------- the plan ---------- */
function PlanTab({ days, note, goal, myGoal, onGoal, onStyle, onOpen }: {
  days: PlanDay[]; note: string; goal: Goal; myGoal: Goal; onGoal: (g: Goal) => void; onStyle: (s: 'desi' | 'mixed') => void;
  onOpen: (r: Recipe, n: number, meal: Meal) => void;
}) {
  const planStyle = useStore((s) => s.planStyle);
  const addFood = useStore((s) => s.addFood);
  const removeFood = useStore((s) => s.removeFood);
  const t = useTargets();
  const [i, setI] = useState(0);
  const day = days[Math.min(i, days.length - 1)];
  const tot = dayTotals(day);
  const gap = tot.kcal - t.kcal;

  const addToToday = (meals: Meal[], what: string) => {
    const ids: string[] = [];
    let kcal = 0;
    for (const meal of meals) {
      for (const [rid, n] of day.meals[meal]) {
        const r = RECIPE[rid];
        const m = scaleMacros(perServing(r), n);
        kcal += m.kcal;
        ids.push(addFood({ date: dayKey(), meal, name: r.name, detail: `${servings(n)} · meal plan`, kcal: m.kcal, p: m.p, c: m.c, f: m.f, recipeId: rid }));
      }
    }
    toast(`Added ${what} to today’s food diary, ${n0(kcal)} kcal`, { label: 'Undo', run: () => ids.forEach((id) => removeFood(id)) });
  };

  return (
    <div className="ml">
      <div className="ml-controls">
        <Segmented label="Food style" value={planStyle} options={PLAN_STYLES.map((s) => ({ id: s.id, label: s.label }))} onChange={onStyle} />
        <Segmented label="Goal" value={goal} options={GOAL_LABEL} onChange={onGoal} />
      </div>
      <p className="small muted ml-note">{note} Portions are scaled to your target, in quarter servings.</p>
      {goal !== myGoal && (
        <p className="small ml-warn">
          Your daily target of {n0(t.kcal)} kcal is set for {GOAL_DOING[myGoal]}, so these meals are sized to it. To eat for {GOAL_DOING[goal]}, <Link to="/targets">change your goal</Link>.
        </p>
      )}

      <div className="chips ml-days" role="group" aria-label="Day">
        {days.map((d, k) => (
          <button key={d.name} type="button" className="chip" aria-pressed={k === i} onClick={() => setI(k)}>{d.name}</button>
        ))}
      </div>

      <div className="grid grid--2 ml-grid">
        <section className="card ml-day" aria-label={day.name}>
          {MEALS.map(({ id: meal, label }) => (
            <div key={meal} className="ml-meal">
              <div className="ml-meal__head">
                <h3 className="eyebrow">{label}</h3>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => addToToday([meal], label.toLowerCase())}><Icon name="plus" size="sm" />Add</button>
              </div>
              {day.meals[meal].map(([rid, n]) => {
                const r = RECIPE[rid];
                const m = scaleMacros(perServing(r), n);
                return (
                  <button key={rid} type="button" className="food-result" onClick={() => onOpen(r, n, meal)}>
                    <FoodThumb kind="recipe" size={44} />
                    <span className="item__main">
                      <span className="item__title">{r.name}</span>
                      <Facts className="item__sub" items={[servings(n), `${n0(m.p)} g protein`, `${r.minutes} min`]} />
                    </span>
                    <span className="item__end"><b className="num">{n0(m.kcal)}</b> <span className="tiny muted">kcal</span></span>
                    <Icon name="right" size="sm" className="soft" />
                  </button>
                );
              })}
            </div>
          ))}
        </section>

        <section className="card ml-sum" aria-labelledby="ml-sum-title">
          <div className="eyebrow">{day.name} in total</div>
          <h2 id="ml-sum-title" className="ml-sum__kcal num">{n0(tot.kcal)} <small>of {n0(t.kcal)} kcal</small></h2>
          <p className="small muted">
            {Math.abs(gap) < t.kcal * 0.05
              ? 'Right on your target.'
              : gap > 0
                ? `${n0(gap)} kcal over: the smallest portion is half a serving.`
                : `${n0(-gap)} kcal under: add a snack or a bigger portion.`}
          </p>
          <MacroBars eaten={tot} target={t} compact />
          <button type="button" className="btn btn--primary btn--block ml-sum__add" onClick={() => addToToday(['breakfast', 'lunch', 'dinner', 'snack'], day.name)}>
            <Icon name="plus" size="sm" />Add all of {day.name} to today
          </button>
          <p className="tiny muted">Eat the days in any order. Swap a meal for one from Recipes with about the same calories.</p>
        </section>
      </div>
    </div>
  );
}

/* ---------- recipes ---------- */
type Filter = 'all' | Meal | 'desi' | 'intl';
function RecipesTab({ onOpen }: { onOpen: (r: Recipe) => void }) {
  const [f, setF] = useState<Filter>('all');
  const list = RECIPES.filter((r) => (f === 'all' ? true : f === 'desi' ? r.desi : f === 'intl' ? !r.desi : r.meals.includes(f)));
  return (
    <div className="ml">
      <div className="chips" role="group" aria-label="Show">
        {([['all', 'All'], ['desi', 'Desi'], ['intl', 'International'], ...MEALS.map((m) => [m.id, m.label])] as [Filter, string][]).map(([id, label]) => (
          <button key={id} type="button" className="chip" aria-pressed={f === id} onClick={() => setF(id)}>{label}</button>
        ))}
      </div>
      <div className="card ml-recipes">
        <div className="eyebrow">{list.length} recipes · per serving</div>
        {list.map((r) => {
          const m = perServing(r);
          return (
            <button key={r.id} type="button" className="food-result" onClick={() => onOpen(r)}>
              <FoodThumb kind="recipe" size={44} />
              <span className="item__main">
                <span className="item__title">{r.name}</span>
                <Facts className="item__sub" items={[r.desi && 'Desi', r.meals.map(mealLabel).join(', '), `${r.minutes} min`, `${n0(m.p)} g protein`]} />
              </span>
              <span className="item__end"><b className="num">{n0(m.kcal)}</b> <span className="tiny muted">kcal</span></span>
              <Icon name="right" size="sm" className="soft" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function RecipeSheet({ recipe: r, n: n0Serv, meal: firstMeal, onClose }: { recipe: Recipe; n: number; meal?: Meal; onClose: () => void }) {
  const addFood = useStore((s) => s.addFood);
  const removeFood = useStore((s) => s.removeFood);
  const [n, setN] = useState(n0Serv);
  const [meal, setMeal] = useState<Meal>(firstMeal ?? r.meals[0]);
  const m = scaleMacros(perServing(r), n);
  const add = () => {
    const id = addFood({ date: dayKey(), meal, name: r.name, detail: servings(n), kcal: m.kcal, p: m.p, c: m.c, f: m.f, recipeId: r.id });
    toast(`Added ${r.name} to ${mealLabel(meal).toLowerCase()}, ${n0(m.kcal)} kcal`, { label: 'Undo', run: () => removeFood(id) });
    onClose();
  };
  return (
    <Sheet
      open
      onClose={onClose}
      title={r.name}
      wide
      footer={<button type="button" className="btn btn--primary btn--lg" disabled={n <= 0} onClick={add}>Add to today’s {mealLabel(meal).toLowerCase()} · {n0(m.kcal)} kcal</button>}
    >
      <div className="ml-recipe">
        <div className="eyebrow">{r.desi ? 'Desi recipe' : 'Recipe'} · {r.minutes} min · makes {r.serves} {r.serves === 1 ? 'serving' : 'servings'}</div>
        <div className="ml-recipe__row">
          <div className="stepper-row ml-recipe__n">
            <button type="button" className="btn btn--line btn--icon" aria-label="Fewer servings" disabled={n <= 0.5} onClick={() => setN((x) => Math.max(0.5, x - 0.5))}><Icon name="minus" size="sm" /></button>
            <span className="num" aria-live="polite"><b>{nd(n, 2)}</b> {n === 1 ? 'serving' : 'servings'}</span>
            <button type="button" className="btn btn--line btn--icon" aria-label="More servings" onClick={() => setN((x) => x + 0.5)}><Icon name="plus" size="sm" /></button>
          </div>
          <Segmented label="Meal" value={meal} options={MEALS.map((x) => ({ id: x.id, label: x.label }))} onChange={setMeal} />
        </div>
        <Preview m={m} />
        <h3 className="ml-recipe__h">Ingredients{n !== r.serves ? ` for ${servings(n)}` : ''}</h3>
        <ul className="list ml-ingredients">
          {r.items.map(([fid, g]) => {
            const food = FOOD[fid];
            if (!food) return null;
            const grams = (g / r.serves) * n;
            const count = countText(food, grams);
            return (
              <li key={fid}>
                <span className="grow">{food.name}</span>
                <span className="num ml-amt">{amountText(food, grams)}{count && <span className="soft ml-count">{count}</span>}</span>
              </li>
            );
          })}
        </ul>
        <h3 className="ml-recipe__h">Method</h3>
        <ol className="ml-steps">
          {r.steps.map((s) => <li key={s}>{s}</li>)}
        </ol>
        <p className="tiny muted">Weights are raw unless the ingredient says cooked. Numbers are from Forkbell’s food list, so they are estimates.</p>
      </div>
    </Sheet>
  );
}

/* ---------- shopping ---------- */
function ShopTab({ days, planName }: { days: PlanDay[]; planName: string }) {
  const ticked = useStore((s) => s.grocery);
  const toggle = useStore((s) => s.toggleGrocery);
  const clear = useStore((s) => s.clearGrocery);
  const list = useMemo(() => shoppingList(days), [days]);
  const groups = AISLES.map((cat) => ({ cat, items: list.filter((x) => x.food.cat === cat) })).filter((g) => g.items.length);
  const left = list.filter((x) => !ticked.includes(x.food.id)).length;
  const asText = () =>
    groups.map((g) => `${CAT_LABEL[g.cat]}\n${g.items.map((x) => `- ${x.food.name}: ${amountText(x.food, x.g)}`).join('\n')}`).join('\n\n');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Shopping for three days of my ${planName}\n\n${asText()}`);
      toast('Copied the shopping list');
    } catch {
      toast('Could not copy here. Select the list and copy it instead.');
    }
  };

  return (
    <div className="ml">
      <div className="ml-shop__bar">
        <p className="small muted">
          Everything for all three days of your {planName}, at your portions. {left === 0 ? 'All ticked.' : `${left} of ${list.length} left to get.`}
        </p>
        <div className="row">
          <button type="button" className="btn btn--line btn--sm" onClick={copy}>Copy list</button>
          {ticked.length > 0 && <button type="button" className="btn btn--ghost btn--sm" onClick={clear}>Clear ticks</button>}
        </div>
      </div>
      <div className="ml-shop">
        {groups.map((g) => (
          <section key={g.cat} className="card ml-aisle" aria-label={CAT_LABEL[g.cat]}>
            <h2 className="eyebrow">{CAT_LABEL[g.cat]}</h2>
            <ul className="list">
              {g.items.map(({ food, g: grams }) => {
                const on = ticked.includes(food.id);
                const count = countText(food, grams);
                return (
                  <li key={food.id} className={on ? 'is-done' : ''}>
                    <Tick checked={on} onChange={() => toggle(food.id)} label={`Got ${food.name}`} />
                    <span className="grow">{food.name}</span>
                    <span className="num ml-amt">{amountText(food, grams)}{count && <span className="soft ml-count">{count}</span>}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
