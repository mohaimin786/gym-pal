/** Numbers, durations and units as Forkbell prints them. */
export const KG_PER_LB = 0.45359237;
export const CM_PER_IN = 2.54;

export type WeightUnit = 'kg' | 'lb';
export type HeightUnit = 'cm' | 'ft';

export const n0 = (x: number) => Math.round(x).toLocaleString('en-GB');

/** at most `d` decimals, trailing zeros dropped */
export const nd = (x: number, d = 1) => {
  const f = 10 ** d;
  return (Math.round(x * f) / f).toLocaleString('en-GB', { maximumFractionDigits: d });
};

export const toUnitW = (kg: number, u: WeightUnit) => (u === 'kg' ? kg : kg / KG_PER_LB);
export const fromUnitW = (v: number, u: WeightUnit) => (u === 'kg' ? v : v * KG_PER_LB);

/** a lifted weight in the user's unit: 62.5 kg, 137.5 lb */
export const liftW = (kg: number, u: WeightUnit) => nd(toUnitW(kg, u), 2);
/** an estimated one-rep max: an estimate, so one decimal is plenty: 186.7 kg */
export const oneRmW = (kg: number, u: WeightUnit) => nd(toUnitW(kg, u), 1);
/** a body weight: 81.4 kg, 179.5 lb */
export const bodyW = (kg: number, u: WeightUnit) => nd(toUnitW(kg, u), 1);

/** the smallest jump the user can load: 2.5 kg or 5 lb */
export const plateStep = (u: WeightUnit) => (u === 'kg' ? 2.5 : 5 * KG_PER_LB);

export function heightText(cm: number, u: HeightUnit) {
  if (u === 'cm') return `${Math.round(cm)} cm`;
  const inches = Math.round(cm / CM_PER_IN);
  return `${Math.floor(inches / 12)} ft ${inches % 12} in`;
}

/** "1:12" */
export function clock(totalSec: number) {
  const s = Math.max(0, Math.round(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
}

/** "54 min", "1 h 05 min" */
export function minutes(ms: number) {
  const m = Math.max(1, Math.round(ms / 60000));
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
}

/** "7 h 20 min" from minutes */
export const sleepText = (min: number) => `${Math.floor(min / 60)} h ${String(Math.round(min % 60)).padStart(2, '0')} min`;

export const litres = (ml: number) => `${nd(ml / 1000, 1)} litres`;

/** reads "62,5" and "62.5" alike; empty or junk gives null */
export function parseNum(s: string): number | null {
  const t = s.replace(',', '.').trim();
  if (!t) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

export const plural = (n: number, one: string, many = one + 's') => `${n0(n)} ${n === 1 ? one : many}`;
