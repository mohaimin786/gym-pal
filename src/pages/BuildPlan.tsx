/*
  The plan builder: /train/build (new), /train/build/<id> (edit one of yours), /train/build?from=<id> (start from a
  library plan). Sessions in order, each with exercises, sets and a rep range; saved with the user's plans.
*/
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { Icon, Sheet, toast } from '../components/ui';
import { ExThumb } from '../components/ExerciseDemo';
import { EX, EXERCISES, GROUPS, type Exercise, type Group } from '../data/exercises';
import { PROGRAM, type Kit, type Program, type Slot } from '../data/programs';
import { uid, useStore } from '../lib/store';
import { plural } from '../lib/format';
import { estimateMinutes } from './Today';
import { WD, WEEKDAYS, partsText, sessionParts } from '../lib/body';
import '../styles/workout.css';
import '../styles/plans.css';

/** on: the days of the week this session falls on, Monday 0; empty when sessions run in turn */
interface DraftDay { key: string; name: string; slots: Slot[]; on: number[] }

const MAX_DAYS = 7;
const MAX_SLOTS = 12;
/** exercises that need a pull-up bar at home */
const BAR_EX = new Set(['pull-up', 'chin-up', 'hanging-leg-raise', 'hanging-knee-raise', 'dead-hang']);

const defaultSlot = (e: Exercise): Slot =>
  e.kind === 'time' ? { ex: e.id, sets: 3, reps: [30, 45] } : e.kind === 'bodyweight' ? { ex: e.id, sets: 3, reps: [8, 15] } : { ex: e.id, sets: 3, reps: [8, 12] };

/** What a plan needs from its exercises: a gym, or at home dumbbells and a pull-up bar. */
function needsOf(days: DraftDay[]): Kit[] {
  const ex = days.flatMap((d) => d.slots.map((s) => EX[s.ex])).filter(Boolean);
  if (ex.some((e) => e.equipment.every((q) => q === 'barbell' || q === 'machine' || q === 'cable'))) return ['gym'];
  const out: Kit[] = [];
  if (ex.some((e) => e.equipment.includes('dumbbell') && !e.equipment.includes('bodyweight'))) out.push('dumbbells');
  if (ex.some((e) => BAR_EX.has(e.id))) out.push('bar');
  return out;
}

const fromProgram = (p: Program): DraftDay[] => p.plan.map((d, i) => ({
  key: uid(), name: d.name, slots: d.slots.map((s) => ({ ...s, reps: [s.reps[0], s.reps[1]] as [number, number] })),
  on: (p.week ?? []).flatMap((w, wd) => (w === i ? [wd] : [])),
}));

export function BuildPlan() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const mine = useStore((s) => s.myPrograms);
  const current = useStore((s) => s.programId);
  const editing = id ? mine.find((p) => p.id === id) ?? null : null;
  const from = params.get('from');
  const source = editing ?? (from ? PROGRAM[from] ?? mine.find((p) => p.id === from) ?? null : null);

  const [name, setName] = useState(() => (editing ? editing.name : source ? `${source.name}, my version` : ''));
  const [days, setDays] = useState<DraftDay[]>(() => (source ? fromProgram(source) : [{ key: uid(), name: 'Day 1', slots: [], on: [] }]));
  const [useNow, setUseNow] = useState(!editing || editing.id === current);
  const [picker, setPicker] = useState<{ day: number; open: boolean }>({ day: 0, open: false });
  const [tried, setTried] = useState(false);

  const empty = days.findIndex((d) => !d.slots.length);
  const tied = days.some((d) => d.on.length > 0);
  const dayless = tied ? days.findIndex((d) => !d.on.length) : -1;
  const problem = !name.trim() ? 'Give the plan a name.'
    : empty >= 0 ? `Add at least one exercise to ${days[empty].name || `session ${empty + 1}`}.`
      : dayless >= 0 ? `Pick days for ${days[dayless].name || `session ${dayless + 1}`}, or clear the days on every session to run them in turn.` : '';
  /** a day of the week belongs to one session: picking it here takes it off any other */
  const toggleDay = (i: number, wd: number) => setDays((ds) => ds.map((d, j) => (j === i
    ? { ...d, on: d.on.includes(wd) ? d.on.filter((x) => x !== wd) : [...d.on, wd].sort((a, b) => a - b) }
    : { ...d, on: d.on.filter((x) => x !== wd) })));

  const patchDay = (i: number, patch: Partial<DraftDay>) => setDays((ds) => ds.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  const patchSlot = (i: number, k: number, patch: Partial<Slot>) => setDays((ds) => ds.map((d, j) => (j === i ? { ...d, slots: d.slots.map((s, m) => (m === k ? { ...s, ...patch } : s)) } : d)));
  const moveSlot = (i: number, k: number, by: -1 | 1) => setDays((ds) => ds.map((d, j) => {
    if (j !== i) return d;
    const to = k + by;
    if (to < 0 || to >= d.slots.length) return d;
    const slots = [...d.slots];
    [slots[k], slots[to]] = [slots[to], slots[k]];
    return { ...d, slots };
  }));
  const removeSlot = (i: number, k: number) => setDays((ds) => ds.map((d, j) => (j === i ? { ...d, slots: d.slots.filter((_, m) => m !== k) } : d)));
  const addDay = () => setDays((ds) => (ds.length >= MAX_DAYS ? ds : [...ds, { key: uid(), name: `Day ${ds.length + 1}`, slots: [], on: [] }]));
  const removeDay = (i: number) => {
    const before = days;
    setDays((ds) => ds.filter((_, j) => j !== i));
    toast(`Removed ${days[i].name || `session ${i + 1}`}`, { label: 'Undo', run: () => setDays(before) });
  };

  const save = () => {
    setTried(true);
    if (problem) return;
    const planId = editing?.id ?? `my-${uid()}`;
    const plan = days.map((d, i) => ({ name: d.name.trim() || `Day ${i + 1}`, slots: d.slots }));
    const needs = needsOf(days);
    const week: (number | null)[] = Array(7).fill(null);
    days.forEach((d, i) => d.on.forEach((wd) => { week[wd] = i; }));
    const onDays = week.filter((w) => w !== null).length;
    const prog: Program = {
      id: planId,
      name: name.trim().slice(0, 40),
      days: tied ? onDays : plan.length,
      ...(tied ? { week } : {}),
      where: needs.includes('gym') ? 'Gym' : 'Home',
      level: 'Your plan',
      blurb: tied ? `${plural(onDays, 'day')} a week on set days, made by you.` : `${plural(plan.length, 'session')} a week, made by you.`,
      plan,
      needs,
      mine: true,
    };
    const s = useStore.getState();
    s.saveProgram(prog);
    if (useNow && (current !== planId || !editing)) s.setProgram(planId);
    toast(editing ? `Saved ${prog.name}.` : `Saved ${prog.name}${useNow ? '. It’s your plan now.' : '.'}`);
    navigate(`/train/plans/${planId}`, { replace: !!editing });
  };

  const back = editing ? `/train/plans/${editing.id}` : from ? `/train/plans/${from}` : '/train/plans';

  return (
    <div className="page page--narrow pb">
      <header className="page-head">
        <div>
          <Link to={back} className="wk-crumb"><Icon name="left" size="sm" />{editing || from ? 'Back to the plan' : 'Plans'}</Link>
          <h1>{editing ? 'Edit your plan' : 'Build a plan'}</h1>
          <p>Sessions run in turn, or give each one its days of the week. Forkbell suggests your weights as you log.</p>
        </div>
      </header>

      <section className="card pb-name">
        <label className="small set-label" htmlFor="pb-name">Plan name</label>
        <input id="pb-name" className="input" value={name} maxLength={40} placeholder="My push, pull and legs" onChange={(e) => setName(e.target.value)} />
        <div className="pb-sum small muted">
          {plural(days.length, 'session')} · {plural(days.reduce((k, d) => k + d.slots.length, 0), 'exercise')} · {needsOf(days).includes('gym') ? 'needs a gym' : 'works at home'}
        </div>
      </section>

      <ol className="pb-days">
        {days.map((d, i) => (
          <li key={d.key} className="card pb-day">
            <div className="pb-day__head">
              <span className="pb-day__n">{String(i + 1).padStart(2, '0')}</span>
              <label className="sr-only" htmlFor={`pb-day-${d.key}`}>Session {i + 1} name</label>
              <input id={`pb-day-${d.key}`} className="input pb-day__name" value={d.name} maxLength={30} placeholder={`Day ${i + 1}`} onChange={(e) => patchDay(i, { name: e.target.value })} />
              <span className="pb-day__time small muted">{d.slots.length ? `about ${estimateMinutes(d.slots)} min` : ''}</span>
              {days.length > 1 && <button type="button" className="btn btn--ghost btn--icon btn--sm" aria-label={`Remove ${d.name || `session ${i + 1}`}`} onClick={() => removeDay(i)}><Icon name="trash" size="sm" /></button>}
            </div>
            <div className="pb-week" role="group" aria-label={`Days of the week for ${d.name || `session ${i + 1}`}`}>
              <span className="pb-week__label small muted">Days</span>
              {WD.map((w, wd) => {
                const on = d.on.includes(wd);
                const other = !on && days.some((x) => x.on.includes(wd));
                return (
                  <button key={w} type="button" className={`pb-wd${on ? ' is-on' : other ? ' is-other' : ''}`} aria-pressed={on} aria-label={WEEKDAYS[wd]} onClick={() => toggleDay(i, wd)}>
                    {w.slice(0, 2)}
                  </button>
                );
              })}
              {d.slots.length > 0 && <span className="pb-works small muted">Works {partsText(sessionParts(d)).toLowerCase()}</span>}
            </div>

            {d.slots.length ? (
              <ul className="pb-slots">
                {d.slots.map((s, k) => {
                  const e = EX[s.ex];
                  const timed = e?.kind === 'time';
                  return (
                    <li key={`${s.ex}-${k}`} className="pb-slot">
                      <ExThumb id={s.ex} />
                      <div className="pb-slot__main">
                        <b>{e?.name ?? s.ex}</b>
                        <div className="pb-slot__ctl">
                          <span className="pb-step" role="group" aria-label={`${e?.name}: sets`}>
                            <button type="button" aria-label="One set fewer" disabled={s.sets <= 1} onClick={() => patchSlot(i, k, { sets: s.sets - 1 })}><Icon name="minus" size="sm" /></button>
                            <span className="mono">{s.sets}</span>
                            <button type="button" aria-label="One set more" disabled={s.sets >= 10} onClick={() => patchSlot(i, k, { sets: s.sets + 1 })}><Icon name="plus" size="sm" /></button>
                            <small>sets</small>
                          </span>
                          <span className="pb-reps">
                            <RepIn label={`${e?.name}: lowest ${timed ? 'seconds' : 'reps'}`} value={s.reps[0]} max={timed ? 300 : 100} onChange={(v) => patchSlot(i, k, { reps: [v, Math.max(v, s.reps[1])] })} />
                            <span aria-hidden="true">to</span>
                            <RepIn label={`${e?.name}: highest ${timed ? 'seconds' : 'reps'}`} value={s.reps[1]} max={timed ? 300 : 100} onChange={(v) => patchSlot(i, k, { reps: [Math.min(v, s.reps[0]), v] })} />
                            <small>{timed ? 'sec' : 'reps'}</small>
                          </span>
                        </div>
                      </div>
                      <div className="pb-slot__tools">
                        <button type="button" className="btn btn--ghost btn--icon btn--sm" aria-label={`Move ${e?.name} up`} disabled={k === 0} onClick={() => moveSlot(i, k, -1)}><Icon name="left" size="sm" className="pb-up" /></button>
                        <button type="button" className="btn btn--ghost btn--icon btn--sm" aria-label={`Move ${e?.name} down`} disabled={k === d.slots.length - 1} onClick={() => moveSlot(i, k, 1)}><Icon name="right" size="sm" className="pb-down" /></button>
                        <button type="button" className="btn btn--ghost btn--icon btn--sm" aria-label={`Remove ${e?.name}`} onClick={() => removeSlot(i, k)}><Icon name="x" size="sm" /></button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className={`pb-empty small${tried ? ' is-error' : ''}`}>No exercises yet.</p>
            )}
            <button type="button" className="btn btn--tint btn--sm pb-add" disabled={d.slots.length >= MAX_SLOTS} onClick={() => setPicker({ day: i, open: true })}>
              <Icon name="plus" size="sm" />Add exercises
            </button>
          </li>
        ))}
      </ol>

      {days.length < MAX_DAYS && (
        <button type="button" className="pb-newday" onClick={addDay}><Icon name="plus" size="sm" />Add a session</button>
      )}

      <div className="pb-foot">
        <label className="pb-use">
          <input type="checkbox" checked={useNow} onChange={(e) => setUseNow(e.target.checked)} />
          <span>Use this plan on Train</span>
        </label>
        <div className="grow" />
        {tried && problem && <span className="pb-problem small" role="alert">{problem}</span>}
        <button type="button" className="btn btn--primary btn--lg" onClick={save}>{editing ? 'Save changes' : 'Save plan'}</button>
      </div>

      <ExercisePicker
        open={picker.open}
        dayName={days[picker.day]?.name || `session ${picker.day + 1}`}
        chosen={days[picker.day]?.slots.map((s) => s.ex) ?? []}
        full={(days[picker.day]?.slots.length ?? 0) >= MAX_SLOTS}
        onClose={() => setPicker((p) => ({ ...p, open: false }))}
        onToggle={(e) => setDays((ds) => ds.map((d, j) => {
          if (j !== picker.day) return d;
          const has = d.slots.some((s) => s.ex === e.id);
          if (has) return { ...d, slots: d.slots.filter((s) => s.ex !== e.id) };
          return d.slots.length >= MAX_SLOTS ? d : { ...d, slots: [...d.slots, defaultSlot(e)] };
        }))}
      />
    </div>
  );
}

function RepIn({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (v: number) => void }) {
  const [text, setText] = useState(String(value));
  const [focus, setFocus] = useState(false);
  return (
    <input
      className="input num pb-rep"
      inputMode="numeric"
      aria-label={label}
      value={focus ? text : String(value)}
      onFocus={() => { setText(String(value)); setFocus(true); }}
      onBlur={() => setFocus(false)}
      onChange={(e) => {
        setText(e.target.value);
        const n = Math.round(Number(e.target.value));
        if (Number.isFinite(n) && n >= 1 && n <= max) onChange(n);
      }}
    />
  );
}

function ExercisePicker({ open, dayName, chosen, full, onClose, onToggle }: { open: boolean; dayName: string; chosen: string[]; full: boolean; onClose: () => void; onToggle: (e: Exercise) => void }) {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<Group | 'all'>('all');
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const list = useMemo(
    () => EXERCISES.filter((e) => (group === 'all' || e.group === group) && words.every((w) => `${e.name} ${e.muscles} ${e.equipment.join(' ')}`.toLowerCase().includes(w))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [q, group],
  );
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={`Add to ${dayName}`}
      wide
      footer={<button type="button" className="btn btn--line btn--block" onClick={onClose}>Done{chosen.length ? ` · ${plural(chosen.length, 'exercise')}` : ''}</button>}
    >
      <div className="pb-pick__filters">
        <div className="input-wrap input-wrap--search">
          <Icon name="search" size="sm" />
          <input className="input" type="search" placeholder="Squat, row, triceps…" aria-label="Search exercises" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="chips">
          <button type="button" className="chip" aria-pressed={group === 'all'} onClick={() => setGroup('all')}>All</button>
          {GROUPS.map((g) => <button key={g.id} type="button" className="chip" aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>{g.label}</button>)}
        </div>
      </div>
      <ul className="pb-pick">
        {list.map((e) => {
          const on = chosen.includes(e.id);
          return (
            <li key={e.id}>
              <button type="button" className={`pb-pick__row${on ? ' is-on' : ''}`} aria-pressed={on} disabled={!on && full} onClick={() => onToggle(e)}>
                <ExThumb id={e.id} />
                <span className="pb-pick__main">
                  <b>{e.name}</b>
                  <small>{e.muscles}</small>
                </span>
                <span className="pb-pick__tick" aria-hidden="true">{on ? <Icon name="check" size="sm" /> : <Icon name="plus" size="sm" />}</span>
              </button>
            </li>
          );
        })}
        {!list.length && <li className="small muted" style={{ padding: '16px 0' }}>No exercise matches that.</li>}
      </ul>
    </Sheet>
  );
}
