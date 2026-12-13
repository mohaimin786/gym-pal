/*
  Find my plan (/train/find): six questions, one at a time (goal, experience, days, where, session length and
  focus), then the three library plans that fit best with the reasons, then "what can you lift now?" for the
  picked plan. /train/find?plan=<id> opens straight at that last step.
*/
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Choice, Icon, toast } from '../components/ui';
import { ExThumb } from '../components/ExerciseDemo';
import { StartingLifts } from '../components/plans/StartingLifts';
import { ForYou } from '../components/plans/ForYou';
import { startText } from '../lib/body';
import { dayKey } from '../lib/dates';
import { PROGRAM, LEVEL_LABEL, type Aim, type Kit, type Level, type Program } from '../data/programs';
import { kitText, rankPlans, type Answers, type Match } from '../lib/planfind';
import { useStore } from '../lib/store';
import { plural } from '../lib/format';
import { planMinutes, previewIds } from './Plans';
import '../styles/workout.css';
import '../styles/plans.css';

const AIMS: { id: Aim; title: string; note: string }[] = [
  { id: 'muscle', title: 'Build muscle', note: 'Look bigger and more defined' },
  { id: 'strength', title: 'Get stronger', note: 'Lift more on the big lifts' },
  { id: 'lose', title: 'Lose fat', note: 'Keep your muscle while you eat a little less' },
  { id: 'fit', title: 'Get fit and healthy', note: 'Feel better and move better' },
];
const LEVELS: { id: Level; title: string; note: string }[] = [
  { id: 'new', title: 'New to it', note: LEVEL_LABEL.new },
  { id: 'some', title: 'Some experience', note: LEVEL_LABEL.some },
  { id: 'lots', title: 'Experienced', note: LEVEL_LABEL.lots },
];
const MINUTES = [30, 45, 60, 75];
const FOCUS: { id: string | null; title: string; note: string }[] = [
  { id: null, title: 'No, all of me', note: 'An even plan for the whole body' },
  { id: 'Glutes and legs', title: 'Glutes and legs', note: 'Extra lower-body work' },
  { id: 'Upper body', title: 'Upper body', note: 'Extra chest, back, shoulders and arms' },
];
const QUESTIONS = ['What do you want most?', 'How long have you been training?', 'How many days a week can you train?', 'Where will you train?', 'How long can a session be?', 'Anything you want extra work on?'];

type Draft = { aim: Aim | null; level: Level | null; days: number | null; gym: boolean | null; home: Kit[]; minutes: number | null; focus: string | null | undefined };

export function FindPlan() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const profile = useStore((s) => s.profile);
  const profileGoal = profile?.goal;
  const unit = useStore((s) => s.units.weight);
  const lifts = useStore((s) => s.lifts);
  const preset = params.get('plan');
  const [step, setStep] = useState(preset && PROGRAM[preset] ? 7 : 0);
  const [picked, setPicked] = useState<Program | null>(preset ? PROGRAM[preset] ?? null : null);
  const [d, setD] = useState<Draft>({
    aim: profileGoal === 'gain' ? 'muscle' : profileGoal === 'lose' ? 'lose' : profileGoal === 'maintain' ? 'fit' : null,
    level: null, days: null, gym: null, home: [], minutes: null, focus: undefined,
  });

  const answers: Answers | null =
    d.aim && d.level && d.days && d.gym != null && d.minutes && d.focus !== undefined
      ? { aim: d.aim, level: d.level, days: d.days, kit: d.gym ? ['gym'] : d.home, minutes: d.minutes, focus: d.focus }
      : null;
  const matches: Match[] = answers ? rankPlans(answers, undefined, profile ?? undefined).slice(0, 3) : [];

  const go = (n: number) => { setStep(n); window.scrollTo(0, 0); };
  /** pick an answer and move on, after a moment so the choice shows */
  const answer = (patch: Partial<Draft>, auto = true) => {
    setD((x) => ({ ...x, ...patch }));
    if (auto) window.setTimeout(() => go(step + 1), 160);
  };
  const done = [d.aim, d.level, d.days, d.gym, d.minutes, d.focus !== undefined ? true : null][step];

  const finish = (p: Program, l: Record<string, { w: number; r: number }> | null) => {
    const s = useStore.getState();
    s.setProgram(p.id);
    if (l && Object.keys(l).length) s.setLifts(l);
    toast(`You’re set: ${p.name}. ${startText(p, dayKey())}.`);
    navigate('/train');
  };

  return (
    <div className="page page--narrow pf">
      <header className="page-head">
        <div>
          <Link to="/train" className="wk-crumb"><Icon name="left" size="sm" />Train</Link>
          <h1>{step < 6 ? 'Find my plan' : step === 6 ? 'Your best plans' : 'What can you lift now?'}</h1>
          {step < 6 && <p>Six quick questions. Your answers stay on this device.</p>}
          {step === 6 && <p>{matches.length ? `The ${matches.length === 1 ? 'plan' : `${matches.length} plans`} that suit your answers, best fit first.` : 'No plan fits all of that.'}</p>}
        </div>
      </header>

      {step < 6 && (
        <div className="pf-bar" aria-hidden="true">{QUESTIONS.map((q, i) => <i key={q} className={i < step ? 'done' : i === step ? 'on' : ''} />)}</div>
      )}

      {step < 6 && (
        <section className="card pf-q step-enter" key={step} aria-labelledby="pf-q">
          <div className="pf-q__n">Question {step + 1} of 6</div>
          <h2 id="pf-q" className="pf-q__title">{QUESTIONS[step]}</h2>

          {step === 0 && (
            <div className="choices">
              {AIMS.map((a) => <Choice key={a.id} checked={d.aim === a.id} onClick={() => answer({ aim: a.id })} title={a.title} note={a.note} />)}
            </div>
          )}
          {step === 1 && (
            <div className="choices">
              {LEVELS.map((l) => <Choice key={l.id} checked={d.level === l.id} onClick={() => answer({ level: l.id })} title={l.title} note={l.note} />)}
            </div>
          )}
          {step === 2 && (
            <>
              <div className="pf-nums" role="radiogroup" aria-label="Days a week">
                {[2, 3, 4, 5, 6].map((n) => (
                  <button key={n} type="button" role="radio" aria-checked={d.days === n} className="pf-num" onClick={() => answer({ days: n })}>
                    <b>{n}</b><small>days</small>
                  </button>
                ))}
              </div>
              <p className="tiny muted" style={{ marginTop: 12 }}>
                {profile && profile.age < 18
                  ? `At ${profile.age}, 3 or 4 days with rest days between is the advice. Pick what you can keep up most weeks.`
                  : 'Pick what you can keep up most weeks. Three good days beat five you skip.'}
              </p>
            </>
          )}
          {step === 3 && (
            <>
              <div className="choices">
                <Choice checked={d.gym === true} onClick={() => answer({ gym: true })} title="At a gym" note="Barbells, dumbbells, cables and machines" />
                <Choice checked={d.gym === false} onClick={() => answer({ gym: false }, false)} title="At home" note="Tell us what you have below" />
              </div>
              {d.gym === false && (
                <div className="pf-kit step-enter">
                  <div className="small" style={{ fontWeight: 500 }}>What do you have at home?</div>
                  <div className="chips">
                    {(['dumbbells', 'bar'] as Kit[]).map((k) => (
                      <button key={k} type="button" className="chip" aria-pressed={d.home.includes(k)} onClick={() => setD((x) => ({ ...x, home: x.home.includes(k) ? x.home.filter((y) => y !== k) : [...x.home, k] }))}>
                        {d.home.includes(k) && <Icon name="check" size="sm" />}{k === 'dumbbells' ? 'Dumbbells and a bench' : 'A pull-up bar'}
                      </button>
                    ))}
                  </div>
                  <p className="tiny muted">{d.home.length ? 'Plans can use these and your body weight.' : 'Nothing ticked: plans use your body weight only.'}</p>
                </div>
              )}
            </>
          )}
          {step === 4 && (
            <div className="pf-nums" role="radiogroup" aria-label="Minutes a session">
              {MINUTES.map((m) => (
                <button key={m} type="button" role="radio" aria-checked={d.minutes === m} className="pf-num" onClick={() => answer({ minutes: m })}>
                  <b>{m === 75 ? '75+' : m}</b><small>min</small>
                </button>
              ))}
            </div>
          )}
          {step === 5 && (
            <div className="choices">
              {FOCUS.map((f) => <Choice key={f.title} checked={d.focus === f.id} onClick={() => answer({ focus: f.id })} title={f.title} note={f.note} />)}
            </div>
          )}

          <div className="pf-nav">
            <button type="button" className="btn btn--ghost" onClick={() => (step ? go(step - 1) : navigate('/train'))}><Icon name="left" size="sm" />{step ? 'Back' : 'Cancel'}</button>
            <button type="button" className="btn btn--primary" disabled={done == null} onClick={() => go(step + 1)}>{step === 5 ? 'See my plans' : 'Next'}<Icon name="right" size="sm" /></button>
          </div>
        </section>
      )}

      {step === 6 && (
        <div className="pf-results step-enter">
          <ForYou limit={3} />
          {matches.map((m, i) => (
            <section key={m.program.id} className={`card pf-match${i === 0 ? ' is-best' : ''}`} aria-labelledby={`pf-m-${i}`}>
              <div className="pf-match__top">
                {i === 0 && <span className="pill pill--accent">Best fit</span>}
                <span className="pill">{plural(m.program.days, 'day')} a week</span>
                <span className="pill">About {planMinutes(m.program)} min</span>
                <span className="pill">{kitText(m.program)}</span>
              </div>
              <h2 id={`pf-m-${i}`} className="pf-match__name">{m.program.name}</h2>
              <p className="small muted">{m.program.blurb}</p>
              <ul className="pf-why">
                {m.reasons.map((r) => <li key={r}><Icon name="check" size="sm" />{r}</li>)}
                {m.cautions.map((c) => <li key={c} className="is-caution"><Icon name="info" size="sm" />{c}</li>)}
              </ul>
              <div className="pf-match__pics" aria-hidden="true">{previewIds(m.program, 5).map((x) => <ExThumb key={x} id={x} />)}</div>
              <div className="pf-match__actions">
                <button type="button" className={`btn ${i === 0 ? 'btn--primary' : 'btn--line'}`} onClick={() => { setPicked(m.program); go(7); }}>Pick this plan<Icon name="right" size="sm" /></button>
                <Link className="btn btn--ghost" to={`/train/plans/${m.program.id}`}>See every session</Link>
              </div>
            </section>
          ))}
          <div className="pf-nav" style={{ marginTop: 4 }}>
            <button type="button" className="btn btn--ghost" onClick={() => go(5)}><Icon name="left" size="sm" />Change my answers</button>
            <Link className="btn btn--ghost" to="/train/plans">Browse all plans</Link>
          </div>
        </div>
      )}

      {step === 7 && picked && (
        <section className="card step-enter" aria-label={`Starting weights for ${picked.name}`}>
          <p className="small muted" style={{ marginBottom: 14 }}>
            <b style={{ color: 'var(--ink)' }}>{picked.name}.</b> For each lift, a weight you can do for a few clean reps right now.
            Your first session starts a little under it. Leave out anything you haven’t done.
          </p>
          <StartingLifts program={picked} unit={unit} initial={lifts} saveLabel="Start this plan" onSkip={() => finish(picked, null)} onSave={(l) => finish(picked, l)} />
        </section>
      )}
    </div>
  );
}
