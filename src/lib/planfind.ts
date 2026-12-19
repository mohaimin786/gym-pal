/*
  The plan finder: rank the library plans for someone's goal, experience, days, kit, session length and focus,
  with the reasons in plain words. Plans that need kit the person doesn't have are left out.
*/
import { EX } from '../data/exercises';
import { PROGRAMS, type Aim, type Kit, type Level, type Program } from '../data/programs';
import { personalFit } from './advice';
import type { Profile } from './calc';

export interface Answers {
  aim: Aim;
  level: Level;
  /** training days a week they can manage */
  days: number;
  /** what they can train with; a gym has everything */
  kit: Kit[];
  /** about how long a session can be, in minutes */
  minutes: number;
  /** a body part to give extra work, or null */
  focus: string | null;
}

export interface Match {
  program: Program;
  score: number;
  /** why it suits them, best first */
  reasons: string[];
  /** what to know before picking it */
  cautions: string[];
}

const AIM_REASON: Record<Aim, string> = {
  muscle: 'Made for building muscle',
  strength: 'Built around getting stronger',
  lose: 'Good for losing fat, alongside a calorie deficit',
  fit: 'Good for general fitness',
};

const LEVEL_REASON: Record<Level, string> = {
  new: 'Written for your first months of training',
  some: 'A good next step after your first few months',
  lots: 'Enough work for experienced lifters',
};

const ORDER: Level[] = ['new', 'some', 'lots'];

/** True when the person's kit covers what the plan needs. */
export const canDo = (p: Program, kit: Kit[]) => (p.needs ?? []).every((n) => kit.includes('gym') || kit.includes(n));

/** What a plan needs, in words. */
export function kitText(p: Program): string {
  const n = p.needs ?? [];
  if (n.includes('gym')) return 'A gym';
  if (!n.length) return 'No equipment';
  // one list with one "and": "Dumbbells, a bench and a pull-up bar"
  const parts = (['dumbbells', 'bar'] as const).filter((k) => n.includes(k)).flatMap((k) => (k === 'dumbbells' ? ['dumbbells', 'a bench'] : ['a pull-up bar']));
  const s = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** With a profile, the ranking also weighs the person's age, BMI and goal (see personalFit). */
export function rankPlans(a: Answers, list: Program[] = PROGRAMS, me?: Profile): Match[] {
  const out: Match[] = [];
  const atGym = a.kit.includes('gym');
  for (const p of list) {
    if (!canDo(p, a.kit)) continue;
    let score = 0;
    const reasons: string[] = [];
    const cautions: string[] = [];

    // goal
    const aims = p.aims ?? [];
    if (aims[0] === a.aim) { score += 45; reasons.push(AIM_REASON[a.aim]); }
    else if (aims.includes(a.aim)) { score += 35; reasons.push(AIM_REASON[a.aim]); }

    /*
      days come first: the number they picked outweighs goal and level together, one day fewer is the fallback,
      two fewer is a poor pick, and more days than they have is the worst miss
    */
    if (p.days === a.days) { score += 100; reasons.unshift(`${p.days} days a week, as you asked`); }
    else if (p.days < a.days) { score += 100 - (a.days - p.days) * 60; reasons.push(`${p.days} days a week, so you keep ${a.days - p.days > 1 ? "spare days" : "a spare day"}`); }
    else { score -= 80 * (p.days - a.days); cautions.push(`Needs ${p.days} days a week; you said ${a.days}`); }

    // experience
    const levels = p.levels ?? ORDER;
    if (levels.includes(a.level)) { score += 30; reasons.push(LEVEL_REASON[a.level]); }
    else {
      const gap = Math.min(...levels.map((l) => ORDER.indexOf(l))) - ORDER.indexOf(a.level);
      if (gap > 0) { score -= 25 * gap; cautions.push('Written for people with more training behind them'); }
      else score += 5; // easier than they need: fine, just less to grow into
    }

    // session length
    const min = p.minutes ?? 60;
    // a time is a rough guess, so ten minutes over still counts as close
    const over = min - a.minutes;
    if (over <= 0) { score += 10; reasons.push(`About ${min} minutes a session`); }
    else if (over <= 10) score += 6;
    else { score -= Math.round((over / 15) * 10); cautions.push(`Sessions take about ${min} minutes`); }

    // focus: a plan that leans on one area is only a good pick when asked for
    if (a.focus && p.focus === a.focus) { score += 35; reasons.unshift(`Extra work for your ${a.focus.toLowerCase()}`); }
    else if (p.focus) { score -= a.focus ? 20 : 15; cautions.push(`Puts extra work on the ${p.focus.toLowerCase()}`); }

    // kit: use what they have, and someone with a gym rarely wants a home plan
    const needs = p.needs ?? [];
    if (atGym && p.where === 'Home') score -= 70;
    if (!atGym && a.kit.length && !needs.length) score -= 6;
    if (!atGym) reasons.push(needs.length ? `Needs only ${kitText(p).toLowerCase()}` : 'No equipment needed');

    // what suits this person's age, weight and goal comes right after the days
    if (me) {
      const fit = personalFit(me, p);
      score += fit.score;
      reasons.splice(1, 0, ...fit.reasons);
      cautions.unshift(...fit.cautions);
    }

    out.push({ program: p, score, reasons: reasons.slice(0, 4), cautions: cautions.slice(0, 3) });
  }
  return out.sort((x, y) => y.score - x.score);
}

/**
  The exercises worth asking "what can you lift now?" about: each session's first two exercises, then any other
  barbell or dumbbell lift, up to six in all. Timed holds are left out.
*/
export function mainLifts(p: Program, max = 6): string[] {
  const seen = new Set<string>();
  const add = (id: string) => { if (EX[id] && EX[id].kind !== 'time' && !seen.has(id) && seen.size < max) seen.add(id); };
  for (const d of p.plan) d.slots.slice(0, 2).forEach((s) => add(s.ex));
  for (const d of p.plan) d.slots.forEach((s) => { if (EX[s.ex]?.kind === 'weight' && EX[s.ex].equipment.some((e) => e === 'barbell' || e === 'dumbbell')) add(s.ex); });
  return [...seen];
}

/** The rep range a plan uses for an exercise: its first slot with it. */
export function rangeIn(p: Program, ex: string): [number, number] {
  for (const d of p.plan) for (const s of d.slots) if (s.ex === ex) return s.reps;
  return [8, 12];
}
