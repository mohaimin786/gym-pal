/*
  The session logger: a sticky bar with the session, the time so far and Finish; a card per exercise with last
  time's sets, the advice for today and a row per set. Finish shows the summary; Discard asks first.
*/
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { Icon, Sheet, toast, useTick } from '../components/ui';
import { LiftCard } from '../components/workout/LiftCard';
import { SwapSheet } from '../components/workout/SwapSheet';
import { ExerciseSheet } from '../components/workout/ExerciseInfo';
import { Summary } from '../components/workout/Summary';
import { programById, useStore, type Session } from '../lib/store';
import { clock } from '../lib/format';
import '../styles/workout.css';

function Elapsed({ start }: { start: number }) {
  useTick(true, 1000);
  return <span className="wk-clock num"><span className="sr-only">Time so far </span>{clock((Date.now() - start) / 1000)}</span>;
}

export function Logger() {
  const navigate = useNavigate();
  const active = useStore((s) => s.active);
  const sessions = useStore((s) => s.sessions);
  const unit = useStore((s) => s.units.weight);
  const finishSession = useStore((s) => s.finishSession);
  const discardSession = useStore((s) => s.discardSession);
  const swapExercise = useStore((s) => s.swapExercise);
  const program = useStore((s) => (s.active ? programById(s, s.active.programId) : null));
  const [saved, setSaved] = useState<Session | null>(null);
  const leaving = useRef(false);
  const [info, setInfo] = useState({ id: '', open: false });
  const [swap, setSwap] = useState({ ei: 0, ex: '', ticked: 0, open: false });
  const [ask, setAsk] = useState<{ kind: 'finish' | 'discard'; open: boolean }>({ kind: 'finish', open: false });

  useEffect(() => {
    if (saved) window.scrollTo(0, 0);
  }, [saved]);

  if (saved) return <Summary session={saved} />;
  if (!active) return leaving.current ? null : <Navigate to="/train" replace />;

  const total = active.ex.reduce((n, e) => n + e.sets.length, 0);
  const done = active.ex.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);

  const finish = () => {
    leaving.current = true;
    const s = finishSession();
    if (s) setSaved(s);
    else navigate('/train', { replace: true });
  };
  const discard = () => {
    leaving.current = true;
    discardSession();
    navigate('/train', { replace: true });
    toast('Session discarded');
  };
  const askFinish = () => (done === total ? finish() : setAsk({ kind: 'finish', open: true }));
  const closeAsk = () => setAsk((a) => ({ ...a, open: false }));

  const nothing = ask.kind === 'finish' && done === 0;
  const askTitle = ask.kind === 'discard' ? 'Discard this session?' : nothing ? 'Nothing ticked yet' : 'Finish the session?';
  const askText =
    ask.kind === 'discard'
      ? done ? `The ${done === 1 ? 'set' : `${done} sets`} you ticked will not be saved.` : 'Nothing is ticked, so nothing is lost.'
      : nothing
        ? 'Only ticked sets are saved, and none are ticked. Tick the sets you did, or discard the session.'
        : `${done} of ${total} sets are ticked. Only ticked sets are saved, so the other ${total - done} are left out.`;
  const askFooter = (
    <>
      <button type="button" className="btn btn--line btn--lg" onClick={closeAsk}>Keep going</button>
      {ask.kind === 'discard' || nothing
        ? <button type="button" className="btn btn--danger btn--lg" onClick={discard}>Discard session</button>
        : <button type="button" className="btn btn--primary btn--lg" onClick={finish}>Finish and save</button>}
    </>
  );

  return (
    <>
      <div className="wk-bar">
        <div className="wk-bar__in">
          <Link to="/train" className="btn btn--ghost btn--icon wk-bar__back" aria-label="Back to Train"><Icon name="left" /></Link>
          <div className="grow">
            <div className="eyebrow wk-bar__eyebrow">{program && program.id === active.programId ? `${program.name} · session ${active.day + 1} of ${program.plan.length}` : 'Session'}</div>
            <h1 className="wk-bar__title">{active.name}</h1>
            <div className="wk-bar__meta">
              <Icon name="clock" size="sm" />
              <Elapsed start={active.start} />
              <span aria-hidden="true">·</span>
              <span><b className="num">{done}</b> of {total} sets</span>
            </div>
          </div>
          <button type="button" className="btn btn--primary wk-bar__finish" onClick={askFinish}>Finish</button>
        </div>
        <div className="wk-bar__progress" role="progressbar" aria-label="Sets ticked" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
          <i style={{ ['--k' as string]: total ? done / total : 0 }} />
        </div>
      </div>

      <div className="page page--narrow wk-log">
        <div className="wk-lifts">
          {active.ex.map((e, ei) => (
            <LiftCard
              key={`${ei}-${e.ex}`}
              ei={ei}
              log={e}
              sessions={sessions}
              unit={unit}
              onInfo={() => setInfo({ id: e.ex, open: true })}
              onSwap={() => setSwap({ ei, ex: e.ex, ticked: e.sets.filter((s) => s.done).length, open: true })}
            />
          ))}
        </div>

        <div className="wk-end">
          <button type="button" className="btn btn--primary btn--lg" onClick={askFinish}><Icon name="check" size="sm" />Finish session</button>
          <button type="button" className="btn btn--ghost btn--lg" onClick={() => setAsk({ kind: 'discard', open: true })}><Icon name="trash" size="sm" />Discard</button>
        </div>
        <p className="tiny muted wk-end__note">Sets are saved on this device as you tick them, so you can leave this page and come back.</p>
      </div>

      <ExerciseSheet id={info.id} open={info.open} onClose={() => setInfo((x) => ({ ...x, open: false }))} />
      <SwapSheet
        open={swap.open}
        onClose={() => setSwap((x) => ({ ...x, open: false }))}
        ex={swap.ex}
        ticked={swap.ticked}
        onPick={(id) => {
          swapExercise(swap.ei, id);
          setSwap((x) => ({ ...x, open: false }));
        }}
      />
      <Sheet open={ask.open} onClose={closeAsk} title={askTitle} footer={askFooter}>
        <p className="wk-ask">{askText}</p>
      </Sheet>
    </>
  );
}
