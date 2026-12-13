/** Body measurements: the parts, how to measure each one, and the numbers worth knowing about them. */
import type { HeightUnit } from './format';
import { CM_PER_IN, nd } from './format';
import type { Measure } from './store';

export interface Part { id: string; label: string; how: string }

/** in the order people usually measure, top to bottom */
export const MEASURE_PARTS: Part[] = [
  { id: 'neck', label: 'Neck', how: 'Just below the voice box, tape level all round.' },
  { id: 'chest', label: 'Chest', how: 'Around the fullest part, arms down, after breathing out.' },
  { id: 'arm', label: 'Upper arm', how: 'Around the biggest part, arm bent and flexed.' },
  { id: 'waist', label: 'Waist', how: 'At your belly button, standing tall, after breathing out normally.' },
  { id: 'hips', label: 'Hips', how: 'Around the widest part of your bottom, feet together.' },
  { id: 'thigh', label: 'Thigh', how: 'Around the widest part, standing with your weight on both legs.' },
];
export const PART_NAME: Record<string, string> = Object.fromEntries(MEASURE_PARTS.map((p) => [p.id, p.label]));

/** measurements follow the height unit: cm, or inches with feet */
export const lengthUnit = (u: HeightUnit) => (u === 'cm' ? 'cm' : 'in');
export const toUnitL = (cm: number, u: HeightUnit) => (u === 'cm' ? cm : cm / CM_PER_IN);
export const fromUnitL = (v: number, u: HeightUnit) => (u === 'cm' ? v : v * CM_PER_IN);
export const lengthText = (cm: number, u: HeightUnit) => `${nd(toUnitL(cm, u), 1)} ${lengthUnit(u)}`;

/** each part's measurements, oldest first */
export function byPart(measures: Measure[]): Record<string, Measure[]> {
  const out: Record<string, Measure[]> = {};
  for (const m of measures) (out[m.part] ??= []).push(m);
  return out;
}

/** NICE guideline NG246: keep your waist to less than half your height; 0.5 to 0.59 means increased health risks,
    0.6 or more further increased. For adults. */
export function waistToHeight(waistCm: number, heightCm: number) {
  const r = waistCm / heightCm;
  return { r, band: r < 0.5 ? 'under' : r < 0.6 ? 'raised' : 'high' } as const;
}
export const WAIST_SOURCE = 'https://www.nice.org.uk/guidance/NG246/chapter/Identifying-and-assessing-overweight-obesity-and-central-adiposity';
