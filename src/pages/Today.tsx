import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Icon, Meter, NumField, Tick, toast } from '../components/ui';
import { MacroBars, MiniBars, Ring, Sparkline, WeekStrip } from '../components/viz';
import { programById, useDay, useStore, useTargets } from '../lib/store';
import { activeDays, avgOver, foodOn, sessionDay, streak, totals, trainingDays, weightTrend } from '../lib/history';
import { addDays, dayKey, greeting, lastDays, longDay, relDay } from '../lib/dates';
import { GLASS_ML, GOAL_CLOSE_KG } from '../lib/calc';
import { bodyW, fromUnitW, minutes, n0, nd, sleepText, toUnitW } from '../lib/format';
import { EX } from '../data/exercises';
import { PART_LABEL, daysOfSession, sessionParts, upNext } from '../lib/body';
import { ExThumb } from '../components/ExerciseDemo';
import { MEALS } from '../data/recipes';

export function estimateMinutes(slots: { ex: string; sets: number }[]) {
  const sec = slots.reduce((t, s) => t + s.sets * (45 + (EX[s.ex]?.rest ?? 90)), 0);
  return Math.max(15, Math.round(sec / 60 / 5) * 5);
}

export const repText = (ex: string, r: [number, number]) => {
  const unit = EX[ex]?.kind === 'time' ? ' s' : '';
  return r[0] === r[1] ? `${r[0]}${unit}` : `${r[0]}–${r[1]}${unit}`;
};

/** The body parts a session works, as tags, in the order the exercises come: Back, Chest, Shoulders */
export function groupsOf(exIds: string[]) {
  return sessionParts({ slots: exIds.map((ex) => ({ ex, sets: 1, reps: [1, 1] as [number, number] })) }).map((p) => PART_LABEL[p]);
}

/** "today", "yesterday" or "Thu 10 Dec", for the middle of a sentence */
export const lastDayText = (k: string, today: string) => {
  const r = relDay(k, today);
  return r === 'Today' || r === 'Yesterday' ? r.toLowerCase() : r;
};

export function Today() {
  const navigate = useNavigate();
  const today = dayKey();
  const s = useStore();
  const t = useTargets();
  const day = useDay(today);
  const program = programById(s, s.programId);
  const doneToday = s.sessions.filter((x) => x.programId === program.id && sessionDay(x) === today).map((x) => x.day);
  const up = upNext(program, s.nextDay, today, doneToday);
  const dayIndex = s.active ? s.active.day : up.day;
  const next = program.plan[dayIndex];
  const slots = s.active ? s.active.ex.map((e) => ({ ex: e.ex, sets: e.sets.length, reps: e.reps })) : next.slots;
  const todayFood = foodOn(s.food, today);
  const eaten = totals(todayFood);
  const left = Math.round(t.kcal - eaten.kcal);
  const glasses = Math.ceil(t.water / GLASS_ML);
  const full = Math.floor(day.water / GLASS_ML);
  const lastSession = s.sessions[s.sessions.length - 1];

  const logged = activeDays(s);
  const trained = trainingDays(s.sessions);
  const week = lastDays(7, today).map((date) => ({ date, trained: trained.has(date), logged: logged.has(date) }));
  const days = streak(logged, today);

  const sleepVals = Object.fromEntries(Object.entries(s.days).map(([k, v]) => [k, v.sleep]));
  const stepVals = Object.fromEntries(Object.entries(s.days).map(([k, v]) => [k, v.steps]));
  const sleepAvg = avgOver(sleepVals, 7, today);
  const stepsAvg = avgOver(stepVals, 7, today);
  const last7 = lastDays(7, today);
  const sleep7 = lastDays(7, today).map((date) => ({ date, v: sleepVals[date] }));
  const steps7 = lastDays(7, today).map((date) => ({ date, v: stepVals[date] }));

  const trend = weightTrend(s.weights);
  const lastW = trend[trend.length - 1];
  const weekAgo = lastW ? [...trend].reverse().find((w) => w.date <= addDays(lastW.date, -7)) : undefined;
  const change = lastW && weekAgo ? lastW.avg - weekAgo.avg : null;
  const spark = trend.filter((w) => w.date >= addDays(today, -30)).map((w) => ({ date: w.date, v: toUnitW(w.avg, s.units.weight) }));
  const [wIn, setWIn] = useState<number | null>(null);
  const habitsDone = s.habits.filter((h) => day.ticks.includes(h.id)).length;

  const start = () => {
    if (!s.active) s.startSession(dayIndex);
    navigate('/train/session');
  };

  return (
    <div className="page">
      <header className="hello">
        <div>
          <div className="eyebrow">{longDay(today)}</div>
          <h1>{greeting()}</h1>
        </div>
        <div className="hello__week">
          <WeekStrip days={week} today={today} />
          <span className="small muted">
            {days > 0 ? <><Icon name="flame" size="sm" />{days}-day streak</> : 'Log anything today to start a streak'}
          </span>
        </div>
      </header>

      <div className="grid grid--2">
        {/* next session: the one dark card on the page */}
        <section className="card card--night card--fill">
          <div className="spread" style={{ alignItems: 'flex-start' }}>
            <div>
              <div className="eyebrow">
                {s.active ? 'Session in progress' : up.rest ? `Rest day today · next: ${up.when}` : up.when === 'Today' ? 'Today' : up.when ? `Next: ${up.when}` : 'Next session'}
              </div>
              <h2 className="session__title">{s.active ? s.active.name : next.name}</h2>
              <div className="session__meta">{program.name} · {program.week ? daysOfSession(program, dayIndex) : `day ${dayIndex + 1} of ${program.plan.length}`}</div>
            </div>
            <Link className="btn btn--ghost btn--sm session__more" to="/train">All sessions</Link>
          </div>
          <div className="session__days" aria-hidden="true">
            {program.plan.map((d, i) => <span key={d.name} className={i === dayIndex ? 'on' : i < dayIndex ? 'done' : ''} />)}
          </div>
          <ol className="ex-list">
            {slots.map((x, i) => (
              <li key={`${x.ex}-${i}`}>
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <ExThumb id={x.ex} />
                <span className="ex-list__name">{EX[x.ex]?.name ?? x.ex}<small>{EX[x.ex]?.muscles}</small></span>
                <span className="sr">{x.sets} × {repText(x.ex, x.reps)}</span>
              </li>
            ))}
          </ol>
          <div className="tags">{groupsOf(slots.map((x) => x.ex)).map((g) => <span key={g} className="tag">{g}</span>)}</div>
          <div className="spread push session__foot">
            <span className="small muted">
              {s.active ? `Started ${minutes(Date.now() - s.active.start)} ago` : `About ${estimateMinutes(next.slots)} min`}
              {!s.active && lastSession && ` · last time: ${lastSession.name}, ${lastDayText(sessionDay(lastSession), today)}`}
            </span>
            <button type="button" className="btn btn--cream btn--lg" onClick={start}>{s.active ? 'Resume' : 'Start session'}<Icon name="right" size="sm" /></button>
          </div>
        </section>

        {/* food */}
        <section className="card">
          <div className="card__head">
            <span className="ico"><Icon name="food" /></span>
            <div className="grow"><h2>Food today</h2></div>
            <Link className="btn btn--tint btn--sm" to="/food"><Icon name="plus" size="sm" />Add food</Link>
          </div>
          <div className="food-sum">
            <Ring value={eaten.kcal} max={t.kcal} over={left < 0} label="Calories eaten today">
              <b className="num">{n0(Math.abs(left))}</b>
              <span>{left >= 0 ? 'kcal left' : 'kcal over'}</span>
            </Ring>
            <div className="grow">
              <div className="food-sum__eaten"><b className="num">{n0(eaten.kcal)}</b><span className="muted">of {n0(t.kcal)} kcal eaten</span></div>
              <MacroBars eaten={eaten} target={t} />
            </div>
          </div>
          <ul className="meal-sum">
            {MEALS.map((m) => {
              const items = todayFood.filter((f) => f.meal === m.id);
              return (
                <li key={m.id}>
                  <Link to={`/food?add=${m.id}`}><Icon name="plus" size="sm" />{m.label}</Link>
                  <span>{items.length ? `${n0(items.reduce((a, f) => a + f.kcal, 0))} kcal` : 'Nothing yet'}</span>
                </li>
              );
            })}
          </ul>
          <Link to="/targets" className="small muted" style={{ display: 'inline-block', marginTop: 12 }}>How your targets are worked out</Link>
        </section>

        {/* water */}
        <section className="card card--water">
          <div className="card__head">
            <span className="ico ico--water"><Icon name="droplet" /></span>
            <div className="grow"><h2>Water</h2><div className="label">{full} of {glasses} glasses</div></div>
          </div>
          <div className="display num">{nd(day.water / 1000, 2)}<small>of {nd(t.water / 1000, 1)} litres</small></div>
          <div className="glasses" aria-hidden="true">
            {Array.from({ length: glasses }, (_, i) => <span key={i} className={`glass${i < full ? ' full' : ''}`} />)}
          </div>
          <div className="row">
            <button type="button" className="btn btn--water" onClick={() => s.addWater(today, GLASS_ML)}><Icon name="plus" size="sm" />Add a glass</button>
            <button type="button" className="btn btn--line btn--icon" onClick={() => s.addWater(today, -GLASS_ML)} disabled={day.water <= 0} aria-label="Remove a glass"><Icon name="minus" size="sm" /></button>
            <span className="small muted">250 ml each</span>
          </div>
        </section>

        {/* sleep and steps */}
        <section className="card">
          <div className="card__head"><div className="grow"><h2>Sleep and steps</h2><div className="label">The last 7 days</div></div></div>
          <div className="fields fields--2 fields--stack">
            <div className="metric">
              <div className="metric__head">
                <span className="ico ico--plain"><Icon name="moon" /></span>
                <b>Sleep</b>
                <MiniBars days={sleep7} today={today} format={(v) => sleepText(v)} label={sleepAvg ? `Sleep, 7-day average ${sleepText(sleepAvg)}` : 'Sleep, no nights logged yet'} />
              </div>
              <NumField
                label="Hours last night"
                unit="hours"
                placeholder="7.5"
                value={day.sleep != null ? Math.round((day.sleep / 60) * 100) / 100 : null}
                onChange={(v) => s.setSleep(today, v != null && v > 0 && v <= 16 ? Math.round(v * 60) : undefined)}
                hint={sleepAvg ? `Average ${sleepText(sleepAvg)}` : 'Type 7.5 for 7 h 30 min'}
              />
            </div>
            <div className="metric">
              <div className="metric__head">
                <span className="ico ico--plain"><Icon name="footprints" /></span>
                <b>Steps</b>
                <MiniBars days={steps7} today={today} format={(v) => `${n0(v)} steps`} label={stepsAvg ? `Steps, 7-day average ${n0(stepsAvg)}` : 'Steps, no days logged yet'} />
              </div>
              <NumField
                label="Steps today"
                placeholder="8000"
                decimals={false}
                value={day.steps ?? null}
                onChange={(v) => s.setSteps(today, v != null && v > 0 ? Math.round(v) : undefined)}
                hint={stepsAvg ? `Average ${n0(stepsAvg)}` : 'From your phone’s health app'}
              />
            </div>
          </div>
        </section>

        {/* habits */}
        <section className="card">
          <div className="card__head">
            <span className="ico ico--good"><Icon name="check" /></span>
            <div className="grow"><h2>Habits</h2><div className="label">{habitsDone} of {s.habits.length} done today</div></div>
            <Link className="btn btn--ghost btn--sm" to="/settings#habits">Edit</Link>
          </div>
          {s.habits.length ? (
            <>
              <div className="habit-bar" aria-hidden="true">{s.habits.map((h) => <span key={h.id} className={day.ticks.includes(h.id) ? 'on' : ''} />)}</div>
              <ul className="list">
                {s.habits.map((h) => {
                  const done7 = last7.map((d) => (d === today ? day.ticks : s.days[d]?.ticks ?? []).includes(h.id));
                  const n = done7.filter(Boolean).length;
                  return (
                    <li key={h.id} className="item habit">
                      <span className="item__main">
                        <span className="habit__name">{h.name}</span>
                        <span className="habit__sub">{n ? `${n} of the last 7 days` : 'Not done in the last 7 days'}</span>
                      </span>
                      <span className="habit-week" aria-hidden="true">{done7.map((on, i) => <i key={last7[i]} className={on ? 'on' : ''} />)}</span>
                      <Tick checked={day.ticks.includes(h.id)} onChange={() => s.toggleHabit(today, h.id)} label={h.name} />
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <p className="small muted">No habits yet. Add your own in Settings, like creatine or ten minutes of stretching.</p>
          )}
        </section>

        {/* body weight */}
        <section className="card">
          <div className="card__head">
            <span className="ico ico--ochre"><Icon name="scale" /></span>
            <div className="grow"><h2>Body weight</h2><div className="label">7-day average</div></div>
            <Link className="btn btn--ghost btn--sm" to="/progress">Chart</Link>
          </div>
          <div className="spread" style={{ alignItems: 'flex-end', marginBottom: 16 }}>
            <div>
              <div className="display num">{lastW ? bodyW(lastW.avg, s.units.weight) : '–'}<small>{s.units.weight}</small></div>
              {change != null && Math.abs(change) >= 0.05 && (
                <span className="trend" style={{ marginTop: 8 }}>
                  <Icon name={change < 0 ? 'trend-down' : 'trend-up'} size="sm" />
                  {nd(Math.abs(toUnitW(change, s.units.weight)), 1)} {s.units.weight} {change < 0 ? 'down' : 'up'} this week
                </span>
              )}
            </div>
            <Sparkline points={spark} label="Body weight, the last 30 days" wide />
          </div>
          {s.goalWeight && lastW && <GoalTrack goal={s.goalWeight} nowKg={lastW.avg} unit={s.units.weight} />}
          <form
            className="row"
            style={{ alignItems: 'flex-end' }}
            onSubmit={(e) => {
              e.preventDefault();
              if (wIn == null) return;
              const kg = fromUnitW(wIn, s.units.weight);
              if (kg < 30 || kg > 300) { toast('That weight looks off. Check the number.'); return; }
              s.logWeight(today, kg);
              setWIn(null);
              toast(`Saved ${nd(wIn, 1)} ${s.units.weight} for today`);
            }}
          >
            <div className="grow"><NumField label={s.weights.some((w) => w.date === today) ? 'Today’s weight (saved)' : 'Today’s weight'} unit={s.units.weight} value={wIn} onChange={setWIn} placeholder={lastW ? bodyW(lastW.kg, s.units.weight) : ''} /></div>
            <button type="submit" className="btn btn--line" style={{ height: 44 }} disabled={wIn == null}>Save</button>
          </form>
        </section>
      </div>
    </div>
  );
}

/** How far along the user's goal weight is, under the body weight number. */
function GoalTrack({ goal, nowKg, unit }: { goal: { kg: number; pace: number; fromKg: number }; nowKg: number; unit: 'kg' | 'lb' }) {
  const dir = Math.sign(goal.kg - goal.fromKg);
  const total = Math.abs(goal.kg - goal.fromKg);
  const left = Math.max(0, (goal.kg - nowKg) * dir);
  const reached = left <= GOAL_CLOSE_KG;
  const weeks = Math.round(left / goal.pace);
  return (
    <div className="goal-track">
      <div className="goal-track__row">
        <span>
          {reached ? <b>Goal reached</b> : <><b className="num">{nd(toUnitW(left, unit), 1)} {unit}</b> to go{weeks >= 1 ? `, about ${weeks} week${weeks === 1 ? '' : 's'}` : ''}</>}
        </span>
        <span>Goal <b className="num">{bodyW(goal.kg, unit)} {unit}</b></span>
      </div>
      <Meter value={reached ? total : total - left} max={total} tone={reached ? 'good' : undefined} label="Progress to your goal weight" />
    </div>
  );
}
