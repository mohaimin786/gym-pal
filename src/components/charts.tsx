/*
  Gym Pal's two charts, drawn as SVG at their real pixel width (so 11px text stays 11px on a phone).
  Dataviz rules: bars at most 24px wide with a 4px rounded end and a square base; a 2px line; dots 8px with a
  2px surface ring; hairline solid grid; the target as a dashed reference line ending in its name and number;
  a hover and focus readout; every value also in a table.
*/
import { useState } from 'react';
import { useWidth } from './ui';
import { dayMonth, shortDay, weekdayLetter, fromKey, daysBetween } from '../lib/dates';
import { n0, nd, toUnitW, type WeightUnit } from '../lib/format';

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
  const span = Math.max(1, daysBetween(from, to));
  const x = (date: string) => m.l + (daysBetween(from, date) / span) * pw;
  const y = (v: number) => m.t + ph - ((v - lo) / (hi - lo)) * ph;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + 1e-9; v += step) ticks.push(Math.round(v * 100) / 100);
  const avgPath = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)},${y(toUnitW(p.avg, unit)).toFixed(1)}`).join('');
  const last = points[points.length - 1];
  const hp = hover != null ? points[hover] : null;
  const xTicks = [from, to];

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
          aria-label={`Body weight from ${dayMonth(from)} to ${dayMonth(to)}: ${points.length} weigh-ins, 7-day average now ${nd(toUnitW(last.avg, unit), 1)} ${unit}`}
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
            <text key={d} className="axis-text" x={x(d)} y={H - 8} textAnchor={i ? 'end' : 'start'}>{dayMonth(d)}</text>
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
