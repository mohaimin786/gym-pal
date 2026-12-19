import { EX } from '../data/exercises';
import type { Day, Program } from '../data/programs';

/* ---------- body parts ---------- */

export type Part = 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'forearms' | 'quads' | 'hamstrings' | 'glutes' | 'calves' | 'core';

export const PARTS: { id: Part; label: string }[] = [
  { id: 'chest', label: 'Chest' },
  { id: 'back', label: 'Back' },
  { id: 'shoulders', label: 'Shoulders' },
  { id: 'biceps', label: 'Biceps' },
  { id: 'triceps', label: 'Triceps' },
  { id: 'forearms', label: 'Forearms' },
  { id: 'quads', label: 'Quads' },
  { id: 'hamstrings', label: 'Hamstrings' },
  { id: 'glutes', label: 'Glutes' },
  { id: 'calves', label: 'Calves' },
  { id: 'core', label: 'Abs and core' },
];
export const PART_LABEL = Object.fromEntries(PARTS.map((p) => [p.id, p.label])) as Record<Part, string>;

// each muscle in an exercise's list, matched to the body part people know it by
const MATCH: [RegExp, Part][] = [
  [/chest/i, 'chest'],
  [/shoulder/i, 'shoulders'],
  [/tricep/i, 'triceps'],
  [/bicep/i, 'biceps'],
  [/forearm|grip/i, 'forearms'],
  [/\blats\b|back|trap/i, 'back'],
  [/quad/i, 'quads'],
  [/hamstring/i, 'hamstrings'],
  [/glute/i, 'glutes'],
  [/calf|calves/i, 'calves'],
  [/abs|core|oblique/i, 'core'],
];

const cache = new Map<string, Part[]>();

/** The body parts an exercise works, the main one first. */
export function partsOf(exId: string): Part[] {
  const hit = cache.get(exId);
  if (hit) return hit;
  const out: Part[] = [];
  for (const bit of (EX[exId]?.muscles ?? '').split(',')) {
    const m = MATCH.find(([re]) => re.test(bit));
    if (m && !out.includes(m[1])) out.push(m[1]);
  }
  cache.set(exId, out);
  return out;
}

/** The body parts a session trains directly: each exercise's main part, in the order they come up. */
export function sessionParts(day: Pick<Day, 'slots'>): Part[] {
  const out: Part[] = [];
  for (const s of day.slots) { const p = partsOf(s.ex)[0]; if (p && !out.includes(p)) out.push(p); }
  return out;
}

/** "Back, chest and shoulders" */
export function partsText(parts: Part[]): string {
  const names = parts.map((p, i) => (i === 0 ? PART_LABEL[p] : PART_LABEL[p].toLowerCase()));
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/* ---------- the week ---------- */

export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// how a plan's days spread over a week when it isn't tied to days of its own, leaving rest days between where it can
const SPREAD: Record<number, number[]> = {
  1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6],
};

/** The session for each day of a week, Monday first; null is a rest day. */
export function weekOf(p: Program): (number | null)[] {
  if (p.week?.length === 7) return p.week;
  const out: (number | null)[] = Array(7).fill(null);
  SPREAD[Math.min(7, Math.max(1, p.days))].forEach((d, k) => { out[d] = k % p.plan.length; });
  return out;
}

/** Monday is 0, from a yyyy-mm-dd key. */
export const weekdayOf = (key: string) => (new Date(`${key}T12:00:00`).getDay() + 6) % 7;

/** The days of the week a session falls on, in a plan tied to days of the week: "Monday and Thursday", or "Mon and Thu" when short. */
export function daysOfSession(p: Program, i: number, short = false): string {
  const names = short ? WD : WEEKDAYS;
  const days = (p.week ?? []).flatMap((w, d) => (w === i ? [names[d]] : []));
  return days.length < 2 ? days.join('') : `${days.slice(0, -1).join(', ')} and ${days[days.length - 1]}`;
}

export interface UpNext {
  /** the session to show */
  day: number;
  /** Today, Tomorrow or a day name for plans tied to days of the week; null for plans that run in turn */
  when: string | null;
  /** today is a rest day on the plan */
  rest: boolean;
}

/**
  What to train next. A plan tied to days of the week gives today's session, or once that is done or on a rest day,
  the next one on the calendar. Any other plan gives the next session in turn.
*/
export function upNext(p: Program, nextDay: number, today: string, doneToday: number[]): UpNext {
  const n = p.plan.length;
  if (!p.week || p.week.length !== 7) return { day: nextDay % n, when: null, rest: false };
  const wd = weekdayOf(today);
  const now = p.week[wd];
  if (now !== null && now < n && !doneToday.includes(now)) return { day: now, when: 'Today', rest: false };
  for (let k = 1; k <= 7; k++) {
    const d = p.week[(wd + k) % 7];
    if (d !== null && d < n) return { day: d, when: k === 1 ? 'Tomorrow' : WEEKDAYS[(wd + k) % 7], rest: now === null };
  }
  return { day: nextDay % n, when: null, rest: false };
}

/* ---------- weekly sets per body part ---------- */

export interface PartLoad { part: Part; sets: number; days: number }

/**
  Hard sets a week for each body part. A set counts in full for an exercise's main body part and as half a set for
  the others it works, the usual way to count sets that hit a muscle less directly. days is how many days a week the
  part gets direct work.
*/
export function weeklySets(p: Program): PartLoad[] {
  const sets = new Map<Part, number>();
  const days = new Map<Part, number>();
  for (const d of weekOf(p)) {
    if (d === null || !p.plan[d]) continue;
    const direct = new Set<Part>();
    for (const s of p.plan[d].slots) {
      partsOf(s.ex).forEach((part, i) => {
        sets.set(part, (sets.get(part) ?? 0) + s.sets * (i === 0 ? 1 : 0.5));
        if (i === 0) direct.add(part);
      });
    }
    direct.forEach((part) => days.set(part, (days.get(part) ?? 0) + 1));
  }
  return PARTS.filter((x) => (sets.get(x.id) ?? 0) > 0).map((x) => ({ part: x.id, sets: Math.round((sets.get(x.id) ?? 0) * 2) / 2, days: days.get(x.id) ?? 0 }));
}

/** What starting a plan today means: "Today: Back, chest and shoulders", or "Next up is Upper A" for plans that run in turn. */
export function startText(p: Program, today: string): string {
  const u = upNext(p, 0, today, []);
  const name = p.plan[u.day]?.name ?? '';
  if (!u.when) return `Next up is ${name}`;
  if (u.rest) return `Today is a rest day; ${u.when === 'Tomorrow' ? 'tomorrow' : u.when} is ${name}`;
  return `${u.when}: ${name}`;
}
