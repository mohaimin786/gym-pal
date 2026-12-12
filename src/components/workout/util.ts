/*
  Read-only helpers for Train, the session logger and the exercise library: how sets read as text, what was
  lifted last time, the best set of each exercise, the new bests of each session and the coaching line that
  explains the suggested weight. Weights go in and come out in kg; the screens convert to the user's unit.
*/
import { EX } from '../../data/exercises';
import { bests, sessionDay, type Best } from '../../lib/history';
import { addDays, fromKey } from '../../lib/dates';
import { liftW, n0, plateStep, type WeightUnit } from '../../lib/format';
import type { Session, SetLog } from '../../lib/store';

export const exName = (id: string) => EX[id]?.name ?? id;

/** "Quads, glutes" as ["Quads", "Glutes"] */
export const muscleTags = (id: string) =>
  (EX[id]?.muscles ?? '')
    .split(/,\s*/)
    .filter(Boolean)
    .map((m) => m.charAt(0).toUpperCase() + m.slice(1));

const repsOf = (sets: SetLog[]) => sets.map((s) => (s.r == null ? '–' : n0(s.r))).join(', ');
const repWord = (sets: SetLog[]) => (sets.length === 1 && sets[0].r === 1 ? 'rep' : 'reps');

/** Sets as one line: "60 kg × 10, 10, 9", "62.5 kg × 8 · 60 kg × 10", "+5 kg × 8, 8", "12, 11, 10 reps", "45, 40 s" */
export function setsText(ex: string, sets: SetLog[], unit: WeightUnit): string {
  if (!sets.length) return '';
  const kind = EX[ex]?.kind ?? 'weight';
  if (kind === 'time') return `${repsOf(sets)} s`;
  const runs: { w: number; sets: SetLog[] }[] = [];
  for (const s of sets) {
    const w = s.w && s.w > 0 ? s.w : 0;
    const run = runs[runs.length - 1];
    if (run && run.w === w) run.sets.push(s);
    else runs.push({ w, sets: [s] });
  }
  return runs
    .map((g) => (g.w ? `${kind === 'bodyweight' ? '+' : ''}${liftW(g.w, unit)} ${unit} × ${repsOf(g.sets)}` : `${repsOf(g.sets)} ${repWord(g.sets)}`))
    .join(' · ');
}

/** One set: "60 kg × 10", "+5 kg × 8", "12 reps", "45 s" */
export const setText = (ex: string, s: SetLog, unit: WeightUnit) => setsText(ex, [s], unit);

/** The latest saved session with done sets of this exercise, and those sets (the same rule as the store's lastSetsFor). */
export function lastTime(sessions: Session[], ex: string): { session: Session; sets: SetLog[] } | null {
  for (let i = sessions.length - 1; i >= 0; i--) {
    const e = sessions[i].ex.find((x) => x.ex === ex);
    if (!e) continue;
    const sets = e.sets.filter((s) => s.done);
    if (sets.length) return { session: sessions[i], sets };
  }
  return null;
}

/** Every saved session with this exercise and its done sets, newest first. */
export function historyOf(sessions: Session[], ex: string): { session: Session; sets: SetLog[] }[] {
  const out: { session: Session; sets: SetLog[] }[] = [];
  for (let i = sessions.length - 1; i >= 0; i--) {
    const sets = sessions[i].ex.filter((x) => x.ex === ex).flatMap((x) => x.sets.filter((s) => s.done));
    if (sets.length) out.push({ session: sessions[i], sets });
  }
  return out;
}

export interface TopSet { w: number; r: number; date: string; e1rm: number | null }

/**
  The best set of each exercise: the highest estimated one-rep max for weighted lifts (history's bests), the most
  reps for bodyweight moves (more added weight breaks a tie) and the longest hold for timed ones.
*/
export function topSets(sessions: Session[]): Record<string, TopSet> {
  const out: Record<string, TopSet> = {};
  for (const [ex, b] of Object.entries(bests(sessions))) out[ex] = { w: b.w, r: b.r, date: b.date, e1rm: b.e1rm };
  for (const s of sessions) {
    for (const e of s.ex) {
      const kind = EX[e.ex]?.kind;
      if (kind !== 'bodyweight' && kind !== 'time') continue;
      for (const x of e.sets) {
        if (!x.done || !x.r) continue;
        const w = x.w && x.w > 0 ? x.w : 0;
        const cur = out[e.ex];
        if (!cur || x.r > cur.r || (x.r === cur.r && w > cur.w)) out[e.ex] = { w, r: x.r, date: sessionDay(s), e1rm: null };
      }
    }
  }
  return out;
}

/** The new bests of every session, each compared with all the sessions before it (the rule of history's newBests). */
export function bestsBySession(sessions: Session[]): Record<string, Best[]> {
  const running: Record<string, Best> = {};
  const out: Record<string, Best[]> = {};
  for (const s of [...sessions].sort((a, b) => a.start - b.start)) {
    const now = Object.values(bests([s]));
    const fresh = now.filter((b) => !running[b.ex] || b.e1rm > running[b.ex].e1rm + 1e-9);
    out[s.id] = fresh;
    for (const b of fresh) running[b.ex] = b;
  }
  return out;
}

/** Monday of the week that holds day k: weeks run Monday to Sunday. */
export const weekStart = (k: string) => addDays(k, -((fromKey(k).getDay() + 6) % 7));

/** A duration in whole minutes as a big number and its unit: 52 and "min", or "1:05" and "h". */
export function bigDuration(ms: number): [string, string] {
  const m = Math.max(1, Math.round(ms / 60000));
  return m < 60 ? [String(m), 'min'] : [`${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, 'h'];
}

export type AdviceKind = 'new' | 'start' | 'same' | 'up' | 'down' | 'reps';
export interface Advice { w: number | null; kind: AdviceKind; text: string }

/**
  Stand-in for the coaching line beside last time's sets, in the shape of the lead's progress.ts adviceFor:
  the weight to use and one short sentence on why. Same rule as the store's suggestWeight: the weight goes up one
  plate step once every set at the top weight reaches the top of the range.
*/
export function adviceFor(ex: string, reps: [number, number], last: SetLog[], suggest: number | null, unit: WeightUnit): Advice {
  const kind = EX[ex]?.kind ?? 'weight';
  const [lo, hi] = reps;
  const range = lo === hi ? `${lo}` : `${lo} to ${hi}`;
  if (kind === 'time') {
    if (!last.length) return { w: null, kind: 'new', text: `Hold for ${range} seconds.` };
    return { w: null, kind: 'reps', text: last.every((s) => (s.r ?? 0) >= hi) ? `Every hold reached ${hi} seconds. Hold a little longer.` : 'Hold a few seconds longer than last time.' };
  }
  if (!last.length) {
    return { w: null, kind: 'new', text: kind === 'weight' ? `Pick a weight you can lift ${range} times with good form.` : `Aim for ${range} reps a set.` };
  }
  const top = Math.max(...last.map((s) => s.w ?? 0));
  if (suggest != null && top > 0) {
    return suggest > top + 1e-9
      ? { w: suggest, kind: 'up', text: `Every set reached ${hi} reps last time, so add ${liftW(plateStep(unit), unit)} ${unit}.` }
      : { w: suggest, kind: 'same', text: `Stay here until every set reaches ${hi} reps.` };
  }
  return { w: null, kind: 'reps', text: last.every((s) => (s.r ?? 0) >= hi) ? `Every set reached ${hi} reps. Add weight, or slow each rep down.` : 'Try to beat last time by a rep.' };
}

/** The chip beside the advice: "Go up to 62.5 kg", "Stay at 60 kg", "Beat last time". */
export function adviceChip(a: Advice, bodyweight: boolean, unit: WeightUnit): string {
  const w = a.w != null && a.w > 0 ? `${bodyweight ? '+' : ''}${liftW(a.w, unit)} ${unit}` : null;
  switch (a.kind) {
    case 'up': return w ? `Go up to ${w}` : 'Go up';
    case 'down': return w ? `Drop to ${w}` : 'Go lighter';
    case 'same': return w ? `Stay at ${w}` : 'Same weight';
    case 'start': return w ? `Start at ${w}` : 'Start light';
    case 'new': return 'First time';
    default: return 'Beat last time';
  }
}
