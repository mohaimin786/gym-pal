import { EX } from '../data/exercises';
import type { Program } from '../data/programs';
import { BMI_BAND_LABEL, type Profile, TEEN_CUT_BMI, bmiBand, bmiOf, effectiveGoal, isUnder18, noCut, targetsFor, weeklyChangeKg } from './calc';
import { type WeightUnit, nd, toUnitW } from './format';

/*
  Personal advice for picking and running a plan. Every rule here follows a published guideline or review, listed
  in SOURCES and shown on the training guide page. It is general guidance, not medical advice.
*/

export type SourceId = 'who' | 'split' | 'freq' | 'volume' | 'load' | 'youth' | 'youth2' | 'older' | 'cut' | 'rate' | 'protein' | 'activity' | 'bmi';

export const SOURCES: Record<SourceId, { label: string; url: string }> = {
  who: { label: 'World Health Organization: physical activity guidelines, 2020', url: 'https://www.who.int/news/item/25-11-2020-every-move-counts-towards-better-health-says-who' },
  split: { label: 'Ramos-Campo and others, 2024: split vs full-body routines (14 studies)', url: 'https://pubmed.ncbi.nlm.nih.gov/38595233/' },
  freq: { label: 'Schoenfeld and others, 2016: how often to train a muscle', url: 'https://pubmed.ncbi.nlm.nih.gov/27102172/' },
  volume: { label: 'Schoenfeld and others, 2017: weekly sets and muscle growth', url: 'https://pubmed.ncbi.nlm.nih.gov/27433992/' },
  load: { label: 'Schoenfeld and others, 2017: heavy vs light weights', url: 'https://pubmed.ncbi.nlm.nih.gov/28834797/' },
  youth: { label: 'National Strength and Conditioning Association: youth resistance training, 2009', url: 'https://pubmed.ncbi.nlm.nih.gov/19620931/' },
  youth2: { label: 'Sports Health review: strength training for young people', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3445252/' },
  older: { label: 'National Strength and Conditioning Association: resistance training for older adults, 2019', url: 'https://pubmed.ncbi.nlm.nih.gov/31343601/' },
  cut: { label: 'Review of trials: strength training while eating less, in adults with overweight or obesity', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9285060/' },
  rate: { label: 'Helms and others, 2014: losing fat while keeping muscle', url: 'https://pubmed.ncbi.nlm.nih.gov/24864135/' },
  protein: { label: 'Morton and others, 2018: how much protein helps muscle gain (49 trials)', url: 'https://pubmed.ncbi.nlm.nih.gov/28698222/' },
  activity: { label: 'American College of Sports Medicine: physical activity for weight loss, 2009', url: 'https://pubmed.ncbi.nlm.nih.gov/19127177/' },
  bmi: { label: 'NICE guideline NG246: BMI cut-offs by family background', url: 'https://www.nice.org.uk/guidance/NG246/chapter/Identifying-and-assessing-overweight-obesity-and-central-adiposity' },
};

export interface Note { id: string; title: string; text: string; src: SourceId[] }

const share = (p: Program, test: (ex: string) => boolean) => {
  const all = p.plan.flatMap((d) => d.slots);
  return all.length ? all.filter((s) => test(s.ex)).length / all.length : 0;
};
const onlyBodyweight = (ex: string) => !!EX[ex] && EX[ex].equipment.every((e) => e === 'bodyweight');
const machineOrCable = (ex: string) => !!EX[ex] && EX[ex].equipment.some((e) => e === 'machine' || e === 'cable');
/** built around heavy sets of five, like Strength basics */
const heavyFives = (p: Program) => p.plan.flatMap((d) => d.slots).filter((s) => EX[s.ex]?.kind === 'weight' && s.reps[1] <= 5).length >= 3;
/** keeps at least three loaded lifts in a low rep range, which helps hold on to muscle in a calorie deficit */
const keepsHeavy = (p: Program) => new Set(p.plan.flatMap((d) => d.slots.filter((s) => EX[s.ex]?.kind === 'weight' && s.reps[0] <= 8).map((s) => s.ex))).size >= 3;

export interface Fit { score: number; reasons: string[]; cautions: string[] }

/** How well a plan suits a person's age, weight and goal, on top of their plan finder answers. */
export function personalFit(me: Profile, p: Program): Fit {
  const fit: Fit = { score: 0, reasons: [], cautions: [] };
  const band = bmiBand(me);
  const goal = effectiveGoal(me);

  // teenagers: 2 to 3 sessions a week on days that aren't back to back, built up with good coaching
  if (me.age < 18) {
    if (p.days >= 5) { fit.score -= 15 * (p.days - 4); fit.cautions.push(`${p.days} days a week is a lot at ${me.age}: 3 or 4, with rest days between, is the advice for teenagers`); }
    else { fit.score += 6; fit.reasons.push(`Leaves rest days between sessions, as advised at ${me.age}`); }
    if (heavyFives(p)) { fit.score -= 10; fit.cautions.push('Built on heavy sets of five: have a coach check your form first'); }
  }
  // from about 50: start with lighter sets of 10 to 15 and leave time to recover
  if (me.age >= 50) {
    if (heavyFives(p)) { fit.score -= 12; fit.cautions.push('Built on heavy sets of five; working up from sets of 10 to 15 is the usual advice from about 50'); }
    if (p.days >= 5) { fit.score -= 8 * (p.days - 4); fit.cautions.push('Five or more days a week leaves little time to recover'); }
    if (share(p, machineOrCable) >= 0.4) { fit.score += 6; fit.reasons.push('Machines are quick to learn and easy to start light on'); }
  }
  // a plan of bodyweight moves lifts all of someone's weight from the first rep
  if (band === 'obese' && share(p, onlyBodyweight) >= 0.5) {
    fit.score -= 15; fit.cautions.push('Mostly moves that lift your whole body weight; machines and dumbbells let you start lighter');
  }
  // no fat-loss plan for someone already underweight
  if (band === 'under' && p.aims?.[0] === 'lose') { fit.score -= 25; fit.cautions.push('Made for fat loss, which isn’t advised at your weight'); }
  // losing fat: keep the weights heavy so the body keeps its muscle
  if (goal === 'lose' && keepsHeavy(p)) { fit.score += 4; fit.reasons.push('Keeps the main lifts heavy, which helps you keep muscle while you lose fat'); }
  return fit;
}

/** The few things worth knowing for this person, from their age, BMI and goal. */
export function personalNotes(me: Profile, unit: WeightUnit): Note[] {
  const notes: Note[] = [];
  const band = bmiBand(me);
  const goal = effectiveGoal(me);
  const w = (kg: number) => `${nd(toUnitW(kg, unit), 1)} ${unit}`;
  const lowerSrc: SourceId[] = me.lowerBmi ? ['bmi'] : [];

  if (me.age < 18) {
    notes.push({ id: 'age', title: 'Two to four days, with rest days between', src: ['youth', 'youth2'],
      text: `At ${me.age}, the advice is to lift 2 or 3 times a week on days that aren’t back to back, then build up as your form gets solid. Someone checking your technique matters more than the weight on the bar.` });
  } else if (me.age >= 65) {
    notes.push({ id: 'age', title: 'Mix in balance work', src: ['who', 'older'],
      text: 'From 65, WHO advises activity that mixes balance and strength on 3 or more days a week, to help prevent falls. Lifting builds muscle at any age: start light and add weight slowly.' });
  } else if (me.age >= 50) {
    notes.push({ id: 'age', title: 'Start with 10 to 15 reps', src: ['older'],
      text: 'From about 50, sets of 10 to 15 controlled reps are the usual way in, working up to heavier sets of 6 to 12 as you get used to it. Strength training builds muscle and strength at any age.' });
  } else {
    notes.push({ id: 'age', title: 'Train each muscle about twice a week', src: ['who', 'freq'],
      text: 'WHO advises strength training for all the major muscles on 2 or more days a week. For building muscle, working each muscle twice a week tends to beat once.' });
  }

  const b = nd(bmiOf(me), 1);
  if (band === 'under') {
    notes.push({ id: 'bmi', title: `BMI ${b}: eat enough to grow`, src: [],
      text: 'That’s in the underweight range, so Forkbell won’t plan a calorie cut. Lifting, with enough food and protein, helps you put on healthy weight.' });
  } else if (band === 'healthy') {
    notes.push({ id: 'bmi', title: `BMI ${b}: ${BMI_BAND_LABEL[band]}`, src: lowerSrc,
      text: 'BMI can’t tell muscle from fat, so someone muscular can read high. Your waist size and how your clothes fit are worth watching too.' });
  } else if (isUnder18(me.age) && noCut(me)) {
    // under 18 and under a BMI of 30: no cut (calc.ts); growing taller at the same weight brings BMI down
    notes.push({ id: 'bmi', title: `BMI ${b}: ${BMI_BAND_LABEL[band]}`, src: ['who', ...lowerSrc],
      text: `Under 18, Forkbell plans a calorie cut only at a BMI of ${TEEN_CUT_BMI} or more. You are still growing, so eating what you burn while you train brings your BMI down as you get taller. About an hour of activity a day is the advice for teenagers: sport, cycling or brisk walking all count.` });
  } else {
    notes.push({ id: 'bmi', title: `BMI ${b}: ${BMI_BAND_LABEL[band]}`, src: ['cut', 'activity', ...lowerSrc],
      text: 'The best-supported way to lose fat is lifting plus a small calorie deficit: the lifting keeps your muscle while the fat goes. Brisk walking or cycling helps too: 150 to 250 minutes a week, and more than 250 helps more.' });
  }
  if (band === 'obese') {
    notes.push({ id: 'joints', title: 'Go easy on your joints', src: [],
      text: 'If your knees or back ache, pick cycling, swimming or the cross-trainer over running and jumping. Machines and dumbbells let you start light.' });
  }

  if (goal === 'lose' && isUnder18(me.age)) {
    notes.push({ id: 'goal', title: 'A gentle cut, with a doctor’s help', src: ['protein'],
      text: `Under 18 the cut is gentle: about 10% under what you burn, which is about ${w(Math.abs(weeklyChangeKg(me, targetsFor(me).kcal)))} a week for you. Keep lifting and hit your protein target. A doctor can check your health and help you plan, so tell them you are losing weight.` });
  } else if (goal === 'lose') {
    notes.push({ id: 'goal', title: 'Lose slowly and keep lifting heavy', src: ['rate', 'protein'],
      text: `Aim to lose about 0.5 to 1% of your weight a week, which is ${w(me.weightKg * 0.005)} to ${w(me.weightKg * 0.01)} for you. Keep the weights heavy and hit your protein target: about 1.6 g per kg a day is enough for most people.` });
  } else if (goal === 'gain') {
    notes.push({ id: 'goal', title: 'Ten or more hard sets per muscle a week', src: ['volume', 'load'],
      text: 'More weekly sets build more muscle; about 10 or more per muscle is a good target. Heavy and moderate weights both build muscle when sets end a rep or two short of failure, and heavy sets build the most strength.' });
  } else {
    notes.push({ id: 'goal', title: 'Full body or split: both work', src: ['split'],
      text: 'A 2024 review of 14 studies found split and full-body plans build the same muscle and strength when the weekly sets match. Pick the one you will keep doing.' });
  }
  return notes;
}
