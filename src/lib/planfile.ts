/*
  Plan files: one plan as a small .json file, to keep, share or move to another phone. Importing one only adds a plan;
  the log and the other plans stay as they are. A file looks like this:

  {
    "app": "forkbell", "kind": "plan", "v": 1,
    "name": "My routine",
    "sessions": [
      { "name": "Upper body", "days": ["mon", "thu"],
        "exercises": [{ "id": "incline-db-press", "name": "Incline dumbbell press", "sets": 2, "reps": 10 }] }
    ]
  }

  "days" is optional: without it on every session, the sessions run in turn. "reps" is a number or a [low, high]
  range, in seconds for timed exercises. "name" on an exercise is only there for people reading the file.
*/
import { EX } from '../data/exercises';
import type { Day, Kit, Program, Slot } from '../data/programs';
import { WD } from './body';
import { plural } from './format';

export const MAX_SESSIONS = 7;
export const MAX_EXERCISES = 12;
/** exercises that need a pull-up bar at home */
export const BAR_EX = new Set(['pull-up', 'chin-up', 'hanging-leg-raise', 'hanging-knee-raise', 'dead-hang']);

/** What a plan needs from its exercises: a gym, or at home dumbbells and a pull-up bar. */
export function planNeeds(plan: Pick<Day, 'slots'>[]): Kit[] {
  const ex = plan.flatMap((d) => d.slots.map((s) => EX[s.ex])).filter(Boolean);
  if (ex.some((e) => e.equipment.every((q) => q === 'barbell' || q === 'machine' || q === 'cable'))) return ['gym'];
  const out: Kit[] = [];
  if (ex.some((e) => e.equipment.includes('dumbbell') && !e.equipment.includes('bodyweight'))) out.push('dumbbells');
  if (ex.some((e) => BAR_EX.has(e.id))) out.push('bar');
  return out;
}

/** The parts of a plan a person makes: everything else follows from the sessions and their days. */
export function makePlan(id: string, name: string, plan: Day[], week: (number | null)[] | null): Program {
  const onDays = week ? week.filter((w) => w !== null).length : 0;
  const needs = planNeeds(plan);
  return {
    id,
    name: name.trim().slice(0, 40) || 'My plan',
    days: week ? onDays : plan.length,
    ...(week ? { week } : {}),
    where: needs.includes('gym') ? 'Gym' : 'Home',
    level: 'Your plan',
    blurb: week ? `${plural(onDays, 'day')} a week on set days, made by you.` : `${plural(plan.length, 'session')} a week, made by you.`,
    plan,
    needs,
    mine: true,
  };
}

interface FileExercise { id: string; name?: string; sets: number; reps: number | [number, number]; rest?: number }
interface FileSession { name: string; days?: string[]; exercises: FileExercise[] }
export interface PlanFile { app: 'forkbell'; kind: 'plan'; v: 1; name: string; sessions: FileSession[] }

export function planToFile(p: Program): PlanFile {
  return {
    app: 'forkbell',
    kind: 'plan',
    v: 1,
    name: p.name,
    sessions: p.plan.map((d, i) => {
      const days = (p.week ?? []).flatMap((w, wd) => (w === i ? [WD[wd].toLowerCase()] : []));
      return {
        name: d.name,
        ...(days.length ? { days } : {}),
        exercises: d.slots.map((s) => ({
          id: s.ex,
          name: EX[s.ex]?.name,
          sets: s.sets,
          reps: s.reps[0] === s.reps[1] ? s.reps[0] : [s.reps[0], s.reps[1]],
          ...(s.rest ? { rest: s.rest } : {}),
        })),
      };
    }),
  };
}

/** Saves a plan as <name>.json through the browser's download. */
export function downloadPlan(p: Program) {
  const blob = new Blob([JSON.stringify(planToFile(p), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'plan'}.forkbell-plan.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export type PlanRead =
  | { ok: true; name: string; plan: Day[]; week: (number | null)[] | null; skipped: string[] }
  | { ok: false; error: string };

const whole = (v: unknown, lo: number, hi: number): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : null;

/** True for a plan file rather than a backup, so the backup restore can point the way. */
export const isPlanFile = (raw: unknown): boolean =>
  !!raw && typeof raw === 'object' && (raw as { kind?: unknown }).kind === 'plan' && (raw as { app?: unknown }).app === 'forkbell';

/**
  Reads a plan file into sessions and a week. Exercises that are not in the library are left out and named in
  skipped; sessions left with no exercises are dropped, and with them their days.
*/
export function readPlanFile(raw: unknown): PlanRead {
  const notPlan = { ok: false as const, error: 'That file is not a Forkbell plan. Pick a .json plan file.' };
  if (!isPlanFile(raw)) return notPlan;
  const f = raw as Partial<PlanFile>;
  if (f.v !== 1 || !Array.isArray(f.sessions)) return notPlan;

  const skipped: string[] = [];
  const plan: Day[] = [];
  const weekdays: number[][] = [];
  for (const s of f.sessions.slice(0, MAX_SESSIONS)) {
    if (!s || typeof s !== 'object' || !Array.isArray(s.exercises)) continue;
    const slots: Slot[] = [];
    for (const x of s.exercises) {
      if (!x || typeof x !== 'object') continue;
      const id = typeof x.id === 'string' ? x.id : '';
      if (!EX[id]) { skipped.push(typeof x.name === 'string' && x.name ? x.name : id || 'an exercise'); continue; }
      if (slots.length >= MAX_EXERCISES) { skipped.push(EX[id].name); continue; }
      const time = EX[id].kind === 'time';
      const sets = whole(x.sets, 1, 10) ?? 3;
      const pair = Array.isArray(x.reps) ? x.reps : [x.reps, x.reps];
      let lo = whole(pair[0], 1, time ? 600 : 100);
      let hi = whole(pair[1], 1, time ? 600 : 100);
      if (lo == null || hi == null) { lo = time ? 30 : 8; hi = time ? 45 : 12; }
      const rest = whole(x.rest, 15, 600);
      slots.push(rest ? { ex: id, sets, reps: [Math.min(lo, hi), Math.max(lo, hi)], rest } : { ex: id, sets, reps: [Math.min(lo, hi), Math.max(lo, hi)] });
    }
    if (!slots.length) continue;
    const name = typeof s.name === 'string' && s.name.trim() ? s.name.trim().slice(0, 40) : `Day ${plan.length + 1}`;
    plan.push({ name, slots });
    const days = Array.isArray(s.days) ? s.days : [];
    weekdays.push(days.flatMap((d) => {
      const i = typeof d === 'string' ? WD.findIndex((w) => w.toLowerCase() === d.trim().slice(0, 3).toLowerCase()) : -1;
      return i < 0 ? [] : [i];
    }));
  }
  if (!plan.length) return { ok: false, error: 'That plan has no exercises Forkbell knows, so there is nothing to add.' };

  // a day of the week belongs to one session: the first to claim it keeps it
  const week: (number | null)[] = Array(7).fill(null);
  weekdays.forEach((days, i) => days.forEach((wd) => { if (week[wd] === null) week[wd] = i; }));
  const tied = week.some((w) => w !== null);
  const name = typeof f.name === 'string' ? f.name : '';
  return { ok: true, name: name.trim().slice(0, 40) || 'Imported plan', plan, week: tied ? week : null, skipped };
}
