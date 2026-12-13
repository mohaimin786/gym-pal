/*
  Train: the plan in use with its sessions as tabs, the next one ready to start (or the one in progress to resume),
  ways to change the plan, and every finished session with its time, sets, weight lifted and new bests.
*/
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Empty, Icon, useTick } from '../components/ui';
import type { IconName } from '../components/icons';
import { SessionSheet } from '../components/workout/SessionSheet';
import { ExThumb } from '../components/ExerciseDemo';
import { bestsBySession, bigDuration, exName, weekStart } from '../components/workout/util';
import { programById, useStore, type Session } from '../lib/store';
import { doneSets, sessionDay, volume } from '../lib/history';
import { addDays, dayKey, fromKey, longDay } from '../lib/dates';
import { minutes, n0, toUnitW } from '../lib/format';
import { EX, EXERCISES } from '../data/exercises';
import { daysOfSession, upNext } from '../lib/body';
import { estimateMinutes, groupsOf, lastDayText, repText } from './Today';
import '../styles/workout.css';

const LINKS: { to: string; icon: IconName; tone: string; title: string; note: string }[] = [
  { to: '/train/plans', icon: 'list', tone: '', title: 'Browse plans', note: 'Ready-made plans for the gym and for home' },
  { to: '/train/find', icon: 'goal', tone: 'ico--good', title: 'Find my plan', note: 'A few questions about your goal, days and kit' },
  { to: '/train/build', icon: 'edit', tone: 'ico--ochre', title: 'Build your own', note: 'Pick the days and the exercises' },
  { to: '/train/exercises', icon: 'train', tone: 'ico--plain', title: 'Exercise library', note: `${EXERCISES.length} exercises with how-to cues` },
];

const pad2 = (i: number) => String(i + 1).padStart(2, '0');

export function Train() {
  const navigate = useNavigate();
  const nextDay = useStore((s) => s.nextDay);
  const active = useStore((s) => s.active);
  const sessions = useStore((s) => s.sessions);
  const unit = useStore((s) => s.units.weight);
  const startSession = useStore((s) => s.startSession);
  const program = useStore((s) => programById(s, s.programId));
  const n = program.plan.length;
  const todayKey = dayKey();
  const up = upNext(program, nextDay, todayKey, sessions.filter((x) => x.programId === program.id && sessionDay(x) === todayKey).map((x) => x.day));
  const next = up.day;
  const [picked, setPicked] = useState<{ id: string; day: number } | null>(null);
  const day = picked && picked.id === program.id && picked.day < n ? picked.day : next;
  const plan = program.plan[day];
  const [view, setView] = useState<{ s: Session; open: boolean; n: number } | null>(null);
  const [limit, setLimit] = useState(10);
  const tabsRef = useRef<HTMLDivElement>(null);
  useTick(!!active, 30_000);

  // on a narrow screen the session tabs scroll sideways: keep the chosen one in view
  useEffect(() => {
    const box = tabsRef.current;
    const el = box?.querySelector<HTMLElement>('[aria-checked="true"]');
    if (!box || !el) return;
    const b = box.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.right > b.right - 20) box.scrollLeft += r.right - b.right + 20;
    else if (r.left < b.left + 20) box.scrollLeft -= b.left + 20 - r.left;
  }, [day, program.id, active]);

  const today = dayKey();
  const ordered = useMemo(() => [...sessions].sort((a, b) => b.start - a.start), [sessions]);
  const fresh = useMemo(() => bestsBySession(sessions), [sessions]);
  const mon = weekStart(today);
  const sun = addDays(mon, 6);
  const thisWeek = sessions.filter((s) => {
    const k = sessionDay(s);
    return k >= mon && k <= sun;
  }).length;
  const lastOf = (i: number) => ordered.find((s) => s.programId === program.id && s.day === i);
  const doneThisWeek = (i: number) => {
    const s = lastOf(i);
    return !!s && sessionDay(s) >= mon;
  };

  const start = () => {
    if (!active) startSession(day);
    navigate('/train/session');
  };
  const openSession = (s: Session) => setView((v) => ({ s, open: true, n: (v?.n ?? 0) + 1 }));

  // history, newest first, in months
  const months: { key: string; label: string; items: Session[] }[] = [];
  for (const s of ordered.slice(0, limit)) {
    const d = new Date(s.start);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (months[months.length - 1]?.key !== key) months.push({ key, label: d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), items: [] });
    months[months.length - 1].items.push(s);
  }

  let hero;
  if (active) {
    const total = active.ex.reduce((k, e) => k + e.sets.length, 0);
    const done = active.ex.reduce((k, e) => k + e.sets.filter((x) => x.done).length, 0);
    hero = (
      <section className="card card--night card--fill wk-hero wk-night" aria-labelledby="wk-hero-title">
        <div className="eyebrow wk-live"><i aria-hidden="true" />Session in progress</div>
        <h2 id="wk-hero-title" className="session__title">{active.name}</h2>
        <div className="session__meta">Started {minutes(Date.now() - active.start)} ago · {done} of {total} sets ticked</div>
        <div className="wk-nightbar" role="progressbar" aria-label="Sets ticked" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
          <i style={{ ['--k' as string]: total ? done / total : 0 }} />
        </div>
        <ol className="ex-list">
          {active.ex.map((e, i) => {
            const d = e.sets.filter((x) => x.done).length;
            return (
              <li key={`${e.ex}-${i}`}>
                <span className="n">{pad2(i)}</span>
                <ExThumb id={e.ex} />
                <span className="ex-list__name">{exName(e.ex)}<small>{EX[e.ex]?.muscles}</small></span>
                <span className={`sr${d === e.sets.length ? ' is-done' : ''}`}>{d} of {e.sets.length} sets</span>
              </li>
            );
          })}
        </ol>
        <div className="spread push wk-hero__foot" style={{ marginTop: 22 }}>
          <span className="small muted">Sets are saved as you tick them.</span>
          <Link className="btn btn--cream btn--lg" to="/train/session">Resume session<Icon name="right" size="sm" /></Link>
        </div>
      </section>
    );
  } else {
    const last = lastOf(day);
    const sets = plan.slots.reduce((k, s) => k + s.sets, 0);
    hero = (
      <section className="card card--night card--fill wk-hero wk-night" aria-labelledby="wk-hero-title">
        <div ref={tabsRef} className="wk-daytabs" role="radiogroup" aria-label={`Sessions in ${program.name}`}>
          {program.plan.map((d, i) => (
            <button key={`${d.name}-${i}`} type="button" role="radio" aria-checked={i === day} className="wk-daytab" onClick={() => setPicked({ id: program.id, day: i })}>
              {i === next ? <i className="wk-daytab__next" aria-hidden="true" /> : doneThisWeek(i) ? <Icon name="check" size="sm" /> : null}
              {d.name}
              {i === next ? <span className="sr-only">, next</span> : doneThisWeek(i) ? <span className="sr-only">, done this week</span> : null}
            </button>
          ))}
        </div>
        <div className="eyebrow wk-hero__eyebrow">
          {day !== next ? 'Another session' : up.rest ? `Rest day today · next: ${up.when}` : up.when === 'Today' ? 'Today' : up.when ? `Next: ${up.when}` : 'Next session'}
          {' · '}{program.week ? daysOfSession(program, day) : `${day + 1} of ${n}`}
        </div>
        <h2 id="wk-hero-title" className="session__title">{plan.name}</h2>
        <div className="session__meta">About {estimateMinutes(plan.slots)} min · {plan.slots.length} exercises · {sets} sets</div>
        <ol className="ex-list">
          {plan.slots.map((x, i) => (
            <li key={`${x.ex}-${i}`}>
              <span className="n">{pad2(i)}</span>
              <ExThumb id={x.ex} />
              <span className="ex-list__name">{exName(x.ex)}<small>{EX[x.ex]?.muscles}</small></span>
              <span className="sr">{x.sets} × {repText(x.ex, x.reps)}</span>
            </li>
          ))}
        </ol>
        <div className="tags">{groupsOf(plan.slots.map((x) => x.ex)).map((g) => <span key={g} className="tag">{g}</span>)}</div>
        <div className="spread push wk-hero__foot">
          <span className="small muted">
            {last ? `Last done ${lastDayText(sessionDay(last), today)}` : 'Not done yet'}
            {day !== next && (program.week
              ? ` · ${up.when === 'Today' ? 'today’s' : `${up.when}’s`} session is ${program.plan[next].name}`
              : ` · next in order is ${program.plan[next].name}`)}
          </span>
          <button type="button" className="btn btn--cream btn--lg" onClick={start}>
            {day === next ? 'Start session' : `Start ${plan.name}`}<Icon name="right" size="sm" />
          </button>
        </div>
      </section>
    );
  }

  const row = (s: Session, latest: boolean) => {
    const k = sessionDay(s);
    const d = fromKey(k);
    const nb = fresh[s.id]?.length ?? 0;
    const vol = volume(s);
    const names = s.ex.map((e) => exName(e.ex));
    const [time, timeUnit] = bigDuration((s.end ?? s.start) - s.start);
    return (
      <li key={s.id}>
        <button type="button" className="wk-hrow" onClick={() => openSession(s)}>
          <span className={`wk-date${latest ? ' is-latest' : ''}`} aria-hidden="true">
            <small>{d.toLocaleDateString('en-GB', { weekday: 'short' })}</small>
            <b>{d.getDate()}</b>
          </span>
          <span className="wk-hrow__main">
            <span className="wk-hrow__title">{s.name}<span className="sr-only">, {longDay(k)}</span></span>
            <span className="wk-hrow__sub">{names.slice(0, 3).join(', ')}{names.length > 3 ? `, +${names.length - 3} more` : ''}</span>
          </span>
          <span className="wk-hrow__end">
            {nb > 0 && <span className="pill pill--accent"><Icon name="trophy" size="sm" />{nb} new {nb === 1 ? 'best' : 'bests'}</span>}
            <span className="wk-hrow__stats">
              {s.end ? <span><b>{time}</b> {timeUnit}</span> : null}
              <span><b>{doneSets(s)}</b> sets</span>
              {vol > 0 && <span><b>{n0(toUnitW(vol, unit))}</b> {unit}</span>}
            </span>
          </span>
          <Icon name="right" size="sm" />
        </button>
      </li>
    );
  };

  return (
    <div className="page wk-train">
      <header className="page-head">
        <div>
          <div className="eyebrow">{program.name} · {program.days} days a week</div>
          <h1 style={{ marginTop: 6 }}>Train</h1>
        </div>
      </header>

      <div className="wk-top">
        {hero}
        <div className="wk-side">
          <section className="card wk-plan" aria-labelledby="wk-plan-title">
            <div className="eyebrow">Your plan</div>
            <h2 id="wk-plan-title" className="wk-plan__name">{program.name}</h2>
            {program.blurb && <p className="wk-plan__blurb">{program.blurb}</p>}
            <div className="wk-facts">
              {program.mine && <span className="pill pill--good">Yours</span>}
              <span className="pill pill--accent">{program.days} days a week</span>
              {program.minutes ? <span className="pill"><Icon name="timer" size="sm" />About {program.minutes} min</span> : null}
              {program.where && <span className="pill"><Icon name={program.where === 'Home' ? 'house' : 'train'} size="sm" />{program.where}</span>}
              {program.level && <span className="pill">{program.level}</span>}
            </div>
            <div className="wk-week">
              <div className="wk-week__row">
                <span className="small muted">This week</span>
                <span className="wk-week__val">{thisWeek} of {program.days} sessions</span>
              </div>
              <div className="wk-segs" aria-hidden="true">
                {Array.from({ length: Math.max(program.days, thisWeek) }, (_, i) => <span key={i} className={i < thisWeek ? 'on' : ''} />)}
              </div>
            </div>
            {program.mine && (
              <div className="wk-plan__actions">
                <Link className="btn btn--line btn--sm" to={`/train/build/${program.id}`}><Icon name="edit" size="sm" />Edit plan</Link>
              </div>
            )}
          </section>

          <nav className="card wk-links" aria-label="Plans and exercises">
            <ul>
              {LINKS.map((l) => (
                <li key={l.to}>
                  <Link className="wk-link" to={l.to}>
                    <span className={`ico ${l.tone}`}><Icon name={l.icon} /></span>
                    <span className="grow"><b>{l.title}</b><small>{l.note}</small></span>
                    <Icon name="right" size="sm" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <section aria-labelledby="wk-hist-title">
        <div className="wk-section-head">
          <div>
            <h2 id="wk-hist-title">History</h2>
            <p className="small muted">
              {sessions.length ? `${sessions.length} ${sessions.length === 1 ? 'session' : 'sessions'} logged. Tap one to see every set.` : 'Finished sessions show up here.'}
            </p>
          </div>
        </div>
        {sessions.length ? (
          <div className="card wk-hist">
            {months.map((m, mi) => (
              <section key={m.key} aria-label={m.label}>
                <h3 className="eyebrow wk-month">{m.label}</h3>
                <ul className="list">{m.items.map((s, i) => row(s, mi === 0 && i === 0))}</ul>
              </section>
            ))}
            {ordered.length > limit && (
              <button type="button" className="btn btn--line btn--block wk-more" onClick={() => setLimit((x) => x + 20)}>Show older sessions</button>
            )}
          </div>
        ) : (
          <div className="card">
            <Empty title="No sessions yet">Start your first session above. When you finish, it shows up here with the time, sets, weight lifted and any new bests.</Empty>
          </div>
        )}
      </section>

      <SessionSheet
        key={view ? `${view.s.id}-${view.n}` : 'none'}
        session={view?.s ?? null}
        open={!!view?.open}
        onClose={() => setView((v) => (v ? { ...v, open: false } : v))}
      />
    </div>
  );
}
