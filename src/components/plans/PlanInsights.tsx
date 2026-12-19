/*
  The parts of a plan page that explain the plan: its week, the sets each body part gets in a week, and how it
  fits the person using it.
*/
import { Link } from 'react-router';
import { Icon } from '../ui';
import type { Program } from '../../data/programs';
import { PART_LABEL, WD, type Part, weekOf, weeklySets } from '../../lib/body';
import { personalFit } from '../../lib/advice';
import { effectiveGoal } from '../../lib/calc';
import { useStore } from '../../lib/store';

/** Monday to Sunday: which session falls on each day. */
export function WeekStrip({ p }: { p: Program }) {
  const week = weekOf(p);
  return (
    <section className="pl-week" aria-labelledby="pl-week-title">
      <div className="pl-week__head">
        <h2 id="pl-week-title">{p.week ? 'Your week' : 'A week on this plan'}</h2>
        <span className="small muted">{p.week ? 'Each session is tied to its days of the week.' : 'Sessions run in turn: if you miss a day, just do the next one.'}</span>
      </div>
      <ol className="pl-week__days">
        {week.map((d, i) => (
          <li key={WD[i]} className={d === null ? 'is-rest' : `is-s${d % 4}`}>
            <span className="pl-week__wd">{WD[i]}</span>
            {d === null ? <b>Rest</b> : <b><span className="pl-week__n mono">{String(d + 1).padStart(2, '0')}</span>{p.plan[d].name}</b>}
          </li>
        ))}
      </ol>
    </section>
  );
}

// glutes are left out: squats, lunges and deadlifts work them hard, which the half-set count understates
const MAJOR: Part[] = ['chest', 'back', 'shoulders', 'quads', 'hamstrings'];
const BAND: [number, number] = [10, 20];

/** Hard sets per body part in a week, against the 10 to 20 a week that suits growth for most people. */
export function PartSets({ p }: { p: Program }) {
  const loads = weeklySets(p);
  const max = Math.max(24, ...loads.map((l) => l.sets));
  const pct = (v: number) => `${(v / max) * 100}%`;
  return (
    <section className="card pl-sets" aria-labelledby="pl-sets-title">
      <div className="pl-sets__head">
        <h2 id="pl-sets-title">Sets per body part each week</h2>
        <span className="pl-sets__key small muted"><i aria-hidden="true" />10 to 20: a good range for growth</span>
      </div>
      <ul className="pl-sets__rows">
        {loads.map((l) => (
          <li key={l.part}>
            <span className="pl-sets__name">{PART_LABEL[l.part]}</span>
            <span className="pl-sets__track" aria-hidden="true">
              <span className="pl-sets__band" style={{ left: pct(BAND[0]), width: pct(Math.min(BAND[1], max) - BAND[0]) }} />
              <span className="pl-sets__bar" style={{ width: pct(l.sets) }} />
            </span>
            <span className="pl-sets__val num">
              {l.sets}<small>{l.days ? ` · ${l.days}×` : ''}</small>
            </span>
          </li>
        ))}
      </ul>
      <p className="tiny muted pl-sets__foot">
        Sets that work a part less directly, like triceps in a bench press, count as half. “2×” means two days a week with direct work.{' '}
        <Link to="/train/guide#gd-much">Why this matters</Link>
      </p>
    </section>
  );
}

/** How the plan suits this person, from their profile, plus a check on the sets and days for the main muscles. */
export function PlanFit({ p }: { p: Program }) {
  const me = useStore((s) => s.profile);
  const loads = weeklySets(p);
  const fit = me ? personalFit(me, p) : { reasons: [], cautions: [], score: 0 };
  const reasons = [...fit.reasons];
  const cautions = [...fit.cautions];

  const growth = !me || effectiveGoal(me) !== 'lose' || (p.aims ?? []).includes('muscle');
  const major = loads.filter((l) => MAJOR.includes(l.part));
  const low = major.filter((l) => l.sets < BAND[0]).map((l) => PART_LABEL[l.part].toLowerCase());
  const once = major.filter((l) => l.days === 1).map((l) => PART_LABEL[l.part].toLowerCase());
  const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  if (growth) {
    if (low.length) cautions.push(`Under 10 sets a week for ${list(low)}: fine for keeping fit, light for growing`);
    else if (major.length) reasons.push('Every main muscle gets 10 or more sets a week');
    if (once.length) cautions.push(`Direct work for ${list(once)} only once a week; twice tends to build more`);
    else if (major.length && p.days >= 2) reasons.push('Works each main muscle at least twice a week');
  }

  return (
    <section className="card pl-fit" aria-labelledby="pl-fit-title">
      <h2 id="pl-fit-title">{me ? 'For you' : 'At a glance'}</h2>
      <ul className="pf-why">
        {reasons.map((r) => <li key={r}><Icon name="check" size="sm" />{r}</li>)}
        {cautions.map((c) => <li key={c} className="is-caution"><Icon name="info" size="sm" />{c}</li>)}
        {me && !fit.reasons.length && !fit.cautions.length && <li><Icon name="check" size="sm" />Nothing here clashes with your age, weight or goal</li>}
      </ul>
      <Link className="btn btn--ghost btn--sm pl-fit__more" to="/train/guide"><Icon name="book" size="sm" />How Forkbell decides</Link>
    </section>
  );
}
