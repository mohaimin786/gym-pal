/*
  The add-food sheet: search the food list (with shelves for Pakistani food, fast food and world dishes), pick a
  serving, see the numbers, add. Also recipes, a quick calorie entry, and the user's own foods.
*/
import { useId, useMemo, useState, type FormEvent } from 'react';
import { Empty, Icon, NumField, Segmented, Sheet } from './ui';
import { FoodThumb, PhotoCredit } from './FoodThumb';
import { uid, useStore } from '../lib/store';
import {
  CUISINE_LABEL, FOODS, SHELVES, macrosFor, onShelf, searchFoods, unitOf,
  type Food, type FoodCat, type Macros, type Shelf,
} from '../data/foods';
import { MEALS, RECIPES, perServing, type Meal, type Recipe } from '../data/recipes';
import { FOOD } from '../data/foods';
import { n0, nd } from '../lib/format';
import { dayKey, relDay } from '../lib/dates';

type Tab = 'search' | 'recipes' | 'quick' | 'create';

/** the meal that fits the time of day */
export const mealNow = (): Meal => {
  const h = new Date().getHours();
  return h < 11 ? 'breakfast' : h < 16 ? 'lunch' : h < 22 ? 'dinner' : 'snack';
};

const SHORT_CAT: Record<FoodCat, string> = {
  protein: 'Protein', dairy: 'Dairy', grains: 'Bread and grains', fruit: 'Fruit', veg: 'Vegetables', fats: 'Oils and nuts',
  dish: 'Dish', street: 'Street food', fast: 'Fast food', sweet: 'Sweet', drink: 'Drink', other: 'Extras',
};
const tagLine = (f: Food) => (f.mine ? 'My food' : f.cuisine ? `${CUISINE_LABEL[f.cuisine]} · ${SHORT_CAT[f.cat].toLowerCase()}` : SHORT_CAT[f.cat]);
/** browsing order: dishes and fast food before flour and raw ingredients */
const BROWSE: FoodCat[] = ['dish', 'fast', 'street', 'grains', 'sweet', 'drink', 'protein', 'dairy', 'fruit', 'veg', 'fats', 'other'];
const browseSort = (list: Food[]) => [...list].sort((a, b) => Number(!!b.mine) - Number(!!a.mine) || BROWSE.indexOf(a.cat) - BROWSE.indexOf(b.cat));
const servingsOf = (f: Food) => (f.servings.length ? f.servings : [{ label: `100 ${unitOf(f)}`, g: 100 }]);
const mealLabel = (m: Meal) => MEALS.find((x) => x.id === m)?.label ?? m;
const canHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches;

function Preview({ m }: { m: Macros }) {
  return (
    <div className="preview">
      <div className="pv--kcal"><b>{n0(m.kcal)}</b><span>kcal</span></div>
      <div className="pv--p"><b>{nd(m.p, 1)} g</b><span><i />Protein</span></div>
      <div className="pv--c"><b>{nd(m.c, 1)} g</b><span><i />Carbs</span></div>
      <div className="pv--f"><b>{nd(m.f, 1)} g</b><span><i />Fat</span></div>
    </div>
  );
}

function Stepper({ value, onChange, step, min, label, unit }: { value: number | null; onChange: (v: number | null) => void; step: number; min: number; label: string; unit?: string }) {
  const v = value ?? 0;
  return (
    <div className="stepper-row">
      <button type="button" className="btn btn--line btn--icon" aria-label={`Less, ${label}`} disabled={v <= min} onClick={() => onChange(Math.max(min, Math.round((v - step) * 100) / 100))}><Icon name="minus" size="sm" /></button>
      <div className="grow"><NumField label={label} value={value} onChange={onChange} unit={unit} /></div>
      <button type="button" className="btn btn--line btn--icon" aria-label={`More, ${label}`} onClick={() => onChange(Math.round((v + step) * 100) / 100)}><Icon name="plus" size="sm" /></button>
    </div>
  );
}

function TextField({ label, value, onChange, placeholder, required, autoFocus }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; required?: boolean; autoFocus?: boolean }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id} className="small" style={{ fontWeight: 500, color: 'var(--ink-2)' }}>{label}</label>
      <input id={id} className="input" value={value} placeholder={placeholder} required={required} autoFocus={autoFocus} autoComplete="off" onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function AddFood({ open, onClose, date, meal: firstMeal }: { open: boolean; onClose: () => void; date: string; meal: Meal }) {
  const myFoods = useStore((s) => s.myFoods);
  const recent = useStore((s) => s.recent);
  const planStyle = useStore((s) => s.planStyle);
  const addFood = useStore((s) => s.addFood);
  const removeFood = useStore((s) => s.removeFood);
  const saveMyFood = useStore((s) => s.saveMyFood);
  const removeMyFood = useStore((s) => s.removeMyFood);

  const [meal, setMeal] = useState<Meal>(firstMeal);
  const [tab, setTab] = useState<Tab>('search');
  const [q, setQ] = useState('');
  const [shelf, setShelf] = useState<Shelf>('all');
  const [limit, setLimit] = useState(40);
  const [added, setAdded] = useState<{ id: string; text: string } | null>(null);

  // the picked food and its amount
  const [food, setFood] = useState<Food | null>(null);
  const [serv, setServ] = useState<number | 'g'>(0);
  const [qty, setQty] = useState<number | null>(1);
  const [grams, setGrams] = useState<number | null>(100);
  // the picked recipe
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [portions, setPortions] = useState<number | null>(1);
  // quick add and create forms
  const [quick, setQuick] = useState({ name: '', kcal: null as number | null, p: null as number | null, c: null as number | null, f: null as number | null });
  const [mine, setMine] = useState({ name: '', per: '100' as '100' | 'serving', label: '1 serving', g: null as number | null, drink: false, kcal: null as number | null, p: null as number | null, c: null as number | null, f: null as number | null });

  const all = useMemo(() => [...myFoods.map((f) => ({ ...f, mine: true })), ...FOODS], [myFoods]);
  const shelfList = useMemo(() => all.filter((f) => onShelf(f, shelf)), [all, shelf]);
  const results = useMemo(() => (q.trim() ? searchFoods(q, shelfList) : browseSort(shelfList)), [q, shelfList]);
  const recentFoods = recent.map((id) => all.find((f) => f.id === id)).filter((f): f is Food => !!f).slice(0, 6);
  const showRecent = !q.trim() && shelf === 'all' && recentFoods.length > 0;

  const pick = (f: Food) => {
    setFood(f);
    setServ(0);
    setQty(1);
    setGrams(servingsOf(f)[0].g);
  };

  // amount of the picked food
  const sv = food ? servingsOf(food) : [];
  const unit = food ? unitOf(food) : 'g';
  const g = food ? (serv === 'g' ? grams ?? 0 : sv[serv].g * (qty ?? 0)) : 0;
  const m = food ? macrosFor(food, g) : null;
  const detail = !food ? '' : serv === 'g' ? `${n0(g)} ${unit}` : `${qty === 1 ? '' : `${nd(qty ?? 0, 2)} × `}${sv[serv].label}, ${n0(g)} ${unit}`;

  const rm = recipe ? perServing(recipe) : null;
  const rTotal = rm ? { kcal: rm.kcal * (portions ?? 0), p: rm.p * (portions ?? 0), c: rm.c * (portions ?? 0), f: rm.f * (portions ?? 0) } : null;

  const log = (e: { name: string; detail: string; m: Macros; foodId?: string; recipeId?: string }) => {
    const id = addFood({ date, meal, name: e.name, detail: e.detail, kcal: e.m.kcal, p: e.m.p, c: e.m.c, f: e.m.f, foodId: e.foodId, recipeId: e.recipeId });
    setAdded({ id, text: `Added ${e.name} to ${mealLabel(meal).toLowerCase()}, ${n0(e.m.kcal)} kcal` });
    setFood(null);
    setRecipe(null);
  };

  const submitQuick = (ev: FormEvent) => {
    ev.preventDefault();
    if (!quick.kcal || quick.kcal <= 0) return;
    log({ name: quick.name.trim() || 'Quick add', detail: 'Quick add', m: { kcal: quick.kcal, p: quick.p ?? 0, c: quick.c ?? 0, f: quick.f ?? 0 } });
    setQuick({ name: '', kcal: null, p: null, c: null, f: null });
    setTab('search');
  };

  const mineOk = mine.name.trim() && mine.kcal != null && mine.kcal >= 0 && (mine.per === '100' || (mine.g != null && mine.g > 0));
  const submitMine = (ev: FormEvent) => {
    ev.preventDefault();
    if (!mineOk) return;
    const k = mine.per === '100' ? 1 : 100 / (mine.g as number);
    const f: Food = {
      id: `my-${uid()}`,
      name: mine.name.trim(),
      cat: mine.drink ? 'drink' : 'other',
      kcal: Math.round((mine.kcal ?? 0) * k),
      p: Math.round((mine.p ?? 0) * k * 10) / 10,
      c: Math.round((mine.c ?? 0) * k * 10) / 10,
      f: Math.round((mine.f ?? 0) * k * 10) / 10,
      servings: mine.per === 'serving' ? [{ label: mine.label.trim() || '1 serving', g: mine.g as number }] : [],
      ml: mine.drink || undefined,
      mine: true,
    };
    saveMyFood(f);
    setTab('search');
    pick(f);
  };

  const sortedRecipes = useMemo(() => {
    const desiFirst = planStyle === 'desi';
    return [...RECIPES].sort((a, b) => {
      const am = a.meals.includes(meal) ? 0 : 1;
      const bm = b.meals.includes(meal) ? 0 : 1;
      if (am !== bm) return am - bm;
      return desiFirst ? Number(!!b.desi) - Number(!!a.desi) : Number(!!a.desi) - Number(!!b.desi);
    });
  }, [planStyle, meal]);

  const title = `Add food${date !== dayKey() ? `, ${relDay(date)}` : ''}`;

  let footer = null;
  if (tab === 'search' && food && m) {
    footer = (
      <>
        <button type="button" className="btn btn--line btn--lg" style={{ flex: 'none' }} onClick={() => setFood(null)}><Icon name="left" size="sm" />Back</button>
        <button type="button" className="btn btn--primary btn--lg" disabled={g <= 0} onClick={() => log({ name: food.name, detail, m, foodId: food.id })}>Add to {mealLabel(meal).toLowerCase()} · {n0(m.kcal)} kcal</button>
      </>
    );
  } else if (tab === 'recipes' && recipe && rTotal) {
    footer = (
      <>
        <button type="button" className="btn btn--line btn--lg" style={{ flex: 'none' }} onClick={() => setRecipe(null)}><Icon name="left" size="sm" />Back</button>
        <button type="button" className="btn btn--primary btn--lg" disabled={!portions} onClick={() => log({ name: recipe.name, detail: `${nd(portions ?? 0, 2)} ${portions === 1 ? 'serving' : 'servings'}`, m: rTotal, recipeId: recipe.id })}>Add · {n0(rTotal.kcal)} kcal</button>
      </>
    );
  } else if (tab === 'quick') {
    footer = <button type="submit" form="quick-form" className="btn btn--primary btn--lg" disabled={!quick.kcal || quick.kcal <= 0}>Add to {mealLabel(meal).toLowerCase()}</button>;
  } else if (tab === 'create') {
    footer = <button type="submit" form="mine-form" className="btn btn--primary btn--lg" disabled={!mineOk}>Save to my foods</button>;
  } else {
    footer = <button type="button" className="btn btn--line btn--lg" onClick={onClose}>Done</button>;
  }

  const row = (f: Food) => {
    const s0 = servingsOf(f)[0];
    return (
      <button key={f.id} type="button" className="food-result" onClick={() => pick(f)}>
        <FoodThumb food={f} size={44} />
        <span className="item__main">
          <span className="item__title">{f.name}</span>
          <span className="item__sub">{tagLine(f)} · {s0.label}</span>
        </span>
        <span className="item__end"><b className="num">{n0((f.kcal * s0.g) / 100)}</b> <span className="tiny muted">kcal</span></span>
        <Icon name="right" size="sm" className="soft" />
      </button>
    );
  };

  return (
    <Sheet open={open} onClose={onClose} title={title} footer={footer} wide>
      <div className="addfood">
        <Segmented label="Meal" block value={meal} options={MEALS.map((x) => ({ id: x.id, label: x.label }))} onChange={setMeal} />

        {!food && !recipe && (
          <div className="tabs" role="tablist" aria-label="Ways to add">
            {([['search', 'Search'], ['recipes', 'Recipes'], ['quick', 'Quick add'], ['create', 'New food']] as const).map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>{label}</button>
            ))}
          </div>
        )}

        {added && !food && !recipe && (
          <div className="added" role="status">
            <Icon name="check" size="sm" />
            <span className="grow">{added.text}</span>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => { removeFood(added.id); setAdded(null); }}>Undo</button>
          </div>
        )}

        {/* ---------- search ---------- */}
        {tab === 'search' && !food && (
          <>
            <div className="input-wrap input-wrap--search">
              <Icon name="search" size="sm" />
              <input
                className="input"
                type="search"
                placeholder="Biryani, roti, Zinger, banana…"
                aria-label="Search foods"
                value={q}
                autoFocus={canHover()}
                onChange={(e) => { setQ(e.target.value); setLimit(40); }}
              />
              {q && <button type="button" className="btn btn--ghost btn--icon btn--sm input-clear" aria-label="Clear search" onClick={() => setQ('')}><Icon name="x" size="sm" /></button>}
            </div>
            <div className="chips" role="group" aria-label="Food shelves">
              {SHELVES.filter((x) => x.id !== 'mine' || myFoods.length).map((x) => (
                <button key={x.id} type="button" className="chip" aria-pressed={shelf === x.id} onClick={() => { setShelf(x.id); setLimit(40); }}>{x.label}</button>
              ))}
            </div>

            {showRecent && (
              <div className="results-group">
                <div className="eyebrow">Recent</div>
                {recentFoods.map(row)}
              </div>
            )}

            {results.length ? (
              <div className="results-group">
                <div className="eyebrow">{q.trim() ? `${results.length} ${results.length === 1 ? 'match' : 'matches'}` : `${shelfList.length} foods`}</div>
                {results.slice(0, limit).map(row)}
                {results.length > limit && (
                  <button type="button" className="btn btn--line btn--block" style={{ marginTop: 10 }} onClick={() => setLimit((n) => n + 60)}>Show more</button>
                )}
              </div>
            ) : (
              <Empty
                title={`Nothing called “${q.trim()}” yet`}
                action={
                  <div className="row" style={{ justifyContent: 'center', marginTop: 14 }}>
                    <button type="button" className="btn btn--tint" onClick={() => { setQuick((x) => ({ ...x, name: q.trim() })); setTab('quick'); }}>Quick add calories</button>
                    <button type="button" className="btn btn--line" onClick={() => { setMine((x) => ({ ...x, name: q.trim() })); setTab('create'); }}>Create “{q.trim()}”</button>
                  </div>
                }
              >
                Try another spelling, or add it yourself. Your own foods are saved for next time.
              </Empty>
            )}
          </>
        )}

        {/* ---------- one food ---------- */}
        {tab === 'search' && food && m && (
          <div className="food-detail">
            <div className="food-detail__head">
              <FoodThumb food={food} size={104} />
              <div className="grow">
                <div className="eyebrow">{tagLine(food)}</div>
                <h3 className="food-detail__name">{food.name}</h3>
                <p className="small muted">
                  Per 100 {unit}: {n0(food.kcal)} kcal · {nd(food.p, 1)} g protein · {nd(food.c, 1)} g carbs · {nd(food.f, 1)} g fat
                </p>
                <PhotoCredit id={food.id} />
              </div>
            </div>
            <div className="field" style={{ marginTop: 18 }}>
              <span>Serving</span>
              <div className="serv" role="group" aria-label="Serving">
                {sv.map((x, i) => (
                  <button key={x.label} type="button" className="chip" aria-pressed={serv === i} onClick={() => setServ(i)}>{x.label} <span className="soft">· {x.g} {unit}</span></button>
                ))}
                <button type="button" className="chip" aria-pressed={serv === 'g'} onClick={() => setServ('g')}>{unit === 'ml' ? 'Millilitres' : 'Grams'}</button>
              </div>
            </div>
            <div style={{ marginTop: 16 }}>
              {serv === 'g'
                ? <Stepper label={`Amount in ${unit}`} unit={unit} value={grams} onChange={setGrams} step={10} min={0} />
                : <Stepper label="How many" value={qty} onChange={setQty} step={0.5} min={0} />}
            </div>
            <Preview m={m} />
            {food.mine && (
              <button type="button" className="btn btn--ghost btn--sm" style={{ marginTop: 14 }} onClick={() => { removeMyFood(food.id); setFood(null); }}>
                <Icon name="trash" size="sm" />Delete from my foods
              </button>
            )}
          </div>
        )}

        {/* ---------- recipes ---------- */}
        {tab === 'recipes' && !recipe && (
          <div className="results-group">
            <div className="eyebrow">Per serving · good for {mealLabel(meal).toLowerCase()} first</div>
            {sortedRecipes.map((r) => {
              const ps = perServing(r);
              return (
                <button key={r.id} type="button" className="food-result" onClick={() => { setRecipe(r); setPortions(1); }}>
                  <span className="item__main">
                    <span className="item__title">{r.name}</span>
                    <span className="item__sub">{r.desi ? 'Desi · ' : ''}{r.minutes} min · {n0(ps.p)} g protein</span>
                  </span>
                  <span className="item__end"><b className="num">{n0(ps.kcal)}</b> <span className="tiny muted">kcal</span></span>
                  <Icon name="right" size="sm" className="soft" />
                </button>
              );
            })}
          </div>
        )}
        {tab === 'recipes' && recipe && rTotal && (
          <div className="food-detail">
            <div className="eyebrow">{recipe.desi ? 'Desi recipe' : 'Recipe'} · {recipe.minutes} min</div>
            <h3 className="food-detail__name">{recipe.name}</h3>
            <p className="small muted">{recipe.items.map(([id]) => FOOD[id]?.name.split(' (')[0].split(',')[0]).filter(Boolean).join(', ')}</p>
            <div style={{ marginTop: 18 }}><Stepper label="Servings" value={portions} onChange={setPortions} step={0.5} min={0.5} /></div>
            <Preview m={rTotal} />
          </div>
        )}

        {/* ---------- quick add ---------- */}
        {tab === 'quick' && (
          <form id="quick-form" className="fields" onSubmit={submitQuick}>
            <p className="small muted">For a meal you know the calories of, or something not on the list.</p>
            <TextField label="Name (optional)" value={quick.name} onChange={(v) => setQuick((x) => ({ ...x, name: v }))} placeholder="Wedding dinner" />
            <NumField label="Calories" unit="kcal" decimals={false} value={quick.kcal} onChange={(v) => setQuick((x) => ({ ...x, kcal: v }))} />
            <div className="fields fields--4" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
              <NumField label="Protein" unit="g" value={quick.p} onChange={(v) => setQuick((x) => ({ ...x, p: v }))} />
              <NumField label="Carbs" unit="g" value={quick.c} onChange={(v) => setQuick((x) => ({ ...x, c: v }))} />
              <NumField label="Fat" unit="g" value={quick.f} onChange={(v) => setQuick((x) => ({ ...x, f: v }))} />
            </div>
          </form>
        )}

        {/* ---------- create a food ---------- */}
        {tab === 'create' && (
          <form id="mine-form" className="fields" onSubmit={submitMine}>
            <p className="small muted">Copy the numbers from the packet, or from a recipe you trust. It is saved on this device under My foods.</p>
            <TextField label="Name" required value={mine.name} onChange={(v) => setMine((x) => ({ ...x, name: v }))} placeholder="Ammi’s chicken pulao" />
            <div className="field">
              <span>The numbers are for</span>
              <Segmented label="The numbers are for" block value={mine.per} options={[{ id: '100', label: mine.drink ? '100 ml' : '100 g' }, { id: 'serving', label: 'One serving' }]} onChange={(v) => setMine((x) => ({ ...x, per: v }))} />
            </div>
            {mine.per === 'serving' && (
              <div className="fields fields--2">
                <TextField label="Serving name" value={mine.label} onChange={(v) => setMine((x) => ({ ...x, label: v }))} placeholder="1 plate" />
                <NumField label="Serving size" unit={mine.drink ? 'ml' : 'g'} value={mine.g} onChange={(v) => setMine((x) => ({ ...x, g: v }))} hint="Weigh it once if you can" />
              </div>
            )}
            <label className="check-row">
              <input type="checkbox" checked={mine.drink} onChange={(e) => setMine((x) => ({ ...x, drink: e.target.checked }))} />
              It is a drink, measured in ml
            </label>
            <div className="fields fields--4">
              <NumField label="Calories" unit="kcal" value={mine.kcal} onChange={(v) => setMine((x) => ({ ...x, kcal: v }))} />
              <NumField label="Protein" unit="g" value={mine.p} onChange={(v) => setMine((x) => ({ ...x, p: v }))} />
              <NumField label="Carbs" unit="g" value={mine.c} onChange={(v) => setMine((x) => ({ ...x, c: v }))} />
              <NumField label="Fat" unit="g" value={mine.f} onChange={(v) => setMine((x) => ({ ...x, f: v }))} />
            </div>
          </form>
        )}
      </div>
    </Sheet>
  );
}
