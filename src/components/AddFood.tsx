/*
  The add-food sheet: search the food list (with shelves for Pakistani food, restaurants, fast food and world
  dishes), pick a serving, see the numbers, add. Also recipes, a quick calorie entry, and the user's own foods.
  Restaurant items are counted in servings (slices, burgers, boxes) with the restaurant's numbers, or our estimate,
  for each serving, and say which.
*/
import { useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { Empty, Facts, Icon, NumField, Segmented, Sheet } from './ui';
import type { IconName } from './icons';
import { FoodThumb } from './FoodThumb';
import { BRAND, BRANDS, type Brand, type Country } from '../data/restaurants';
import { inCountry, isDesi, menuCountry, menuOrder } from '../lib/region';
import { uid, useStore } from '../lib/store';
import {
  CUISINE_LABEL, FOODS, SHELVES, macrosFor, onShelf, searchFoods, servingMacros, unitOf,
  type Cuisine, type Food, type FoodCat, type Macros, type Serving, type Shelf, type Src,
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
const tagLine = (f: Food) => (f.mine ? 'My food' : f.brand ? BRAND[f.brand].name : f.cuisine ? `${CUISINE_LABEL[f.cuisine]} · ${SHORT_CAT[f.cat].toLowerCase()}` : SHORT_CAT[f.cat]);
/**
  Browsing order: for desi users, dishes and fast food before flour and raw ingredients; for everyone else, the
  everyday basics first and Pakistani dishes after the rest of each group. Restaurant menus come last either way.
*/
const BROWSE: FoodCat[] = ['dish', 'fast', 'street', 'grains', 'sweet', 'drink', 'protein', 'dairy', 'fruit', 'veg', 'fats', 'other'];
const BROWSE_WORLD: FoodCat[] = ['protein', 'dairy', 'grains', 'fruit', 'veg', 'dish', 'fast', 'sweet', 'drink', 'fats', 'street', 'other'];
const browseSort = (list: Food[], desi: boolean) => {
  const order = desi ? BROWSE : BROWSE_WORLD;
  return [...list].sort((a, b) =>
    Number(!!b.mine) - Number(!!a.mine) || Number(!!a.brand) - Number(!!b.brand) || order.indexOf(a.cat) - order.indexOf(b.cat) ||
    (desi ? 0 : Number(a.cuisine === 'pk') - Number(b.cuisine === 'pk')));
};
/** search results: a chain's menu from another country goes below the same results from the person's own country, nearest country first */
const homeFirst = (list: Food[], home: Country | null, order: Country[]) =>
  list.map((f, i) => {
    const c = f.brand ? BRAND[f.brand].country : null;
    return { f, i, away: !c || c === 'intl' || c === home ? 0 : 1 + order.indexOf(c) };
  }).sort((a, b) => a.away - b.away || a.i - b.i).map((x) => x.f);
/** outside South Asia the Pakistani shelf moves along, after the basics and the world food */
const SHELF_ORDER_WORLD: Shelf[] = ['all', 'rest', 'basics', 'world', 'fast', 'pk', 'sweet', 'drink', 'mine'];
const COUNTRY_TAG: Record<Country, string> = { pk: 'Pakistan', uk: 'UK', us: 'US', ca: 'Canada', intl: '' };
/** A chain's short name, with its country when that isn't the person's own, so the same chain's menus in two countries can be told apart */
const chainLabel = (b: Brand, home: Country | null) =>
  b.country !== home && COUNTRY_TAG[b.country] && !b.short.includes(COUNTRY_TAG[b.country]) ? `${b.short} ${COUNTRY_TAG[b.country]}` : b.short;
const SRC_LABEL: Record<Src, string> = { pub: 'Published', kcal: 'Calories published', est: 'Estimated' };
const SRC_PILL: Record<Src, string> = { pub: 'pill pill--good', kcal: 'pill', est: 'pill pill--warn' };
const BRAND_SRC: Record<Src, string> = { pub: 'published values', kcal: 'published calories', est: 'estimated values' };
const RESTAURANT_COUNT = Object.fromEntries(BRANDS.map((b) => [b.id, FOODS.filter((f) => f.brand === b.id).length]));
/** the cuisines on the World shelf, A to Z, with how many foods each has */
const WORLD_CUISINES = Object.entries(
  FOODS.reduce<Partial<Record<Cuisine, number>>>((n, f) => (onShelf(f, 'world') && f.cuisine ? { ...n, [f.cuisine]: (n[f.cuisine] ?? 0) + 1 } : n), {}),
).map(([id, count]) => ({ id: id as Cuisine, count: count ?? 0 })).sort((a, b) => CUISINE_LABEL[a.id].localeCompare(CUISINE_LABEL[b.id]));
const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, '');

const plural = (n: number, w: string) =>
  n === 1 ? w : /(s|x|ch|sh)$/.test(w) ? `${w}es` : /[^aeiou]y$/.test(w) ? `${w.slice(0, -1)}ies` : `${w}s`;
/** a restaurant amount in words: "2 slices · Medium, hand tossed", "Whole pizza (8 slices) · Large", "2 burgers", "2 × 6 nuggets" */
function amountText(f: Food, s: Serving, qty: number): string {
  const n = nd(qty, 2);
  if (s.pieces && f.unit === 'slice') {
    const size = `${s.label}${s.group ? `, ${s.group.toLowerCase()}` : ''}`;
    return qty === s.pieces ? `Whole pizza (${s.pieces} slices) · ${size}` : `${n} ${plural(qty, 'slice')} · ${size}`;
  }
  const one = /^1 ([A-Za-z]+)$/.exec(s.label);
  if (one) return `${n} ${plural(qty, one[1])}`;
  return qty === 1 ? s.label : `${n} × ${s.label}`;
}

/** where a restaurant's numbers come from, with a link to the page they come from */
function SourceNote({ brand, food }: { brand: Brand; food?: Food }) {
  const src = food?.src ?? brand.src;
  const how = food?.note ?? brand.about;
  return (
    <div className="src-note">
      <span className={SRC_PILL[src]}>{SRC_LABEL[src]}</span>
      <p className="small muted">
        {src === 'est' ? `${brand.name} hasn't published exact values. ${how}` : food?.note ? `${brand.about} ${food.note}` : brand.about}
        {brand.url && (
          <>
            {' '}
            <a href={brand.url} target="_blank" rel="noopener noreferrer">{hostOf(brand.url)}<span className="sr-only"> (opens in a new tab)</span></a>
          </>
        )}
      </p>
    </div>
  );
}
const servingsOf = (f: Food) => (f.servings.length ? f.servings : [{ label: `100 ${unitOf(f)}`, g: 100 }]);
const mealLabel = (m: Meal) => MEALS.find((x) => x.id === m)?.label ?? m;
const canHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches;

export function Preview({ m }: { m: Macros }) {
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

function BrandRow({ b, home, onOpen }: { b: Brand; home: Country | null; onOpen: (id: string) => void }) {
  const tag = b.country !== home && COUNTRY_TAG[b.country] && !b.name.includes(COUNTRY_TAG[b.country]) ? ` · ${COUNTRY_TAG[b.country]}` : '';
  return (
    <button type="button" className="food-result" onClick={() => onOpen(b.id)}>
      <span className={`fthumb fthumb--tile fthumb--${b.icon === 'drumstick' || b.icon === 'cooking-pot' ? 'rose' : 'ochre'}`}><Icon name={b.icon as IconName} /></span>
      <span className="item__main">
        <span className="item__title">{b.name}</span>
        <span className="item__sub">{RESTAURANT_COUNT[b.id]} items · {BRAND_SRC[b.src]}{tag}</span>
      </span>
      <Icon name="right" size="sm" className="soft" />
    </button>
  );
}

export function AddFood({ open, onClose, date, meal: firstMeal }: { open: boolean; onClose: () => void; date: string; meal: Meal }) {
  const myFoods = useStore((s) => s.myFoods);
  const recent = useStore((s) => s.recent);
  const planStyle = useStore((s) => s.planStyle);
  const country = useStore((s) => s.country);
  const desi = isDesi(country);
  const home = menuCountry(country);
  const order = useMemo(() => menuOrder(country), [country]);
  const [otherBrands, setOtherBrands] = useState(false);
  const addFood = useStore((s) => s.addFood);
  const removeFood = useStore((s) => s.removeFood);
  const saveMyFood = useStore((s) => s.saveMyFood);
  const removeMyFood = useStore((s) => s.removeMyFood);

  const [meal, setMeal] = useState<Meal>(firstMeal);
  const [tab, setTab] = useState<Tab>('search');
  const [q, setQ] = useState('');
  const [shelf, setShelf] = useState<Shelf>('all');
  // the cuisine picked on the World shelf
  const [cuisine, setCuisine] = useState<Cuisine | 'all'>('all');
  // the restaurant open on the Restaurants shelf, or null for the list of restaurants
  const [brandId, setBrandId] = useState<string | null>(null);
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
  const brand = shelf === 'rest' && brandId ? BRAND[brandId] : null;
  const shelfList = useMemo(
    () => all.filter((f) => onShelf(f, shelf) && (!brand || f.brand === brand.id) && (shelf !== 'world' || cuisine === 'all' || f.cuisine === cuisine)),
    [all, shelf, brand, cuisine],
  );
  const results = useMemo(() => (q.trim() ? homeFirst(searchFoods(q, shelfList), home, order) : browseSort(shelfList, desi)), [q, shelfList, home, order, desi]);
  // restaurants: the person's own country's chains first, then the rest behind a button
  const byNear = (list: Brand[]) => list.map((b, i) => ({ b, i, r: b.country === 'intl' ? -1 : order.indexOf(b.country) })).sort((x, y) => x.r - y.r || x.i - y.i).map((x) => x.b);
  const homeBrands = BRANDS.filter((b) => b.country === home || b.country === 'intl');
  const awayBrands = byNear(BRANDS.filter((b) => !homeBrands.includes(b)));
  const recentFoods = recent.map((id) => all.find((f) => f.id === id)).filter((f): f is Food => !!f).slice(0, 6);
  const showRecent = !q.trim() && shelf === 'all' && recentFoods.length > 0;
  // the Restaurants shelf opens on its list of restaurants; a search there looks through every menu
  const showBrands = shelf === 'rest' && !brand && !q.trim();

  const top = useRef<HTMLDivElement>(null);
  const toTop = () => top.current?.closest('.sheet__body')?.scrollTo({ top: 0 });
  const openBrand = (id: string | null) => { setBrandId(id); setLimit(40); toTop(); };
  const pick = (f: Food) => {
    toTop();
    setFood(f);
    setServ(0);
    setQty(1);
    setGrams(servingsOf(f)[0].g);
  };

  // amount of the picked food
  const sv = food ? servingsOf(food) : [];
  const unit = food ? unitOf(food) : 'g';
  const cur = serv === 'g' ? null : sv[serv];
  const g = food ? (cur ? cur.g * (qty ?? 0) : grams ?? 0) : 0;
  const amount = cur ? qty ?? 0 : grams ?? 0;
  const m = food ? (cur ? servingMacros(food, cur, qty ?? 0) : macrosFor(food, g)) : null;
  const detail = !food ? ''
    : !cur ? `${n0(g)} ${unit}`
    : food.brand ? `${chainLabel(BRAND[food.brand], home)} · ${amountText(food, cur, qty ?? 0)}`
    : `${qty === 1 ? '' : `${nd(qty ?? 0, 2)} × `}${cur.label}, ${n0(g)} ${unit}`;
  // pizzas come in crusts, each with its sizes
  const crusts = [...new Set(sv.map((x) => x.group).filter((x): x is string => !!x))];
  const sizes = sv.map((x, i) => ({ x, i })).filter(({ x }) => !crusts.length || x.group === cur?.group);
  const pickServing = (i: number) => {
    // a whole pizza stays a whole pizza in the new size
    if (cur?.pieces && qty === cur.pieces && sv[i].pieces) setQty(sv[i].pieces ?? 1);
    setServ(i);
  };
  const pickCrust = (crust: string) => {
    const i = sv.findIndex((x) => x.group === crust && x.label === cur?.label);
    pickServing(i >= 0 ? i : sv.findIndex((x) => x.group === crust));
  };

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
        <button type="button" className="btn btn--line btn--lg sheet__back" aria-label="Back" onClick={() => setFood(null)}><Icon name="left" size="sm" /><span>Back</span></button>
        <button type="button" className="btn btn--primary btn--lg" disabled={amount <= 0} onClick={() => log({ name: food.name, detail, m, foodId: food.id })}>Add to {mealLabel(meal).toLowerCase()} · {n0(m.kcal)} kcal</button>
      </>
    );
  } else if (tab === 'recipes' && recipe && rTotal) {
    footer = (
      <>
        <button type="button" className="btn btn--line btn--lg sheet__back" aria-label="Back" onClick={() => setRecipe(null)}><Icon name="left" size="sm" /><span>Back</span></button>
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
    const sub = f.brand
      ? `${chainLabel(BRAND[f.brand], home)} · ${f.unit === 'slice' && s0.pieces ? `1 slice, ${s0.label.toLowerCase()}` : s0.label}${f.src === 'est' ? ' · estimate' : ''}`
      : `${tagLine(f)} · ${s0.label}`;
    return (
      <button key={f.id} type="button" className="food-result" onClick={() => pick(f)}>
        <FoodThumb food={f} size={44} />
        <span className="item__main">
          <span className="item__title">{f.name}</span>
          <span className="item__sub">{sub}</span>
        </span>
        <span className="item__end"><b className="num">{n0(servingMacros(f, s0, 1).kcal)}</b> <span className="tiny muted">kcal</span></span>
        <Icon name="right" size="sm" className="soft" />
      </button>
    );
  };

  return (
    <Sheet open={open} onClose={onClose} title={title} footer={footer} wide>
      <div className="addfood" ref={top}>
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
                placeholder={brand ? `Search ${brand.short}` : shelf === 'rest' ? 'Search every menu' : desi ? 'Biryani, roti, Zinger, banana…' : 'Eggs, oatmeal, chicken, banana…'}
                aria-label={brand ? `Search the ${brand.name} menu` : 'Search foods'}
                value={q}
                autoFocus={canHover()}
                onChange={(e) => { setQ(e.target.value); setLimit(40); }}
              />
              {q && <button type="button" className="btn btn--ghost btn--icon btn--sm input-clear" aria-label="Clear search" onClick={() => setQ('')}><Icon name="x" size="sm" /></button>}
            </div>
            <div className="chips" role="group" aria-label="Food shelves">
              {(desi ? SHELVES : SHELF_ORDER_WORLD.map((id) => SHELVES.find((x) => x.id === id)!)).filter((x) => x.id !== 'mine' || myFoods.length).map((x) => (
                <button key={x.id} type="button" className="chip" aria-pressed={shelf === x.id} onClick={() => { setShelf(x.id); setBrandId(null); setCuisine('all'); setLimit(40); }}>{x.label}</button>
              ))}
            </div>
            {shelf === 'world' && (
              <select className="input cuisine-pick" aria-label="Cuisine" value={cuisine} onChange={(e) => { setCuisine(e.target.value as Cuisine | 'all'); setLimit(40); }}>
                <option value="all">Every cuisine</option>
                {WORLD_CUISINES.map((x) => <option key={x.id} value={x.id}>{CUISINE_LABEL[x.id]} ({x.count})</option>)}
              </select>
            )}

            {showBrands && (
              <div className="results-group">
                <div className="eyebrow">{home ? `Restaurants in ${inCountry(country)}` : 'Restaurants'}</div>
                {!home && (
                  <p className="tiny muted" style={{ margin: '2px 0 8px' }}>
                    {country ? `We don’t have menus for restaurants in ${inCountry(country)} yet. ` : ''}These are menus from other countries; the same chain is often close.
                  </p>
                )}
                {(home ? homeBrands : byNear(BRANDS)).map((b) => <BrandRow key={b.id} b={b} home={home} onOpen={openBrand} />)}
                {home && awayBrands.length > 0 && (
                  <>
                    <button type="button" className="btn btn--ghost btn--sm brands-more" aria-expanded={otherBrands} onClick={() => setOtherBrands((x) => !x)}>
                      {otherBrands ? 'Hide other countries' : `Restaurants in other countries (${awayBrands.length})`}<Icon name="down" size="sm" />
                    </button>
                    {otherBrands && awayBrands.map((b) => <BrandRow key={b.id} b={b} home={home} onOpen={openBrand} />)}
                  </>
                )}
              </div>
            )}

            {brand && (
              <div className="brand-head">
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => openBrand(null)}><Icon name="left" size="sm" />All restaurants</button>
                <h3 className="brand-head__name">{brand.name}</h3>
                <SourceNote brand={brand} />
              </div>
            )}

            {showRecent && (
              <div className="results-group">
                <div className="eyebrow">Recent</div>
                {recentFoods.map(row)}
              </div>
            )}

            {showBrands ? null : results.length ? (
              <div className="results-group">
                <div className="eyebrow">{q.trim() ? `${results.length} ${results.length === 1 ? 'match' : 'matches'}` : `${shelfList.length} ${brand ? 'items' : 'foods'}`}</div>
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
                {food.brand ? (
                  <SourceNote brand={BRAND[food.brand]} food={food} />
                ) : (
                  <p className="small muted">
                    Per 100 {unit}: {n0(food.kcal)} kcal · {nd(food.p, 1)} g protein · {nd(food.c, 1)} g carbs · {nd(food.f, 1)} g fat
                  </p>
                )}
              </div>
            </div>
            {crusts.length > 1 && (
              <div className="field" style={{ marginTop: 18 }}>
                <span>Crust</span>
                <div className="serv" role="group" aria-label="Crust">
                  {crusts.map((c) => (
                    <button key={c} type="button" className="chip" aria-pressed={cur?.group === c} onClick={() => pickCrust(c)}>{c}</button>
                  ))}
                </div>
              </div>
            )}
            <div className="field" style={{ marginTop: crusts.length > 1 ? 14 : 18 }}>
              <span>{food.unit === 'slice' ? 'Size' : 'Serving'}</span>
              <div className="serv" role="group" aria-label={food.unit === 'slice' ? 'Size' : 'Serving'}>
                {sizes.map(({ x, i }) => (
                  <button key={i} type="button" className="chip" aria-pressed={serv === i} onClick={() => pickServing(i)}>
                    {x.label}{' '}
                    <span className="soft">· {x.m ? (x.pieces && food.unit === 'slice' ? `${x.pieces} slices` : `${n0(x.m.kcal)} kcal`) : `${x.g} ${unit}`}</span>
                  </button>
                ))}
                {!food.byPiece && <button type="button" className="chip" aria-pressed={serv === 'g'} onClick={() => setServ('g')}>{unit === 'ml' ? 'Millilitres' : 'Grams'}</button>}
              </div>
            </div>
            <div style={{ marginTop: 16 }}>
              {serv === 'g'
                ? <Stepper label={`Amount in ${unit}`} unit={unit} value={grams} onChange={setGrams} step={10} min={0} />
                : <Stepper label={food.unit === 'slice' ? 'Slices' : 'How many'} value={qty} onChange={setQty} step={food.byPiece ? 1 : 0.5} min={0} />}
              {cur?.pieces && food.unit === 'slice' && (
                <div className="serv" role="group" aria-label="Quick amounts" style={{ marginTop: 10 }}>
                  {cur.pieces >= 4 && (
                    <button type="button" className="chip" aria-pressed={qty === cur.pieces / 2} onClick={() => setQty((cur.pieces ?? 0) / 2)}>Half pizza <span className="soft">· {cur.pieces / 2} slices</span></button>
                  )}
                  <button type="button" className="chip" aria-pressed={qty === cur.pieces} onClick={() => setQty(cur.pieces ?? 1)}>Whole pizza <span className="soft">· {cur.pieces} slices</span></button>
                </div>
              )}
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
                    <Facts className="item__sub" items={[r.desi && 'Desi', `${r.minutes} min`, `${n0(ps.p)} g protein`]} />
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
