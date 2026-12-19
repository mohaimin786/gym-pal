/*
  "What can you lift now?": a weight and reps for each main lift of a plan (reps only for bodyweight moves).
  The first session's weights come from these through lib/progress startWeight, a little lighter so the reps
  can climb. Everything is optional.
*/
import { useId, useState } from 'react';
import type { Program } from '../../data/programs';
import { EX } from '../../data/exercises';
import { mainLifts, rangeIn } from '../../lib/planfind';
import { startWeight, type Lift } from '../../lib/progress';
import { fromUnitW, liftW, parseNum, toUnitW, type WeightUnit } from '../../lib/format';
import { ExerciseDemo, hasDemo } from '../ExerciseDemo';
import { Icon } from '../ui';

interface Row { w: string; r: string }

function MiniNum({ label, value, onChange, unit, decimals = true }: { label: string; value: string; onChange: (v: string) => void; unit?: string; decimals?: boolean }) {
  return (
    <div className="input-wrap pl-lift__in">
      <input
        className="input num"
        inputMode={decimals ? 'decimal' : 'numeric'}
        autoComplete="off"
        aria-label={label}
        value={value}
        placeholder="–"
        onChange={(e) => onChange(e.target.value)}
      />
      {unit && <span className="unit">{unit}</span>}
    </div>
  );
}

const range = (r: [number, number]) => (r[0] === r[1] ? `${r[0]}` : `${r[0]} to ${r[1]}`);

export function StartingLifts({
  program, unit, initial, onSave, onSkip, saveLabel,
}: {
  program: Program;
  unit: WeightUnit;
  initial: Record<string, Lift>;
  onSave: (lifts: Record<string, Lift>) => void;
  onSkip: () => void;
  saveLabel: string;
}) {
  const ids = mainLifts(program);
  const id = useId();
  const [rows, setRows] = useState<Record<string, Row>>(() =>
    Object.fromEntries(ids.map((x) => {
      const l = initial[x];
      return [x, { w: l && l.w > 0 ? String(Number(toUnitW(l.w, unit).toFixed(1))) : '', r: l ? String(l.r) : '' }];
    })),
  );
  const set = (x: string, patch: Partial<Row>) => setRows((s) => ({ ...s, [x]: { ...s[x], ...patch } }));

  /** the lift each row describes, or null while it is incomplete */
  const liftOf = (x: string): Lift | null => {
    const row = rows[x];
    const r = parseNum(row.r);
    if (!r || r < 1 || r > 100) return null;
    if (EX[x].kind === 'bodyweight') return { w: 0, r: Math.round(r) };
    const w = parseNum(row.w);
    if (!w || w <= 0 || w > 1000) return null;
    return { w: fromUnitW(w, unit), r: Math.round(r) };
  };

  const filled = ids.filter((x) => liftOf(x));
  const save = () => onSave(Object.fromEntries(filled.map((x) => [x, liftOf(x)!])));

  return (
    <div className="pl-lifts">
      <ul className="pl-lifts__list" aria-labelledby={id}>
        <li className="pl-lifts__head" aria-hidden="true" id={id}>
          <span>Exercise</span>
          <span>What you can do now</span>
          <span>First session</span>
        </li>
        {ids.map((x) => {
          const e = EX[x];
          const r = rangeIn(program, x);
          const lift = liftOf(x);
          const body = e.kind === 'bodyweight';
          let result = <span className="soft">Skip if you haven’t done it</span>;
          if (lift && body) {
            result = lift.r < r[0]
              ? <span>As many good reps as you can</span>
              : <span>Sets of <b className="mono">{range(r)}</b></span>;
          } else if (lift) {
            result = <span><b className="mono">{liftW(startWeight(lift, r, unit), unit)} {unit}</b> for {range(r)}</span>;
          }
          return (
            <li key={x} className="pl-lift">
              <span className="pl-lift__ex">
                {hasDemo(x) ? <span className="pl-lift__pic"><ExerciseDemo id={x} variant="thumb" /></span> : <span className="pl-lift__pic pl-lift__pic--none" aria-hidden="true"><Icon name="train" size="sm" /></span>}
                <span>
                  <b>{e.name}</b>
                  <small>{body ? 'Reps in a row' : 'Heaviest weight for a few clean reps'}</small>
                </span>
              </span>
              <span className="pl-lift__ins">
                {!body && (
                  <>
                    <MiniNum label={`${e.name}: weight in ${unit}`} value={rows[x].w} onChange={(v) => set(x, { w: v })} unit={unit} />
                    <span className="pl-lift__x" aria-hidden="true">×</span>
                  </>
                )}
                <MiniNum label={`${e.name}: reps`} value={rows[x].r} onChange={(v) => set(x, { r: v })} unit="reps" decimals={false} />
              </span>
              <span className="pl-lift__out" aria-live="polite">{result}</span>
            </li>
          );
        })}
      </ul>
      <p className="tiny muted pl-lifts__note">
        First weights are set a little under what you can do, so each set ends with a rep or two left. After every session
        Forkbell says when to add weight.
      </p>
      <div className="pl-lifts__nav">
        <button type="button" className="btn btn--line btn--lg" onClick={onSkip}>Skip this step</button>
        <button type="button" className="btn btn--primary btn--lg" onClick={save}>
          {saveLabel}
          {filled.length > 0 && <span className="pl-count">{filled.length}</span>}
        </button>
      </div>
    </div>
  );
}
