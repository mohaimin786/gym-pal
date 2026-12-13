/*
  How the log is cut into parts for the cloud copy (see lib/cloud-sync.ts). Each setting is one part, and the two
  long lists, food and workouts, get one part per month, so no part comes near Firestore's 1 MB limit for one
  document. Plain functions with no Firebase in them, so they can be tested on their own.
*/
import type { Data, FoodEntry, Session } from './store';

/** never copied: the workout in progress and the rest timer only make sense on the device in use */
export const LOCAL_ONLY: ReadonlySet<string> = new Set(['active', 'rest']);

type Item = Record<string, unknown>;
interface Monthly<T> { month: (x: T) => string; key: (x: T) => string; order: (a: T, b: T) => number }
const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
/** UTC month, so two devices in different time zones file a workout in the same part */
const utcMonth = (ms: number) => new Date(ms).toISOString().slice(0, 7);

const MONTHLY: Record<'food' | 'sessions', Monthly<Item>> = {
  food: {
    month: (e) => String((e as unknown as FoodEntry).date).slice(0, 7),
    key: (e) => String(e.id),
    order: (a, b) => (a as unknown as FoodEntry).at - (b as unknown as FoodEntry).at || cmp(String(a.id), String(b.id)),
  },
  sessions: {
    month: (s) => utcMonth((s as unknown as Session).start),
    key: (s) => String(s.id),
    order: (a, b) => (a as unknown as Session).start - (b as unknown as Session).start || cmp(String(a.id), String(b.id)),
  },
};
const isMonthly = (k: string): k is 'food' | 'sessions' => k === 'food' || k === 'sessions';

/** the store key a part belongs to: "food.2026-12" belongs to food */
export const keyOf = (part: string) => part.split('.')[0];

/** lists merged item by item when two devices both changed them, by what makes an item the same item */
const LIST_KEY: Record<string, (x: Item) => string> = {
  food: (x) => String(x.id),
  sessions: (x) => String(x.id),
  myFoods: (x) => String(x.id),
  myPrograms: (x) => String(x.id),
  habits: (x) => String(x.id),
  weights: (x) => String(x.date),
  measures: (x) => `${x.date}|${x.part}`,
};
/** maps merged key by key */
const MAP_KEYS = new Set(['days', 'lifts']);
/** short lists of ids */
const ID_LISTS = new Set(['recent', 'grocery']);

/**
 * The parts of a log, as part id → JSON text. Lists are put in a fixed order, so the same log gives the same text
 * on every device. `known` are part ids synced before: a month whose items were all deleted still gives "[]".
 */
export function partsOf(d: Data, known: Iterable<string> = []): Map<string, string> {
  const out = new Map<string, string>();
  for (const k of Object.keys(d)) {
    if (LOCAL_ONLY.has(k)) continue;
    const v = (d as unknown as Record<string, unknown>)[k];
    if (isMonthly(k)) {
      const m = MONTHLY[k];
      const by = new Map<string, Item[]>();
      for (const x of (v as Item[]) ?? []) {
        const id = `${k}.${m.month(x)}`;
        (by.get(id) ?? by.set(id, []).get(id)!).push(x);
      }
      for (const [id, list] of by) out.set(id, JSON.stringify([...list].sort(m.order)));
    } else {
      out.set(k, JSON.stringify(v ?? null));
    }
  }
  for (const id of known) if (!out.has(id) && isMonthly(keyOf(id))) out.set(id, '[]');
  return out;
}

/** Put parts (id → value) into a log: settings are replaced, and the months given replace those months. */
export function withParts(d: Data, parts: Map<string, unknown>): Partial<Data> {
  const patch: Record<string, unknown> = {};
  const months = new Map<'food' | 'sessions', Map<string, Item[]>>();
  for (const [id, v] of parts) {
    const k = keyOf(id);
    if (LOCAL_ONLY.has(k) || !(k in d)) continue;
    if (isMonthly(k)) {
      if (!Array.isArray(v)) continue;
      (months.get(k) ?? months.set(k, new Map()).get(k)!).set(id.slice(k.length + 1), v as Item[]);
    } else {
      patch[k] = v;
    }
  }
  for (const [k, byMonth] of months) {
    const m = MONTHLY[k];
    const kept = ((d[k] as unknown as Item[]) ?? []).filter((x) => !byMonth.has(m.month(x)));
    patch[k] = [...kept, ...[...byMonth.values()].flat()].sort(m.order);
  }
  return patch as Partial<Data>;
}

/**
 * Two versions of one part, when both devices changed it. Lists and maps keep everything from both, and this
 * device's version of an item wins; a single setting keeps this device's value. (An item deleted here while the
 * other device changed the same list can come back; that is the price of never losing a logged set or meal.)
 */
export function mergePart(id: string, mine: unknown, theirs: unknown, prefer: 'mine' | 'theirs' = 'mine'): unknown {
  const k = keyOf(id);
  const [a, b] = prefer === 'mine' ? [mine, theirs] : [theirs, mine];
  if (a == null) return b;
  if (b == null) return a;
  if (LIST_KEY[k] && Array.isArray(a) && Array.isArray(b)) {
    const key = LIST_KEY[k];
    const seen = new Set((a as Item[]).map(key));
    const merged = [...(a as Item[]), ...(b as Item[]).filter((x) => !seen.has(key(x)))];
    if (isMonthly(k)) return merged.sort(MONTHLY[k].order);
    if (k === 'weights' || k === 'measures') return merged.sort((x, y) => cmp(String(x.date), String(y.date)));
    return merged;
  }
  if (MAP_KEYS.has(k) && typeof a === 'object' && typeof b === 'object') return { ...(b as object), ...(a as object) };
  if (ID_LISTS.has(k) && Array.isArray(a) && Array.isArray(b)) return [...new Set([...a, ...b])].slice(0, k === 'recent' ? 40 : 400);
  return a;
}

/** a log with nothing in it yet: no profile and nothing logged */
export const isEmptyLog = (d: Pick<Data, 'profile' | 'sessions' | 'food' | 'weights'>) =>
  !d.profile && d.sessions.length === 0 && d.food.length === 0 && d.weights.length === 0;

/** a short fingerprint of a part's text (cyrb53), to tell whether it changed since the last sync */
export function hashOf(s: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36) + ':' + s.length.toString(36);
}
