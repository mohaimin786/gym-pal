/*
  Swap one exercise of the session for another that works the same muscles: same equipment first, so a home
  session offers home moves before the barbell ones.
*/
import { useMemo } from 'react';
import { Empty, Icon, Sheet } from '../ui';
import { useStore } from '../../lib/store';
import { EQUIP_LABEL, EX, GROUPS, alternatives, type Exercise } from '../../data/exercises';
import { lastTime, setsText } from './util';
import { ExerciseDemo, hasDemo } from '../ExerciseDemo';

const ANY_DEMO = Object.keys(EX).some(hasDemo);

export function SwapSheet({ open, onClose, ex, ticked, onPick }: {
  open: boolean; onClose: () => void; ex: string; ticked: number; onPick: (id: string) => void;
}) {
  const sessions = useStore((s) => s.sessions);
  const unit = useStore((s) => s.units.weight);
  const cur = EX[ex];
  const [same, other] = useMemo(() => {
    const alts = alternatives(ex);
    const kit = cur?.equipment ?? [];
    const near = alts.filter((a) => a.equipment.some((q) => kit.includes(q)));
    return [near, alts.filter((a) => !near.includes(a))];
  }, [ex, cur]);
  const group = GROUPS.find((g) => g.id === cur?.group)?.label.toLowerCase() ?? 'similar';

  const row = (a: Exercise) => {
    const last = lastTime(sessions, a.id);
    return (
      <button key={a.id} type="button" className={`wk-pick${ANY_DEMO ? ' wk-pick--thumb' : ''}`} onClick={() => onPick(a.id)}>
        {ANY_DEMO && (hasDemo(a.id) ? <ExerciseDemo id={a.id} variant="thumb" /> : <span className="wk-nodemo" aria-hidden="true"><Icon name="train" size="sm" /></span>)}
        <span className="item__main">
          <span className="item__title">{a.name}</span>
          <span className="item__sub">{a.equipment.map((q) => EQUIP_LABEL[q]).join(' or ')} · {a.muscles}</span>
          {last && <span className="wk-pick__last">Last time {setsText(a.id, last.sets, unit)}</span>}
        </span>
        <Icon name="right" size="sm" />
      </button>
    );
  };

  return (
    <Sheet open={open} onClose={onClose} title={`Swap ${cur?.name ?? 'exercise'}`}>
      <div className="wk-swap">
        <p className="small muted">
          Pick another {group} exercise. It keeps the same sets and reps.
          {ticked > 0 && ` The ${ticked === 1 ? 'set' : `${ticked} sets`} you ticked for ${cur?.name ?? 'it'} will be cleared.`}
        </p>
        {same.length > 0 && (
          <div className="wk-swap__group">
            <div className="eyebrow">Same equipment</div>
            {same.map(row)}
          </div>
        )}
        {other.length > 0 && (
          <div className="wk-swap__group">
            <div className="eyebrow">Other equipment</div>
            {other.map(row)}
          </div>
        )}
        {!same.length && !other.length && <Empty title="Nothing to swap to">There is no other {group} exercise in the library yet.</Empty>}
      </div>
    </Sheet>
  );
}
