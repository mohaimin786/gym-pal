import { Link } from 'react-router';
import { Icon } from '../ui';
import { personalNotes } from '../../lib/advice';
import { BMI_BAND_LABEL, bmiBand, bmiOf, effectiveGoal } from '../../lib/calc';
import { nd } from '../../lib/format';
import { useStore } from '../../lib/store';

const GOAL_TEXT = { lose: 'losing fat', maintain: 'keeping your weight', gain: 'building muscle' } as const;

/** The advice that fits this person: age, BMI and goal, from their profile. Nothing shows without a profile. */
export function ForYou({ limit, guideLink = true }: { limit?: number; guideLink?: boolean }) {
  const me = useStore((s) => s.profile);
  const unit = useStore((s) => s.units.weight);
  if (!me) return null;
  const notes = personalNotes(me, unit).slice(0, limit);
  return (
    <section className="card fy" aria-labelledby="fy-title">
      <div className="fy__head">
        <span className="fy__ico" aria-hidden="true"><Icon name="user" /></span>
        <div className="grow">
          <h2 id="fy-title">For you</h2>
          <p className="small muted">
            Age {me.age} · BMI {nd(bmiOf(me), 1)}, {BMI_BAND_LABEL[bmiBand(me)]} · {GOAL_TEXT[effectiveGoal(me)]}
          </p>
        </div>
        {guideLink && <Link className="btn btn--ghost btn--sm fy__more" to="/train/guide">How we pick<Icon name="right" size="sm" /></Link>}
      </div>
      <ul className="fy__notes">
        {notes.map((n) => (
          <li key={n.id}>
            <b>{n.title}</b>
            <span>{n.text}</span>
          </li>
        ))}
      </ul>
      <p className="fy__foot small muted">From your profile. <Link to="/settings#profile">Update it</Link> if anything has changed.</p>
    </section>
  );
}
