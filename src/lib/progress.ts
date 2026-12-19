/*
  When to add weight. Forkbell uses double progression: each exercise has a rep range, such as 6 to 8. Stay at a
  weight until every set at it reaches the top of the range, then add the smallest plate step and build the reps
  back up. Two sessions in a row under the bottom of the range at the same weight means the jump was too big:
  drop about 10% and build back up. Bodyweight moves add reps first; timed holds add seconds.
  A first weight comes from a set the user says they can do now (their "lifts"), or from the first session.
*/
import { EX } from '../data/exercises';
import { e1rm } from './calc';
import { fromUnitW, liftW, plateStep, toUnitW, type WeightUnit } from './format';
import type { Session, SetLog } from './store';

/** A set the user says they can do now: kg (added kg for bodyweight moves; 0 for none) and reps, or seconds for holds. */
export interface Lift { w: number; r: number }

/**
  new: no history and no lift entered. start: a first weight from the user's lift. same: keep the weight.
  up: add one plate step. down: drop about 10%. reps: no load change; add reps or seconds.
*/
export type AdviceKind = 'new' | 'start' | 'same' | 'up' | 'down' | 'reps';

export interface Advice {
  /** kg to load (added kg for bodyweight moves); null when there is nothing to load or no way to know yet */
  w: number | null;
  kind: AdviceKind;
  /** one or two short sentences for the logger */
  text: string;
}

/** The done sets of an exercise from the most recent saved sessions that have it, newest first. */
export function recentSets(sessions: Session[], ex: string, n: number): SetLog[][] {
  const out: SetLog[][] = [];
  for (let i = sessions.length - 1; i >= 0 && out.length < n; i--) {
    const e = sessions[i].ex.find((x) => x.ex === ex);
    const done = e ? e.sets.filter((s) => s.done) : [];
    if (done.length) out.push(done);
  }
  return out;
}

/** The done sets of an exercise from the most recent saved session that has it. */
export const lastSetsFor = (sessions: Session[], ex: string): SetLog[] => recentSets(sessions, ex, 1)[0] ?? [];

const stepIn = (u: WeightUnit) => (u === 'kg' ? 2.5 : 5);

/** kg rounded down to a whole plate step in the user's units: 2.5 kg or 5 lb. Never below one step. */
export function roundDown(kg: number, u: WeightUnit): number {
  const s = stepIn(u);
  return fromUnitW(Math.max(s, Math.floor(toUnitW(kg, u) / s + 1e-9) * s), u);
}

/**
  A first working weight from a set the user can do now: a weight they could lift about two more times than the
  top of the range, so the first session leaves room to add reps. 60 kg for 8 gives 55 kg for sets of 6 to 8.
*/
export function startWeight(lift: Lift, reps: [number, number], u: WeightUnit): number {
  const max = e1rm(lift.w, lift.r);
  return roundDown(max / (1 + (reps[1] + 2) / 30), u);
}

const top = (sets: SetLog[]) => Math.max(...sets.map((s) => s.w ?? 0));
const reps = (s: SetLog) => s.r ?? 0;

/** What to do with an exercise this session, given the sessions so far and the lifts the user entered. */
export function adviceFor(
  sessions: Session[],
  ex: string,
  range: [number, number],
  unit: WeightUnit,
  lifts: Record<string, Lift> = {},
): Advice {
  const kind = EX[ex]?.kind ?? 'weight';
  const [lo, hi] = range;
  const span = lo === hi ? `${lo}` : `${lo} to ${hi}`;
  const step = plateStep(unit);
  const W = (kg: number) => `${kind === 'bodyweight' ? '+' : ''}${liftW(kg, unit)} ${unit}`;
  const [last, prev] = recentSets(sessions, ex, 2);
  const lift = lifts[ex];

  if (kind === 'time') {
    if (!last) {
      if (lift && lift.r > 0) {
        const t = Math.max(10, Math.min(hi, lift.r - 5));
        return { w: null, kind: 'start', text: `You can hold ${lift.r} seconds now. Hold for ${t} seconds a set and add time from there.` };
      }
      return { w: null, kind: 'new', text: `Hold for ${span} seconds a set.` };
    }
    if (last.every((s) => reps(s) >= hi)) {
      return { w: null, kind: 'reps', text: `Every hold reached ${hi} seconds. Add 5 to 10 seconds this time.` };
    }
    const short = Math.min(...last.map(reps));
    return { w: null, kind: 'same', text: `Aim for ${hi} seconds on every hold. Your shortest last time was ${short}.` };
  }

  if (!last) {
    if (lift && lift.r > 0 && kind === 'weight' && lift.w > 0) {
      const w = startWeight(lift, range, unit);
      return { w, kind: 'start', text: `From your ${W(lift.w)} for ${lift.r}: start at ${W(w)} for ${span} reps. It should feel like two more were possible.` };
    }
    if (lift && lift.r > 0 && kind === 'bodyweight') {
      if (lift.w > 0) {
        const w = startWeight({ w: lift.w, r: lift.r }, range, unit);
        return { w, kind: 'start', text: `From your ${W(lift.w)} for ${lift.r}: start at ${W(w)} for ${span} reps.` };
      }
      return lift.r < lo
        ? { w: null, kind: 'start', text: `You can do ${lift.r} now. Do as many good reps as you can each set; ${lo} will come.` }
        : { w: null, kind: 'start', text: `You can do ${lift.r} now. Aim for ${span} reps a set, stopping a rep or two short of your limit.` };
    }
    return kind === 'weight'
      ? { w: null, kind: 'new', text: `First time: pick a weight you could lift about ${hi + 2} times, then do ${span} reps a set.` }
      : { w: null, kind: 'new', text: `First time: aim for ${span} reps a set.` };
  }

  const t = top(last);
  const atTop = last.filter((s) => (s.w ?? 0) === t);
  const made = atTop.filter((s) => reps(s) >= hi).length;

  if (kind === 'bodyweight' && t <= 0) {
    if (made === atTop.length) {
      return { w: null, kind: 'reps', text: `Every set reached ${hi} reps. Add a rep or two a set, or take 3 seconds on the way down.` };
    }
    return { w: null, kind: 'same', text: `Aim for ${hi} reps on every set. ${made} of ${atTop.length} got there last time.` };
  }

  if (made === atTop.length) {
    return { w: t + step, kind: 'up', text: `Every set reached ${hi} reps at ${W(t)}, so add ${liftW(step, unit)} ${unit}: ${W(t + step)} today. Expect fewer reps for a session or two.` };
  }

  const under = (sets: SetLog[], at: number) => sets.some((s) => (s.w ?? 0) === at && reps(s) < lo);
  if (prev && under(last, t) && top(prev) === t && under(prev, t)) {
    const w = Math.min(roundDown(t * 0.9, unit), t - step);
    if (w >= step - 1e-9) {
      return { w, kind: 'down', text: `Two sessions in a row under ${lo} reps at ${W(t)}. Drop to ${W(w)} and build back up to ${hi}.` };
    }
  }

  if (under(last, t)) {
    return { w: t, kind: 'same', text: `Stay at ${W(t)} and aim for at least ${lo} reps on every set.` };
  }
  return { w: t, kind: 'same', text: `Stay at ${W(t)}. ${made} of ${atTop.length} sets reached ${hi}; when all of them do, add ${liftW(step, unit)} ${unit}.` };
}
