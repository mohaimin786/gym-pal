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
  /**
    Plans tied to days of the week: the session for each day, Monday first, null for a rest day.
    Without it, sessions simply run in turn.
  */
  week?: (number | null)[];
}

const s = (ex: string, sets: number, lo: number, hi: number = lo, rest?: number): Slot =>
  rest ? { ex, sets, reps: [lo, hi], rest } : { ex, sets, reps: [lo, hi] };

/*
  The plan library. needs: what a plan uses beyond the floor (a gym covers dumbbells and a pull-up bar too).
  levels and aims say who it suits, for the plan finder; minutes is a rough session length with warm-up sets.
*/
export const PROGRAMS: Program[] = [
  {
    id: 'full-body',
    name: 'Full body',
    days: 3,
    where: 'Gym',
    level: 'First program',
    blurb: 'Three sessions a week, every muscle each time. Squat, press and row on day one.',
    needs: ['gym'], levels: ['new', 'some'], aims: ['muscle', 'strength', 'lose', 'fit'], minutes: 60,
    plan: [
      { name: 'Full body A', slots: [s('back-squat', 3, 6, 8), s('bench-press', 3, 6, 8), s('barbell-row', 3, 8, 10), s('lateral-raise', 2, 12, 15), s('plank', 3, 30, 45)] },
      { name: 'Full body B', slots: [s('romanian-deadlift', 3, 8, 10), s('overhead-press', 3, 6, 8), s('lat-pulldown', 3, 8, 12), s('walking-lunge', 2, 10, 12), s('db-curl', 2, 10, 12)] },
      { name: 'Full body C', slots: [s('leg-press', 3, 10, 12), s('incline-db-press', 3, 8, 10), s('seated-cable-row', 3, 10, 12), s('hip-thrust', 3, 8, 12), s('triceps-pushdown', 2, 10, 15)] },
    ],
  },
  {
    id: 'full-body-2',
    name: 'Two days a week',
    days: 2,
    where: 'Gym',
    level: 'First program',
    blurb: 'For busy weeks: two full-body sessions that still hit every muscle. Add a third day later.',
    needs: ['gym'], levels: ['new', 'some'], aims: ['fit', 'lose', 'muscle'], minutes: 60,
    plan: [
      { name: 'Day A', slots: [s('back-squat', 3, 6, 8), s('bench-press', 3, 6, 8), s('lat-pulldown', 3, 8, 12), s('romanian-deadlift', 2, 8, 10), s('lateral-raise', 2, 12, 15), s('plank', 2, 30, 45)] },
      { name: 'Day B', slots: [s('deadlift', 2, 5), s('overhead-press', 3, 6, 8), s('seated-cable-row', 3, 8, 12), s('leg-press', 2, 10, 12), s('db-curl', 2, 10, 12), s('triceps-pushdown', 2, 10, 12)] },
    ],
  },
  {
    id: 'machines',
    name: 'Machines and cables',
    days: 3,
    where: 'Gym',
    level: 'First program',
    blurb: 'New to the gym? Machines guide the movement, so you can learn the muscles before the barbell.',
    needs: ['gym'], levels: ['new'], aims: ['fit', 'lose', 'muscle'], minutes: 45,
    plan: [
      { name: 'Machines A', slots: [s('leg-press', 3, 10, 12), s('machine-chest-press', 3, 10, 12), s('lat-pulldown', 3, 10, 12), s('seated-leg-curl', 3, 10, 12), s('cable-crunch', 2, 12, 15)] },
      { name: 'Machines B', slots: [s('hack-squat', 3, 10, 12), s('seated-cable-row', 3, 10, 12), s('smith-bench-press', 3, 8, 12), s('leg-extension', 3, 12, 15), s('triceps-pushdown', 2, 10, 15), s('cable-curl', 2, 10, 15)] },
      { name: 'Machines C', slots: [s('leg-press', 3, 10, 12), s('close-grip-pulldown', 3, 10, 12), s('machine-dip', 3, 10, 12), s('hip-abduction', 2, 15, 20), s('seated-calf-raise', 3, 12, 15), s('face-pull', 2, 12, 15)] },
    ],
  },
  {
    id: 'fat-loss',
    name: 'Fat loss circuits',
    days: 3,
    where: 'Gym',
    level: 'Any level',
    blurb: 'Full-body sessions with short rests to keep your heart rate up. Pair it with a calorie deficit.',
    needs: ['gym'], levels: ['new', 'some'], aims: ['lose', 'fit'], minutes: 45,
    plan: [
      { name: 'Circuit A', slots: [s('goblet-squat', 3, 12, 15, 45), s('push-up', 3, 8, 15, 45), s('seated-cable-row', 3, 12, 15, 45), s('walking-lunge', 3, 10, 12, 45), s('db-shoulder-press', 3, 10, 12, 45), s('plank', 3, 30, 45, 30)] },
      { name: 'Circuit B', slots: [s('leg-press', 3, 12, 15, 45), s('lat-pulldown', 3, 12, 15, 45), s('db-bench-press', 3, 10, 12, 45), s('db-romanian-deadlift', 3, 10, 12, 45), s('step-up', 3, 10, 12, 45), s('bicycle-crunch', 3, 16, 24, 30)] },
    ],
  },
  {
    id: 'strength-3',
    name: 'Strength basics',
    days: 3,
    where: 'Gym',
    level: 'After 3 to 6 months',
    blurb: 'Heavy squats every session, sets of five, long rests. Two sessions that take turns.',
    needs: ['gym'], levels: ['some', 'lots'], aims: ['strength'], minutes: 75,
    plan: [
      { name: 'Strength A', slots: [s('back-squat', 5, 5, 5, 180), s('bench-press', 5, 5, 5, 180), s('barbell-row', 5, 5, 5, 150), s('plank', 3, 30, 45)] },
      { name: 'Strength B', slots: [s('back-squat', 5, 5, 5, 180), s('overhead-press', 5, 5, 5, 180), s('deadlift', 1, 5, 5, 180), s('chin-up', 3, 5, 8)] },
    ],
  },
  {
    id: 'upper-lower',
    name: 'Upper / lower',
    days: 4,
    where: 'Gym',
    level: 'After 3 to 6 months',
    blurb: 'Four sessions: upper body, lower body, twice each. More sets per muscle than full body.',
    needs: ['gym'], levels: ['some', 'lots'], aims: ['muscle', 'strength', 'lose'], minutes: 70,
    plan: [
      { name: 'Upper A', slots: [s('bench-press', 4, 6, 8), s('barbell-row', 4, 6, 8), s('overhead-press', 3, 8, 10), s('lat-pulldown', 3, 10, 12), s('db-curl', 2, 10, 12), s('triceps-pushdown', 2, 10, 12)] },
      { name: 'Lower A', slots: [s('back-squat', 4, 6, 8), s('romanian-deadlift', 3, 8, 10), s('leg-press', 3, 10, 12), s('leg-curl', 3, 10, 12), s('calf-raise', 3, 12, 15), s('plank', 3, 45, 60)] },
      { name: 'Upper B', slots: [s('incline-db-press', 4, 8, 10), s('pull-up', 4, 6, 10), s('db-shoulder-press', 3, 8, 10), s('seated-cable-row', 3, 10, 12), s('lateral-raise', 3, 12, 15), s('hammer-curl', 2, 10, 12)] },
      { name: 'Lower B', slots: [s('deadlift', 3, 5), s('bulgarian-split-squat', 3, 8, 10), s('hip-thrust', 3, 8, 12), s('leg-extension', 3, 12, 15), s('hanging-leg-raise', 3, 8, 12)] },
    ],
  },
  {
    id: 'glutes-legs',
    name: 'Glutes and legs',
    days: 4,
    where: 'Gym',
    level: 'Any level',
    blurb: 'Two lower-body days built around the glutes, plus two lighter upper-body days.',
    needs: ['gym'], levels: ['new', 'some', 'lots'], aims: ['muscle', 'fit', 'lose'], minutes: 60, focus: 'Glutes and legs',
    plan: [
      { name: 'Glutes', slots: [s('hip-thrust', 4, 8, 12), s('romanian-deadlift', 3, 8, 10), s('bulgarian-split-squat', 3, 8, 12), s('cable-kickback', 3, 12, 15), s('hip-abduction', 3, 12, 20)] },
      { name: 'Upper A', slots: [s('lat-pulldown', 3, 8, 12), s('db-bench-press', 3, 8, 12), s('seated-cable-row', 3, 10, 12), s('lateral-raise', 3, 12, 15), s('rope-pushdown', 2, 10, 15)] },
      { name: 'Legs', slots: [s('back-squat', 4, 6, 10), s('leg-press', 3, 10, 15), s('walking-lunge', 3, 10, 12), s('seated-leg-curl', 3, 10, 12), s('seated-calf-raise', 3, 12, 15)] },
      { name: 'Upper B', slots: [s('db-shoulder-press', 3, 8, 12), s('one-arm-db-row', 3, 10, 12), s('incline-db-press', 3, 8, 12), s('face-pull', 3, 12, 15), s('db-curl', 2, 10, 12)] },
    ],
  },
  {
    id: 'ppl-3',
    name: 'Push, pull, legs: 3 days',
    days: 3,
    where: 'Gym',
    level: 'After 3 to 6 months',
    blurb: 'Each muscle once a week with plenty of sets: pushing, then pulling, then legs.',
    needs: ['gym'], levels: ['some', 'lots'], aims: ['muscle'], minutes: 70,
    plan: [
      { name: 'Push', slots: [s('bench-press', 4, 6, 8), s('seated-barbell-press', 3, 8, 10), s('incline-db-press', 3, 8, 12), s('lateral-raise', 3, 12, 15), s('rope-pushdown', 3, 10, 12)] },
      { name: 'Pull', slots: [s('deadlift', 3, 5), s('pull-up', 3, 6, 10), s('t-bar-row', 3, 8, 10), s('face-pull', 3, 12, 15), s('ez-bar-curl', 3, 8, 12)] },
      { name: 'Legs', slots: [s('back-squat', 4, 6, 8), s('romanian-deadlift', 3, 8, 10), s('leg-press', 3, 10, 12), s('seated-leg-curl', 3, 10, 12), s('seated-calf-raise', 3, 12, 15), s('cable-crunch', 3, 10, 15)] },
    ],
  },
  {
    id: 'six-day-split',
    name: 'Six-day split',
    days: 6,
    where: 'Gym',
    level: 'After 3 to 6 months',
    blurb: 'Back, chest and shoulders; then legs and arms; then abs, core and forearms. Each twice a week, Sunday off.',
    needs: ['gym'], levels: ['some', 'lots'], aims: ['muscle', 'strength'], minutes: 60,
    week: [0, 1, 2, 0, 1, 2, null],
    plan: [
      { name: 'Back, chest and shoulders', slots: [s('bench-press', 3, 6, 10), s('lat-pulldown', 3, 8, 12), s('incline-db-press', 3, 8, 12), s('seated-cable-row', 3, 8, 12), s('overhead-press', 3, 6, 10), s('lateral-raise', 3, 12, 15), s('face-pull', 2, 12, 15)] },
      { name: 'Legs, biceps and triceps', slots: [s('back-squat', 3, 6, 10), s('romanian-deadlift', 3, 8, 10), s('leg-press', 3, 10, 12), s('leg-curl', 2, 10, 12), s('calf-raise', 3, 10, 15), s('barbell-curl', 3, 8, 12), s('triceps-pushdown', 3, 10, 12)] },
      { name: 'Abs, core and forearms', slots: [s('hanging-leg-raise', 3, 8, 12), s('cable-crunch', 3, 10, 15), s('pallof-press', 3, 10, 12), s('plank', 3, 30, 60), s('wrist-curl', 3, 12, 15), s('reverse-wrist-curl', 2, 12, 15), s('farmers-carry', 3, 30, 45)] },
    ],
  },
  {
    id: 'ppl',
    name: 'Push / pull / legs',
    days: 6,
    where: 'Gym',
    level: 'A year or more in',
    blurb: 'Six sessions: pushing, pulling and legs, each twice a week. For people who like to train most days.',
    needs: ['gym'], levels: ['lots'], aims: ['muscle'], minutes: 70,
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
    id: 'split-5',
    name: 'Five-day split',
    days: 5,
    where: 'Gym',
    level: 'A year or more in',
    blurb: 'Chest, back, legs, shoulders and arms, one day each. Lots of sets per muscle, once a week.',
    needs: ['gym'], levels: ['lots'], aims: ['muscle'], minutes: 60, focus: 'Upper body',
    plan: [
      { name: 'Chest', slots: [s('bench-press', 4, 6, 8), s('incline-db-press', 3, 8, 10), s('db-fly', 3, 10, 12), s('cable-fly', 3, 12, 15), s('dip', 3, 8, 12)] },
      { name: 'Back', slots: [s('deadlift', 3, 5), s('pull-up', 3, 6, 10), s('barbell-row', 3, 8, 10), s('close-grip-pulldown', 3, 10, 12), s('straight-arm-pulldown', 2, 12, 15)] },
      { name: 'Legs', slots: [s('back-squat', 4, 6, 8), s('leg-press', 3, 10, 12), s('romanian-deadlift', 3, 8, 10), s('leg-extension', 3, 12, 15), s('leg-curl', 3, 10, 12), s('calf-raise', 4, 10, 15)] },
      { name: 'Shoulders', slots: [s('overhead-press', 4, 6, 8), s('lateral-raise', 4, 12, 15), s('chest-supported-rear-fly', 3, 12, 15), s('front-raise', 2, 12, 15), s('barbell-shrug', 3, 10, 12)] },
      { name: 'Arms', slots: [s('close-grip-bench-press', 3, 6, 10), s('barbell-curl', 3, 8, 10), s('skull-crusher', 3, 8, 12), s('preacher-curl', 3, 10, 12), s('rope-pushdown', 3, 10, 15), s('hammer-curl', 3, 10, 12)] },
    ],
  },
  {
    id: 'upper-lower-5',
    name: 'Upper / lower: 5 days',
    days: 5,
    where: 'Gym',
    level: 'Any level',
    blurb: 'Monday to Friday: upper body three days and lower body two, weekends off. Machines and simple free weights, so it suits beginners too.',
    needs: ['gym'], levels: ['new', 'some'], aims: ['muscle', 'lose', 'fit'], minutes: 55,
    plan: [
      { name: 'Upper A', slots: [s('machine-chest-press', 3, 8, 12), s('lat-pulldown', 3, 8, 12), s('db-shoulder-press', 3, 8, 12), s('seated-cable-row', 3, 10, 12), s('cable-lateral-raise', 2, 12, 15), s('triceps-pushdown', 2, 10, 12)] },
      { name: 'Lower A', slots: [s('leg-press', 3, 10, 12), s('db-romanian-deadlift', 3, 10, 12), s('leg-extension', 3, 12, 15), s('leg-curl', 3, 10, 12), s('calf-raise', 3, 12, 15), s('plank', 3, 30, 45)] },
      { name: 'Upper B', slots: [s('incline-db-press', 3, 8, 12), s('assisted-pull-up', 3, 6, 10), s('machine-row', 3, 10, 12), s('pec-deck', 2, 12, 15), s('machine-curl', 2, 10, 12), s('rope-pushdown', 2, 10, 15)] },
      { name: 'Lower B', slots: [s('goblet-squat', 3, 8, 12), s('hip-thrust', 3, 8, 12), s('reverse-lunge', 2, 10, 12), s('seated-leg-curl', 3, 10, 12), s('seated-calf-raise', 3, 12, 15), s('captains-chair-raise', 3, 10, 15)] },
      { name: 'Shoulders and arms', slots: [s('db-bench-press', 3, 8, 12), s('one-arm-db-row', 3, 10, 12), s('lateral-raise', 3, 12, 15), s('reverse-pec-deck', 2, 12, 15), s('hammer-curl', 2, 10, 12), s('overhead-triceps-extension', 2, 10, 12)] },
    ],
  },
  {
    id: 'upper-lower-6',
    name: 'Upper / lower: 6 days',
    days: 6,
    where: 'Gym',
    level: 'Any level',
    blurb: 'Six shorter sessions, Monday to Saturday: upper body, then lower body, in turn. Every muscle is worked three times a week without long days.',
    needs: ['gym'], levels: ['new', 'some'], aims: ['muscle', 'lose', 'fit'], minutes: 50,
    plan: [
      { name: 'Upper A', slots: [s('machine-chest-press', 3, 8, 12), s('lat-pulldown', 3, 8, 12), s('db-shoulder-press', 2, 8, 12), s('seated-cable-row', 3, 10, 12), s('cable-lateral-raise', 2, 12, 15), s('triceps-pushdown', 2, 10, 12)] },
      { name: 'Lower A', slots: [s('leg-press', 3, 10, 12), s('db-romanian-deadlift', 3, 10, 12), s('leg-extension', 2, 12, 15), s('leg-curl', 3, 10, 12), s('calf-raise', 3, 12, 15), s('plank', 2, 30, 45)] },
      { name: 'Upper B', slots: [s('incline-db-press', 3, 8, 12), s('assisted-pull-up', 3, 6, 10), s('machine-row', 3, 10, 12), s('pec-deck', 2, 12, 15), s('machine-curl', 2, 10, 12), s('rope-pushdown', 2, 10, 15)] },
      { name: 'Lower B', slots: [s('goblet-squat', 3, 8, 12), s('hip-thrust', 3, 8, 12), s('reverse-lunge', 2, 10, 12), s('seated-leg-curl', 3, 10, 12), s('seated-calf-raise', 3, 12, 15), s('captains-chair-raise', 3, 10, 15)] },
      { name: 'Upper C', slots: [s('db-bench-press', 3, 8, 12), s('one-arm-db-row', 3, 10, 12), s('lateral-raise', 3, 12, 15), s('reverse-pec-deck', 2, 12, 15), s('hammer-curl', 2, 10, 12), s('overhead-triceps-extension', 2, 10, 12)] },
      { name: 'Lower C', slots: [s('hack-squat', 3, 8, 12), s('standing-leg-curl', 3, 10, 12), s('walking-lunge', 2, 10, 12), s('hip-abduction', 2, 12, 20), s('leg-press-calf-raise', 3, 12, 15), s('hanging-knee-raise', 3, 8, 12)] },
    ],
  },
  {
    id: 'ulppl-5',
    name: 'Upper, lower, push, pull, legs',
    days: 5,
    where: 'Gym',
    level: 'After 3 to 6 months',
    blurb: 'Five days: upper and lower body early in the week, then push, pull and legs. Wednesday and Sunday off.',
    needs: ['gym'], levels: ['some', 'lots'], aims: ['muscle', 'strength'], minutes: 65,
    week: [0, 1, null, 2, 3, 4, null],
    plan: [
      { name: 'Upper', slots: [s('bench-press', 4, 6, 8), s('barbell-row', 4, 6, 8), s('overhead-press', 3, 8, 10), s('lat-pulldown', 3, 10, 12), s('ez-bar-curl', 2, 10, 12), s('skull-crusher', 2, 10, 12)] },
      { name: 'Lower', slots: [s('back-squat', 4, 5, 8), s('romanian-deadlift', 3, 8, 10), s('leg-press', 3, 10, 12), s('leg-curl', 3, 10, 12), s('calf-raise', 3, 10, 15)] },
      { name: 'Push', slots: [s('incline-db-press', 4, 8, 10), s('machine-shoulder-press', 3, 8, 12), s('pec-deck', 3, 12, 15), s('cable-lateral-raise', 3, 12, 15), s('rope-pushdown', 3, 10, 15)] },
      { name: 'Pull', slots: [s('pull-up', 4, 6, 10), s('seated-cable-row', 3, 8, 12), s('wide-grip-cable-row', 3, 10, 12), s('face-pull', 3, 12, 15), s('incline-db-curl', 3, 10, 12), s('hammer-curl', 2, 10, 12)] },
      { name: 'Legs', slots: [s('deadlift', 3, 5), s('bulgarian-split-squat', 3, 8, 10), s('leg-extension', 3, 12, 15), s('seated-leg-curl', 3, 10, 12), s('seated-calf-raise', 3, 12, 15), s('hanging-leg-raise', 3, 10, 15)] },
    ],
  },
  {
    id: 'home-starter',
    name: 'Home starter',
    days: 3,
    where: 'Home',
    level: 'First program',
    blurb: 'Half an hour, no equipment. Two short sessions that take turns, for building the habit first.',
    needs: [], levels: ['new'], aims: ['fit', 'lose'], minutes: 30,
    plan: [
      { name: 'Starter A', slots: [s('bodyweight-squat', 3, 10, 15), s('push-up', 3, 5, 10), s('glute-bridge', 3, 12, 15), s('superman', 3, 8, 12), s('plank', 3, 20, 30)] },
      { name: 'Starter B', slots: [s('reverse-lunge', 3, 8, 10), s('bench-dip', 3, 6, 10), s('inverted-row', 3, 5, 10), s('crunch', 3, 10, 15), s('side-plank', 2, 15, 30)] },
    ],
  },
  {
    id: 'home',
    name: 'Home, no equipment',
    days: 3,
    where: 'Home',
    level: 'Any level',
    blurb: 'Bodyweight only. A sturdy table and a chair stand in for a rowing bar and a bench.',
    needs: [], levels: ['new', 'some'], aims: ['fit', 'lose', 'muscle'], minutes: 40,
    plan: [
      { name: 'Home A', slots: [s('push-up', 3, 8, 15), s('bodyweight-squat', 3, 15, 20), s('inverted-row', 3, 6, 12), s('glute-bridge', 3, 12, 20), s('plank', 3, 30, 60)] },
      { name: 'Home B', slots: [s('pike-push-up', 3, 6, 10), s('reverse-lunge', 3, 10, 12), s('bench-dip', 3, 8, 15), s('dead-bug', 3, 8, 12), s('side-plank', 2, 20, 40)] },
      { name: 'Home C', slots: [s('diamond-push-up', 3, 6, 12), s('bulgarian-split-squat', 3, 8, 12), s('inverted-row', 3, 6, 12), s('step-up', 3, 10, 12), s('dead-bug', 3, 8, 12)] },
    ],
  },
  {
    id: 'bar-4',
    name: 'Bodyweight with a pull-up bar',
    days: 4,
    where: 'Home',
    level: 'After 3 to 6 months',
    blurb: 'Upper and lower days with a doorway pull-up bar, and harder moves as you get stronger.',
    needs: ['bar'], levels: ['some', 'lots'], aims: ['muscle', 'strength', 'fit'], minutes: 50,
    plan: [
      { name: 'Upper A', slots: [s('pull-up', 4, 5, 10), s('push-up', 4, 10, 20), s('chin-up', 3, 5, 10), s('pike-push-up', 3, 6, 10), s('hanging-leg-raise', 3, 8, 12)] },
      { name: 'Lower A', slots: [s('bulgarian-split-squat', 4, 8, 12), s('reverse-lunge', 3, 10, 12), s('glute-bridge', 3, 15, 20), s('step-up', 3, 10, 12), s('plank', 3, 45, 60)] },
      { name: 'Upper B', slots: [s('chin-up', 4, 5, 10), s('decline-push-up', 4, 8, 15), s('inverted-row', 3, 8, 12), s('diamond-push-up', 3, 8, 15), s('lying-leg-raise', 3, 10, 15)] },
      { name: 'Lower B', slots: [s('bodyweight-squat', 4, 15, 25), s('bulgarian-split-squat', 3, 10, 15), s('superman', 3, 10, 12), s('side-plank', 3, 30, 45), s('bicycle-crunch', 3, 12, 20)] },
    ],
  },
  {
    id: 'dumbbell',
    name: 'Dumbbells and a bench',
    days: 3,
    where: 'Home',
    level: 'Any level',
    blurb: 'A pair of adjustable dumbbells and a flat bench. Full body, three times a week.',
    needs: ['dumbbells'], levels: ['new', 'some'], aims: ['muscle', 'lose', 'fit'], minutes: 50,
    plan: [
      { name: 'Dumbbell A', slots: [s('goblet-squat', 3, 10, 12), s('db-bench-press', 3, 8, 12), s('one-arm-db-row', 3, 10, 12), s('db-shoulder-press', 3, 8, 12), s('hammer-curl', 2, 10, 12)] },
      { name: 'Dumbbell B', slots: [s('db-romanian-deadlift', 3, 10, 12), s('push-up', 3, 8, 15), s('rear-delt-fly', 3, 12, 15), s('walking-lunge', 3, 10, 12), s('overhead-triceps-extension', 2, 10, 12), s('dead-bug', 3, 8, 12)] },
      { name: 'Dumbbell C', slots: [s('bulgarian-split-squat', 3, 8, 10), s('db-bench-press', 3, 10, 12), s('one-arm-db-row', 3, 10, 12), s('lateral-raise', 3, 12, 15), s('db-curl', 2, 10, 12)] },
    ],
  },
  {
    id: 'dumbbell-4',
    name: 'Dumbbells: upper and lower',
    days: 4,
    where: 'Home',
    level: 'After 3 to 6 months',
    blurb: 'Four sessions with dumbbells and a bench: more sets per muscle than the three-day plan.',
    needs: ['dumbbells'], levels: ['some', 'lots'], aims: ['muscle', 'strength'], minutes: 55,
    plan: [
      { name: 'Upper A', slots: [s('db-bench-press', 4, 6, 10), s('one-arm-db-row', 4, 8, 12), s('db-shoulder-press', 3, 8, 12), s('db-curl', 3, 10, 12), s('lying-db-extension', 3, 10, 12)] },
      { name: 'Lower A', slots: [s('goblet-squat', 4, 8, 12), s('db-romanian-deadlift', 3, 8, 12), s('db-lunge', 3, 10, 12), s('glute-bridge', 3, 12, 20), s('dead-bug', 3, 8, 12)] },
      { name: 'Upper B', slots: [s('incline-db-press', 4, 8, 12), s('chest-supported-rear-fly', 3, 12, 15), s('db-pullover', 3, 10, 12), s('lateral-raise', 3, 12, 15), s('hammer-curl', 3, 10, 12), s('db-kickback', 2, 12, 15)] },
      { name: 'Lower B', slots: [s('bulgarian-split-squat', 4, 8, 12), s('sumo-db-squat', 3, 10, 12), s('step-up', 3, 10, 12), s('crunch', 3, 12, 20)] },
    ],
  },
  {
    id: 'home-5',
    name: 'Home, five days',
    days: 5,
    where: 'Home',
    level: 'Any level',
    blurb: 'No equipment, Monday to Friday: upper body, lower body and a quick core-and-cardio day. Short sessions that fit around a busy day.',
    needs: [], levels: ['new', 'some'], aims: ['fit', 'lose', 'muscle'], minutes: 35,
    plan: [
      { name: 'Upper A', slots: [s('push-up', 3, 8, 15), s('inverted-row', 3, 6, 12), s('pike-push-up', 3, 6, 10), s('bench-dip', 3, 8, 15), s('plank', 3, 30, 45)] },
      { name: 'Lower A', slots: [s('bodyweight-squat', 3, 15, 20), s('reverse-lunge', 3, 10, 12), s('glute-bridge', 3, 12, 20), s('calf-raise', 3, 15, 20), s('wall-sit', 2, 30, 45)] },
      { name: 'Core and cardio', slots: [s('jump-squat', 3, 10, 15), s('mountain-climber', 3, 30, 40), s('burpee', 3, 8, 12), s('hollow-hold', 3, 20, 30), s('bird-dog', 2, 8, 10)] },
      { name: 'Upper B', slots: [s('decline-push-up', 3, 6, 12), s('inverted-row', 3, 6, 12), s('diamond-push-up', 3, 6, 12), s('superman', 3, 10, 12), s('side-plank', 2, 20, 40)] },
      { name: 'Lower B', slots: [s('split-squat', 3, 8, 12), s('step-up', 3, 10, 12), s('single-leg-glute-bridge', 3, 10, 12), s('dead-bug', 3, 8, 12), s('russian-twist', 3, 12, 20)] },
    ],
  },
  {
    id: 'home-6',
    name: 'Home, six days',
    days: 6,
    where: 'Home',
    level: 'Any level',
    blurb: 'Bodyweight only, Monday to Saturday: push, legs, then pull and core, twice through. About half an hour a session.',
    needs: [], levels: ['new', 'some', 'lots'], aims: ['fit', 'lose', 'muscle'], minutes: 30,
    plan: [
      { name: 'Push', slots: [s('push-up', 4, 8, 15), s('pike-push-up', 3, 6, 10), s('bench-dip', 3, 8, 15), s('incline-push-up', 2, 12, 15)] },
      { name: 'Legs', slots: [s('bodyweight-squat', 3, 15, 25), s('reverse-lunge', 3, 10, 12), s('single-leg-glute-bridge', 3, 10, 12), s('calf-raise', 3, 15, 20), s('wall-sit', 2, 30, 60)] },
      { name: 'Pull and core', slots: [s('inverted-row', 4, 6, 12), s('superman', 3, 10, 12), s('hollow-hold', 3, 20, 30), s('bicycle-crunch', 3, 12, 20)] },
      { name: 'Push B', slots: [s('decline-push-up', 3, 6, 12), s('diamond-push-up', 3, 6, 12), s('pike-push-up', 3, 6, 10), s('plank', 3, 30, 60)] },
      { name: 'Legs B', slots: [s('split-squat', 3, 8, 12), s('step-up', 3, 10, 12), s('glute-bridge', 3, 15, 20), s('jump-squat', 3, 8, 12)] },
      { name: 'Cardio and core', slots: [s('burpee', 3, 8, 12), s('mountain-climber', 3, 30, 45), s('flutter-kick', 3, 20, 30), s('side-plank', 2, 20, 40), s('bird-dog', 2, 8, 10)] },
    ],
  },
  {
    id: 'dumbbell-6',
    name: 'Dumbbells: push, pull, legs',
    days: 6,
    where: 'Home',
    level: 'After 3 to 6 months',
    blurb: 'Six days with dumbbells and a bench: pushing, pulling and legs, each twice a week.',
    needs: ['dumbbells'], levels: ['some', 'lots'], aims: ['muscle', 'strength'], minutes: 50,
    plan: [
      { name: 'Push A', slots: [s('db-bench-press', 4, 6, 10), s('db-shoulder-press', 3, 8, 12), s('incline-db-fly', 3, 10, 12), s('lateral-raise', 3, 12, 15), s('overhead-triceps-extension', 3, 10, 12)] },
      { name: 'Pull A', slots: [s('one-arm-db-row', 4, 8, 12), s('db-pullover', 3, 10, 12), s('chest-supported-rear-fly', 3, 12, 15), s('db-shrug', 3, 10, 12), s('db-curl', 3, 10, 12)] },
      { name: 'Legs A', slots: [s('goblet-squat', 4, 8, 12), s('db-romanian-deadlift', 3, 8, 12), s('db-lunge', 3, 10, 12), s('db-calf-raise', 3, 12, 15), s('crunch', 3, 12, 20)] },
      { name: 'Push B', slots: [s('incline-db-press', 4, 8, 12), s('arnold-press', 3, 8, 12), s('db-fly', 3, 10, 12), s('db-upright-row', 2, 10, 12), s('db-kickback', 3, 12, 15)] },
      { name: 'Pull B', slots: [s('one-arm-db-row', 4, 10, 12), s('rear-delt-fly', 3, 12, 15), s('hammer-curl', 3, 10, 12), s('incline-db-curl', 2, 10, 12), s('zottman-curl', 2, 10, 12)] },
      { name: 'Legs B', slots: [s('bulgarian-split-squat', 4, 8, 12), s('single-leg-rdl', 3, 8, 10), s('sumo-db-squat', 3, 10, 12), s('glute-bridge', 3, 12, 20), s('russian-twist', 3, 12, 20)] },
    ],
  },
];

export const PROGRAM: Record<string, Program> = Object.fromEntries(PROGRAMS.map((p) => [p.id, p]));

/** Kit labels for the plan pages. */
export const KIT_LABEL: Record<Kit, string> = { gym: 'A gym', dumbbells: 'Dumbbells and a bench', bar: 'A pull-up bar' };
export const LEVEL_LABEL: Record<Level, string> = { new: 'New, or back after a long break', some: '6 months to 2 years', lots: 'More than 2 years' };
export const AIM_LABEL: Record<Aim, string> = { muscle: 'Build muscle', strength: 'Get stronger', lose: 'Lose fat', fit: 'Get fit and healthy' };
