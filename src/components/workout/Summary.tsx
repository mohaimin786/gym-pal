/*
  The screen after Finish: time, sets, weight lifted and new bests (estimated one-rep max, Epley), the exercises
  to add weight to next time (double progression, lib/progress), then what was done, exercise by exercise.
*/
import { useMemo } from 'react';
import { Link } from 'react-router';
import { Icon } from '../ui';
import { useStore, type Session } from '../../lib/store';
import { bests, doneSets, newBests, sessionDay, volume } from '../../lib/history';
import { longDay } from '../../lib/dates';
import { liftW, n0, nd, toUnitW } from '../../lib/format';
import { adviceFor } from '../../lib/progress';
import { EX } from '../../data/exercises';
import { bigDuration, exName, setsText } from './util';

export function Summary({ session }: { session: Session }) {
  const sessions = useStore((s) => s.sessions);
  const unit = useStore((s) => s.units.weight);
  const lifts = useStore((s) => s.lifts);
  const fresh = useMemo(() => newBests(sessions, session), [sessions, session]);
  const before = useMemo(() => bests(sessions.filter((s) => s.id !== session.id && s.start < session.start)), [sessions, session]);
  const [time, timeUnit] = bigDuration((session.end ?? Date.now()) - session.start);
  const sets = doneSets(session);
  /** exercises whose advice, now this session is saved, is to add weight */
  const ups = useMemo(() => {
    const seen = new Set<string>();
    return session.ex.flatMap((e) => {
      if (seen.has(e.ex)) return [];
      seen.add(e.ex);
      const a = adviceFor(sessions, e.ex, e.reps, unit, lifts);
      if (a.kind !== 'up') return [];
      const top = Math.max(...e.sets.map((x) => x.w ?? 0));
      return [{ ex: e.ex, w: a.w ?? 0, top, n: e.sets.filter((x) => (x.w ?? 0) === top).length, hi: e.reps[1] }];
    });
  }, [sessions, session, unit, lifts]);
  const others = new Set(session.ex.map((e) => e.ex)).size - ups.length;

  return (
    <div className="page page--narrow wk-summary">
      <section className="card card--night wk-done wk-night" aria-labelledby="wk-done-title">
        <div className="wk-done__top">
          <span className="wk-done__mark" aria-hidden="true"><Icon name="check" /></span>
          <div className="eyebrow">Session saved · {longDay(sessionDay(session))}</div>
        </div>
        <h1 id="wk-done-title" className="session__title">{session.name}</h1>
        <dl className="wk-done__stats">
          <div><dt>Time</dt><dd className="num">{time}<small>{timeUnit}</small></dd></div>
          <div><dt>Sets</dt><dd className="num">{sets}</dd></div>
          <div><dt>Lifted</dt><dd className="num">{n0(toUnitW(volume(session), unit))}<small>{unit}</small></dd></div>
          <div><dt>New bests</dt><dd className="num">{fresh.length}</dd></div>
        </dl>
        <div className="wk-done__actions">
          <Link className="btn btn--cream btn--lg" to="/train">Back to Train<Icon name="right" size="sm" /></Link>
          <Link className="btn btn--ghost btn--lg" to="/today">Go to Today</Link>
        </div>
      </section>

      <section className="card" aria-labelledby="wk-bests-title">
        <div className="card__head">
          <span className="ico"><Icon name="trophy" /></span>
          <div className="grow">
            <h2 id="wk-bests-title">{fresh.length ? (fresh.length === 1 ? 'A new best' : `${fresh.length} new bests`) : 'No new bests this time'}</h2>
            <div className="label">Estimated one-rep max, from weight and reps</div>
          </div>
        </div>
        {fresh.length ? (
          <ul className="list">
            {fresh.map((b) => {
              const was = before[b.ex];
              return (
                <li key={b.ex} className="wk-best">
                  <span className="wk-best__ico" aria-hidden="true"><Icon name="trophy" size="sm" /></span>
                  <span className="item__main">
                    <span className="item__title">{exName(b.ex)}</span>
                    <span className="item__sub">
                      One-rep max about {nd(toUnitW(b.e1rm, unit), 1)} {unit}
                      {!was ? ', your first logged' : b.e1rm - was.e1rm >= 0.05 ? `, up ${nd(toUnitW(b.e1rm - was.e1rm, unit), 1)} ${unit}` : ', just over your last best'}
                    </span>
                  </span>
                  <span className="wk-best__set num">{liftW(b.w, unit)} {unit} × {b.r}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="small muted">A best is a heavier set, or more reps at the same weight than before.</p>
        )}
      </section>

      <section className="card" aria-labelledby="wk-next-title">
        <div className="card__head">
          <span className="ico ico--good"><Icon name="trend-up" /></span>
          <div className="grow">
            <h2 id="wk-next-title">Next time</h2>
            <div className="label">{ups.length ? `Add weight to ${ups.length} ${ups.length === 1 ? 'exercise' : 'exercises'}` : 'Same weights again'}</div>
          </div>
        </div>
        {ups.length > 0 && (
          <ul className="list">
            {ups.map(({ ex, w, top, n, hi }) => {
              const plus = EX[ex]?.kind === 'bodyweight' ? '+' : '';
              return (
                <li key={ex} className="wk-next">
                  <span className="item__main">
                    <span className="item__title">{exName(ex)}</span>
                    <span className="item__sub">{n === 1 ? 'Your set' : `All ${n} sets`} at {plus}{liftW(top, unit)} {unit} reached {hi} reps.</span>
                  </span>
                  <span className="wk-advice__chip wk-advice__chip--up"><Icon name="trend-up" size="sm" />Go up to {plus}{liftW(w, unit)} {unit}</span>
                </li>
              );
            })}
          </ul>
        )}
        <p className="small muted wk-next__note">
          {ups.length === 0
            ? 'Aim for a rep or two more on each set. Once every set reaches the top of its range, the logger tells you to add weight.'
            : others > 0
              ? 'The rest stay at the same weight until every set reaches the top of its range.'
              : 'The logger fills in the new weights when you start that session.'}
        </p>
      </section>

      <section className="card" aria-labelledby="wk-did-title">
        <div className="card__head">
          <span className="ico ico--good"><Icon name="list" /></span>
          <div className="grow">
            <h2 id="wk-did-title">What you did</h2>
            <div className="label">{session.ex.length} {session.ex.length === 1 ? 'exercise' : 'exercises'} · {sets} {sets === 1 ? 'set' : 'sets'}</div>
          </div>
        </div>
        <ol className="wk-did">
          {session.ex.map((e, i) => (
            <li key={`${e.ex}-${i}`}>
              <span className="n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <span className="grow">
                <b>{exName(e.ex)}</b>
                <span className="wk-did__sets">{setsText(e.ex, e.sets, unit)}</span>
              </span>
              {fresh.some((b) => b.ex === e.ex) && <span className="pill pill--accent"><Icon name="trophy" size="sm" />Best</span>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
