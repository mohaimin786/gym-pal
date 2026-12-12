export interface Slot {
  ex: string;
  sets: number;
  /** reps, or seconds for timed exercises: [low, high] */
  reps: [number, number];
  /** rest in seconds between sets; the exercise's own rest when left out */
  rest?: number;
}

export interface Day {
  name: string;
  slots: Slot[];
}

/** What a plan needs beyond the floor: a full gym, dumbbells and a bench, or a pull-up bar. */
export type Kit = 'gym' | 'dumbbells' | 'bar';
/** Training experience: under 6 months, 6 months to 2 years, more than 2 years. */
export type Level = 'new' | 'some' | 'lots';
/** What the plan is best for. */
export type Aim = 'muscle' | 'strength' | 'lose' | 'fit';

export interface Program {
  id: string;
  name: string;
  /** sessions a week */
  days: number;
  /** short label: Gym or Home */
  where: string;
  /** short label for experience, such as First program */
  level: string;
  blurb: string;
  plan: Day[];
  /** library plans: what it needs, who it suits, what it is for and about how long a session takes */
  needs?: Kit[];
  levels?: Level[];
  aims?: Aim[];
  minutes?: number;
  /** a body part the plan gives extra work, such as Glutes and legs */
  focus?: string;
  /** made by the user in the plan builder */
  mine?: boolean;
}

const s = (ex: string, sets: number, lo: number, hi: number = lo): Slot => ({ ex, sets, reps: [lo, hi] });

export const PROGRAMS: Program[] = [
  {
    id: 'full-body',
    name: 'Full body',
    days: 3,
    where: 'Gym',
    level: 'First program',
    blurb: 'Three sessions a week, every muscle each time. Squat, press and row on day one.',
    plan: [
      { name: 'Full body A', slots: [s('back-squat', 3, 6, 8), s('bench-press', 3, 6, 8), s('barbell-row', 3, 8, 10), s('lateral-raise', 2, 12, 15), s('plank', 3, 30, 45)] },
      { name: 'Full body B', slots: [s('romanian-deadlift', 3, 8, 10), s('overhead-press', 3, 6, 8), s('lat-pulldown', 3, 8, 12), s('walking-lunge', 2, 10, 12), s('db-curl', 2, 10, 12)] },
      { name: 'Full body C', slots: [s('leg-press', 3, 10, 12), s('incline-db-press', 3, 8, 10), s('seated-cable-row', 3, 10, 12), s('hip-thrust', 3, 8, 12), s('triceps-pushdown', 2, 10, 15)] },
    ],
  },
  {
    id: 'upper-lower',
    name: 'Upper / lower',
    days: 4,
    where: 'Gym',
    level: 'After 3 to 6 months',
    blurb: 'Four sessions: upper body, lower body, twice each. More sets per muscle than full body.',
    plan: [
      { name: 'Upper A', slots: [s('bench-press', 4, 6, 8), s('barbell-row', 4, 6, 8), s('overhead-press', 3, 8, 10), s('lat-pulldown', 3, 10, 12), s('db-curl', 2, 10, 12), s('triceps-pushdown', 2, 10, 12)] },
      { name: 'Lower A', slots: [s('back-squat', 4, 6, 8), s('romanian-deadlift', 3, 8, 10), s('leg-press', 3, 10, 12), s('leg-curl', 3, 10, 12), s('calf-raise', 3, 12, 15), s('plank', 3, 45, 60)] },
      { name: 'Upper B', slots: [s('incline-db-press', 4, 8, 10), s('pull-up', 4, 6, 10), s('db-shoulder-press', 3, 8, 10), s('seated-cable-row', 3, 10, 12), s('lateral-raise', 3, 12, 15), s('hammer-curl', 2, 10, 12)] },
      { name: 'Lower B', slots: [s('deadlift', 3, 5), s('bulgarian-split-squat', 3, 8, 10), s('hip-thrust', 3, 8, 12), s('leg-extension', 3, 12, 15), s('hanging-leg-raise', 3, 8, 12)] },
    ],
  },
  {
    id: 'ppl',
    name: 'Push / pull / legs',
    days: 6,
    where: 'Gym',
    level: 'A year or more in',
    blurb: 'Six sessions: pushing, pulling and legs, each twice a week. For people who like to train most days.',
    plan: [
      { name: 'Push A', slots: [s('bench-press', 4, 6, 8), s('overhead-press', 3, 8, 10), s('incline-db-press', 3, 10, 12), s('lateral-raise', 3, 12, 15), s('triceps-pushdown', 3, 10, 12)] },
      { name: 'Pull A', slots: [s('deadlift', 3, 5), s('pull-up', 3, 6, 10), s('seated-cable-row', 3, 10, 12), s('face-pull', 3, 12, 15), s('barbell-curl', 3, 8, 10)] },
      { name: 'Legs A', slots: [s('back-squat', 4, 6, 8), s('romanian-deadlift', 3, 8, 10), s('leg-press', 3, 10, 12), s('leg-curl', 3, 10, 12), s('calf-raise', 4, 10, 15)] },
      { name: 'Push B', slots: [s('db-shoulder-press', 4, 8, 10), s('db-bench-press', 3, 8, 10), s('dip', 3, 8, 12), s('cable-fly', 3, 12, 15), s('overhead-triceps-extension', 3, 10, 12)] },
      { name: 'Pull B', slots: [s('barbell-row', 4, 6, 8), s('lat-pulldown', 3, 10, 12), s('one-arm-db-row', 3, 10, 12), s('rear-delt-fly', 3, 12, 15), s('hammer-curl', 3, 10, 12)] },
      { name: 'Legs B', slots: [s('front-squat', 4, 6, 8), s('hip-thrust', 3, 8, 12), s('bulgarian-split-squat', 3, 8, 10), s('leg-extension', 3, 12, 15), s('hanging-leg-raise', 3, 10, 15)] },
    ],
  },
  {
    id: 'home',
    name: 'Home, no equipment',
    days: 3,
    where: 'Home',
    level: 'Any level',
    blurb: 'Bodyweight only. A sturdy table and a chair stand in for a rowing bar and a bench.',
    plan: [
      { name: 'Home A', slots: [s('push-up', 3, 8, 15), s('bodyweight-squat', 3, 15, 20), s('inverted-row', 3, 6, 12), s('glute-bridge', 3, 12, 20), s('plank', 3, 30, 60)] },
      { name: 'Home B', slots: [s('pike-push-up', 3, 6, 10), s('reverse-lunge', 3, 10, 12), s('bench-dip', 3, 8, 15), s('dead-bug', 3, 8, 12), s('side-plank', 2, 20, 40)] },
      { name: 'Home C', slots: [s('diamond-push-up', 3, 6, 12), s('bulgarian-split-squat', 3, 8, 12), s('inverted-row', 3, 6, 12), s('step-up', 3, 10, 12), s('dead-bug', 3, 8, 12)] },
    ],
  },
  {
    id: 'dumbbell',
    name: 'Dumbbells and a bench',
    days: 3,
    where: 'Home',
    level: 'Any level',
    blurb: 'A pair of adjustable dumbbells and a flat bench. Full body, three times a week.',
    plan: [
      { name: 'Dumbbell A', slots: [s('goblet-squat', 3, 10, 12), s('db-bench-press', 3, 8, 12), s('one-arm-db-row', 3, 10, 12), s('db-shoulder-press', 3, 8, 12), s('hammer-curl', 2, 10, 12)] },
      { name: 'Dumbbell B', slots: [s('db-romanian-deadlift', 3, 10, 12), s('push-up', 3, 8, 15), s('rear-delt-fly', 3, 12, 15), s('walking-lunge', 3, 10, 12), s('overhead-triceps-extension', 2, 10, 12), s('dead-bug', 3, 8, 12)] },
      { name: 'Dumbbell C', slots: [s('bulgarian-split-squat', 3, 8, 10), s('db-bench-press', 3, 10, 12), s('one-arm-db-row', 3, 10, 12), s('lateral-raise', 3, 12, 15), s('db-curl', 2, 10, 12)] },
    ],
  },
];

export const PROGRAM: Record<string, Program> = Object.fromEntries(PROGRAMS.map((p) => [p.id, p]));
