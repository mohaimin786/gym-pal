/*
  The plan library (/train/plans): the ready-made plans and the user's own, filtered by where and how often.
  A plan's page (/train/plans/:id): every session with its exercises, and buttons to use it, copy it, or set
  starting weights (what the user can lift now, which sets the first session's weights).
*/
import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Icon, Sheet, toast } from '../components/ui';
import { ExThumb, hasDemo } from '../components/ExerciseDemo';
import { ExerciseSheet } from '../components/workout/ExerciseInfo';
import { StartingLifts } from '../components/plans/StartingLifts';
import { PartSets, PlanFit, WeekStrip } from '../components/plans/PlanInsights';
import { PART_LABEL, WD, daysOfSession, sessionParts, startText, weekOf } from '../lib/body';
import { dayKey } from '../lib/dates';
import { PROGRAM, PROGRAMS, AIM_LABEL, type Program } from '../data/programs';
import { EX } from '../data/exercises';
import { kitText, mainLifts } from '../lib/planfind';
import { uid, useStore } from '../lib/store';
import { downloadPlan, makePlan, readPlanFile, type PlanRead } from '../lib/planfile';
import { plural } from '../lib/format';
import { estimateMinutes, repText } from './Today';
import '../styles/workout.css';
import '../styles/plans.css';

type Where = 'all' | 'gym' | 'home';
const WHERE: { id: Where; label: string }[] = [
  { id: 'all', label: 'Anywhere' },
  { id: 'gym', label: 'Gym' },
  { id: 'home', label: 'Home' },
];

const isGym = (p: Program) => (p.needs ?? []).includes('gym');
/** hard sets in one week of the plan */
const sets = (p: Program) => weekOf(p).reduce<number>((k, d) => (d === null || !p.plan[d] ? k : k + p.plan[d].slots.reduce((a, s) => a + s.sets, 0)), 0);
export const planMinutes = (p: Program) => p.minutes ?? Math.round(p.plan.reduce((k, d) => k + estimateMinutes(d.slots), 0) / p.plan.length / 5) * 5;

/** A few exercises from across a plan for its card, the main lifts of each session first, and ones with a drawing ahead of ones without. */
export function previewIds(p: Program, n = 4) {
  const all: string[] = [];
  for (let i = 0; i < 12; i++) for (const d of p.plan) { const s = d.slots[i]; if (s && !all.includes(s.ex)) all.push(s.ex); }
  return [...all.filter(hasDemo), ...all.filter((x) => !hasDemo(x))].slice(0, n);
}

export function PlanCard({ p, current }: { p: Program; current: boolean }) {
  return (
    <Link to={`/train/plans/${p.id}`} className={`card pl-card${current ? ' is-current' : ''}`}>
      <div className="pl-card__top">
        <span className="pl-card__days"><b>{p.days}</b><small>{p.days === 1 ? 'day' : 'days'}</small></span>
        {current ? <span className="pill pill--accent"><Icon name="check" size="sm" />In use</span> : p.mine ? <span className="pill">Yours</span> : <span className="pill">{p.level}</span>}
      </div>
      <h3 className="pl-card__name">{p.name}</h3>
      <p className="pl-card__blurb">{p.blurb}</p>
      <div className="pl-card__pics" aria-hidden="true">{previewIds(p).map((x) => <ExThumb key={x} id={x} />)}</div>
      <div className="pl-card__meta">
        <span><Icon name="timer" size="sm" />{planMinutes(p)} min</span>
        <span><Icon name={isGym(p) ? 'train' : 'house'} size="sm" />{kitText(p)}</span>
        <Icon name="right" size="sm" />
      </div>
    </Link>
  );
}

export function PlansPage() {
  const navigate = useNavigate();
  const mine = useStore((s) => s.myPrograms);
  const current = useStore((s) => s.programId);
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [found, setFound] = useState<Extract<PlanRead, { ok: true }> | null>(null);

  const pick = async (file: File) => {
    setError('');
    if (file.size > 512 * 1024) { setError('That file is too big to be a Forkbell plan.'); return; }
    try {
      const read = readPlanFile(JSON.parse(await file.text()));
      if (read.ok) setFound(read);
      else setError(read.error);
    } catch {
      setError('That file could not be read. Pick a .json plan file.');
    }
  };

  const add = () => {
    if (!found) return;
    const id = `my-${uid()}`;
    const s = useStore.getState();
    s.saveProgram(makePlan(id, found.name, found.plan, found.week));
    s.setProgram(id);
    setFound(null);
    toast(`Added ${found.name}. It’s the plan you’re using now.`);
    navigate(`/train/plans/${id}`);
  };
  const [where, setWhere] = useState<Where>('all');
  const [days, setDays] = useState<number | null>(null);
  const list = PROGRAMS.filter((p) => (where === 'all' || (where === 'gym') === isGym(p)) && (days == null || p.days === days));
  const dayOpts = [2, 3, 4, 5, 6];

  return (
    <div className="page pl-page">
      <header className="page-head">
        <div>
          <Link to="/train" className="wk-crumb"><Icon name="left" size="sm" />Train</Link>
          <h1>Plans</h1>
          <p>{PROGRAMS.length} ready-made plans for the gym and for home, and any you make yourself.</p>
        </div>
      </header>

      <Link to="/train/find" className="pl-finder">
        <span className="pl-finder__ico"><Icon name="goal" /></span>
        <span className="grow">
          <b>Not sure which to pick?</b>
          <span>Answer six quick questions and see the three plans that fit you best.</span>
        </span>
        <span className="btn btn--cream btn--sm">Find my plan<Icon name="right" size="sm" /></span>
      </Link>

      <section className="pl-section" aria-labelledby="pl-mine">
        <div className="pl-section__head">
          <h2 id="pl-mine">Your plans</h2>
          <div className="pl-head-actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => fileRef.current?.click()}><Icon name="upload" size="sm" />Import a plan</button>
            {mine.length > 0 && <Link className="btn btn--ghost btn--sm" to="/train/build"><Icon name="plus" size="sm" />Build a plan</Link>}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json,text/plain,application/octet-stream"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void pick(f);
            }}
          />
        </div>
        {error && <p className="small pl-import-error" role="alert">{error}</p>}
        <div className="pl-grid">
          {mine.map((p) => <PlanCard key={p.id} p={p} current={p.id === current} />)}
          <Link to="/train/build" className={`pl-new${mine.length ? '' : ' pl-new--row'}`}>
            <span className="pl-new__ico"><Icon name="plus" /></span>
            <span className="pl-new__text"><b>Build your own</b><span>Pick the days, the exercises, the sets and the reps.</span></span>
            {!mine.length && <Icon name="right" size="sm" />}
          </Link>
        </div>
      </section>

      <section className="pl-section" aria-labelledby="pl-lib">
        <div className="pl-section__head">
          <h2 id="pl-lib">Library</h2>
        </div>
        <div className="pl-filters">
          <div className="chips" role="group" aria-label="Where you train">
            {WHERE.map((w) => <button key={w.id} type="button" className="chip" aria-pressed={where === w.id} onClick={() => setWhere(w.id)}>{w.label}</button>)}
          </div>
          <div className="chips" role="group" aria-label="Days a week">
            <button type="button" className="chip" aria-pressed={days == null} onClick={() => setDays(null)}>Any days</button>
            {dayOpts.map((d) => <button key={d} type="button" className="chip" aria-pressed={days === d} onClick={() => setDays(days === d ? null : d)}>{d} days</button>)}
          </div>
        </div>
        {list.length ? (
          <div className="pl-grid">{list.map((p) => <PlanCard key={p.id} p={p} current={p.id === current} />)}</div>
        ) : (
          <div className="card pl-none">
            <p className="small muted">No plan in the library has {days} days {where === 'home' ? 'at home' : where === 'gym' ? 'at the gym' : ''}.</p>
            <button type="button" className="btn btn--line btn--sm" onClick={() => { setDays(null); setWhere('all'); }}>Show all plans</button>
          </div>
        )}
      </section>

      <Sheet
        open={!!found}
        onClose={() => setFound(null)}
        title="Add this plan?"
        footer={
          <div className="pl-import-foot">
            <button type="button" className="btn btn--ghost" onClick={() => setFound(null)}>Cancel</button>
            <button type="button" className="btn btn--primary" onClick={add}>Add and use it</button>
          </div>
        }
      >
        {found && (
          <div className="stack">
            <p><b>{found.name}</b></p>
            <p className="small muted">
              {found.week
                ? `${plural(found.plan.length, 'session')} on set days, ${plural(found.week.filter((w) => w !== null).length, 'day')} a week.`
                : `${plural(found.plan.length, 'session')}, done in turn.`}{' '}
              It is added to your plans; your log and other plans stay as they are.
            </p>
            <ul className="pl-import-list">
              {found.plan.map((d, i) => {
                const on = (found.week ?? []).flatMap((w, wd) => (w === i ? [WD[wd]] : []));
                return (
                  <li key={i}>
                    <b>{d.name}</b>
                    <span className="small muted">{on.length ? `${on.join(', ')} · ` : ''}{plural(d.slots.length, 'exercise')}</span>
                  </li>
                );
              })}
            </ul>
            {found.skipped.length > 0 && (
              <p className="small muted">Left out, as they are not in the exercise library: {found.skipped.join(', ')}.</p>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ---------- one plan ---------- */
export function PlanDetail() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const mine = useStore((s) => s.myPrograms);
  const current = useStore((s) => s.programId);
  const unit = useStore((s) => s.units.weight);
  const lifts = useStore((s) => s.lifts);
  const setLifts = useStore((s) => s.setLifts);
  const removeProgram = useStore((s) => s.removeProgram);
  const p = PROGRAM[id] ?? mine.find((x) => x.id === id);
  const [view, setView] = useState({ id: '', open: false });
  const [liftsOpen, setLiftsOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const total = useMemo(() => (p ? sets(p) : 0), [p]);

  if (!p) {
    return (
      <div className="page page--narrow">
        <Link to="/train/plans" className="wk-crumb"><Icon name="left" size="sm" />Plans</Link>
        <div className="card" style={{ marginTop: 16 }}>
          <h2>That plan isn’t here</h2>
          <p className="small muted" style={{ marginTop: 6 }}>It may have been deleted.</p>
          <Link className="btn btn--line" to="/train/plans" style={{ marginTop: 14 }}>See all plans</Link>
        </div>
      </div>
    );
  }

  const inUse = p.id === current;
  const asks = mainLifts(p).length > 0;

  const use = () => {
    const before = useStore.getState();
    const prev = { programId: before.programId, nextDay: before.nextDay };
    before.setProgram(p.id);
    toast(`Now using ${p.name}. ${startText(p, dayKey())}.`, { label: 'Undo', run: () => useStore.setState(prev) });
    if (asks) setLiftsOpen(true);
  };

  return (
    <div className="page pl-page">
      <header className="page-head pl-head">
        <div>
          <Link to="/train/plans" className="wk-crumb"><Icon name="left" size="sm" />Plans</Link>
          <h1>{p.name}</h1>
          <p>{p.blurb}</p>
          <div className="pl-pills">
            <span className="pill pill--accent">{plural(p.days, 'day')} a week</span>
            <span className="pill"><Icon name="timer" size="sm" />About {planMinutes(p)} min</span>
            <span className="pill"><Icon name={isGym(p) ? 'train' : 'house'} size="sm" />{kitText(p)}</span>
            {p.mine ? <span className="pill">Your plan</span> : <span className="pill">{p.level}</span>}
            {(p.aims ?? []).slice(0, 2).map((a) => <span key={a} className="pill">{AIM_LABEL[a]}</span>)}
            {p.focus && <span className="pill">{p.focus}</span>}
          </div>
        </div>
      </header>

      <div className="pl-actions">
        {inUse ? (
          <Link className="btn btn--primary btn--lg" to="/train"><Icon name="check" size="sm" />In use: go to Train</Link>
        ) : (
          <button type="button" className="btn btn--primary btn--lg" onClick={use}>Use this plan<Icon name="right" size="sm" /></button>
        )}
        {asks && <button type="button" className="btn btn--line btn--lg" onClick={() => setLiftsOpen(true)}>Set starting weights</button>}
        {p.mine ? (
          <>
            <Link className="btn btn--line btn--lg" to={`/train/build/${p.id}`}><Icon name="edit" size="sm" />Edit</Link>
            <button type="button" className="btn btn--ghost btn--lg" onClick={() => { downloadPlan(p); toast('Plan saved as a file. Import it on any device in Plans.'); }}><Icon name="download" size="sm" />Save as a file</button>
            <button type="button" className="btn btn--ghost btn--lg" onClick={() => setConfirmDelete(true)}><Icon name="trash" size="sm" />Delete</button>
          </>
        ) : (
          <Link className="btn btn--ghost btn--lg" to={`/train/build?from=${p.id}`}><Icon name="edit" size="sm" />Copy and change</Link>
        )}
      </div>

      <WeekStrip p={p} />
      <div className="pl-insights">
        <PartSets p={p} />
        <PlanFit p={p} />
      </div>

      <p className="pl-sum small muted">
        {p.week ? `${plural(p.plan.length, 'session')}, each on its own days` : `${plural(p.plan.length, 'session')} in turn`}, {plural(total, 'set')} a week. Tap an exercise to see how it’s done.
      </p>

      <div className="pl-days">
        {p.plan.map((d, di) => (
          <section key={`${d.name}-${di}`} className="card pl-day" aria-labelledby={`pl-day-${di}`}>
            <div className="pl-day__head">
              <span className="pl-day__n">{String(di + 1).padStart(2, '0')}</span>
              <div className="grow">
                <h2 id={`pl-day-${di}`}>{d.name}</h2>
                <div className="label">{plural(d.slots.length, 'exercise')} · {plural(d.slots.reduce((k, s) => k + s.sets, 0), 'set')} · about {estimateMinutes(d.slots)} min</div>
              </div>
            </div>
            <div className="pl-day__parts">
              {p.week && <span className="pill pill--accent"><Icon name="calendar" size="sm" />{daysOfSession(p, di)}</span>}
              {sessionParts(d).map((part) => <span key={part} className="tag">{PART_LABEL[part]}</span>)}
            </div>
            <ul className="pl-rows">
              {d.slots.map((s, si) => (
                <li key={`${s.ex}-${si}`}>
                  <button type="button" className="pl-row" onClick={() => setView({ id: s.ex, open: true })}>
                    <ExThumb id={s.ex} />
                    <span className="pl-row__main">
                      <b>{EX[s.ex]?.name ?? s.ex}</b>
                      <small>{EX[s.ex]?.muscles}</small>
                    </span>
                    <span className="pl-row__sr mono">{s.sets} × {repText(s.ex, s.reps)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <ExerciseSheet id={view.id} open={view.open} onClose={() => setView((v) => ({ ...v, open: false }))} />

      <Sheet open={liftsOpen} onClose={() => setLiftsOpen(false)} title="What can you lift now?" wide>
        <p className="small muted" style={{ marginBottom: 14 }}>
          For each lift, a weight you can do for a few clean reps. Forkbell sets your first session a little under it.
          Leave out anything you haven’t done.
        </p>
        <StartingLifts
          program={p}
          unit={unit}
          initial={lifts}
          saveLabel="Save starting weights"
          onSkip={() => setLiftsOpen(false)}
          onSave={(l) => {
            setLifts(l);
            setLiftsOpen(false);
            const n = Object.keys(l).length;
            toast(n ? `Saved ${plural(n, 'starting weight')}.` : 'Nothing to save yet.');
          }}
        />
      </Sheet>

      <Sheet
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={`Delete ${p.name}?`}
        footer={
          <div className="pl-sheet-foot">
            <button type="button" className="btn btn--ghost" onClick={() => setConfirmDelete(false)}>Keep it</button>
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => {
                const copy = p;
                removeProgram(p.id);
                setConfirmDelete(false);
                navigate('/train/plans', { replace: true });
                toast(`Deleted ${copy.name}`, { label: 'Undo', run: () => useStore.getState().saveProgram(copy) });
              }}
            >
              Delete plan
            </button>
          </div>
        }
      >
        <p className="small">{inUse ? 'You are using this plan now, so Train goes back to Full body. ' : ''}Your logged sessions stay in your history.</p>
      </Sheet>
    </div>
  );
}
