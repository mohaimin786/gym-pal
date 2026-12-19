/*
  Forkbell's charts, drawn as SVG at their real pixel width (so 11px text stays 11px on a phone).
  Dataviz rules: bars at most 24px wide with a 4px rounded end and a square base; a 2px line; dots 8px with a
  2px surface ring; hairline solid grid; the target as a dashed reference line ending in its name and number;
  a hover and focus readout; every value also in a table.
*/
import { useState } from 'react';
import { useWidth } from './ui';
import { addDays, dayMonth, shortDay, weekdayLetter, fromKey, daysBetween } from '../lib/dates';
import { liftW, oneRmW, n0, nd, toUnitW, type WeightUnit } from '../lib/format';
import { weekdayOf } from '../lib/body';
import type { LiftPoint } from '../lib/history';

const niceStep = (span: number, target = 4) => {
  const raw = span / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
};

/** a bar with a rounded top and a square base */
const barPath = (x: number, y: number, w: number, h: number, r = 4) => {
  const rr = Math.min(r, h, w / 2);
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
};

/* ---------- calories by day, against the target ---------- */
export function CalorieBars({ days, target, today }: { days: { date: string; kcal: number; logged: boolean }[]; target: number; today: string }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const H = 220;
  const m = { l: 44, r: 84, t: 14, b: 28 };
  const W = Math.max(width, 280);
  const pw = W - m.l - m.r;
  const ph = H - m.t - m.b;
  const top = Math.max(target * 1.2, ...days.map((d) => d.kcal * 1.08), 1000);
  const step = niceStep(top, 4);
  const yMax = Math.ceil(top / step) * step;
  const y = (v: number) => m.t + ph - (v / yMax) * ph;
  const band = pw / days.length;
  const bw = Math.min(24, band * 0.62);
  const ticks = Array.from({ length: Math.floor(yMax / step) + 1 }, (_, i) => i * step);
  const h = hover != null ? days[hover] : null;
  const diff = h ? Math.round(h.kcal - target) : 0;

  return (
    <div className="chart" ref={ref}>
      {width > 0 && (
        <svg width={W} height={H} role="img" aria-label={`Calories for the last ${days.length} days against a ${n0(target)} kcal target`}>
          {ticks.map((t) => (
            <g key={t}>
              <line className="grid-line" x1={m.l} x2={m.l + pw} y1={y(t)} y2={y(t)} />
              <text className="axis-text" x={m.l - 8} y={y(t) + 4} textAnchor="end">{t >= 10000 ? `${t / 1000}K` : n0(t)}</text>
            </g>
          ))}
          {days.map((d, i) => {
            const x = m.l + i * band + (band - bw) / 2;
            const bh = Math.max(0, m.t + ph - y(d.kcal));
            return d.kcal > 0 ? (
              <path key={d.date} className={`bar${d.date === today ? ' is-today' : ''}${hover === i ? ' is-hover' : ''}`} d={barPath(x, y(d.kcal), bw, bh)} />
            ) : null;
          })}
          <line className="ref" x1={m.l} x2={m.l + pw} y1={y(target)} y2={y(target)} />
          <text className="ref-text" x={m.l + pw + 8} y={y(target) - 2}>Target</text>
          <text className="axis-text" x={m.l + pw + 8} y={y(target) + 12}>{n0(target)} kcal</text>
          {days.map((d, i) => (
            <text key={d.date} className="axis-text" x={m.l + i * band + band / 2} y={H - 8} textAnchor="middle" style={d.date === today ? { fontWeight: 600, fill: 'var(--ink)' } : undefined}>
              {weekdayLetter(d.date)}
            </text>
          ))}
          {days.map((d, i) => (
            <rect
              key={d.date}
              className="hit"
              x={m.l + i * band}
              y={m.t}
              width={band}
              height={ph}
              tabIndex={0}
              aria-label={`${shortDay(d.date)}: ${d.logged ? `${n0(d.kcal)} kcal` : 'nothing logged'}`}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
            />
          ))}
        </svg>
      )}
      {h && hover != null && (
        <div className="tip" style={{ left: m.l + hover * band + band / 2, top: h.kcal > 0 ? y(h.kcal) : y(0) }}>
          <b>{h.logged ? `${n0(h.kcal)} kcal` : 'Nothing logged'}</b>
          <span className="muted">{shortDay(h.date)}</span>
          {h.logged && <div className="k">{diff === 0 ? 'On target' : diff < 0 ? `${n0(-diff)} under target` : `${n0(diff)} over target`}</div>}
        </div>
      )}
      <details className="more">
        <summary>Show as a table</summary>
        <table className="table" style={{ marginTop: 8 }}>
          <thead><tr><th>Day</th><th className="r">Calories</th><th className="r">Against target</th></tr></thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.date}>
                <td>{shortDay(d.date)}</td>
                <td className="r">{d.logged ? `${n0(d.kcal)} kcal` : '–'}</td>
                <td className="r">{d.logged ? (d.kcal - target > 0 ? `+${n0(d.kcal - target)}` : n0(d.kcal - target)) : '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

/* ---------- body weight: daily dots and the 7-day average ---------- */
export function WeightChart({ points, unit, from, to }: { points: { date: string; kg: number; avg: number }[]; unit: WeightUnit; from: string; to: string }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const H = 240;
  const m = { l: 44, r: 70, t: 14, b: 28 };
  const W = Math.max(width, 280);
  const pw = W - m.l - m.r;
  const ph = H - m.t - m.b;
  const vals = points.flatMap((p) => [toUnitW(p.kg, unit), toUnitW(p.avg, unit)]);
  const lo0 = Math.min(...vals);
  const hi0 = Math.max(...vals);
  const pad = Math.max(0.5, (hi0 - lo0) * 0.15);
  const step = niceStep(hi0 - lo0 + pad * 2, 4);
  const lo = Math.floor((lo0 - pad) / step) * step;
  const hi = Math.ceil((hi0 + pad) / step) * step;
  const span = daysBetween(from, to);
  // a single day sits in the middle
  const x = (date: string) => (span <= 0 ? m.l + pw / 2 : m.l + (daysBetween(from, date) / span) * pw);
  const y = (v: number) => m.t + ph - ((v - lo) / (hi - lo)) * ph;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + 1e-9; v += step) ticks.push(Math.round(v * 100) / 100);
  const avgPath = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)},${y(toUnitW(p.avg, unit)).toFixed(1)}`).join('');
  const last = points[points.length - 1];
  const hp = hover != null ? points[hover] : null;
  const xTicks = span > 0 ? [from, to] : [from];

  const nearest = (px: number) => {
    let best = 0;
    let bd = Infinity;
    points.forEach((p, i) => {
      const d = Math.abs(x(p.date) - px);
      if (d < bd) { bd = d; best = i; }
    });
    return best;
  };

  return (
    <div className="chart" ref={ref}>
      {width > 0 && points.length > 0 && (
        <svg
          width={W}
          height={H}
          role="img"
          aria-label={`Body weight from ${dayMonth(from)} to ${dayMonth(to)}: ${points.length} ${points.length === 1 ? 'weigh-in' : 'weigh-ins'}, 7-day average now ${nd(toUnitW(last.avg, unit), 1)} ${unit}`}
          onPointerMove={(e) => {
            const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
            setHover(nearest(e.clientX - r.left));
          }}
          onPointerLeave={() => setHover(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line className="grid-line" x1={m.l} x2={m.l + pw} y1={y(t)} y2={y(t)} />
              <text className="axis-text" x={m.l - 8} y={y(t) + 4} textAnchor="end">{nd(t, 1)}</text>
            </g>
          ))}
          {xTicks.map((d, i) => (
            <text key={d} className="axis-text" x={x(d)} y={H - 8} textAnchor={span <= 0 ? 'middle' : i ? 'end' : 'start'}>{dayMonth(d)}</text>
          ))}
          {hp && <line className="cross" x1={x(hp.date)} x2={x(hp.date)} y1={m.t} y2={m.t + ph} />}
          <path className="avg" d={avgPath} />
          {points.map((p) => (
            <circle key={p.date} className="dot" cx={x(p.date)} cy={y(toUnitW(p.kg, unit))} r={4} />
          ))}
          <circle className="end-dot" cx={x(last.date)} cy={y(toUnitW(last.avg, unit))} r={4.5} />
          <text className="ref-text" x={x(last.date) + 10} y={y(toUnitW(last.avg, unit)) + 4}>{nd(toUnitW(last.avg, unit), 1)} {unit}</text>
          <rect x={m.l} y={m.t} width={pw} height={ph} fill="transparent" />
        </svg>
      )}
      {hp && (
        <div className="tip" style={{ left: x(hp.date), top: Math.min(y(toUnitW(hp.kg, unit)), y(toUnitW(hp.avg, unit))) }}>
          <span className="muted">{shortDay(hp.date)}</span>
          <b>{nd(toUnitW(hp.kg, unit), 1)} {unit}</b>
          <div className="k"><i className="o" />Weigh-in</div>
          <div className="k" style={{ marginTop: 2 }}><i />{nd(toUnitW(hp.avg, unit), 1)} {unit}, 7-day average</div>
        </div>
      )}
      <div className="legend" style={{ marginTop: 8 }}>
        <span><i className="dot" />Weigh-in</span>
        <span><i className="line" />7-day average</span>
      </div>
      <details className="more">
        <summary>Show as a table</summary>
        <table className="table" style={{ marginTop: 8 }}>
          <thead><tr><th>Day</th><th className="r">Weigh-in</th><th className="r">7-day average</th></tr></thead>
          <tbody>
            {[...points].reverse().map((p) => (
              <tr key={p.date}>
                <td>{fromKey(p.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</td>
                <td className="r">{nd(toUnitW(p.kg, unit), 1)} {unit}</td>
                <td className="r">{nd(toUnitW(p.avg, unit), 1)} {unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

/* ---------- one lift: the estimated one-rep max of the best set on each day it was done ---------- */
export function LiftChart({ points, unit, name }: { points: LiftPoint[]; unit: WeightUnit; name: string }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const H = 220;
  const m = { l: 44, r: 76, t: 14, b: 28 };
  const W = Math.max(width, 280);
  const pw = W - m.l - m.r;
  const ph = H - m.t - m.b;
  const vals = points.map((p) => toUnitW(p.e1rm, unit));
  const lo0 = Math.min(...vals);
  const hi0 = Math.max(...vals);
  const pad = Math.max(unit === 'kg' ? 2.5 : 5, (hi0 - lo0) * 0.15);
  const step = niceStep(hi0 - lo0 + pad * 2, 4);
  const lo = Math.max(0, Math.floor((lo0 - pad) / step) * step);
  const hi = Math.ceil((hi0 + pad) / step) * step;
  const from = points[0]?.date ?? '';
  const to = points[points.length - 1]?.date ?? '';
  const span = daysBetween(from, to);
  const x = (date: string) => (span <= 0 ? m.l + pw / 2 : m.l + (daysBetween(from, date) / span) * pw);
  const y = (v: number) => m.t + ph - ((v - lo) / (hi - lo)) * ph;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + 1e-9; v += step) ticks.push(Math.round(v * 100) / 100);
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)},${y(toUnitW(p.e1rm, unit)).toFixed(1)}`).join('');
  const last = points[points.length - 1];
  const hp = hover != null ? points[hover] : null;
  const set = (p: LiftPoint) => `${liftW(p.w, unit)} ${unit} × ${p.r}`;

  const nearest = (px: number) => {
    let best = 0;
    let bd = Infinity;
    points.forEach((p, i) => {
      const d = Math.abs(x(p.date) - px);
      if (d < bd) { bd = d; best = i; }
    });
    return best;
  };

  return (
    <div className="chart" ref={ref}>
      {width > 0 && last && (
        <svg
          width={W}
          height={H}
          role="img"
          aria-label={`${name}, estimated one-rep max on ${points.length} days from ${dayMonth(from)} to ${dayMonth(to)}, now ${oneRmW(last.e1rm, unit)} ${unit}`}
          onPointerMove={(e) => {
            const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
            setHover(nearest(e.clientX - r.left));
          }}
          onPointerLeave={() => setHover(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line className="grid-line" x1={m.l} x2={m.l + pw} y1={y(t)} y2={y(t)} />
              <text className="axis-text" x={m.l - 8} y={y(t) + 4} textAnchor="end">{nd(t, 1)}</text>
            </g>
          ))}
          {(span > 0 ? [from, to] : [from]).map((d, i) => (
            <text key={d} className="axis-text" x={x(d)} y={H - 8} textAnchor={span <= 0 ? 'middle' : i ? 'end' : 'start'}>{dayMonth(d)}</text>
          ))}
          {hp && <line className="cross" x1={x(hp.date)} x2={x(hp.date)} y1={m.t} y2={m.t + ph} />}
          <path className="avg" d={line} />
          {points.map((p) => (
            <circle key={p.date} className="pt" cx={x(p.date)} cy={y(toUnitW(p.e1rm, unit))} r={4} />
          ))}
          <text className="ref-text" x={x(last.date) + 10} y={y(toUnitW(last.e1rm, unit)) + 4}>{oneRmW(last.e1rm, unit)} {unit}</text>
          <rect x={m.l} y={m.t} width={pw} height={ph} fill="transparent" />
        </svg>
      )}
      {hp && (
        <div className="tip" style={{ left: x(hp.date), top: y(toUnitW(hp.e1rm, unit)) }}>
          <span className="muted">{shortDay(hp.date)}</span>
          <b>{oneRmW(hp.e1rm, unit)} {unit}</b>
          <div className="k"><i />Estimated one-rep max</div>
          <div className="k" style={{ marginTop: 2 }}>Best set {set(hp)}</div>
        </div>
      )}
      <details className="more">
        <summary>Show as a table</summary>
        <table className="table" style={{ marginTop: 8 }}>
          <thead><tr><th>Day</th><th className="r">Best set</th><th className="r">Estimated one-rep max</th></tr></thead>
          <tbody>
            {[...points].reverse().map((p) => (
              <tr key={p.date}>
                <td>{fromKey(p.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</td>
                <td className="r">{set(p)}</td>
                <td className="r">{oneRmW(p.e1rm, unit)} {unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

/* ---------- training calendar: a column for each week, Monday at the top ---------- */
type CalDay = { sets: number; names: string[] };
const monthOf = (k: string) => fromKey(k).toLocaleDateString('en-GB', { month: 'short' });

export function TrainCalendar({ trained, logged, today }: { trained: Map<string, CalDay>; logged: Set<string>; today: string }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<string | null>(null);
  const C = 14;
  const G = 4;
  const S = C + G;
  const LW = 30;
  const TOP = 18;
  const weeks = Math.max(8, Math.min(53, Math.floor((Math.max(width, 260) - LW + G) / S)));
  const monday = addDays(today, -weekdayOf(today));
  const start = addDays(monday, -7 * (weeks - 1));
  const W = LW + weeks * S - G;
  const H = TOP + 7 * S - G;
  const cols = Array.from({ length: weeks }, (_, w) => addDays(start, w * 7));
  // a month's name over the first week that starts in it (and over the first column, unless that crowds the next)
  const months = cols.map((c, w) => (w === 0 || monthOf(c) !== monthOf(cols[w - 1]) ? w : -1)).filter((w) => w >= 0);
  if (months.length > 1 && months[1] < 3) months.shift();
  const state = (d: string) => (trained.has(d) ? 'on' : logged.has(d) ? 'log' : 'off');
  const pos = (d: string) => {
    const i = daysBetween(start, d);
    return { x: LW + Math.floor(i / 7) * S, y: TOP + (i % 7) * S };
  };
  const hp = hover ? pos(hover) : null;
  const sessionsIn = cols.filter((c) => c <= today).length;
  const trainedDays = [...trained.keys()].filter((d) => d >= start && d <= today).length;

  return (
    <div className="chart tcal" ref={ref}>
      {width > 0 && (
        <svg width={W} height={H} role="img" aria-label={`Training calendar, the last ${sessionsIn} weeks: ${trainedDays} days with a workout`} onPointerLeave={() => setHover(null)}>
          {months.map((w) => (
            <text key={w} className="axis-text" x={LW + w * S} y={11}>{monthOf(cols[w])}</text>
          ))}
          {[0, 2, 4].map((r) => (
            <text key={r} className="axis-text" x={0} y={TOP + r * S + C - 3}>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][r]}</text>
          ))}
          {cols.flatMap((c) => Array.from({ length: 7 }, (_, r) => addDays(c, r))).filter((d) => d <= today).map((d) => {
            const p = pos(d);
            return (
              <rect
                key={d}
                className={`cal-${state(d)}${d === today ? ' cal-today' : ''}`}
                x={p.x}
                y={p.y}
                width={C}
                height={C}
                rx={3}
                onPointerEnter={() => setHover(d)}
              />
            );
          })}
        </svg>
      )}
      {hover && hp && (
        <div className="tip" style={{ left: hp.x + C / 2, top: hp.y }}>
          <span className="muted">{shortDay(hover)}</span>
          {trained.has(hover) ? (
            <>
              <b>{trained.get(hover)!.names.join(', ')}</b>
              <div className="k">{trained.get(hover)!.sets} sets done</div>
            </>
          ) : (
            <b>{logged.has(hover) ? 'Logged, no workout' : 'Nothing logged'}</b>
          )}
        </div>
      )}
      <div className="legend" style={{ marginTop: 10 }}>
        <span><i className="sq sq--on" />Workout</span>
        <span><i className="sq sq--log" />Logged food or other things</span>
        <span><i className="sq sq--off" />Nothing logged</span>
      </div>
      <details className="more">
        <summary>Show as a table</summary>
        <table className="table" style={{ marginTop: 8 }}>
          <thead><tr><th>Week starting</th><th className="r">Workouts</th><th className="r">Sets</th></tr></thead>
          <tbody>
            {[...cols].reverse().map((c) => {
              const days = Array.from({ length: 7 }, (_, r) => trained.get(addDays(c, r))).filter((x): x is CalDay => !!x);
              return (
                <tr key={c}>
                  <td>{fromKey(c).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td className="r">{days.reduce((n, x) => n + x.names.length, 0)}</td>
                  <td className="r">{days.reduce((n, x) => n + x.sets, 0)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </details>
    </div>
  );
}
