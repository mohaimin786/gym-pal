/*
  "Your own goal" on My numbers: a goal weight with a pace, or calories the user types in.
  Either way it forecasts body weight with calc.ts's day-by-day model and can replace the standard targets.
*/
import { useState } from 'react';
import { Icon, NumField, Segmented, toast, useWidth } from './ui';
import { useStore } from '../lib/store';
import {
  KCAL_PER_KG, PACES, TEEN_CUT_BMI, bmiOf, calorieFloor, cutShare, forecast, goalDir, healthyTopKg, isUnder18, kcalForPace,
  macroKcal, macrosFor, noCut, paceKg, tdee, teenCutKg, type PaceId, type Profile, type Targets,
} from '../lib/calc';
import { bodyW, fromUnitW, n0, nd, toUnitW, type WeightUnit } from '../lib/format';
import { addDays, dayKey, fromKey } from '../lib/dates';
import type { Goal } from '../data/recipes';

type Mode = 'weight' | 'kcal';

/** three years: a goal further out than that is not a plan */
const HORIZON = 3 * 365;
const KG_STEP = 0.05;

const dateText = (k: string, year = true) =>
  fromKey(k).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(year ? { year: 'numeric' as const } : {}) });

/** the lowest goal weight Forkbell plans a cut to: a BMI of 18.5 at the user's height */
const lowestGoalKg = (heightCm: number) => 18.5 * (heightCm / 100) ** 2;

const signed = (x: number, d = 1) => `${x < 0 ? '−' : x > 0 ? '+' : ''}${nd(Math.abs(x), d)}`;

/** "3 weeks", "5 months", "2 years" */
function weeksText(days: number) {
  const w = Math.max(1, Math.round(days / 7));
  if (w < 9) return `${w} week${w === 1 ? '' : 's'}`;
  const m = Math.round(days / 30.4);
  if (m < 24) return `${m} months`;
  return `${nd(days / 365, 1)} years`;
}

/** Up to three evenly spaced check-ins before the goal: weekly for short plans, then every 2 or 4 weeks, then every 3 months. */
function checkpoints(totalDays: number) {
  const step = totalDays <= 35 ? 7 : totalDays <= 84 ? 14 : totalDays <= 365 ? 28 : 91;
  const out: number[] = [];
  for (let d = step; d < totalDays - 3 && out.length < 3; d += step) out.push(d);
  return out;
}

export function GoalPlanner({ profile, unit, current }: { profile: Profile; unit: WeightUnit; current: Targets }) {
  const goalWeight = useStore((s) => s.goalWeight);
  const custom = useStore((s) => s.custom);
  const setWeightGoal = useStore((s) => s.setWeightGoal);
  const setCustom = useStore((s) => s.setCustom);
  const setProfile = useStore((s) => s.setProfile);
  const [mode, setMode] = useState<Mode>(custom ? 'kcal' : 'weight');
  const inUse = mode === 'weight' ? !!goalWeight : !!custom;

  return (
    <section className="card planner" aria-labelledby="planner-title">
      <div className="card__head">
        <span className="ico ico--ochre"><Icon name="flag" /></span>
        <div className="grow">
          <h2 id="planner-title">Your own goal</h2>
          <div className="label">Set a goal weight and a pace, or type your own calories. Forkbell works out where your weight goes.</div>
        </div>
        {(goalWeight || custom) && <span className="pill pill--good"><Icon name="check" size="sm" />{goalWeight ? 'Goal weight in use' : 'Your numbers in use'}</span>}
      </div>
      <Segmented
        value={mode}
        onChange={setMode}
        label="How to set your goal"
        options={[{ id: 'weight', label: 'Goal weight' }, { id: 'kcal', label: 'My own calories' }]}
      />
      {mode === 'weight' ? (
        <WeightMode profile={profile} unit={unit} inUse={inUse} saved={goalWeight}
          onUse={(kg, pace, dir) => {
            setWeightGoal({ kg, pace, fromKg: profile.weightKg, since: dayKey() });
            setProfile({ ...profile, goal: dir < 0 ? 'lose' : 'gain' });
            toast('Goal saved. Your daily targets now follow it.');
          }}
          onStop={() => { setWeightGoal(null); toast('Back to the standard numbers'); }}
        />
      ) : (
        <KcalMode profile={profile} unit={unit} current={current} inUse={inUse} saved={custom}
          onUse={(t, goal) => {
            setCustom(t);
            setProfile({ ...profile, goal });
            toast('Saved. The food diary now counts against your numbers.');
          }}
          onStop={() => { setCustom(null); toast('Back to the standard numbers'); }}
        />
      )}
    </section>
  );
}

/* ---------- a goal weight and a pace ---------- */

function WeightMode({ profile, unit, inUse, saved, onUse, onStop }: {
  profile: Profile; unit: WeightUnit; inUse: boolean; saved: { kg: number; pace: number } | null;
  onUse: (kg: number, pace: number, dir: -1 | 1) => void; onStop: () => void;
}) {
  const nowKg = profile.weightKg;
  const today = dayKey();
  const suggest = profile.goal === 'gain' || noCut(profile) ? nowKg * 1.05 : nowKg * 0.93;
  const [goalIn, setGoalIn] = useState<number | null>(() => Math.round(toUnitW(saved?.kg ?? suggest, unit) * 2) / 2);
  const [pace, setPace] = useState<PaceId>(() => {
    if (!saved) return 'steady';
    const list = PACES[saved.kg < nowKg ? 'lose' : 'gain'];
    return list.reduce((a, b) => (Math.abs(paceKg(nowKg, b.pct) - saved.pace) < Math.abs(paceKg(nowKg, a.pct) - saved.pace) ? b : a)).id;
  });

  const goalKg = goalIn == null ? null : fromUnitW(goalIn, unit);
  const valid = goalKg != null && goalKg >= 30 && goalKg <= 300;
  const dir = valid ? goalDir(nowKg, goalKg) : 0;
  const teen = isUnder18(profile.age);
  // no cut planned (underweight, or under 18 below a BMI of 30); under 18 a cut goes down to a BMI of 30, at one gentle pace
  const cutBlocked = dir < 0 && noCut(profile);
  const lowest = teen ? teenCutKg(profile.heightCm) : lowestGoalKg(profile.heightCm);
  const tooLow = dir < 0 && !cutBlocked && goalKg != null && goalKg < lowest - KG_STEP;
  const floor = calorieFloor(profile.sex, profile.age);
  const teenMaxKg = Math.floor(((tdee(profile) * (1 - cutShare(profile.age)) * 7) / KCAL_PER_KG) * 20) / 20;

  const options = valid && dir !== 0 && !cutBlocked && !tooLow
    ? PACES[dir < 0 ? 'lose' : 'gain'].filter((o) => !(teen && dir < 0) || o.id === 'gentle').map((o) => {
      const kg = teen && dir < 0 ? Math.max(0.05, Math.min(paceKg(nowKg, o.pct), teenMaxKg)) : paceKg(nowKg, o.pct);
      const kcal = kcalForPace(profile, dir, kg);
      const f = forecast(profile, (w) => kcalForPace({ ...profile, weightKg: w }, dir, kg), HORIZON, goalKg!);
      const floored = dir < 0 && tdee(profile) - (kg * 7700) / 7 < floor;
      return { ...o, kg, kcal, f, floored };
    })
    : [];
  const sel = options.find((o) => o.id === pace) ?? options[1] ?? options[0];
  const isSaved = !!saved && sel != null && goalKg != null && Math.abs(saved.kg - goalKg) < KG_STEP && Math.abs(saved.pace - sel.kg) < 0.001;
  const diff = goalKg != null ? Math.abs(goalKg - nowKg) : 0;

  return (
    <div className="planner__body">
      <div className="planner__form">
        <div className="goal-in">
          <div className="field">
            <span className="small" style={{ fontWeight: 500, color: 'var(--ink-2)' }}>Now</span>
            <div className="goal-in__now num">{bodyW(nowKg, unit)}<small>{unit}</small></div>
          </div>
          <span className="goal-in__arrow" aria-hidden="true"><Icon name="arrow-right" /></span>
          <NumField label="Goal weight" unit={unit} value={goalIn} onChange={setGoalIn} />
        </div>
        <p className="small muted goal-in__note">
          {!valid ? 'Type the weight you are aiming for.'
            : dir === 0 ? 'That is about what you weigh now, so your calories stay at maintenance.'
              : `${nd(toUnitW(diff, unit), 1)} ${unit} to ${dir < 0 ? 'lose' : 'gain'}`}
        </p>

        {cutBlocked && (
          <p className="note">
            {teen
              ? `Under 18, Forkbell plans weight loss only at a BMI of ${TEEN_CUT_BMI} or more, and yours is ${nd(bmiOf(profile), 1)}. You are still growing, so eating what you burn while you train brings it down. Talk to a doctor before cutting. You can still set a goal to gain.`
              : 'At a BMI under 18.5 Forkbell does not plan weight loss. You can still set a goal to gain.'}
          </p>
        )}
        {tooLow && (
          <p className="note">
            {teen
              ? `Under 18, Forkbell plans weight loss down to a BMI of ${TEEN_CUT_BMI}: ${bodyW(lowest, unit)} ${unit} for your height. Aim for that first, and ask a doctor about going further.`
              : `That is under a healthy weight for your height. The lowest goal Forkbell plans is ${bodyW(lowest, unit)} ${unit} (a BMI of 18.5).`}
          </p>
        )}
        {teen && dir < 0 && options.length > 0 && (
          <p className="note">Under 18 there is one pace: gentle, about 10% under what you burn. A doctor can check your health and help you plan.</p>
        )}

        {options.length > 0 && (
          <div className="paces" role="radiogroup" aria-label="How fast">
            {options.map((o) => (
              <button key={o.id} type="button" role="radio" aria-checked={o.id === sel?.id} className="pace" onClick={() => setPace(o.id)}>
                <span className="pace__name">{o.label}</span>
                <span className="pace__rate num">{nd(toUnitW(o.kg, unit), 2)} {unit}<small> a week</small></span>
                <span className="pace__meta num">{n0(o.kcal)} kcal a day</span>
                <span className="pace__meta">{o.f.days != null ? `About ${weeksText(o.f.days)}` : 'Over 3 years'}</span>
              </button>
            ))}
          </div>
        )}
        {sel && dir !== 0 && <PlanTargets t={macrosFor(sel.kcal, Math.min(nowKg, healthyTopKg(profile)), dir < 0 ? 'lose' : 'gain')} />}
      </div>

      <div className="forecast">
        {sel && goalKg != null ? (
          <>
            <div className="eyebrow">{sel.f.days != null ? `You would reach ${bodyW(goalKg, unit)} ${unit} around` : 'Forecast'}</div>
            {sel.f.days != null ? (
              <div className="display forecast__date">{dateText(addDays(today, sel.f.days))}</div>
            ) : (
              <div className="display forecast__date">Not in 3 years</div>
            )}
            <p className="small forecast__sub">
              {sel.f.days != null
                ? <>In about {weeksText(sel.f.days)}, eating <b className="num">{n0(sel.kcal)} kcal</b> a day, {dir < 0 ? 'down' : 'up'} {nd(toUnitW(sel.kg, unit), 2)} {unit} a week.</>
                : <>At {n0(sel.kcal)} kcal a day this would take more than 3 years. Set a closer goal or a faster pace.</>}
            </p>
            <ForecastChart weeks={sel.f.weeks} days={sel.f.days} goalKg={goalKg} unit={unit} start={today} />
            <Checkpoints weeks={sel.f.weeks} at={checkpoints(sel.f.days ?? HORIZON)} nowKg={nowKg} unit={unit} start={today} />
            <ForecastTable weeks={sel.f.weeks} days={sel.f.days} unit={unit} start={today} />
            {sel.floored && (
              <p className="note" style={{ marginTop: 12 }}>
                This pace would take you under {n0(floor)} kcal, the lowest Forkbell sets, so it is held there and the forecast is slower.
              </p>
            )}
          </>
        ) : (
          <div className="forecast__empty">
            <span className="ico ico--plain"><Icon name="trend-down" /></span>
            <p className="small muted">Your forecast shows here: the date you would reach your goal and your weight week by week.</p>
          </div>
        )}
      </div>

      <div className="planner__foot">
        {inUse && <button type="button" className="btn btn--ghost" onClick={onStop}>Stop using it</button>}
        {isSaved ? (
          <span className="planner__saved"><Icon name="check" size="sm" />Using this goal</span>
        ) : (
          <button
            type="button"
            className="btn btn--primary"
            disabled={!sel || dir === 0}
            onClick={() => sel && goalKg != null && dir !== 0 && onUse(Math.round(goalKg * 100) / 100, sel.kg, dir)}
          >
            {inUse ? 'Update my goal' : 'Use this goal'}
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- calories of the user's own ---------- */

function KcalMode({ profile, unit, current, inUse, saved, onUse, onStop }: {
  profile: Profile; unit: WeightUnit; current: Targets; inUse: boolean; saved: Targets | null;
  onUse: (t: Targets, goal: Goal) => void; onStop: () => void;
}) {
  const start = saved ?? current;
  const [kcal, setKcal] = useState<number | null>(start.kcal);
  const [own, setOwn] = useState<{ p: number | null; c: number | null; f: number | null } | null>(saved ? { p: saved.p, c: saved.c, f: saved.f } : null);
  const today = dayKey();
  const burn = tdee(profile);
  const teen = isUnder18(profile.age);
  const floor = calorieFloor(profile.sex, profile.age);
  // under 18: maintenance below a BMI of 30, and at most 10% under it above
  const lowest = !teen ? floor : noCut(profile) ? Math.round(burn / 10) * 10 : Math.max(floor, Math.round((burn * cutShare(profile.age)) / 10) * 10);
  const ok = kcal != null && kcal >= lowest && kcal <= 6000;
  const goal: Goal = kcal == null ? 'maintain' : kcal < burn - 100 ? 'lose' : kcal > burn + 100 ? 'gain' : 'maintain';
  const auto = macrosFor(Math.round(kcal ?? 0), Math.min(profile.weightKg, healthyTopKg(profile)), goal);
  const mac = own ?? (kcal != null ? { p: auto.p, c: auto.c, f: auto.f } : { p: null, c: null, f: null });
  const filled = mac.p != null && mac.c != null && mac.f != null;
  const sum = filled ? macroKcal({ p: mac.p!, c: mac.c!, f: mac.f! }) : null;
  const off = ok && sum != null && Math.abs(sum - kcal!) > Math.max(50, kcal! * 0.05);
  const weekly = kcal != null ? ((kcal - burn) * 7) / 7700 : 0;
  const f = ok ? forecast(profile, () => kcal!, 84) : null;
  const t: Targets | null = ok && filled ? { kcal: Math.round(kcal!), p: Math.round(mac.p!), c: Math.round(mac.c!), f: Math.round(mac.f!) } : null;
  const isSaved = !!saved && !!t && saved.kcal === t.kcal && saved.p === t.p && saved.c === t.c && saved.f === t.f;
  const setM = (k: 'p' | 'c' | 'f') => (v: number | null) => setOwn({ ...mac, [k]: v });

  return (
    <div className="planner__body">
      <div className="planner__form">
        <NumField label="Calories a day" unit="kcal" value={kcal} onChange={setKcal} decimals={false}
          hint={`You burn about ${n0(burn)} kcal a day.`} />
        {kcal != null && kcal < lowest && (
          <p className="note">
            {!teen
              ? `The lowest daily target Forkbell sets is ${n0(floor)} kcal. Eating less is best done with a doctor.`
              : noCut(profile)
                ? `Under 18 and under a BMI of ${TEEN_CUT_BMI}, Forkbell keeps you at maintenance or above: at least ${n0(lowest)} kcal a day.`
                : `Under 18, the lowest Forkbell plans for you is ${n0(lowest)} kcal a day, about 10% under what you burn.`}
          </p>
        )}
        {kcal != null && kcal > 6000 && <p className="note">That is more than Forkbell plans for. Check the number.</p>}
        <div className="macro-in">
          <NumField label="Protein" unit="g" value={mac.p} onChange={setM('p')} decimals={false} />
          <NumField label="Carbs" unit="g" value={mac.c} onChange={setM('c')} decimals={false} />
          <NumField label="Fat" unit="g" value={mac.f} onChange={setM('f')} decimals={false} />
        </div>
        <div className="spread small" style={{ marginTop: 8, gap: 8, flexWrap: 'wrap' }}>
          <span className={off ? '' : 'muted'}>
            {sum == null ? 'Fill in all three, or leave them to Forkbell.' : `These add up to ${n0(sum)} kcal${off ? `, not ${n0(kcal!)}` : ''}.`}
          </span>
          {own && <button type="button" className="btn btn--ghost btn--sm" onClick={() => setOwn(null)}>Work them out for me</button>}
        </div>
      </div>

      <div className="forecast">
        {f && kcal != null ? (
          <>
            <div className="eyebrow">At {n0(kcal)} kcal a day</div>
            <div className="display forecast__date">
              {Math.abs(weekly) < 0.05 ? 'Steady' : <>{signed(toUnitW(weekly, unit), 2)}<small>{unit} a week</small></>}
            </div>
            <p className="small forecast__sub">
              {Math.abs(weekly) < 0.05
                ? 'That is about what you burn, so your weight stays about the same.'
                : <>That is {n0(Math.abs(kcal - burn))} kcal {kcal < burn ? 'under' : 'over'} what you burn. In 12 weeks you would weigh about <b className="num">{bodyW(f.weeks[12], unit)} {unit}</b>.</>}
            </p>
            <ForecastChart weeks={f.weeks} days={null} unit={unit} start={today} />
            <Checkpoints weeks={f.weeks} at={[28, 56, 84]} nowKg={profile.weightKg} unit={unit} start={today} />
            {Math.abs(weekly) >= 0.05 && (
              <p className="tiny muted" style={{ marginTop: 10 }}>
                The change slows a little over time: a {weekly < 0 ? 'lighter' : 'heavier'} body burns {weekly < 0 ? 'less' : 'more'}. Weigh in often and adjust.
              </p>
            )}
            <ForecastTable weeks={f.weeks} days={null} unit={unit} start={today} />
          </>
        ) : (
          <div className="forecast__empty">
            <span className="ico ico--plain"><Icon name="flame" /></span>
            <p className="small muted">Type your calories to see where your weight goes week by week.</p>
          </div>
        )}
      </div>

      <div className="planner__foot">
        {inUse && <button type="button" className="btn btn--ghost" onClick={onStop}>Stop using them</button>}
        {isSaved ? (
          <span className="planner__saved"><Icon name="check" size="sm" />Using these numbers</span>
        ) : (
          <button type="button" className="btn btn--primary" disabled={!t} onClick={() => t && onUse(t, noCut(profile) && goal === 'lose' ? 'maintain' : goal)}>
            {inUse ? 'Update my numbers' : 'Use these numbers'}
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- the forecast as numbers ---------- */

function Checkpoints({ weeks, at, nowKg, unit, start }: { weeks: number[]; at: number[]; nowKg: number; unit: WeightUnit; start: string }) {
  if (!at.length) return null;
  return (
    <dl className="checkpoints">
      {at.map((d) => {
        const kg = weeks[Math.min(weeks.length - 1, d / 7)];
        return (
          <div key={d}>
            <dt>{d <= 84 ? `In ${d / 7} week${d === 7 ? '' : 's'}` : `By ${dateText(addDays(start, d))}`}</dt>
            <dd className="num">{bodyW(kg, unit)}<small> {unit}</small></dd>
            <dd className="checkpoints__diff num">{signed(toUnitW(kg - nowKg, unit))} {unit}</dd>
          </div>
        );
      })}
    </dl>
  );
}

/* ---------- the forecast as a line ---------- */

const niceStep = (span: number, target = 4) => {
  const raw = span / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
};

function ForecastChart({ weeks, days, goalKg, unit, start }: { weeks: number[]; days: number | null; goalKg?: number; unit: WeightUnit; start: string }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const pts = forecastPoints(weeks, days, unit);
  const goal = goalKg != null ? toUnitW(goalKg, unit) : null;
  const H = 190;
  const m = { l: 40, r: goal != null ? 64 : 16, t: 12, b: 26 };
  const W = Math.max(width, 260);
  const pw = W - m.l - m.r;
  const ph = H - m.t - m.b;
  const vals = [...pts.map((p) => p.kg), ...(goal != null ? [goal] : [])];
  const lo0 = Math.min(...vals);
  const hi0 = Math.max(...vals);
  const pad = Math.max(0.4, (hi0 - lo0) * 0.12);
  const step = niceStep(hi0 - lo0 + pad * 2, 3);
  const lo = Math.floor((lo0 - pad) / step) * step;
  const hi = Math.ceil((hi0 + pad) / step) * step;
  const last = pts[pts.length - 1];
  const span = Math.max(7, last.day);
  const x = (d: number) => m.l + (d / span) * pw;
  const y = (v: number) => m.t + ph - ((v - lo) / (hi - lo)) * ph;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + 1e-9; v += step) ticks.push(Math.round(v * 100) / 100);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.day).toFixed(1)},${y(p.kg).toFixed(1)}`).join('');
  const end = addDays(start, last.day);
  const hp = hover != null ? pts[hover] : null;
  const yearOf = (k: string) => fromKey(k).getFullYear();

  return (
    <div className="chart forecast__chart" ref={ref}>
      {width > 0 && (
        <svg
          width={W}
          height={H}
          role="img"
          aria-label={`Forecast body weight from ${nd(pts[0].kg, 1)} ${unit} today to ${nd(last.kg, 1)} ${unit} on ${dateText(end)}`}
          onPointerMove={(e) => {
            const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
            const px = e.clientX - r.left;
            let best = 0;
            pts.forEach((p, i) => { if (Math.abs(x(p.day) - px) < Math.abs(x(pts[best].day) - px)) best = i; });
            setHover(best);
          }}
          onPointerLeave={() => setHover(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line className="grid-line" x1={m.l} x2={m.l + pw} y1={y(t)} y2={y(t)} />
              <text className="axis-text" x={m.l - 8} y={y(t) + 4} textAnchor="end">{nd(t, 1)}</text>
            </g>
          ))}
          <text className="axis-text" x={m.l} y={H - 6}>Today</text>
          <text className="axis-text" x={m.l + pw} y={H - 6} textAnchor="end">{dateText(end, yearOf(end) !== yearOf(start))}</text>
          {goal != null && (
            <>
              <line className="ref" x1={m.l} x2={m.l + pw} y1={y(goal)} y2={y(goal)} />
              <text className="ref-text" x={m.l + pw + 8} y={y(goal) - 2}>Goal</text>
              <text className="axis-text" x={m.l + pw + 8} y={y(goal) + 12}>{nd(goal, 1)} {unit}</text>
            </>
          )}
          {hp && <line className="cross" x1={x(hp.day)} x2={x(hp.day)} y1={m.t} y2={m.t + ph} />}
          <path className="avg" d={path} />
          <circle className="dot" cx={x(0)} cy={y(pts[0].kg)} r={4} />
          <circle className="end-dot" cx={x(last.day)} cy={y(last.kg)} r={4.5} />
          {hp && hover !== 0 && hover !== pts.length - 1 && <circle className="end-dot" cx={x(hp.day)} cy={y(hp.kg)} r={4} />}
          <rect x={m.l} y={m.t} width={pw} height={ph} fill="transparent" />
        </svg>
      )}
      {hp && (
        <div className="tip" style={{ left: x(hp.day), top: y(hp.kg) }}>
          <span className="muted">{hp.day === 0 ? 'Today' : `${dateText(addDays(start, hp.day))}, week ${Math.round(hp.day / 7)}`}</span>
          <b>{nd(hp.kg, 1)} {unit}</b>
        </div>
      )}
    </div>
  );
}

const forecastPoints = (weeks: number[], days: number | null, unit: WeightUnit) =>
  weeks.map((kg, i) => ({ day: i === weeks.length - 1 && days != null ? days : i * 7, kg: toUnitW(kg, unit) }));

/** the forecast's numbers, week by week */
function ForecastTable({ weeks, days, unit, start }: { weeks: number[]; days: number | null; unit: WeightUnit; start: string }) {
  return (
    <details className="more forecast__table">
      <summary>Show week by week</summary>
      <table className="table" style={{ marginTop: 8 }}>
        <thead><tr><th>Week</th><th>Date</th><th className="r">Weight</th></tr></thead>
        <tbody>
          {forecastPoints(weeks, days, unit).map((p) => (
            <tr key={p.day}>
              <td>{p.day === 0 ? 'Now' : nd(p.day / 7, 1)}</td>
              <td>{dateText(addDays(start, p.day))}</td>
              <td className="r">{nd(p.kg, 1)} {unit}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

/** the daily numbers a pace comes with */
function PlanTargets({ t }: { t: Targets }) {
  const tiles: [string, string, string, string][] = [
    ['Calories', n0(t.kcal), 'kcal', 'kcal'],
    ['Protein', n0(t.p), 'g', 'p'],
    ['Carbs', n0(t.c), 'g', 'c'],
    ['Fat', n0(t.f), 'g', 'f'],
  ];
  return (
    <div className="plan-targets">
      <div className="eyebrow">Your daily targets at this pace</div>
      <dl>
        {tiles.map(([label, v, u, tone]) => (
          <div key={label} className={`plan-targets__t plan-targets__t--${tone}`}>
            <dt>{tone !== 'kcal' && <i aria-hidden="true" />}{label}</dt>
            <dd className="num">{v}<small>{u}</small></dd>
          </div>
        ))}
      </dl>
      <p className="tiny muted">Worked out again each time you log your weight.</p>
    </div>
  );
}
