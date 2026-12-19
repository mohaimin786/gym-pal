import { Link } from 'react-router';
import { Card, Icon, PageHead, toast } from '../components/ui';
import { GoalPlanner } from '../components/GoalPlanner';
import { useStore, useTargets } from '../lib/store';
import {
  ACTIVITY, GOALS, TEEN_CUT_BMI, atFloor, bmr, calorieFloor, guidelines, isUnder18, noCut, targetsFor, tdee, waterFor, weeklyChangeKg,
  type Profile, type Targets,
} from '../lib/calc';
import { n0, nd, toUnitW, type WeightUnit } from '../lib/format';
import type { Goal } from '../data/recipes';

const SHORT: Record<Goal, string> = { lose: 'Cut', maintain: 'Maintain', gain: 'Bulk' };
const SUB: Record<Goal, string> = { lose: 'Lose fat', maintain: 'Stay the same', gain: 'Build muscle' };
const GOAL_ICON: Record<Goal, { icon: 'trend-down' | 'equal' | 'trend-up'; tone: string }> = {
  lose: { icon: 'trend-down', tone: 'ico--f' },
  maintain: { icon: 'equal', tone: 'ico--good' },
  gain: { icon: 'trend-up', tone: 'ico--ochre' },
};

function weekly(p: Profile, kcal: number, unit: WeightUnit) {
  const w = weeklyChangeKg(p, kcal);
  if (Math.abs(w) < 0.05) return 'Weight stays the same';
  return `About ${nd(Math.abs(toUnitW(w, unit)), 2)} ${unit} a week ${w < 0 ? 'down' : 'up'}`;
}

/** Cut, maintain and bulk side by side for one person. */
export function GoalCompare({ profile, value, onPick, unit }: { profile: Profile; value: Goal | null; onPick?: (g: Goal) => void; unit: WeightUnit }) {
  const teen = isUnder18(profile.age);
  return (
    <div className="goal-cols" role={onPick ? 'radiogroup' : undefined} aria-label="Daily targets for each goal">
      {GOALS.map((g) => {
        const blocked = g.id === 'lose' && noCut(profile);
        const t = targetsFor({ ...profile, goal: g.id });
        const inner = (
          <>
            <div className="goal-col__head">
              <span className={`ico ${GOAL_ICON[g.id].tone}`}><Icon name={GOAL_ICON[g.id].icon} /></span>
              <span className="grow"><b>{SHORT[g.id]}</b><small>{teen && g.id === 'lose' && !blocked ? 'Lose fat, gently' : SUB[g.id]}</small></span>
            </div>
            {value === g.id && <span className="goal-col__check"><Icon name="check" /><span className="sr-only">Your goal</span></span>}
            {blocked ? (
              <p className="small muted" style={{ marginTop: 10 }}>
                {teen
                  ? `Not offered under 18 below a BMI of ${TEEN_CUT_BMI}. You are still growing, so eating what you burn while you train brings your BMI down. Talk to a doctor before cutting.`
                  : 'Not offered at a BMI under 18.5, which is already under a healthy weight.'}
              </p>
            ) : (
              <>
                <div className="big num">{n0(t.kcal)}<span className="small muted" style={{ fontWeight: 500, letterSpacing: 0 }}> kcal a day</span></div>
                <div className="tiny muted">{weekly(profile, t.kcal, unit)}</div>
                <dl>
                  <dt>Protein</dt><dd>{n0(t.p)} g</dd>
                  <dt>Carbs</dt><dd>{n0(t.c)} g</dd>
                  <dt>Fat</dt><dd>{n0(t.f)} g</dd>
                </dl>
              </>
            )}
          </>
        );
        return onPick ? (
          <button key={g.id} type="button" role="radio" aria-checked={value === g.id} className="goal-col" disabled={blocked} onClick={() => onPick(g.id)} style={blocked ? { opacity: 0.55, cursor: 'not-allowed' } : undefined}>
            {inner}
          </button>
        ) : (
          <div key={g.id} className="goal-col" aria-current={value === g.id ? 'true' : undefined} style={blocked ? { opacity: 0.55 } : undefined}>
            {inner}
          </div>
        );
      })}
    </div>
  );
}

/** Everything that goes with one calorie target. */
export function NutrientGrid({ t, profile, unit }: { t: Targets; profile: Profile; unit: WeightUnit }) {
  const g = guidelines(t.kcal);
  const water = waterFor(profile.weightKg);
  const perKg = (grams: number) => nd(grams / toUnitW(profile.weightKg, unit), 1);
  const tiles: [string, string, string, string, string][] = [
    ['Calories', n0(t.kcal), 'kcal', 'Your daily target', 'kcal'],
    ['Protein', n0(t.p), 'g', `${perKg(t.p)} g per ${unit} of body weight`, 'p'],
    ['Carbs', n0(t.c), 'g', 'What is left after protein and fat', 'c'],
    ['Fat', n0(t.f), 'g', '25% of your calories', 'f'],
    ['Fibre', n0(g.fibre), 'g', '14 g per 1,000 kcal', ''],
    ['Water', nd(water / 1000, 1), 'litres', `${n0(Math.ceil(water / 250))} glasses of 250 ml`, 'water'],
    ['Sugar', `under ${n0(g.sugarMax)}`, 'g', 'Added sugar, under 10% of calories', ''],
    ['Saturated fat', `under ${n0(g.satFatMax)}`, 'g', 'Under 10% of calories', ''],
    ['Salt', `under ${g.saltMax}`, 'g', 'About one teaspoon a day', ''],
  ];
  return (
    <div className="nutrients">
      {tiles.map(([label, value, u, note, tone]) => (
        <div className={`nut${tone ? ` nut--${tone}` : ''}`} key={label}>
          <div className="nut__label">{tone && <i aria-hidden="true" />}{label}</div>
          <div className="stat__value num">{value}<small>{u}</small></div>
          <div className="stat__note">{note}</div>
        </div>
      ))}
    </div>
  );
}

export function TargetsPage() {
  const profile = useStore((s) => s.profile)!;
  const units = useStore((s) => s.units);
  const custom = useStore((s) => s.custom);
  const goalWeight = useStore((s) => s.goalWeight);
  const setProfile = useStore((s) => s.setProfile);
  const setCustom = useStore((s) => s.setCustom);
  const setWeightGoal = useStore((s) => s.setWeightGoal);
  const own = !!custom || !!goalWeight;
  const t = useTargets();
  const act = ACTIVITY.find((a) => a.v === profile.activity);
  return (
    <div className="page">
      <PageHead title="My numbers" sub="Worked out from your height, weight, age, sex and how active you are. Pick a goal, or set your own below.">
        <Link className="btn btn--line" to="/settings"><Icon name="edit" size="sm" />Change my details</Link>
      </PageHead>

      <Card title="Daily calories for each goal" sub={`You burn about ${n0(tdee(profile))} kcal a day`}>
        {own && (
          <p className="note note--plain" style={{ marginBottom: 12 }}>
            <Icon name="info" size="sm" />
            <span>You are using your own goal, set below. Pick one of these to go back to a standard goal.</span>
          </p>
        )}
        <GoalCompare
          profile={profile}
          value={own ? null : profile.goal}
          unit={units.weight}
          onPick={(goal) => {
            setProfile({ ...profile, goal });
            if (own) {
              setCustom(null);
              setWeightGoal(null);
              toast('Switched back to a standard goal');
            }
          }}
        />
        {atFloor(profile) && (
          <p className="note" style={{ marginTop: 12 }}>Your cut would go under {n0(calorieFloor(profile.sex, profile.age))} kcal, so Forkbell holds it at {n0(calorieFloor(profile.sex, profile.age))}. Eating less than that is best done with a doctor.</p>
        )}
      </Card>

      <section className="section">
        <GoalPlanner profile={profile} unit={units.weight} current={t} />
      </section>

      <section className="section">
        <div className="spread" style={{ marginBottom: 12 }}>
          <h2>Your daily nutrients</h2>
          {custom && <span className="pill pill--accent">Your own numbers</span>}
          {goalWeight && <span className="pill pill--accent">Following your goal weight</span>}
        </div>
        <NutrientGrid t={t} profile={profile} unit={units.weight} />
        <p className="tiny muted" style={{ marginTop: 10 }}>The food diary counts calories, protein, carbs and fat. Fibre, sugar, saturated fat and salt are guidelines to keep in mind.</p>
      </section>

      <section className="section">
        <Card title="How these are worked out">
          <ol className="small" style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8, color: 'var(--ink-2)' }}>
            <li>Resting calories (Mifflin-St Jeor formula): <b className="num">{n0(bmr(profile))} kcal</b> a day.</li>
            <li>Times your activity, {act?.label.toLowerCase() ?? 'active'} (×{profile.activity}): <b className="num">{n0(tdee(profile))} kcal</b>. That is what you burn.</li>
            <li>
              {isUnder18(profile.age)
                ? `Cut: 10% under, as you are under 18, and only at a BMI of ${TEEN_CUT_BMI} or more. Maintain: the same. Bulk: 10% over. Never under ${n0(calorieFloor(profile.sex, profile.age))} kcal.`
                : `Cut: 20% under. Maintain: the same. Bulk: 10% over. Never under ${n0(calorieFloor(profile.sex))} kcal.`}
            </li>
            <li>Protein: 2 g per kg of body weight to cut or bulk, 1.6 g to maintain. Fat: 25% of calories. Carbs: the rest.</li>
            <li>Water: 35 ml per kg of body weight, up to 4 litres. More on hot days and training days.</li>
            <li>Your own goal: about 7,700 kcal makes a kilo of body weight, so losing 0.5 kg a week takes about 550 kcal a day under what you burn. With a goal weight, calories are worked out again each time you log your weight.</li>
          </ol>
          <p className="tiny muted" style={{ marginTop: 14 }}>
            Standard formulas for healthy adults, not medical advice. If you are pregnant, managing a health condition or under 18, ask a doctor or dietitian first.
          </p>
        </Card>
      </section>
    </div>
  );
}
