/*
  Progress: body weight over time with its 7-day average, strength (the estimated one-rep max of each lift, and
  personal bests), a training calendar, and body measurements. Everything comes from what the user logged.
*/
import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon, NumField, PageHead, Segmented, toast } from '../components/ui';
import { LiftChart, TrainCalendar, WeightChart } from '../components/charts';
import { Sparkline } from '../components/viz';
import { programById, useStore } from '../lib/store';
import { EX } from '../data/exercises';
import { activeDays, bests, liftHistory, liftsDone, setsByDay, weightTrend } from '../lib/history';
import { addDays, dayKey, dayMonth, daysBetween, relDay, relDayIn } from '../lib/dates';
import { bodyW, fromUnitW, liftW, oneRmW, nd, toUnitW } from '../lib/format';
import { GOAL_CLOSE_KG, isUnder18 } from '../lib/calc';
import { MEASURE_PARTS, PART_NAME, WAIST_SOURCE, byPart, fromUnitL, lengthText, lengthUnit, toUnitL, waistToHeight } from '../lib/measures';
import { weekdayOf } from '../lib/body';
import '../styles/progress.css';

type Range = '28' | '91' | '365' | 'all';
const RANGES: { id: Range; label: string }[] = [
  { id: '28', label: '4 weeks' }, { id: '91', label: '3 months' }, { id: '365', label: 'Year' }, { id: 'all', label: 'All' },
];

const signed = (v: number, d = 1) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${nd(Math.abs(v), d)}`;

function Stat({ label, value, unit, note }: { label: string; value: ReactNode; unit?: string; note?: ReactNode }) {
  return (
    <div className="stat">
      <div className="label">{label}</div>
      <div className="stat__value num">{value}{unit && <small>{unit}</small>}</div>
      {note && <div className="stat__note">{note}</div>}
    </div>
  );
}

/** a date field that cannot go past today */
function DayField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="field">
      <span className="small" style={{ fontWeight: 500, color: 'var(--ink-2)' }}>{label}</span>
      <input className="input" type="date" value={value} max={dayKey()} required onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function Progress() {
  return (
    <div className="page">
      <PageHead title="Progress" sub="Your weight, strength, training and measurements, from what you log." />
      <div className="grid grid--2 pg">
        <WeightCard />
        <StrengthCard />
        <CalendarCard />
        <MeasureCard />
      </div>
    </div>
  );
}

/* ---------- body weight ---------- */
function WeightCard() {
  const weights = useStore((s) => s.weights);
  const unit = useStore((s) => s.units.weight);
  const goal = useStore((s) => s.goalWeight);
  const logWeight = useStore((s) => s.logWeight);
  const removeWeight = useStore((s) => s.removeWeight);
  const today = dayKey();
  const [range, setRange] = useState<Range>('91');
  const [date, setDate] = useState(today);
  const [value, setValue] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);

  const trend = useMemo(() => weightTrend(weights), [weights]);
  const spanDays = trend.length ? daysBetween(trend[0].date, today) : 0;
  const from = range === 'all' ? '' : addDays(today, 1 - Number(range));
  const pts = trend.filter((p) => p.date >= from);
  const first = pts[0];
  const last = pts[pts.length - 1];
  const change = first && last && last.date !== first.date ? last.avg - first.avg : null;
  const weeks = first && last ? daysBetween(first.date, last.date) / 7 : 0;
  const left = goal && last ? Math.max(0, (goal.kg - last.avg) * Math.sign(goal.kg - goal.fromKg)) : null;

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (value == null || !date) return;
    const kg = fromUnitW(value, unit);
    if (kg < 30 || kg > 300) { toast('That weight looks off. Check the number.'); return; }
    logWeight(date, kg);
    setValue(null);
    toast(`Saved ${nd(value, 1)} ${unit} for ${relDayIn(date)}`);
  };
  const remove = (d: string) => {
    const old = weights.find((w) => w.date === d);
    removeWeight(d);
    if (old) toast(`Removed the weigh-in for ${relDayIn(d)}`, { label: 'Undo', run: () => logWeight(old.date, old.kg) });
  };
  const list = [...weights].reverse();

  return (
    <section className="card span-2" aria-labelledby="pg-weight">
      <div className="card__head pg-head">
        <span className="ico ico--ochre"><Icon name="scale" /></span>
        <div className="grow"><h2 id="pg-weight">Body weight</h2><div className="label">Each weigh-in, and the 7-day average that smooths out water and food</div></div>
        {spanDays > 28 && <Segmented label="Time range" value={range} options={RANGES} onChange={setRange} />}
      </div>

      {last ? (
        <>
          <div className="stats pg-stats">
            <Stat label="7-day average" value={bodyW(last.avg, unit)} unit={unit} note={`Last weigh-in ${bodyW(last.kg, unit)} ${unit}, ${relDayIn(last.date)}`} />
            <Stat
              label={`Change since ${dayMonth(first.date)}`}
              value={change == null ? '–' : signed(toUnitW(change, unit))}
              unit={change == null ? undefined : unit}
              note={change != null && weeks >= 1 ? `${signed(toUnitW(change / weeks, unit), 2)} ${unit} a week` : 'Needs a second weigh-in'}
            />
            {goal && left != null ? (
              <Stat
                label="Goal weight"
                value={bodyW(goal.kg, unit)}
                unit={unit}
                note={left <= GOAL_CLOSE_KG ? 'Reached' : `${nd(toUnitW(left, unit), 1)} ${unit} to go, about ${Math.max(1, Math.round(left / goal.pace))} weeks`}
              />
            ) : (
              <Stat label="Weigh-ins" value={pts.length} note={<Link to="/targets">Set a goal weight</Link>} />
            )}
          </div>
          <WeightChart points={pts} unit={unit} from={first.date} to={last.date} />
        </>
      ) : (
        <p className="small muted pg-empty">No weigh-ins yet. Weigh yourself in the morning, after the toilet and before eating, and log it here or on Today.</p>
      )}

      <form className="pg-form" onSubmit={save}>
        <DayField label="Day" value={date} onChange={setDate} />
        <NumField label="Weight" unit={unit} value={value} onChange={setValue} placeholder={last ? bodyW(last.kg, unit) : ''} />
        <button type="submit" className="btn btn--primary" disabled={value == null}>Save weigh-in</button>
      </form>

      {list.length > 0 && (
        <details className="more">
          <summary>Edit weigh-ins</summary>
          <ul className="list pg-list">
            {(showAll ? list : list.slice(0, 10)).map((w) => (
              <li key={w.date}>
                <span className="grow">{relDay(w.date)}</span>
                <b className="num">{bodyW(w.kg, unit)} {unit}</b>
                <button type="button" className="btn btn--ghost btn--icon btn--sm" aria-label={`Remove the weigh-in for ${relDay(w.date)}`} onClick={() => remove(w.date)}><Icon name="trash" size="sm" /></button>
              </li>
            ))}
          </ul>
          {list.length > 10 && !showAll && <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShowAll(true)}>Show all {list.length}</button>}
        </details>
      )}
    </section>
  );
}

/* ---------- strength ---------- */
function StrengthCard() {
  const sessions = useStore((s) => s.sessions);
  const unit = useStore((s) => s.units.weight);
  const lifts = useMemo(() => liftsDone(sessions), [sessions]);
  const best = useMemo(() => bests(sessions), [sessions]);
  const [pick, setPick] = useState<string | null>(null);
  const ex = pick && lifts.some((l) => l.ex === pick) ? pick : lifts[0]?.ex;
  const points = useMemo(() => (ex ? liftHistory(sessions, ex) : []), [sessions, ex]);
  const b = ex ? best[ex] : undefined;
  const firstP = points[0];
  const lastP = points[points.length - 1];
  const gain = firstP && lastP && lastP !== firstP ? lastP.e1rm - firstP.e1rm : null;
  const name = (id: string) => EX[id]?.name ?? id;
  const table = [...lifts].sort((x, y) => name(x.ex).localeCompare(name(y.ex)));

  return (
    <section className="card span-2" aria-labelledby="pg-strength">
      <div className="card__head">
        <span className="ico"><Icon name="trophy" /></span>
        <div className="grow"><h2 id="pg-strength">Strength</h2><div className="label">Your best set each day, as an estimated one-rep max</div></div>
      </div>
      {!ex ? (
        <p className="small muted pg-empty">
          Finish a workout with weights and your lifts show up here: the best set of each, and how it grows.{' '}
          <Link to="/train">Go to Train</Link>
        </p>
      ) : (
        <>
          <div className="chips pg-lifts" role="group" aria-label="Lift">
            {lifts.map((l) => (
              <button key={l.ex} type="button" className="chip" aria-pressed={l.ex === ex} onClick={() => setPick(l.ex)}>{name(l.ex)}</button>
            ))}
          </div>
          <div className="stats pg-stats">
            <Stat label="Best set" value={b ? liftW(b.w, unit) : '–'} unit={b ? unit : undefined} note={b ? `For ${b.r} ${b.r === 1 ? 'rep' : 'reps'}, ${relDayIn(b.date)}` : undefined} />
            <Stat label="Estimated one-rep max" value={lastP ? oneRmW(lastP.e1rm, unit) : '–'} unit={unit} note={b ? `Best ever ${oneRmW(b.e1rm, unit)} ${unit}` : undefined} />
            <Stat
              label={firstP ? `Since ${dayMonth(firstP.date)}` : 'Change'}
              value={gain == null ? '–' : signed(toUnitW(gain, unit))}
              unit={gain == null ? undefined : unit}
              note={`${points.length} ${points.length === 1 ? 'day' : 'days'} logged`}
            />
          </div>
          <LiftChart points={points} unit={unit} name={name(ex)} />
          <p className="tiny muted pg-foot">
            The estimated one-rep max is the most you could lift once, worked out from a set of up to 12 reps (the Epley
            formula). It lets a set of 8 and a set of 5 be compared. Do not test a real one-rep max without a spotter.
          </p>
          <details className="more">
            <summary>Personal bests for every lift</summary>
            <table className="table" style={{ marginTop: 8 }}>
              <thead><tr><th>Lift</th><th className="r">Best set</th><th className="r">Est. one-rep max</th><th className="r">When</th></tr></thead>
              <tbody>
                {table.map((l) => {
                  const x = best[l.ex];
                  return x ? (
                    <tr key={l.ex}>
                      <td>{name(l.ex)}</td>
                      <td className="r">{liftW(x.w, unit)} {unit} × {x.r}</td>
                      <td className="r">{oneRmW(x.e1rm, unit)} {unit}</td>
                      <td className="r">{dayMonth(x.date)}</td>
                    </tr>
                  ) : null;
                })}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}

/* ---------- training calendar ---------- */
function CalendarCard() {
  const s = useStore();
  const today = dayKey();
  const trained = useMemo(() => setsByDay(s.sessions), [s.sessions]);
  const logged = useMemo(() => activeDays(s), [s]);
  const monday = addDays(today, -weekdayOf(today));
  const countFrom = (start: string) => [...trained.entries()].filter(([d]) => d >= start && d <= today).reduce((n, [, x]) => n + x.names.length, 0);
  const thisWeek = countFrom(monday);
  const last4 = countFrom(addDays(monday, -28)) - thisWeek;
  // weeks in a row with a workout, counting back from last week (this week is still going)
  let run = 0;
  for (let w = 1; w < 520; w++) {
    const start = addDays(monday, -7 * w);
    const any = Array.from({ length: 7 }, (_, d) => addDays(start, d)).some((d) => trained.has(d));
    if (!any) break;
    run++;
  }
  if (thisWeek > 0) run++;
  const planDays = programById(s, s.programId).days;

  return (
    <section className="card" aria-labelledby="pg-cal">
      <div className="card__head">
        <span className="ico ico--good"><Icon name="calendar" /></span>
        <div className="grow"><h2 id="pg-cal">Training</h2><div className="label">Every day you worked out or logged something</div></div>
      </div>
      <div className="stats pg-stats pg-stats--3">
        <Stat label="This week" value={thisWeek} note={`of ${planDays} planned`} />
        <Stat label="Last 4 weeks" value={nd(last4 / 4, 1)} note="a week" />
        <Stat label="Streak" value={run} note={run === 1 ? 'week in a row' : 'weeks in a row'} />
      </div>
      <TrainCalendar trained={trained} logged={logged} today={today} />
    </section>
  );
}

/* ---------- measurements ---------- */
function MeasureCard() {
  const measures = useStore((s) => s.measures);
  const hUnit = useStore((s) => s.units.height);
  const profile = useStore((s) => s.profile);
  const logMeasure = useStore((s) => s.logMeasure);
  const removeMeasure = useStore((s) => s.removeMeasure);
  const today = dayKey();
  const [part, setPart] = useState(MEASURE_PARTS[3].id);
  const [date, setDate] = useState(today);
  const [value, setValue] = useState<number | null>(null);
  const u = lengthUnit(hUnit);
  const parts = useMemo(() => byPart(measures), [measures]);
  const how = MEASURE_PARTS.find((p) => p.id === part)?.how;
  const waist = parts.waist?.[parts.waist.length - 1];
  const wht = waist && profile && !isUnder18(profile.age) ? waistToHeight(waist.cm, profile.heightCm) : null;

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (value == null || !date) return;
    const cm = fromUnitL(value, hUnit);
    if (cm < 10 || cm > 250) { toast('That number looks off. Check it.'); return; }
    logMeasure(date, part, cm);
    setValue(null);
    toast(`Saved ${PART_NAME[part].toLowerCase()}, ${nd(value, 1)} ${u}`);
  };
  const remove = (d: string, p: string, cm: number) => {
    removeMeasure(d, p);
    toast(`Removed ${PART_NAME[p].toLowerCase()} for ${relDayIn(d)}`, { label: 'Undo', run: () => logMeasure(d, p, cm) });
  };
  const logged = MEASURE_PARTS.filter((p) => parts[p.id]?.length);

  return (
    <section className="card" aria-labelledby="pg-measure">
      <div className="card__head">
        <span className="ico ico--plain"><Icon name="user" /></span>
        <div className="grow"><h2 id="pg-measure">Measurements</h2><div className="label">A tape measure shows change the scale can miss</div></div>
      </div>

      {logged.length > 0 ? (
        <ul className="list pg-measures">
          {logged.map((p) => {
            const xs = parts[p.id];
            const a = xs[0];
            const z = xs[xs.length - 1];
            const diff = toUnitL(z.cm, hUnit) - toUnitL(a.cm, hUnit);
            return (
              <li key={p.id}>
                <span className="grow">
                  <span className="item__title">{p.label}</span>
                  <span className="item__sub">{xs.length > 1 ? `${signed(diff)} ${u} since ${dayMonth(a.date)}` : relDay(z.date)}</span>
                </span>
                {xs.length > 1 && <Sparkline points={xs.map((m) => ({ date: m.date, v: toUnitL(m.cm, hUnit) }))} label={`${p.label} over time`} />}
                <b className="num pg-measures__v">{lengthText(z.cm, hUnit)}</b>
                <button type="button" className="btn btn--ghost btn--icon btn--sm" aria-label={`Remove ${p.label.toLowerCase()} for ${relDay(z.date)}`} onClick={() => remove(z.date, p.id, z.cm)}><Icon name="trash" size="sm" /></button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="small muted pg-empty">Measure once a week or so, at the same time of day. Your waist is the most useful one to start with.</p>
      )}

      {wht && (
        <p className={`note${wht.band === 'under' ? ' note--plain' : ''} pg-note`}>
          <span>
            Waist to height: <b className="num">{nd(wht.r, 2)}</b>.{' '}
            {wht.band === 'under'
              ? 'Under half your height, as NICE advises.'
              : wht.band === 'raised'
                ? 'NICE advises keeping your waist under half your height; 0.5 to 0.59 means raised health risks.'
                : 'NICE advises keeping your waist under half your height; 0.6 or more means high health risks. A doctor can help.'}{' '}
            <a href={WAIST_SOURCE} target="_blank" rel="noopener noreferrer">NICE guideline<span className="sr-only"> (opens in a new tab)</span></a>
          </span>
        </p>
      )}

      <form className="pg-form pg-form--measure" onSubmit={save}>
        <label className="field">
          <span className="small" style={{ fontWeight: 500, color: 'var(--ink-2)' }}>Part</span>
          <select className="input" value={part} onChange={(e) => setPart(e.target.value)}>
            {MEASURE_PARTS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </label>
        <NumField label="Measurement" unit={u} value={value} onChange={setValue} />
        <DayField label="Day" value={date} onChange={setDate} />
        <button type="submit" className="btn btn--line" disabled={value == null}>Save</button>
      </form>
      {how && <p className="tiny muted pg-how">{how}</p>}
    </section>
  );
}
