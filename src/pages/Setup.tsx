import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Choice, Icon, NumField, Segmented } from '../components/ui';
import { Mark } from '../components/Shell';
import { GoalCompare, NutrientGrid } from './Targets';
import { useStore, type Units } from '../lib/store';
import { ACTIVITY, MAX_AGE, MIN_AGE, TEEN_CUT_BMI, effectiveGoal, isUnder18, noCut, targetsFor, type Profile, type Sex } from '../lib/calc';
import { CM_PER_IN, KG_PER_LB, fromUnitW, n0 } from '../lib/format';
import { PROGRAMS } from '../data/programs';
import { PLAN_STYLES, type Goal, type PlanStyle } from '../data/recipes';
import { GoogleButton } from '../components/Account';
import { cloudEnabled } from '../lib/cloud';

const STEPS = ['About you', 'Your body', 'Activity', 'Goal', 'Program', 'Your plan'];

export function Setup() {
  const navigate = useNavigate();
  const existing = useStore((s) => s.profile);
  const finishSetup = useStore((s) => s.finishSetup);
  const [step, setStep] = useState(0);
  const [units, setUnits] = useState<Units>({ weight: 'kg', height: 'cm' });
  const [sex, setSex] = useState<Sex | null>(null);
  const [age, setAge] = useState<number | null>(null);
  const [cm, setCm] = useState<number | null>(null);
  const [ft, setFt] = useState<number | null>(null);
  const [inch, setInch] = useState<number | null>(null);
  const [weight, setWeight] = useState<number | null>(null);
  const [activity, setActivity] = useState<number | null>(null);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [programId, setProgramId] = useState('full-body');
  const [style, setStyle] = useState<PlanStyle>('desi');
  // signing in on the first step can bring a whole log in from the account: then there is nothing to set up
  const hadProfile = useRef(existing != null);
  useEffect(() => {
    if (!hadProfile.current && existing) navigate('/today', { replace: true });
  }, [existing, navigate]);

  const heightCm = units.height === 'cm' ? cm : ft != null ? (ft * 12 + (inch ?? 0)) * CM_PER_IN : null;
  const weightKg = weight != null ? fromUnitW(weight, units.weight) : null;
  const ageOk = age != null && Number.isInteger(age) && age >= MIN_AGE && age <= MAX_AGE;
  const heightOk = heightCm != null && heightCm >= 120 && heightCm <= 230;
  const weightOk = weightKg != null && weightKg >= 30 && weightKg <= 300;
  const teen = ageOk && isUnder18(age!);

  const profile: Profile | null =
    sex && ageOk && heightOk && weightOk ? { sex, age: age!, heightCm: heightCm!, weightKg: weightKg!, activity: activity ?? 1.55, goal: goal ?? 'maintain' } : null;

  const valid = [!!sex && ageOk, heightOk && weightOk, activity != null, goal != null, !!programId, true][step];
  const next = () => {
    if (!valid) return;
    if (step === 3 && profile && noCut(profile) && goal === 'lose') setGoal('maintain');
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
    window.scrollTo(0, 0);
  };
  const back = () => setStep((s) => Math.max(0, s - 1));

  const finish = () => {
    if (!profile) return;
    finishSetup({ ...profile, goal: effectiveGoal(profile) }, units, programId, style);
    navigate('/today', { replace: true });
  };

  return (
    <div className="setup">
      <div className="setup__top">
        <a className="brand" href="/" style={{ padding: 0 }}><Mark />Gym Pal</a>
        <div className="row">
          <span className="setup__step">Step {step + 1} of {STEPS.length}</span>
          <div className="setup__bar" aria-hidden="true">{STEPS.map((s, i) => <i key={s} className={i <= step ? 'on' : ''} />)}</div>
        </div>
      </div>
      <form
        className="setup__body"
        onSubmit={(e) => {
          e.preventDefault();
          if (step === STEPS.length - 1) finish();
          else next();
        }}
      >
        <div key={step} className="step-enter">
          {step === 0 && (
            <>
              <h1>Let’s work out your plan</h1>
              <p className="lead">
                {cloudEnabled
                  ? 'Six short steps. Your answers stay in this browser unless you sign in with Google.'
                  : 'Six short steps. Your answers stay in this browser and nothing is sent anywhere.'}
              </p>
              <div className="fields">
                <div className="fields fields--2">
                  <div className="field"><span>Weight in</span><Segmented label="Weight unit" block value={units.weight} options={[{ id: 'kg', label: 'kg' }, { id: 'lb', label: 'lb' }]} onChange={(w) => setUnits((u) => ({ ...u, weight: w }))} /></div>
                  <div className="field"><span>Height in</span><Segmented label="Height unit" block value={units.height} options={[{ id: 'cm', label: 'cm' }, { id: 'ft', label: 'ft and in' }]} onChange={(h) => setUnits((u) => ({ ...u, height: h }))} /></div>
                </div>
                <div className="field">
                  <span>Sex</span>
                  <Segmented label="Sex" block value={sex ?? ('' as Sex)} options={[{ id: 'male', label: 'Male' }, { id: 'female', label: 'Female' }]} onChange={setSex} />
                  <span className="tiny muted">The calorie formula is slightly different for men and women.</span>
                </div>
                <NumField label="Age" value={age} onChange={setAge} decimals={false} unit="years" placeholder={`${MIN_AGE} or over`} hint={age != null && !ageOk ? `Gym Pal is for ages ${MIN_AGE} to ${MAX_AGE}.` : undefined} />
                {teen && (
                  <p className="note">Under 18, Gym Pal plans a calorie cut only at a BMI of {TEEN_CUT_BMI} or more, and a gentle one: 10% under what you burn. Below that you can build muscle or stay where you are, as you are still growing. Talk to a doctor before dieting.</p>
                )}
              </div>
              {cloudEnabled && (
                <div className="setup-signin">
                  <p><b>Used Gym Pal before?</b> Sign in to bring your log to this device.</p>
                  <GoogleButton />
                </div>
              )}
            </>
          )}

          {step === 1 && (
            <>
              <h1>Your height and weight</h1>
              <p className="lead">Your weight sets your protein and water. Update it any time from Progress.</p>
              <div className="fields">
                {units.height === 'cm' ? (
                  <NumField label="Height" value={cm} onChange={setCm} unit="cm" placeholder="175" hint={cm != null && !heightOk ? 'Enter a height between 120 and 230 cm.' : undefined} />
                ) : (
                  <div className="fields fields--2">
                    <NumField label="Height, feet" value={ft} onChange={setFt} decimals={false} unit="ft" placeholder="5" />
                    <NumField label="Inches" value={inch} onChange={setInch} decimals={false} unit="in" placeholder="9" hint={ft != null && !heightOk ? 'That height looks off. Check feet and inches.' : undefined} />
                  </div>
                )}
                <NumField label="Weight" value={weight} onChange={setWeight} unit={units.weight} placeholder={units.weight === 'kg' ? '75' : '165'} hint={weight != null && !weightOk ? `Enter a weight between ${units.weight === 'kg' ? '30 and 300 kg' : `${n0(30 / KG_PER_LB)} and ${n0(300 / KG_PER_LB)} lb`}.` : undefined} />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h1>How active are you?</h1>
              <p className="lead">Count your training and your day job together.</p>
              <div className="choices" role="radiogroup" aria-label="Activity">
                {ACTIVITY.map((a) => <Choice key={a.v} checked={activity === a.v} onClick={() => setActivity(a.v)} title={a.label} note={a.note} />)}
              </div>
            </>
          )}

          {step === 3 && profile && (
            <>
              <h1>What’s your goal?</h1>
              <p className="lead">Here is what each goal means for you, worked out from your answers. Pick one; you can switch later.</p>
              <GoalCompare profile={profile} value={goal ?? ('' as Goal)} onPick={setGoal} unit={units.weight} />
            </>
          )}

          {step === 4 && (
            <>
              <h1>Pick a program</h1>
              <p className="lead">A program is the sessions you repeat each week. New to the gym? Full body is a good start.</p>
              <div className="choices" role="radiogroup" aria-label="Program">
                {PROGRAMS.map((p) => (
                  <Choice key={p.id} checked={programId === p.id} onClick={() => setProgramId(p.id)} title={p.name} note={p.blurb} end={<span className="pill">{p.days} days · {p.where}</span>} />
                ))}
              </div>
              <h2 style={{ margin: '28px 0 10px' }}>Meal plans</h2>
              <div className="choices" role="radiogroup" aria-label="Meal plan style">
                {PLAN_STYLES.map((s) => <Choice key={s.id} checked={style === s.id} onClick={() => setStyle(s.id)} title={s.label} note={s.note} />)}
              </div>
            </>
          )}

          {step === 5 && profile && (
            <>
              <h1>Your plan</h1>
              <p className="lead">
                {n0(targetsFor({ ...profile, goal: effectiveGoal(profile) }).kcal)} kcal a day, the {PROGRAMS.find((p) => p.id === programId)?.name.toLowerCase()} program and {style === 'desi' ? 'desi' : 'mixed'} meal plans.
              </p>
              <NutrientGrid t={targetsFor({ ...profile, goal: effectiveGoal(profile) })} profile={profile} unit={units.weight} />
              <p className="tiny muted" style={{ marginTop: 14 }}>
                Standard formulas for healthy adults, not medical advice. If you are pregnant or managing a health condition, ask a doctor or dietitian first.
              </p>
            </>
          )}
        </div>

        <div className="setup__nav">
          {step > 0 && <button type="button" className="btn btn--line btn--lg" onClick={back}><Icon name="left" />Back</button>}
          {step < STEPS.length - 1 ? (
            <button type="submit" className="btn btn--primary btn--lg" disabled={!valid}>Next<Icon name="right" /></button>
          ) : (
            <button type="submit" className="btn btn--primary btn--lg">Start my plan</button>
          )}
        </div>
        {existing && step === 0 && <p className="small muted" style={{ marginTop: 16 }}>Already set up? <Link to="/today">Go back to Today</Link>.</p>}
      </form>
    </div>
  );
}
