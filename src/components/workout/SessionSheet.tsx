/*
  A past session from the history: its time, sets, weight lifted and bests, then every set. Delete asks first,
  then offers an undo for a few seconds.
*/
import { useMemo, useState } from 'react';
import { Icon, Sheet, toast } from '../ui';
import { useStore, type Session } from '../../lib/store';
import { doneSets, newBests, sessionDay, volume } from '../../lib/history';
import { longDay, shortDay } from '../../lib/dates';
import { n0, toUnitW } from '../../lib/format';
import { bigDuration, exName, setText } from './util';

const hhmm = (t: number) => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

export function SessionSheet({ session, open, onClose }: { session: Session | null; open: boolean; onClose: () => void }) {
  const sessions = useStore((s) => s.sessions);
  const unit = useStore((s) => s.units.weight);
  const deleteSession = useStore((s) => s.deleteSession);
  const [confirm, setConfirm] = useState(false);
  const fresh = useMemo(() => (session ? newBests(sessions, session) : []), [sessions, session]);

  if (!session) return null;
  const s = session;
  const [time, timeUnit] = bigDuration((s.end ?? s.start) - s.start);
  const vol = volume(s);
  const bestOf = (ex: string) => fresh.find((b) => b.ex === ex);

  const remove = () => {
    deleteSession(s.id);
    onClose();
    toast(`Deleted ${s.name} from ${shortDay(sessionDay(s))}`, {
      label: 'Undo',
      run: () => useStore.setState((st) => (st.sessions.some((x) => x.id === s.id) ? {} : { sessions: [...st.sessions, s].sort((a, b) => a.start - b.start) })),
    });
  };

  const footer = confirm ? (
    <div className="wk-confirm" role="alertdialog" aria-label="Delete this session?">
      <p><b>Delete this session?</b> Its sets come out of your history and bests.</p>
      <div className="wk-confirm__btns">
        <button type="button" className="btn btn--line btn--lg" onClick={() => setConfirm(false)}>Keep it</button>
        <button type="button" className="btn btn--danger btn--lg" onClick={remove}><Icon name="trash" size="sm" />Delete</button>
      </div>
    </div>
  ) : (
    <>
      <button type="button" className="btn btn--ghost btn--lg wk-del" onClick={() => setConfirm(true)}><Icon name="trash" size="sm" />Delete</button>
      <button type="button" className="btn btn--line btn--lg" onClick={onClose}>Done</button>
    </>
  );

  return (
    <Sheet open={open} onClose={onClose} title={s.name} footer={footer}>
      <div className="wk-sx">
        <div className="eyebrow">{longDay(sessionDay(s))}{s.end ? ` · ${hhmm(s.start)} to ${hhmm(s.end)}` : ''}</div>
        <dl className="wk-sx__stats">
          <div><dt>Time</dt><dd className="num">{time}<small>{timeUnit}</small></dd></div>
          <div><dt>Sets</dt><dd className="num">{doneSets(s)}</dd></div>
          <div><dt>Lifted</dt><dd className="num">{n0(toUnitW(vol, unit))}<small>{unit}</small></dd></div>
          <div><dt>New bests</dt><dd className="num">{fresh.length}</dd></div>
        </dl>
        {s.ex.map((e, i) => {
          const best = bestOf(e.ex);
          return (
            <section key={`${e.ex}-${i}`} className="wk-sx__ex" aria-labelledby={`sx-${i}`}>
              <div className="wk-sx__head">
                <span className="n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h3 id={`sx-${i}`} className="grow">{exName(e.ex)}</h3>
                {best && <span className="pill pill--accent"><Icon name="trophy" size="sm" />New best</span>}
              </div>
              <ol className="wk-setlist">
                {e.sets.map((x, j) => {
                  const top = !!best && x.w === best.w && x.r === best.r;
                  return (
                    <li key={j} className={top ? 'is-best' : undefined}>
                      <span className="k">Set {j + 1}</span>
                      <span className="v num">{setText(e.ex, x, unit)}</span>
                      {top && <span className="wk-setlist__best"><Icon name="trophy" size="sm" /><span className="sr-only">New best</span></span>}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </Sheet>
  );
}
