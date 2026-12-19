/*
  Everything Forkbell keeps, in one store saved to this browser's localStorage under "gympal:v1".
  Weights are stored in kg and heights in cm; the screens convert to the user's units.
*/
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Food } from '../data/foods';
import type { Goal, Meal, PlanStyle } from '../data/recipes';
import { PROGRAM, PROGRAMS, type Program } from '../data/programs';
import { targetsFor, targetsForGoal, waterFor, type Profile, type Targets, type WeightGoal } from './calc';
import { guessCountry, isDesi, unitsFor } from './region';
import type { HeightUnit, WeightUnit } from './format';
import { dayKey } from './dates';
import { adviceFor, type Lift } from './progress';

export { lastSetsFor } from './progress';

export interface Units { weight: WeightUnit; height: HeightUnit }
export interface SetLog { w: number | null; r: number | null; done: boolean }
export interface ExLog { ex: string; sets: SetLog[]; reps: [number, number]; rest?: number }
export interface Session { id: string; programId: string; day: number; name: string; start: number; end?: number; ex: ExLog[] }
export interface FoodEntry {
  id: string; date: string; meal: Meal; name: string; detail: string;
  kcal: number; p: number; c: number; f: number;
  foodId?: string; recipeId?: string; at: number;
}
export interface DayLog { water: number; sleep?: number; steps?: number; ticks: string[] }
export interface Habit { id: string; name: string }
export interface Weigh { date: string; kg: number }
/** a body measurement, always kept in cm (see lib/measures.ts for the parts) */
export interface Measure { date: string; part: string; cm: number }
export interface Rest { until: number; total: number; ex: string }

export interface Data {
  v: 1;
  profile: Profile | null;
  units: Units;
  /** ISO country code, such as PK or GB: picks the restaurants and defaults that fit. Empty until known. */
  country: string;
  /** daily numbers the user typed in; replaces the formula while set */
  custom: Targets | null;
  /** a goal weight and pace; the targets follow it while set */
  goalWeight: WeightGoal | null;
  programId: string;
  /** plans the user made in the plan builder */
  myPrograms: Program[];
  /** a set the user can do now, per exercise id, for first weights */
  lifts: Record<string, Lift>;
  nextDay: number;
  active: Session | null;
  rest: Rest | null;
  sessions: Session[];
  food: FoodEntry[];
  myFoods: Food[];
  recent: string[];
  days: Record<string, DayLog>;
  habits: Habit[];
  weights: Weigh[];
  measures: Measure[];
  planStyle: PlanStyle;
  planGoal: Goal | null;
  grocery: string[];
}

interface Actions {
  finishSetup(p: Profile, units: Units, programId: string, style: PlanStyle, country: string): void;
  setCountry(c: string): void;
  setProfile(p: Profile): void;
  setUnits(u: Units): void;
  setCustom(t: Targets | null): void;
  setWeightGoal(g: WeightGoal | null): void;
  setProgram(id: string): void;
  saveProgram(p: Program): void;
  removeProgram(id: string): void;
  setLift(ex: string, lift: Lift | null): void;
  setLifts(lifts: Record<string, Lift>): void;
  startSession(day: number): void;
  setSet(ei: number, si: number, patch: Partial<SetLog>): void;
  addSet(ei: number): void;
  removeSet(ei: number): void;
  swapExercise(ei: number, ex: string): void;
  finishSession(): Session | null;
  discardSession(): void;
  deleteSession(id: string): void;
  /** put a deleted session back, in date order (the undo after deleteSession) */
  restoreSession(s: Session): void;
  startRest(sec: number, ex: string): void;
  addRest(sec: number): void;
  clearRest(): void;
  addFood(e: Omit<FoodEntry, 'id' | 'at'>): string;
  removeFood(id: string): FoodEntry | null;
  restoreFood(e: FoodEntry): void;
  saveMyFood(f: Food): void;
  removeMyFood(id: string): void;
  addWater(date: string, ml: number): void;
  setSleep(date: string, min: number | undefined): void;
  setSteps(date: string, n: number | undefined): void;
  toggleHabit(date: string, id: string): void;
  addHabit(name: string): void;
  removeHabit(id: string): void;
  /** replace the whole list (the undo after removing one keeps its ticks) */
  setHabits(habits: Habit[]): void;
  logWeight(date: string, kg: number): void;
  removeWeight(date: string): void;
  /** one measurement per part per day: a second one the same day replaces the first */
  logMeasure(date: string, part: string, cm: number): void;
  removeMeasure(date: string, part: string): void;
  setPlan(style: PlanStyle, goal: Goal | null): void;
  toggleGrocery(key: string): void;
  clearGrocery(): void;
  importData(raw: unknown): boolean;
  reset(): void;
}

export type State = Data & Actions;

export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

const DEFAULT_HABITS: Habit[] = [
  { id: 'creatine', name: 'Creatine, 5 g' },
  { id: 'stretch', name: 'Stretch for 10 minutes' },
];

/** worked out once a visit; the country picked in setup replaces it */
const GUESS = guessCountry();

const initial = (): Data => ({
  v: 1,
  profile: null,
  units: unitsFor(GUESS),
  country: GUESS,
  custom: null,
  goalWeight: null,
  programId: 'full-body',
  myPrograms: [],
  lifts: {},
  nextDay: 0,
  active: null,
  rest: null,
  sessions: [],
  food: [],
  myFoods: [],
  recent: [],
  days: {},
  habits: DEFAULT_HABITS,
  weights: [],
  measures: [],
  planStyle: isDesi(GUESS) ? 'desi' : 'mixed',
  planGoal: null,
  grocery: [],
});

const emptyDay = (): DayLog => ({ water: 0, ticks: [] });

/** The weight to load next, by the same rule as the logger's advice (see lib/progress.ts). */
export function suggestWeight(sessions: Session[], ex: string, reps: [number, number], unit: WeightUnit, lifts: Record<string, Lift> = {}): number | null {
  return adviceFor(sessions, ex, reps, unit, lifts).w;
}

/** A plan from the library or one the user made; the first library plan when the id is gone. */
export function programById(s: Pick<Data, 'myPrograms'>, id: string): Program {
  return PROGRAM[id] ?? s.myPrograms.find((p) => p.id === id) ?? PROGRAMS[0];
}

function sessionFor(state: Data, day: number): Session {
  const program = programById(state, state.programId);
  const d = program.plan[day % program.plan.length];
  return {
    id: uid(),
    programId: program.id,
    day: day % program.plan.length,
    name: d.name,
    start: Date.now(),
    ex: d.slots.map((slot) => {
      const w = suggestWeight(state.sessions, slot.ex, slot.reps, state.units.weight, state.lifts);
      return { ex: slot.ex, reps: slot.reps, rest: slot.rest, sets: Array.from({ length: slot.sets }, () => ({ w, r: null, done: false })) };
    }),
  };
}

const updateActive = (s: Data, fn: (a: Session) => Session): Partial<Data> => (s.active ? { active: fn(s.active) } : {});

const mapAt = <T,>(list: T[], i: number, fn: (x: T) => T) => list.map((x, j) => (j === i ? fn(x) : x));

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...initial(),

      finishSetup: (p, units, programId, style, country) =>
        set((s) => ({
          profile: p, units, programId, nextDay: 0, planStyle: style, planGoal: null, country,
          // creatine isn't advised under 18, so it isn't suggested as a habit
          habits: p.age < 18 ? s.habits.filter((h) => h.id !== 'creatine') : s.habits,
          weights: s.weights.length ? s.weights : [{ date: dayKey(), kg: p.weightKg }],
        })),
      setProfile: (p) => set({ profile: p }),
      setUnits: (u) => set({ units: u }),
      setCountry: (c) => set({ country: c }),
      setCustom: (t) => set((s) => ({ custom: t, goalWeight: t ? null : s.goalWeight })),
      setWeightGoal: (g) => set((s) => ({ goalWeight: g, custom: g ? null : s.custom })),
      setProgram: (id) => set({ programId: id, nextDay: 0 }),
      saveProgram: (p) =>
        set((s) => {
          const mine = { ...p, mine: true };
          const i = s.myPrograms.findIndex((x) => x.id === p.id);
          return { myPrograms: i < 0 ? [...s.myPrograms, mine] : mapAt(s.myPrograms, i, () => mine) };
        }),
      removeProgram: (id) =>
        set((s) => ({
          myPrograms: s.myPrograms.filter((p) => p.id !== id),
          ...(s.programId === id ? { programId: PROGRAMS[0].id, nextDay: 0 } : {}),
        })),
      setLift: (ex, lift) =>
        set((s) => {
          const lifts = { ...s.lifts };
          if (lift) lifts[ex] = lift;
          else delete lifts[ex];
          return { lifts };
        }),
      setLifts: (lifts) => set((s) => ({ lifts: { ...s.lifts, ...lifts } })),

      startSession: (day) => set((s) => ({ active: sessionFor(s, day), rest: null })),
      setSet: (ei, si, patch) =>
        set((s) => updateActive(s, (a) => ({ ...a, ex: mapAt(a.ex, ei, (e) => ({ ...e, sets: mapAt(e.sets, si, (x) => ({ ...x, ...patch })) })) }))),
      addSet: (ei) =>
        set((s) => updateActive(s, (a) => ({
          ...a,
          ex: mapAt(a.ex, ei, (e) => {
            const prev = e.sets[e.sets.length - 1];
            return { ...e, sets: [...e.sets, { w: prev?.w ?? null, r: null, done: false }] };
          }),
        }))),
      removeSet: (ei) =>
        set((s) => updateActive(s, (a) => ({ ...a, ex: mapAt(a.ex, ei, (e) => (e.sets.length > 1 ? { ...e, sets: e.sets.slice(0, -1) } : e)) }))),
      swapExercise: (ei, ex) =>
        set((s) => updateActive(s, (a) => ({
          ...a,
          ex: mapAt(a.ex, ei, (e) => {
            const w = suggestWeight(s.sessions, ex, e.reps, s.units.weight, s.lifts);
            return { ...e, ex, sets: e.sets.map(() => ({ w, r: null, done: false })) };
          }),
        }))),
      finishSession: () => {
        const s = get();
        const a = s.active;
        if (!a) return null;
        const ex = a.ex.map((e) => ({ ...e, sets: e.sets.filter((x) => x.done) })).filter((e) => e.sets.length);
        if (!ex.length) {
          set({ active: null, rest: null });
          return null;
        }
        const saved: Session = { ...a, ex, end: Date.now() };
        const program = programById(s, a.programId);
        set({
          sessions: [...s.sessions, saved],
          active: null,
          rest: null,
          nextDay: a.programId === s.programId ? (a.day + 1) % program.plan.length : s.nextDay,
        });
        return saved;
      },
      discardSession: () => set({ active: null, rest: null }),
      deleteSession: (id) => set((s) => ({ sessions: s.sessions.filter((x) => x.id !== id) })),
      restoreSession: (x) =>
        set((s) => (s.sessions.some((y) => y.id === x.id) ? {} : { sessions: [...s.sessions, x].sort((a, b) => a.start - b.start) })),

      startRest: (sec, ex) => set({ rest: { until: Date.now() + sec * 1000, total: sec, ex } }),
      addRest: (sec) => set((s) => (s.rest ? { rest: { ...s.rest, until: Math.max(Date.now(), s.rest.until) + sec * 1000, total: s.rest.total + sec } } : {})),
      clearRest: () => set({ rest: null }),

      addFood: (e) => {
        const id = uid();
        set((s) => ({
          food: [...s.food, { ...e, id, at: Date.now() }],
          recent: e.foodId ? [e.foodId, ...s.recent.filter((x) => x !== e.foodId)].slice(0, 12) : s.recent,
        }));
        return id;
      },
      removeFood: (id) => {
        const e = get().food.find((x) => x.id === id) ?? null;
        set((s) => ({ food: s.food.filter((x) => x.id !== id) }));
        return e;
      },
      restoreFood: (e) => set((s) => ({ food: [...s.food, e] })),
      saveMyFood: (f) => set((s) => ({ myFoods: [...s.myFoods.filter((x) => x.id !== f.id), { ...f, mine: true }] })),
      removeMyFood: (id) => set((s) => ({ myFoods: s.myFoods.filter((x) => x.id !== id), recent: s.recent.filter((x) => x !== id) })),

      addWater: (date, ml) =>
        set((s) => {
          const d = s.days[date] ?? emptyDay();
          return { days: { ...s.days, [date]: { ...d, water: Math.max(0, d.water + ml) } } };
        }),
      setSleep: (date, min) => set((s) => ({ days: { ...s.days, [date]: { ...(s.days[date] ?? emptyDay()), sleep: min } } })),
      setSteps: (date, n) => set((s) => ({ days: { ...s.days, [date]: { ...(s.days[date] ?? emptyDay()), steps: n } } })),
      toggleHabit: (date, id) =>
        set((s) => {
          const d = s.days[date] ?? emptyDay();
          const ticks = d.ticks.includes(id) ? d.ticks.filter((x) => x !== id) : [...d.ticks, id];
          return { days: { ...s.days, [date]: { ...d, ticks } } };
        }),
      addHabit: (name) => set((s) => ({ habits: [...s.habits, { id: uid(), name: name.trim() }] })),
      removeHabit: (id) => set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),
      setHabits: (habits) => set({ habits }),

      logWeight: (date, kg) =>
        set((s) => ({
          weights: [...s.weights.filter((w) => w.date !== date), { date, kg }].sort((a, b) => a.date.localeCompare(b.date)),
          profile: s.profile && date >= (s.weights[s.weights.length - 1]?.date ?? '') ? { ...s.profile, weightKg: kg } : s.profile,
        })),
      removeWeight: (date) => set((s) => ({ weights: s.weights.filter((w) => w.date !== date) })),
      logMeasure: (date, part, cm) =>
        set((s) => ({
          measures: [...s.measures.filter((m) => !(m.date === date && m.part === part)), { date, part, cm }].sort((a, b) => a.date.localeCompare(b.date)),
        })),
      removeMeasure: (date, part) => set((s) => ({ measures: s.measures.filter((m) => !(m.date === date && m.part === part)) })),

      setPlan: (style, goal) => set({ planStyle: style, planGoal: goal, grocery: [] }),
      toggleGrocery: (key) => set((s) => ({ grocery: s.grocery.includes(key) ? s.grocery.filter((k) => k !== key) : [...s.grocery, key] })),
      clearGrocery: () => set({ grocery: [] }),

      importData: (raw) => {
        if (!raw || typeof raw !== 'object') return false;
        const d = raw as Partial<Data>;
        if (d.v !== 1 || !Array.isArray(d.sessions) || !Array.isArray(d.food) || !Array.isArray(d.weights)) return false;
        const base = initial();
        const merged = { ...base } as Record<string, unknown>;
        for (const k of Object.keys(base) as (keyof Data)[]) if (k in d && d[k] !== undefined) merged[k] = d[k];
        set(merged as Partial<State>);
        return true;
      },
      reset: () => set(initial()),
    }),
    {
      name: 'gympal:v1',
      version: 1,
      partialize: (s) => {
        const out: Partial<Data> = {};
        for (const k of Object.keys(initial()) as (keyof Data)[]) (out as Record<string, unknown>)[k] = s[k];
        return out as Data;
      },
    },
  ),
);

/** The data part of the state, for the backup file. */
export function snapshot(s: State): Data {
  const out = {} as Record<string, unknown>;
  for (const k of Object.keys(initial()) as (keyof Data)[]) out[k] = s[k];
  return out as unknown as Data;
}

/** The targets in use: the user's own numbers, else their goal weight's, else the formula's. */
export const useTargets = (): Targets & { water: number } => {
  const profile = useStore((s) => s.profile);
  const custom = useStore((s) => s.custom);
  const goal = useStore((s) => s.goalWeight);
  const base = profile ? (goal ? targetsForGoal(profile, goal) : targetsFor(profile)) : { kcal: 2000, p: 120, c: 225, f: 55 };
  const t = custom ?? base;
  return { kcal: t.kcal, p: t.p, c: t.c, f: t.f, water: waterFor(profile?.weightKg ?? 70) };
};

export const useDay = (date: string): DayLog => useStore((s) => s.days[date]) ?? EMPTY_DAY;
const EMPTY_DAY: DayLog = { water: 0, ticks: [] };
