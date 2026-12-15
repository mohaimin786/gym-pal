/*
  One exercise in the session logger: its target, last time's sets and the coaching line (lib/progress: add
  weight, stay, or drop), then a row per set with weight and reps (or seconds) and a tick. Ticking a set starts
  the rest timer. Weights are typed in the user's unit and stored in kg.
*/
import { useEffect, useMemo, useState } from 'react';
import { Icon, toast } from '../ui';
import { useStore, type ExLog, type Session, type SetLog } from '../../lib/store';
import { adviceFor, type AdviceKind } from '../../lib/progress';
import { sessionDay } from '../../lib/history';
import { dayKey } from '../../lib/dates';
import { clock, fromUnitW, parseNum, toUnitW, type WeightUnit } from '../../lib/format';
import { EX } from '../../data/exercises';
import { lastDayText, repText } from '../../pages/Today';
import type { IconName } from '../icons';
import { adviceChip, lastTime, muscleTags, setsText } from './util';

const round2 = (x: number) => Math.round(x * 100) / 100;
const ADVICE_ICON: Record<AdviceKind, IconName> = { up: 'trend-up', down: 'trend-down', same: 'equal', start: 'flag', new: 'flag', reps: 'plus' };
const same = (a: number | null, b: number | null) => (a == null || b == null ? a === b : Math.abs(a - b) < 0.006);

/** A number box for a set that keeps what is typed ("62." or "") and follows changes made elsewhere. */
function SetInput({ value, onChange, label, placeholder, decimals }: {
  value: number | null; onChange: (v: number | null) => void; label: string; placeholder?: string; decimals?: boolean;
}) {
  const [text, setText] = useState(value == null ? '' : String(value));
  useEffect(() => {
    if (!same(parseNum(text), value)) setText(value == null ? '' : String(value));
    // follow outside changes only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <input
      className="wk-in"
      inputMode={decimals ? 'decimal' : 'numeric'}
      enterKeyHint="done"
      autoComplete="off"
      aria-label={label}
      value={text}
      placeholder={placeholder}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => {
        setText(e.target.value);
        const v = parseNum(e.target.value);
        onChange(v == null || v < 0 ? null : v);
      }}
    />
  );
}

export function LiftCard({ ei, log, sessions, unit, onInfo, onSwap }: {
  ei: number; log: ExLog; sessions: Session[]; unit: WeightUnit; onInfo: () => void; onSwap: () => void;
}) {
  const setSet = useStore((s) => s.setSet);
  const addSet = useStore((s) => s.addSet);
  const removeSet = useStore((s) => s.removeSet);
  const startRest = useStore((s) => s.startRest);
  const clearRest = useStore((s) => s.clearRest);
  const e = EX[log.ex];
  const kind = e?.kind ?? 'weight';
  const name = e?.name ?? log.ex;
  const lifts = useStore((s) => s.lifts);
  const last = useMemo(() => lastTime(sessions, log.ex), [sessions, log.ex]);
  const advice = useMemo(() => adviceFor(sessions, log.ex, log.reps, unit, lifts), [sessions, log.ex, log.reps, unit, lifts]);
  const rest = log.rest ?? e?.rest ?? 90;
  const done = log.sets.filter((s) => s.done).length;
  const complete = done === log.sets.length;
  const n = String(ei + 1).padStart(2, '0');
  const titleId = `lift-${ei}`;

  /** What a tick fills in when reps are empty: last time's reps for this set, else the bottom of the range. */
  const repsFor = (si: number) => last?.sets[si]?.r ?? last?.sets[last.sets.length - 1]?.r ?? log.reps[0];

  /** A new weight also goes to the open sets below that still had the old weight (or none). */
  const setWeight = (si: number, v: number | null) => {
    const kg = v == null ? null : fromUnitW(v, unit);
    const old = log.sets[si].w;
    setSet(ei, si, { w: kg });
    log.sets.forEach((x, j) => {
      if (j > si && !x.done && (x.w == null || (old != null && Math.abs(x.w - old) < 1e-9))) setSet(ei, j, { w: kg });
    });
  };

  const tick = (si: number) => {
    const s = log.sets[si];
    if (s.done) {
      setSet(ei, si, { done: false });
      return;
    }
    const patch: Partial<SetLog> = { done: true };
    if (s.r == null) patch.r = repsFor(si);
    setSet(ei, si, patch);
    const a = useStore.getState().active;
    const open = a ? a.ex.reduce((k, x) => k + x.sets.filter((y) => !y.done).length, 0) : 0;
    if (open > 0) startRest(rest, log.ex);
    else {
      clearRest();
      toast('Every set is ticked. Finish to save the session.');
    }
  };

  const wLabel = kind === 'bodyweight' ? `Added ${unit}` : unit;

  return (
    <section className={`card wk-lift${complete ? ' is-complete' : ''}`} aria-labelledby={titleId}>
      <header className="wk-lift__head">
        <span className="wk-lift__n" aria-hidden="true">{complete ? <Icon name="check" size="sm" /> : n}</span>
        <div className="grow">
          <h2 id={titleId} className="wk-lift__name">{name}</h2>
          <div className="wk-lift__meta">
            <span className="wk-target num"><span className="sr-only">Target </span>{log.sets.length} × {repText(log.ex, log.reps)}</span>
            {muscleTags(log.ex).slice(0, 3).map((m) => <span key={m} className="tag">{m}</span>)}
          </div>
        </div>
        <div className="wk-lift__tools">
          <button type="button" className="btn btn--line btn--sm wk-lift__how" onClick={onInfo} aria-label={`How to do ${name}`}><Icon name="book" size="sm" />How to</button>
          <button type="button" className="btn btn--ghost btn--icon" onClick={onSwap} aria-label={`Swap ${name}`}><Icon name="swap" /></button>
        </div>
      </header>

      <div className="wk-last">
        <div className="wk-last__k">{last ? `Last time · ${lastDayText(sessionDay(last.session), dayKey())}` : 'Last time'}</div>
        <div className="wk-last__v">{last ? setsText(log.ex, last.sets, unit) : 'Not logged yet'}</div>
        <div className="wk-advice">
          <span className={`wk-advice__chip wk-advice__chip--${advice.kind}`}>
            <Icon name={ADVICE_ICON[advice.kind]} size="sm" />
            {adviceChip(advice, log.ex)}
          </span>
          <span className="wk-advice__text">{advice.text}</span>
        </div>
      </div>

      <div className={`wk-sets${kind === 'time' ? ' wk-sets--time' : ''}`}>
        <div className="wk-set wk-set--head" aria-hidden="true">
          <span>Set</span>
          {kind !== 'time' && <span>{wLabel}</span>}
          <span>{kind === 'time' ? 'Seconds' : 'Reps'}</span>
          <span>Done</span>
        </div>
        {log.sets.map((s, si) => (
          <div key={si} className={`wk-set${s.done ? ' is-done' : ''}`}>
            <span className="wk-set__n">{si + 1}</span>
            {kind !== 'time' && (
              <SetInput
                label={`Set ${si + 1}, ${kind === 'bodyweight' ? 'added weight' : 'weight'} in ${unit}`}
                value={s.w == null ? null : round2(toUnitW(s.w, unit))}
                onChange={(v) => setWeight(si, v)}
                placeholder={kind === 'bodyweight' ? '0' : unit}
                decimals
              />
            )}
            <SetInput
              label={`Set ${si + 1}, ${kind === 'time' ? 'seconds' : 'reps'}`}
              value={s.r}
              onChange={(v) => setSet(ei, si, { r: v == null ? null : Math.round(v) })}
              placeholder={String(repsFor(si))}
            />
            <button type="button" className="wk-tick" role="checkbox" aria-checked={s.done} aria-label={`Set ${si + 1} done`} onClick={() => tick(si)}>
              <Icon name="check" />
            </button>
          </div>
        ))}
      </div>

      <footer className="wk-lift__foot">
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => addSet(ei)}><Icon name="plus" size="sm" />Add set</button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => removeSet(ei)} disabled={log.sets.length <= 1}><Icon name="minus" size="sm" />Remove set</button>
        <span className="wk-rest"><Icon name="timer" size="sm" />Rest <b>{clock(rest)}</b></span>
      </footer>
    </section>
  );
}
