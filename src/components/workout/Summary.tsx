/*
  The screen after Finish: time, sets, weight lifted and new bests (estimated one-rep max, Epley), then what was
  done, exercise by exercise.
*/
import { useMemo } from 'react';
import { Link } from 'react-router';
import { Icon } from '../ui';
import { useStore, type Session } from '../../lib/store';
import { bests, doneSets, newBests, sessionDay, volume } from '../../lib/history';
import { longDay } from '../../lib/dates';
import { liftW, n0, nd, toUnitW } from '../../lib/format';
import { bigDuration, exName, setsText } from './util';

export function Summary({ session }: { session: Session }) {
  const sessions = useStore((s) => s.sessions);
  const unit = useStore((s) => s.units.weight);
  const fresh = useMemo(() => newBests(sessions, session), [sessions, session]);
  const before = useMemo(() => bests(sessions.filter((s) => s.id !== session.id && s.start < session.start)), [sessions, session]);
  const [time, timeUnit] = bigDuration((session.end ?? Date.now()) - session.start);
  const sets = doneSets(session);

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
          <p className="small muted">A best is a heavier set, or more reps at the same weight. Same weight next time and aim for one more rep.</p>
        )}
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
