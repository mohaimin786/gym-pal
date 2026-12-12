/*
  The exercise library: search, muscle-group chips and an equipment filter over every exercise, grouped by muscle,
  with the user's best set beside each one. A row opens the exercise in full.
*/
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Empty, Icon } from '../components/ui';
import { ExerciseSheet } from '../components/workout/ExerciseInfo';
import { ExerciseDemo, hasDemo } from '../components/ExerciseDemo';
import { setText, topSets } from '../components/workout/util';
import { useStore } from '../lib/store';
import { EQUIP_LABEL, EXERCISES, GROUPS, type Equip, type Exercise, type Group } from '../data/exercises';
import '../styles/workout.css';

/** Form drawings arrive exercise by exercise; list rows get a picture box once any exercise has one. */
const ANY_DEMO = EXERCISES.some((e) => hasDemo(e.id));

const groupLabel = (g: Group) => GROUPS.find((x) => x.id === g)?.label ?? g;
const kitText = (e: Exercise) => e.equipment.map((q) => EQUIP_LABEL[q]).join(' or ');
const HAY: Record<string, string> = Object.fromEntries(
  EXERCISES.map((e) => [e.id, `${e.name} ${e.muscles} ${groupLabel(e.group)} ${kitText(e)}`.toLowerCase()]),
);

export function Exercises() {
  const sessions = useStore((s) => s.sessions);
  const unit = useStore((s) => s.units.weight);
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<Group | 'all'>('all');
  const [equip, setEquip] = useState<Equip | 'all'>('all');
  const [view, setView] = useState({ id: '', open: false });
  const tops = useMemo(() => topSets(sessions), [sessions]);

  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matching = EXERCISES.filter((e) => (equip === 'all' || e.equipment.includes(equip)) && words.every((w) => HAY[e.id].includes(w)));
  const list = matching.filter((e) => group === 'all' || e.group === group);
  const groups = GROUPS.map((g) => ({ ...g, items: list.filter((e) => e.group === g.id) })).filter((g) => g.items.length);
  const filtered = !!words.length || group !== 'all' || equip !== 'all';
  const clear = () => {
    setQ('');
    setGroup('all');
    setEquip('all');
  };

  return (
    <div className="page wk-lib">
      <header className="page-head">
        <div>
          <Link to="/train" className="wk-crumb"><Icon name="left" size="sm" />Train</Link>
          <h1>Exercises</h1>
          <p>{EXERCISES.length} exercises, each with the muscles it works, the equipment and three how-to cues.</p>
        </div>
      </header>

      <div className="wk-filters">
        <div className="input-wrap input-wrap--search">
          <Icon name="search" size="sm" />
          <input className="input" type="search" placeholder="Squat, row, triceps…" aria-label="Search exercises" value={q} onChange={(e) => setQ(e.target.value)} />
          {q && <button type="button" className="btn btn--ghost btn--icon btn--sm input-clear" aria-label="Clear search" onClick={() => setQ('')}><Icon name="x" size="sm" /></button>}
        </div>
        <select className="input" aria-label="Equipment" value={equip} onChange={(e) => setEquip(e.target.value as Equip | 'all')}>
          <option value="all">All equipment</option>
          {(Object.keys(EQUIP_LABEL) as Equip[]).map((k) => <option key={k} value={k}>{EQUIP_LABEL[k]}</option>)}
        </select>
      </div>
      <div className="chips wk-chips" role="group" aria-label="Muscle group">
        <button type="button" className="chip" aria-pressed={group === 'all'} onClick={() => setGroup('all')}>All<span className="wk-chip__n">{matching.length}</span></button>
        {GROUPS.map((g) => (
          <button key={g.id} type="button" className="chip" aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>
            {g.label}<span className="wk-chip__n">{matching.filter((e) => e.group === g.id).length}</span>
          </button>
        ))}
      </div>

      <div className="spread wk-count">
        <span className="eyebrow" role="status">{list.length === EXERCISES.length ? `${list.length} exercises` : `${list.length} of ${EXERCISES.length} exercises`}</span>
        {filtered && list.length > 0 && <button type="button" className="btn btn--ghost btn--sm" onClick={clear}>Clear filters</button>}
      </div>

      {groups.length ? (
        <div className="wk-groups">
          {groups.map((g) => (
            <section key={g.id} className="card wk-group" aria-labelledby={`grp-${g.id}`}>
              <div className="card__head">
                <div className="grow"><h2 id={`grp-${g.id}`}>{g.label}</h2></div>
                <span className="label">{g.items.length}</span>
              </div>
              <ul className="list">
                {g.items.map((e) => {
                  const top = tops[e.id];
                  return (
                    <li key={e.id}>
                      <button type="button" className={`wk-exrow${ANY_DEMO ? ' wk-exrow--thumb' : ''}`} onClick={() => setView({ id: e.id, open: true })}>
                        {ANY_DEMO && (hasDemo(e.id) ? <ExerciseDemo id={e.id} variant="thumb" /> : <span className="wk-nodemo" aria-hidden="true"><Icon name="train" size="sm" /></span>)}
                        <span className="item__main">
                          <span className="item__title">{e.name}</span>
                          <span className="item__sub">{kitText(e)} · {e.muscles}</span>
                        </span>
                        {top && (
                          <span className="wk-exrow__best">
                            <small>Your best</small>
                            <b>{setText(e.id, { w: top.w || null, r: top.r, done: true }, unit)}</b>
                          </span>
                        )}
                        <Icon name="right" size="sm" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="card">
          <Empty title="No exercises match" action={<button type="button" className="btn btn--line" onClick={clear}>Clear filters</button>}>
            Try another word, or a different muscle group or equipment.
          </Empty>
        </div>
      )}

      <ExerciseSheet id={view.id} open={view.open} onClose={() => setView((v) => ({ ...v, open: false }))} />
    </div>
  );
}
