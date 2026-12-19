/*
  The numbers behind a plan. Standard formulas for healthy adults, not medical advice:
  - resting energy: Mifflin-St Jeor;
  - daily energy: resting energy times an activity factor;
  - goal: lose 20% under, maintain, or gain 10% over, never under 1,200 kcal (women) or 1,500 kcal (men);
    under 18 a cut is 10% under, only at a BMI of 30 or more, never under 1,600 kcal (girls) or 2,000 kcal (boys);
  - protein 2.0 g per kg to lose or gain, 1.6 g per kg to maintain; fat 25% of calories; carbs the rest;
  - water 35 ml per kg, up to 4 litres;
  - estimated one-rep max: Epley, weight x (1 + reps / 30).
*/
import type { Goal } from '../data/recipes';

export type Sex = 'male' | 'female';

export interface Profile {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: number;
  goal: Goal;
  /** use the lower BMI cut-offs NICE advises for South Asian, Chinese, other Asian, Middle Eastern, Black African and African-Caribbean family backgrounds */
  lowerBmi?: boolean;
}

export interface Targets { kcal: number; p: number; c: number; f: number }

export const ACTIVITY: { v: number; label: string; note: string }[] = [
  { v: 1.2, label: 'Mostly sitting', note: 'A desk job or school, and little walking' },
  { v: 1.375, label: 'Lightly active', note: 'Training 1 to 3 days a week' },
  { v: 1.55, label: 'Active', note: 'Training 3 to 5 days a week' },
  { v: 1.725, label: 'Very active', note: 'Training 6 or 7 days a week' },
  { v: 1.9, label: 'Athlete', note: 'Hard training twice a day, or a physical job' },
];

export const GOALS: { id: Goal; label: string; note: string }[] = [
  { id: 'lose', label: 'Lose fat', note: '20% under the calories you burn' },
  { id: 'maintain', label: 'Stay where I am', note: 'Eat what you burn' },
  { id: 'gain', label: 'Build muscle', note: '10% over the calories you burn' },
];

export const bmr = (p: Profile) => 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'male' ? 5 : -161);

export const tdee = (p: Profile) => bmr(p) * p.activity;

export const GOAL_ADJUST: Record<Goal, number> = { lose: 0.8, maintain: 1, gain: 1.1 };
/** The lowest daily target Forkbell sets; higher under 18, when the body is still growing. */
export const calorieFloor = (sex: Sex, age?: number) =>
  age != null && isUnder18(age) ? (sex === 'male' ? 2000 : 1600) : sex === 'male' ? 1500 : 1200;

/**
  Forkbell is for ages 16 and up. Under 18 the formula is less sure (it is made for adults) and the body is still
  growing, so a calorie cut is planned only at a BMI of 30 or more, and a gentle one: 10% under what you burn,
  never under the higher floor above. For teenagers with obesity, guidelines advise losing weight slowly (no more
  than about 1 kg a week), ideally with a doctor. Under a BMI of 30 a teenager eats what they burn: growing taller
  at the same weight brings BMI down.
*/
export const MIN_AGE = 16;
export const MAX_AGE = 100;
export const isUnder18 = (age: number) => age < 18;
export const TEEN_CUT_BMI = 30;
/** The share of the calories you burn that a cut leaves: 80%, or 90% under 18. */
export const cutShare = (age: number) => (isUnder18(age) ? 0.9 : 0.8);
/** The share of the calories you burn that a goal sets, by age. */
export const goalShare = (age: number, g: Goal) => (g === 'lose' ? cutShare(age) : GOAL_ADJUST[g]);
/* ---------- BMI ---------- */

export const bmiOf = (p: Pick<Profile, 'heightCm' | 'weightKg'>) => p.weightKg / (p.heightCm / 100) ** 2;

export type BmiBand = 'under' | 'healthy' | 'over' | 'obese';

/** WHO cut-offs, or NICE's lower ones (23 and 27.5) for the family backgrounds it names. */
export function bmiBand(p: Pick<Profile, 'heightCm' | 'weightKg' | 'lowerBmi'>): BmiBand {
  const b = bmiOf(p);
  if (b < 18.5) return 'under';
  if (b < (p.lowerBmi ? 23 : 25)) return 'healthy';
  if (b < (p.lowerBmi ? 27.5 : 30)) return 'over';
  return 'obese';
}

export const BMI_BAND_LABEL: Record<BmiBand, string> = {
  under: 'underweight range',
  healthy: 'healthy weight range',
  over: 'overweight range',
  obese: 'obese range',
};

/** Weight at the top of the healthy range for a height: protein is set from this for people above it. */
export const healthyTopKg = (p: Pick<Profile, 'heightCm' | 'lowerBmi'>) => (p.lowerBmi ? 23 : 25) * (p.heightCm / 100) ** 2;

/** No calorie cut at a BMI under 18.5 (already underweight), or under 18 below a BMI of 30 (still growing). */
export const noCut = (p: Pick<Profile, 'age' | 'heightCm' | 'weightKg'>) =>
  bmiOf(p) < 18.5 || (isUnder18(p.age) && bmiOf(p) < TEEN_CUT_BMI);
/** The weight at a BMI of 30 for a height: under 18, Forkbell plans weight loss down to here. */
export const teenCutKg = (heightCm: number) => TEEN_CUT_BMI * (heightCm / 100) ** 2;
export const effectiveGoal = (p: Profile): Goal => (noCut(p) && p.goal === 'lose' ? 'maintain' : p.goal);

/** true when the goal's calories would fall under the floor, so the floor is used instead */
export const atFloor = (p: Profile) => tdee(p) * goalShare(p.age, effectiveGoal(p)) < calorieFloor(p.sex, p.age);

/** Protein by goal, fat at 25% of calories, carbs the rest. */
export function macrosFor(kcal: number, weightKg: number, goal: Goal): Targets {
  const protein = Math.round((goal === 'maintain' ? 1.6 : 2.0) * weightKg);
  const fatKcal = kcal * 0.25;
  const carbs = Math.max(0, Math.round((kcal - fatKcal - protein * 4) / 4));
  return { kcal, p: protein, f: Math.round(fatKcal / 9), c: carbs };
}

export function targetsFor(p: Profile): Targets {
  const goal = effectiveGoal(p);
  const kcal = Math.max(calorieFloor(p.sex, p.age), Math.round((tdee(p) * goalShare(p.age, goal)) / 10) * 10);
  // protein per kg of a healthy weight, so it isn't set sky-high for people carrying a lot of fat
  return macrosFor(kcal, Math.min(p.weightKg, healthyTopKg(p)), goal);
}

/** About 7,700 kcal per kg of body weight lost or gained. */
export const KCAL_PER_KG = 7700;

/** kg a week the target moves body weight by (negative is a loss) */
export const weeklyChangeKg = (p: Profile, kcal: number) => ((kcal - tdee(p)) * 7) / KCAL_PER_KG;

/* ---------- a goal weight of the user's own ---------- */

/** A goal weight and how fast to get there. `pace` is kg a week and always positive; `fromKg` and `since` mark the start. */
export interface WeightGoal { kg: number; pace: number; fromKg: number; since: string }

export type PaceId = 'gentle' | 'steady' | 'fast';

/**
  Paces as a share of body weight a week. Losing 0.5 to 1% a week keeps most muscle for people who train;
  gaining faster than about 0.5% a week mostly adds fat.
*/
export const PACES: Record<'lose' | 'gain', { id: PaceId; label: string; pct: number }[]> = {
  lose: [
    { id: 'gentle', label: 'Gentle', pct: 0.0025 },
    { id: 'steady', label: 'Steady', pct: 0.005 },
    { id: 'fast', label: 'Fast', pct: 0.01 },
  ],
  gain: [
    { id: 'gentle', label: 'Gentle', pct: 0.00125 },
    { id: 'steady', label: 'Steady', pct: 0.0025 },
    { id: 'fast', label: 'Fast', pct: 0.005 },
  ],
};

/** a pace in kg a week, to the nearest 0.05 kg */
export const paceKg = (weightKg: number, pct: number) => Math.max(0.05, Math.round(weightKg * pct * 20) / 20);

/** Within this many kg of the goal weight counts as there. */
export const GOAL_CLOSE_KG = 0.3;

/** -1 to lose, 1 to gain, 0 when already at the goal weight */
export const goalDir = (nowKg: number, goalKg: number): -1 | 0 | 1 =>
  Math.abs(goalKg - nowKg) < GOAL_CLOSE_KG ? 0 : goalKg < nowKg ? -1 : 1;

/**
  Calories a day to lose (dir -1) or gain (dir 1) `pace` kg a week at this weight; never under the floor. Where no cut
  is planned (see noCut) it is maintenance, and under 18 a cut is never deeper than the 10% one.
*/
export function kcalForPace(p: Profile, dir: -1 | 0 | 1, pace: number) {
  const d = dir < 0 && noCut(p) ? 0 : dir;
  let raw = tdee(p) + (d * pace * KCAL_PER_KG) / 7;
  if (d < 0 && isUnder18(p.age)) raw = Math.max(raw, tdee(p) * cutShare(p.age));
  return Math.max(calorieFloor(p.sex, p.age), Math.round(raw / 10) * 10);
}

/** The calories that move weight toward the goal at its pace from today's weight; maintenance once there. */
export const goalKcal = (p: Profile, g: WeightGoal) => kcalForPace(p, goalDir(p.weightKg, g.kg), g.pace);

export function targetsForGoal(p: Profile, g: WeightGoal): Targets {
  const dir = goalDir(p.weightKg, g.kg);
  return macrosFor(goalKcal(p, g), Math.min(p.weightKg, healthyTopKg(p)), dir < 0 ? 'lose' : dir > 0 ? 'gain' : 'maintain');
}

export interface Forecast {
  /** body weight at the start of each week, week 0 first */
  weeks: number[];
  /** days until the goal weight is reached; null when there is no goal or it is not reached within the horizon */
  days: number | null;
}

/**
  Day-by-day forecast. Each day the body burns what Mifflin-St Jeor and the activity factor give at that day's
  weight, so with fixed calories the change slows as weight moves (a goal weight's calories follow the weight
  instead). Stops at the goal weight or after `horizon` days.
*/
export function forecast(p: Profile, kcalAt: (kg: number) => number, horizon: number, goalKg?: number): Forecast {
  let w = p.weightKg;
  const dir = goalKg == null ? 0 : Math.sign(goalKg - w);
  const weeks = [w];
  for (let d = 1; d <= horizon; d++) {
    const at = { ...p, weightKg: w };
    w += (kcalAt(w) - tdee(at)) / KCAL_PER_KG;
    if (goalKg != null && dir !== 0 && (w - goalKg) * dir >= 0) {
      weeks.push(goalKg);
      return { weeks, days: d };
    }
    if (d % 7 === 0) weeks.push(w);
  }
  return { weeks, days: null };
}


/**
  Guideline amounts that go with a calorie target (shown as guidance; the food diary tracks kcal, protein, carbs and fat):
  fibre 14 g per 1,000 kcal (US Dietary Guidelines); free sugar and saturated fat each under 10% of calories, and
  salt under 5 g a day (WHO).
*/
export function guidelines(kcal: number) {
  return {
    fibre: Math.round((kcal / 1000) * 14),
    sugarMax: Math.round((kcal * 0.1) / 4),
    satFatMax: Math.round((kcal * 0.1) / 9),
    saltMax: 5,
  };
}

/** daily water in ml, to the nearest 10: 35 ml per kg, up to 4 litres, as more than that is rarely needed and hard to drink */
export const WATER_MAX = 4000;
export const waterFor = (weightKg: number) => Math.min(WATER_MAX, Math.round((35 * weightKg) / 10) * 10);
export const GLASS_ML = 250;

/** Epley; unreliable past about 12 reps, so those sets count as 12 */
export const e1rm = (w: number, r: number) => (r <= 1 ? w : w * (1 + Math.min(r, 12) / 30));

export const macroKcal = (t: { p: number; c: number; f: number }) => t.p * 4 + t.c * 4 + t.f * 9;
