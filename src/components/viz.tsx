/*
  Small data pictures used inside cards: a calorie ring, macro bars, a week strip, 7-day mini bars and a weight
  sparkline. Colours come from CSS tokens (--p protein, --c carbs, --f fat), validated for colour-blind separation.
  Each one carries its numbers as text too, so nothing is told by colour alone.
*/
import type { ReactNode } from 'react';
import { weekdayLetter, shortDay } from '../lib/dates';
import { n0 } from '../lib/format';

/** A radial meter: how much of a daily target is used. */
export function Ring({ value, max, size = 148, stroke = 12, over, label, children }: {
  value: number; max: number; size?: number; stroke?: number; over?: boolean; label: string; children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const k = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <div className={`ring${over ? ' ring--over' : ''}`} style={{ width: size, height: size }} role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={Math.round(max)} aria-valuenow={Math.round(value)}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
        <circle className="ring__track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} />
        {k > 0 && (
          <circle
            className="ring__fill"
            cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke}
            strokeDasharray={len} strokeDashoffset={len * (1 - k)}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
      </svg>
      <div className="ring__center">{children}</div>
    </div>
  );
}

export type MacroKey = 'p' | 'c' | 'f';
export const MACRO_NAME: Record<MacroKey, string> = { p: 'Protein', c: 'Carbs', f: 'Fat' };

/** Protein, carbs and fat against their targets, each in its own colour. */
export function MacroBars({ eaten, target, compact }: { eaten: Record<MacroKey, number>; target: Record<MacroKey, number>; compact?: boolean }) {
  return (
    <div className={`mbars${compact ? ' mbars--compact' : ''}`}>
      {(['p', 'c', 'f'] as const).map((k) => {
        const v = eaten[k];
        const t = target[k];
        const pct = t > 0 ? Math.min(1, v / t) : 0;
        return (
          <div key={k} className={`mbar mbar--${k}`}>
            <div className="mbar__top">
              <span className="mbar__name"><i aria-hidden="true" />{MACRO_NAME[k]}</span>
              <span className="mbar__val num"><b>{n0(v)}</b> / {n0(t)} g</span>
            </div>
            <div className="mbar__track" role="meter" aria-label={`${MACRO_NAME[k]} eaten`} aria-valuemin={0} aria-valuemax={Math.round(t)} aria-valuenow={Math.round(v)}>
              <span style={{ ['--k' as string]: pct }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** The last seven days: a filled dot for a training day, a soft dot for a day with anything logged. */
export function WeekStrip({ days, today }: { days: { date: string; trained: boolean; logged: boolean }[]; today: string }) {
  return (
    <ol className="week" aria-label="The last 7 days">
      {days.map((d) => {
        const state = d.trained ? 'Trained' : d.logged ? 'Logged' : 'Nothing logged';
        return (
          <li key={d.date} className={`week__d${d.trained ? ' is-train' : d.logged ? ' is-log' : ''}${d.date === today ? ' is-today' : ''}`} title={`${shortDay(d.date)}: ${state}`}>
            <span className="week__l" aria-hidden="true">{weekdayLetter(d.date)}</span>
            <span className="week__dot" aria-hidden="true" />
            <span className="sr-only">{shortDay(d.date)}: {state}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Seven small bars for one measure (sleep, steps); days without a value show an empty slot. */
export function MiniBars({ days, format, label, today }: { days: { date: string; v?: number }[]; format: (v: number) => string; label: string; today: string }) {
  const max = Math.max(1, ...days.map((d) => d.v ?? 0));
  const W = 7 * 14 + 6 * 6;
  const H = 34;
  return (
    <svg className="minibars" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      {days.map((d, i) => {
        const x = i * 20;
        if (!d.v) return <rect key={d.date} x={x} y={H - 3} width={14} height={3} rx={1.5} className="minibars__none"><title>{`${shortDay(d.date)}: not logged`}</title></rect>;
        const h = Math.max(4, (d.v / max) * H);
        const r = Math.min(4, h / 2);
        const y = H - h;
        return (
          <path key={d.date} className={`minibars__bar${d.date === today ? ' is-today' : ''}`} d={`M${x},${H}V${y + r}Q${x},${y} ${x + r},${y}H${x + 14 - r}Q${x + 14},${y} ${x + 14},${y + r}V${H}Z`}>
            <title>{`${shortDay(d.date)}: ${format(d.v)}`}</title>
          </path>
        );
      })}
    </svg>
  );
}

/** Body weight over time: a 2px line through the 7-day averages, the latest one marked. */
export function Sparkline({ points, label, wide }: { points: { date: string; v: number }[]; label: string; wide?: boolean }) {
  if (points.length < 2) return null;
  // wide: a bigger line with a soft fill under it, which shrinks to fit a narrow card
  const W = wide ? 220 : 132;
  const H = wide ? 64 : 40;
  const pad = 5;
  const vs = points.map((p) => p.v);
  const lo = Math.min(...vs);
  const hi = Math.max(...vs);
  const span = Math.max(hi - lo, 0.6);
  const bottom = (lo + hi) / 2 - span / 2;
  const x = (i: number) => pad + (i / (points.length - 1)) * (W - pad * 2);
  const y = (v: number) => pad + (H - pad * 2) * (1 - (v - bottom) / span);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join('');
  const last = points[points.length - 1];
  return (
    <svg className={`spark${wide ? ' spark--wide' : ''}`} width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      {wide && <path d={`${d}L${x(points.length - 1).toFixed(1)},${H}L${x(0).toFixed(1)},${H}Z`} className="spark__area" />}
      <path d={d} className="spark__line" />
      <circle cx={x(points.length - 1)} cy={y(last.v)} r={4} className="spark__dot" />
    </svg>
  );
}
