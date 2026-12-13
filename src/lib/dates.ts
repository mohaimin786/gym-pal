/** Local calendar days as 'YYYY-MM-DD' keys, so a late-night log lands on the day the user sees. */
const pad = (n: number) => String(n).padStart(2, '0');

export const dayKey = (d: Date = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const fromKey = (k: string) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (k: string, n: number) => {
  const d = fromKey(k);
  d.setDate(d.getDate() + n);
  return dayKey(d);
};

/** The n days ending on `end`, oldest first. */
export const lastDays = (n: number, end: string = dayKey()) => Array.from({ length: n }, (_, i) => addDays(end, i - (n - 1)));

export const daysBetween = (a: string, b: string) => Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / 86_400_000);

const fmt = (k: string, o: Intl.DateTimeFormatOptions) => fromKey(k).toLocaleDateString('en-GB', o);

/** "Sat 12 Dec" */
export const shortDay = (k: string) => fmt(k, { weekday: 'short', day: 'numeric', month: 'short' });
/** "Saturday 12 December" */
export const longDay = (k: string) => fmt(k, { weekday: 'long', day: 'numeric', month: 'long' });
/** "12 Dec" */
export const dayMonth = (k: string) => fmt(k, { day: 'numeric', month: 'short' });
/** "S" for the bars' axis */
export const weekdayLetter = (k: string) => fmt(k, { weekday: 'narrow' });

/** "Today", "Yesterday" or "Sat 12 Dec" */
export function relDay(k: string, today: string = dayKey()) {
  if (k === today) return 'Today';
  if (k === addDays(today, -1)) return 'Yesterday';
  if (k === addDays(today, 1)) return 'Tomorrow';
  return shortDay(k);
}

/** relDay inside a sentence: "today", "yesterday", or the date as it is */
export const relDayIn = (k: string, today: string = dayKey()) => {
  const r = relDay(k, today);
  return r === shortDay(k) ? r : r.toLowerCase();
};

export function greeting(d: Date = new Date()) {
  const h = d.getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}
