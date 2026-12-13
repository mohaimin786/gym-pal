/** Read-only questions about the saved sessions, food and weights. */
import { EX } from '../data/exercises';
import type { Macros } from '../data/foods';
import { e1rm } from './calc';
import { addDays, dayKey, lastDays } from './dates';
import type { Data, FoodEntry, Session, Weigh } from './store';

export interface Best { ex: string; e1rm: number; w: number; r: number; date: string; sessionId: string }

const sessionDay = (s: Session) => dayKey(new Date(s.start));

/** Best estimated one-rep max per weighted exercise, from sessions in order. */
export function bests(sessions: Session[]): Record<string, Best> {
  const out: Record<string, Best> = {};
  for (const s of sessions) {
    for (const e of s.ex) {
      if (EX[e.ex]?.kind !== 'weight') continue;
      for (const set of e.sets) {
        if (!set.done || !set.w || !set.r) continue;
        const v = e1rm(set.w, set.r);
        if (!out[e.ex] || v > out[e.ex].e1rm + 1e-9) out[e.ex] = { ex: e.ex, e1rm: v, w: set.w, r: set.r, date: sessionDay(s), sessionId: s.id };
      }
    }
  }
  return out;
}

/** The bests this session set, compared with every session before it. */
export function newBests(sessions: Session[], session: Session): Best[] {
  const before = bests(sessions.filter((s) => s.id !== session.id && s.start < session.start));
  const now = bests([session]);
  return Object.values(now).filter((b) => !before[b.ex] || b.e1rm > before[b.ex].e1rm + 1e-9);
}

export const doneSets = (s: Session) => s.ex.reduce((n, e) => n + e.sets.filter((x) => x.done).length, 0);

/** kg lifted: weight x reps over done weighted sets (added weight for bodyweight moves) */
export const volume = (s: Session) =>
  s.ex.reduce((v, e) => v + (EX[e.ex]?.kind === 'time' ? 0 : e.sets.reduce((a, x) => a + (x.done && x.w && x.r ? x.w * x.r : 0), 0)), 0);

export function foodOn(food: FoodEntry[], date: string): FoodEntry[] {
  return food.filter((f) => f.date === date);
}

export function totals(entries: { kcal: number; p: number; c: number; f: number }[]): Macros {
  return entries.reduce((t, e) => ({ kcal: t.kcal + e.kcal, p: t.p + e.p, c: t.c + e.c, f: t.f + e.f }), { kcal: 0, p: 0, c: 0, f: 0 });
}

/** kcal per day for the last n days, oldest first */
export function kcalByDay(food: FoodEntry[], n: number, end = dayKey()) {
  const sums = new Map<string, number>();
  for (const f of food) sums.set(f.date, (sums.get(f.date) ?? 0) + f.kcal);
  return lastDays(n, end).map((date) => ({ date, kcal: sums.get(date) ?? 0, logged: sums.has(date) }));
}

/** the 7-day average weight on each day that has a weigh-in, from the weigh-ins in the 7 days up to it */
export function weightTrend(weights: Weigh[]) {
  return weights.map((w) => {
    const from = addDays(w.date, -6);
    const win = weights.filter((x) => x.date >= from && x.date <= w.date);
    return { date: w.date, kg: w.kg, avg: win.reduce((a, x) => a + x.kg, 0) / win.length };
  });
}

/** days that have anything logged: a session, food, water, sleep, steps, a habit or a weigh-in */
export function activeDays(d: Data): Set<string> {
  const out = new Set<string>();
  for (const s of d.sessions) out.add(sessionDay(s));
  for (const f of d.food) out.add(f.date);
  for (const w of d.weights) out.add(w.date);
  for (const [k, v] of Object.entries(d.days)) if (v.water || v.sleep || v.steps || v.ticks.length) out.add(k);
  return out;
}

/** days in a row with something logged, ending today (or yesterday, before today's first log) */
export function streak(days: Set<string>, today = dayKey()): number {
  let k = days.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (days.has(k)) {
    n++;
    k = addDays(k, -1);
  }
  return n;
}

export const trainingDays = (sessions: Session[]) => new Set(sessions.map(sessionDay));

/** average of the values on days that have one, over the last n days before `end` (inclusive) */
export function avgOver(values: Record<string, number | undefined>, n: number, end = dayKey()): number | null {
  const v = lastDays(n, end).map((k) => values[k]).filter((x): x is number => typeof x === 'number' && x > 0);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

export { sessionDay };

export interface LiftPoint { date: string; e1rm: number; w: number; r: number }

/** an exercise's best set on each day it was done (by estimated one-rep max), oldest first */
export function liftHistory(sessions: Session[], ex: string): LiftPoint[] {
  const byDay = new Map<string, LiftPoint>();
  for (const s of sessions) {
    const date = sessionDay(s);
    for (const e of s.ex) {
      if (e.ex !== ex) continue;
      for (const set of e.sets) {
        if (!set.done || !set.w || !set.r) continue;
        const v = e1rm(set.w, set.r);
        const cur = byDay.get(date);
        if (!cur || v > cur.e1rm + 1e-9) byDay.set(date, { date, e1rm: v, w: set.w, r: set.r });
      }
    }
  }
  return [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/** weighted exercises with at least one done set, the most often done first */
export function liftsDone(sessions: Session[]): { ex: string; days: number; last: string }[] {
  const seen = new Map<string, Set<string>>();
  for (const s of sessions) {
    for (const e of s.ex) {
      if (EX[e.ex]?.kind !== 'weight' || !e.sets.some((x) => x.done && x.w && x.r)) continue;
      if (!seen.has(e.ex)) seen.set(e.ex, new Set());
      seen.get(e.ex)!.add(sessionDay(s));
    }
  }
  return [...seen.entries()]
    .map(([ex, days]) => ({ ex, days: days.size, last: [...days].sort().pop() ?? '' }))
    .sort((a, b) => b.days - a.days || b.last.localeCompare(a.last));
}

/** sets done per training day */
export function setsByDay(sessions: Session[]): Map<string, { sets: number; names: string[] }> {
  const out = new Map<string, { sets: number; names: string[] }>();
  for (const s of sessions) {
    const d = sessionDay(s);
    const cur = out.get(d) ?? { sets: 0, names: [] };
    cur.sets += doneSets(s);
    cur.names.push(s.name);
    out.set(d, cur);
  }
  return out;
}
