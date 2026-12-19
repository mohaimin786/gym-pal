/*
  One exercise in full: the form drawing, the muscles, the equipment, the steps and the three key cues and, from
  the user's own log, the best set, the estimated one-rep max and the last few sessions. Used by the library and
  by the logger's info sheet.
*/
import { useMemo } from 'react';
import { Icon, Sheet } from '../ui';
import { ExerciseDemo } from '../ExerciseDemo';
import { programById, useStore } from '../../lib/store';
import { sessionDay } from '../../lib/history';
import { dayKey, shortDay } from '../../lib/dates';
import { clock, liftW, n0, nd, toUnitW } from '../../lib/format';
import { EQUIP_LABEL, EX, GROUPS, type Kind } from '../../data/exercises';
import { lastDayText } from '../../pages/Today';
import { historyOf, setsText, stepsOf, topSets } from './util';

const KIND_TEXT: Record<Kind, string> = {
  weight: 'Logged as weight and reps',
  bodyweight: 'Bodyweight reps; add weight when it gets easy',
  time: 'Logged as seconds held',
};

export function ExerciseInfo({ id }: { id: string }) {
  const sessions = useStore((s) => s.sessions);
  const unit = useStore((s) => s.units.weight);
  const program = useStore((s) => programById(s, s.programId));
  const e = EX[id];
  const top = useMemo(() => topSets(sessions)[id] ?? null, [sessions, id]);
  const recent = useMemo(() => historyOf(sessions, id).slice(0, 4), [sessions, id]);
  if (!e) return <p className="muted">This exercise is no longer in the library.</p>;

  const today = dayKey();
  const inProgram = program.plan.filter((d) => d.slots.some((s) => s.ex === id)).map((d) => d.name);
  const group = GROUPS.find((g) => g.id === e.group)?.label ?? e.group;
  const steps = stepsOf(id);

  return (
    <div className="wk-detail">
      <ExerciseDemo id={id} />
      <div>
        <div className="eyebrow">{group} · {e.equipment.map((q) => EQUIP_LABEL[q]).join(' or ')}</div>
        <p className="wk-detail__muscles">{e.muscles}</p>
        {e.aka && <p className="small muted">Also called {e.aka.replace(/, ([^,]*)$/, ' or $1')}.</p>}
      </div>

      <section aria-labelledby={`how-${id}`}>
        <h3 id={`how-${id}`} className="wk-detail__h">How to do it</h3>
        <ol className="wk-cues">
          {(steps.length ? steps : e.cues).map((c, i) => (
            <li key={i}><span className="n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><span>{c}</span></li>
          ))}
        </ol>
      </section>

      {steps.length > 0 && (
        <section aria-labelledby={`cues-${id}`}>
          <h3 id={`cues-${id}`} className="wk-detail__h">Key points</h3>
          <ul className="wk-points">
            {e.cues.map((c, i) => <li key={i}><Icon name="check" size="sm" /><span>{c}</span></li>)}
          </ul>
        </section>
      )}

      <div className="wk-tiles">
        <div className="wk-tile">
          <div className="label">Rest between sets</div>
          <div className="wk-tile__v num">{e.rest >= 60 ? clock(e.rest) : e.rest}<small>{e.rest >= 60 ? 'min' : 's'}</small></div>
          <div className="wk-tile__note">{KIND_TEXT[e.kind]}</div>
        </div>
        <div className="wk-tile">
          <div className="label">Your best set</div>
          {top ? (
            <>
              <div className="wk-tile__v num">
                {e.kind === 'time' ? <>{n0(top.r)}<small>s</small></>
                  : e.kind === 'bodyweight' ? <>{n0(top.r)}<small>{top.w ? `reps, +${liftW(top.w, unit)} ${unit}` : 'reps'}</small></>
                  : <>{liftW(top.w, unit)}<small>{unit} × {top.r}</small></>}
              </div>
              <div className="wk-tile__note">{shortDay(top.date)}</div>
            </>
          ) : (
            <>
              <div className="wk-tile__v wk-tile__v--none">Not logged yet</div>
              <div className="wk-tile__note">Shows up after your first session with it</div>
            </>
          )}
        </div>
        {e.kind === 'weight' && (
          <div className="wk-tile wk-tile--night">
            <div className="label">Estimated one-rep max</div>
            <div className="wk-tile__v num">{top?.e1rm ? <>{nd(toUnitW(top.e1rm, unit), 1)}<small>{unit}</small></> : '–'}</div>
            <div className="wk-tile__note">{top?.e1rm ? `From ${liftW(top.w, unit)} ${unit} × ${top.r}, by the Epley formula` : 'Worked out from your best set'}</div>
          </div>
        )}
      </div>

      {recent.length > 0 && (
        <section aria-labelledby={`recent-${id}`}>
          <h3 id={`recent-${id}`} className="wk-detail__h">Recent sessions</h3>
          <ul className="wk-recent">
            {recent.map(({ session, sets }) => (
              <li key={session.id}>
                <span className="wk-recent__d">{lastDayText(sessionDay(session), today)}</span>
                <span className="wk-recent__s">{setsText(id, sets, unit)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="small muted">
        {inProgram.length ? `In your program: ${inProgram.join(', ')}.` : 'Not in your program right now. You can swap it in during a session.'}
      </p>
    </div>
  );
}

/** The exercise detail in a sheet. Keep `id` set while the sheet closes so the content stays put. */
export function ExerciseSheet({ id, open, onClose }: { id: string; open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={EX[id]?.name ?? 'Exercise'}>
      {id ? <ExerciseInfo id={id} /> : null}
    </Sheet>
  );
}
