import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Choice, Icon, NumField, Segmented } from '../components/ui';
import { Mark } from '../components/Shell';
import { GoalCompare, NutrientGrid } from './Targets';
import { useStore, type Units } from '../lib/store';
import { ACTIVITY, MAX_AGE, MIN_AGE, TEEN_CUT_BMI, effectiveGoal, isUnder18, noCut, targetsFor, type Profile, type Sex } from '../lib/calc';
import { CM_PER_IN, KG_PER_LB, fromUnitW, n0 } from '../lib/format';
import { LEVEL_LABEL, PROGRAM, PROGRAMS, type Aim, type Kit, type Level } from '../data/programs';
import { PLAN_STYLES, type Goal, type PlanStyle } from '../data/recipes';
import { rankPlans } from '../lib/planfind';
import { COUNTRIES, isDesi, menuCountry, unitsFor } from '../lib/region';
import { GoogleButton } from '../components/Account';
import '../styles/plans.css';
import { cloudEnabled } from '../lib/cloud';

const STEPS = ['About you', 'Your body', 'Activity', 'Goal', 'Training', 'Program', 'Your plan'];
/** what each step still needs, said under the Next button while it is greyed out */
const NEEDS = ['Pick your country and sex, and enter your age.', 'Enter your height and weight.', 'Pick how active you are.', 'Pick a goal.', 'Answer the three questions.', 'Pick a program.', ''];
const LEVELS: { id: Level; title: string }[] = [{ id: 'new', title: 'New to it' }, { id: 'some', title: 'Some experience' }, { id: 'lots', title: 'Experienced' }];
const AIM: Record<Goal, Aim> = { lose: 'lose', maintain: 'fit', gain: 'muscle' };

export function Setup() {
  const navigate = useNavigate();
  const existing = useStore((s) => s.profile);
  const finishSetup = useStore((s) => s.finishSetup);
  const [step, setStep] = useState(0);
  const guessed = useStore((s) => s.country);
  const [country, setCountry] = useState(guessed);
  const [units, setUnits] = useState<Units>(unitsFor(guessed));
  // picking a country sets its usual units and meal style, until the person picks those themselves
  const touched = useRef({ units: false, style: false });
  const [sex, setSex] = useState<Sex | null>(null);
  const [age, setAge] = useState<number | null>(null);
  const [cm, setCm] = useState<number | null>(null);
  const [ft, setFt] = useState<number | null>(null);
  const [inch, setInch] = useState<number | null>(null);
  const [weight, setWeight] = useState<number | null>(null);
  const [activity, setActivity] = useState<number | null>(null);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [days, setDays] = useState<number | null>(null);
  const [gym, setGym] = useState<boolean | null>(null);
  const [kit, setKit] = useState<Kit[]>([]);
  const [level, setLevel] = useState<Level | null>(null);
  const [programId, setProgramId] = useState('full-body');
  const [allPrograms, setAllPrograms] = useState(false);
  const [style, setStyle] = useState<PlanStyle>(isDesi(guessed) ? 'desi' : 'mixed');
  const pickCountry = (c: string) => {
    setCountry(c);
    if (!touched.current.units) setUnits(unitsFor(c));
    if (!touched.current.style) setStyle(isDesi(c) ? 'desi' : 'mixed');
  };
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

  // the programs that fit the answers on the Training step, best first (see rankPlans)
  const matches = profile && days && gym != null && level
    ? rankPlans({ aim: AIM[effectiveGoal(profile)], level, days, kit: gym ? ['gym'] : kit, minutes: 75, focus: null }, PROGRAMS, profile).slice(0, 3)
    : [];

  const valid = [!!sex && ageOk && !!country, heightOk && weightOk, activity != null, goal != null, days != null && gym != null && level != null, !!programId, true][step];
  const next = () => {
    if (!valid) return;
    if (step === 3 && profile && noCut(profile) && goal === 'lose') setGoal('maintain');
    // arriving at the programs: the best fit is picked to start with
    if (step === 4 && matches.length) { setProgramId(matches[0].program.id); setAllPrograms(false); }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
    window.scrollTo(0, 0);
  };
  const back = () => setStep((s) => Math.max(0, s - 1));

  const finish = () => {
    if (!profile) return;
    finishSetup({ ...profile, goal: effectiveGoal(profile) }, units, programId, style, country);
    navigate('/today', { replace: true });
  };

  return (
    <div className="setup">
      <header className="setup__top">
        <a className="brand" href="/" style={{ padding: 0 }}><Mark />Forkbell</a>
        <div className="row">
          <span className="setup__step">Step {step + 1} of {STEPS.length}</span>
          <div className="setup__bar" aria-hidden="true">{STEPS.map((s, i) => <i key={s} className={i <= step ? 'on' : ''} />)}</div>
        </div>
      </header>
      <main>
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
                  ? 'About two minutes. Your answers stay in this browser unless you sign in with Google.'
                  : 'About two minutes. Your answers stay in this browser and nothing is sent anywhere.'}
              </p>
              <div className="fields">
                <div className="field">
                  <span><label htmlFor="setup-country">Country</label></span>
                  <select id="setup-country" className="input" value={country} aria-describedby="setup-country-note" onChange={(e) => pickCountry(e.target.value)}>
                    {!country && <option value="">Pick your country</option>}
                    {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                  </select>
                  <span id="setup-country-note" className="tiny muted">
                    {country && !menuCountry(country) ? 'Sets your units and food. Restaurant menus for your country are coming; you can use other countries’ for now.' : 'Sets your units, your food and the restaurant menus you see first.'}
                  </span>
                </div>
                <div className="fields fields--2">
                  <div className="field"><span>Weight in</span><Segmented label="Weight unit" block value={units.weight} options={[{ id: 'kg', label: 'kg' }, { id: 'lb', label: 'lb' }]} onChange={(w) => { touched.current.units = true; setUnits((u) => ({ ...u, weight: w })); }} /></div>
                  <div className="field"><span>Height in</span><Segmented label="Height unit" block value={units.height} options={[{ id: 'cm', label: 'cm' }, { id: 'ft', label: 'ft and in' }]} onChange={(h) => { touched.current.units = true; setUnits((u) => ({ ...u, height: h })); }} /></div>
                </div>
                <div className="field">
                  <span>Sex</span>
                  <Segmented label="Sex" block value={sex ?? ('' as Sex)} options={[{ id: 'male', label: 'Male' }, { id: 'female', label: 'Female' }]} onChange={setSex} />
                  <span className="tiny muted">The calorie formula is slightly different for men and women.</span>
                </div>
                <NumField label="Age" value={age} onChange={setAge} decimals={false} unit="years" placeholder={`${MIN_AGE} or over`} hint={age != null && !ageOk ? `Forkbell is for ages ${MIN_AGE} to ${MAX_AGE}.` : undefined} />
                {teen && (
                  <p className="note">Under 18, Forkbell plans a calorie cut only at a BMI of {TEEN_CUT_BMI} or more, and a gentle one: 10% under what you burn. Below that you can build muscle or stay where you are, as you are still growing. Talk to a doctor before dieting.</p>
                )}
              </div>
              {cloudEnabled && (
                <div className="setup-signin">
                  <p><b>Used Forkbell before?</b> Sign in to bring your log to this device.</p>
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
              <p className="lead">Count the training you plan to do and your day, at work, school or college, together.</p>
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
              <h1>Your training</h1>
              <p className="lead">Three quick questions, then we suggest the programs that fit your week.</p>
              <div className="fields setup-q">
                <div className="field">
                  <span id="q-days">How many days a week can you train?</span>
                  <div className="pf-nums" role="radiogroup" aria-labelledby="q-days">
                    {[2, 3, 4, 5, 6].map((n) => (
                      <button key={n} type="button" role="radio" aria-checked={days === n} className="pf-num" onClick={() => setDays(n)}>
                        <b>{n}</b><small>days</small>
                      </button>
                    ))}
                  </div>
                  <span className="tiny muted">
                    {teen ? `At ${age}, 3 or 4 days with rest days between is the advice.` : 'Pick what you can keep up most weeks. Three good days beat five you skip.'}
                  </span>
                </div>
                <div className="field">
                  <span id="q-where">Where will you train?</span>
                  <div className="choices" role="radiogroup" aria-labelledby="q-where">
                    <Choice checked={gym === true} onClick={() => setGym(true)} title="At a gym" note="Barbells, dumbbells, cables and machines" />
                    <Choice checked={gym === false} onClick={() => setGym(false)} title="At home" note="With what you have, or no equipment at all" />
                  </div>
                  {gym === false && (
                    <div className="setup-kit step-enter">
                      <span className="small">What do you have at home? Tick any.</span>
                      <div className="chips">
                        {(['dumbbells', 'bar'] as Kit[]).map((k) => (
                          <button key={k} type="button" className="chip" aria-pressed={kit.includes(k)} onClick={() => setKit((x) => (x.includes(k) ? x.filter((y) => y !== k) : [...x, k]))}>
                            {kit.includes(k) && <Icon name="check" size="sm" />}{k === 'dumbbells' ? 'Dumbbells and a bench' : 'A pull-up bar'}
                          </button>
                        ))}
                      </div>
                      <span className="tiny muted">{kit.length ? 'Programs can use these and your body weight.' : 'Nothing ticked: programs use your body weight only.'}</span>
                    </div>
                  )}
                </div>
                <div className="field">
                  <span id="q-level">How long have you been training?</span>
                  <div className="choices" role="radiogroup" aria-labelledby="q-level">
                    {LEVELS.map((l) => <Choice key={l.id} checked={level === l.id} onClick={() => setLevel(l.id)} title={l.title} note={LEVEL_LABEL[l.id]} />)}
                  </div>
                </div>
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <h1>Programs for you</h1>
              <p className="lead">
                The best {matches.length === 1 ? 'fit' : 'fits'} for {days} days a week {gym ? 'at a gym' : 'at home'}, best first. A program is the sessions you repeat each week; you can change it any time.
              </p>
              <div className="choices" role="radiogroup" aria-label="Suggested programs">
                {matches.map((m, i) => (
                  <Choice
                    key={m.program.id}
                    checked={programId === m.program.id}
                    onClick={() => setProgramId(m.program.id)}
                    title={<>{m.program.name}{i === 0 && <span className="pill pill--accent setup-best">Best fit</span>}</>}
                    note={
                      <>
                        {m.program.blurb}
                        <span className="setup-why">
                          {m.reasons.slice(0, 2).map((r) => <span key={r}><Icon name="check" size="sm" />{r}</span>)}
                          {m.cautions.slice(0, 1).map((c) => <span key={c} className="is-caution"><Icon name="info" size="sm" />{c}</span>)}
                        </span>
                      </>
                    }
                    end={<span className="pill">{m.program.days} days · {m.program.where}</span>}
                  />
                ))}
              </div>
              <button type="button" className="btn btn--ghost setup-all" aria-expanded={allPrograms} onClick={() => setAllPrograms((x) => !x)}>
                {allPrograms ? 'Hide the other programs' : `See all ${PROGRAMS.length} programs`}<Icon name="down" size="sm" />
              </button>
              {allPrograms && (
                <div className="choices step-enter" role="radiogroup" aria-label="All programs">
                  {PROGRAMS.filter((p) => !matches.some((m) => m.program.id === p.id)).map((p) => (
                    <Choice key={p.id} checked={programId === p.id} onClick={() => setProgramId(p.id)} title={p.name} note={p.blurb} end={<span className="pill">{p.days} days · {p.where}</span>} />
                  ))}
                </div>
              )}
            </>
          )}

          {step === 6 && profile && (
            <>
              <h1>Your plan</h1>
              <p className="lead">
                {n0(targetsFor({ ...profile, goal: effectiveGoal(profile) }).kcal)} kcal a day, and {PROGRAM[programId]?.name ?? 'your program'} for your training.
              </p>
              <NutrientGrid t={targetsFor({ ...profile, goal: effectiveGoal(profile) })} profile={profile} unit={units.weight} />
              <div className="field" style={{ marginTop: 24 }}>
                <span>Meal plans</span>
                <Segmented label="Meal plan style" block value={style} options={PLAN_STYLES.map((x) => ({ id: x.id, label: x.label }))} onChange={(x) => { touched.current.style = true; setStyle(x); }} />
                <span className="tiny muted">{PLAN_STYLES.find((x) => x.id === style)?.note}. Change it any time in Meals.</span>
              </div>
              <p className="tiny muted" style={{ marginTop: 18 }}>
                {teen
                  ? 'You are still growing, so treat these numbers as a starting point, not a diet. Talk to a doctor before cutting calories.'
                  : 'Standard formulas for healthy adults, not medical advice. If you are pregnant or managing a health condition, ask a doctor or dietitian first.'}
              </p>
            </>
          )}
        </div>

        {!valid && <p className="tiny muted setup__need">{NEEDS[step]}</p>}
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
      </main>
    </div>
  );
}
