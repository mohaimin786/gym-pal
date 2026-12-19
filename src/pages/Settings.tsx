/*
  Settings: the profile the targets come from, units, the habits on Today, a backup of the whole log
  (download and restore a JSON file) and starting over. Links such as /settings#habits scroll to their card.
*/
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Icon, NumField, PageHead, Segmented, Sheet, toast } from '../components/ui';
import type { IconName } from '../components/icons';
import { snapshot, useStore, type Data, type Habit } from '../lib/store';
import { isPlanFile } from '../lib/planfile';
import { COUNTRIES, inCountry, menuCountry } from '../lib/region';
import { ACTIVITY, BMI_BAND_LABEL, GOALS, MAX_AGE, MIN_AGE, TEEN_CUT_BMI, bmiBand, bmiOf, effectiveGoal, isUnder18, type Profile, type Sex } from '../lib/calc';
import type { Goal } from '../data/recipes';
import { CM_PER_IN, fromUnitW, nd, plural, toUnitW } from '../lib/format';
import { dayKey, dayMonth } from '../lib/dates';
import { AccountPanel, SyncLine } from '../components/Account';
import { cloudEnabled, forgetThisDevice, useCloud } from '../lib/cloud';
import { APK, installApp, platform, useInstall } from '../lib/install';
import '../styles/settings.css';

const LAST_BACKUP = 'gympal:last-backup';
const MAX_HABITS = 10;

const SECTIONS: { id: string; label: string; icon: IconName }[] = [
  ...(cloudEnabled ? [{ id: 'account', label: 'Account', icon: 'cloud' as IconName }] : []),
  { id: 'app', label: 'Phone app', icon: 'smartphone' },
  { id: 'profile', label: 'Profile', icon: 'user' },
  { id: 'units', label: 'Country and units', icon: 'scale' },
  { id: 'habits', label: 'Habits', icon: 'check' },
  { id: 'backup', label: 'Backup', icon: 'download' },
  { id: 'reset', label: 'Start over', icon: 'trash' },
];

const ICO_TONE: Record<string, string> = { account: ' ico--f', app: ' ico--ochre', units: ' ico--ochre', habits: ' ico--good', backup: ' ico--plain', reset: ' ico--danger' };

function Section({ id, icon, title, sub, children, tone }: { id: string; icon: IconName; title: string; sub?: ReactNode; children: ReactNode; tone?: 'danger' }) {
  return (
    <section id={id} className={`card set-card${tone ? ` set-card--${tone}` : ''}`} aria-labelledby={`${id}-title`}>
      <div className="card__head">
        <span className={`ico${ICO_TONE[id] ?? ''}`}><Icon name={icon} /></span>
        <div className="grow">
          <h2 id={`${id}-title`}>{title}</h2>
          {sub && <div className="label">{sub}</div>}
        </div>
      </div>
      {children}
    </section>
  );
}

export function Settings() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
  }, [hash]);

  return (
    <div className="page page--narrow">
      <PageHead title="Settings" sub="Your details, units, habits and a backup of everything you log." />
      <nav className="set-nav" aria-label="On this page">
        {SECTIONS.map((s) => <a key={s.id} className="chip" href={`#${s.id}`}><Icon name={s.icon} size="sm" />{s.label}</a>)}
      </nav>
      <div className="stack" style={{ ['--gap' as string]: '16px' }}>
        {cloudEnabled && (
          <Section id="account" icon="cloud" title="Account and sync" sub={<SyncLine />}>
            <AccountPanel />
          </Section>
        )}
        <AppCard />
        <ProfileCard />
        <UnitsCard />
        <HabitsCard />
        <BackupCard />
        <ResetCard />
      </div>
      <p className="set-foot tiny muted">
        Forkbell gives general fitness and food guidance. It is not medical advice: if you are pregnant, have a health
        condition or take medicine, talk to a doctor before changing how you eat or train.{' '}
        <a href="/privacy.html">Privacy</a> · <a href="/terms.html">Terms</a>
      </p>
    </div>
  );
}

/* ---------- phone app ---------- */
function AppCard() {
  const { offer, installed, androidApp } = useInstall();

  const install = async () => {
    const done = await installApp();
    if (done) toast('Forkbell is on your home screen.');
  };

  const share = async () => {
    const url = `${location.origin}/#app`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Forkbell', text: 'Forkbell, a free workout log and food diary. Get the app here:', url });
      } catch { /* closed without sharing */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast('Link copied. Send it to anyone who wants the app.');
    } catch {
      toast(url);
    }
  };

  const shareBtn = <button type="button" className="btn btn--line" onClick={share}><Icon name="share" size="sm" />Send the app to a friend</button>;
  const apkBtn = (primary: boolean) => (
    <a className={`btn ${primary ? 'btn--primary' : 'btn--line'}`} href={APK.href} download="forkbell.apk">
      <Icon name="download" size="sm" />Download the Android app
    </a>
  );

  if (installed) {
    return (
      <Section id="app" icon="smartphone" title="Phone app" sub={androidApp ? 'You are using the Android app' : 'Installed on this device'}>
        <p className="small muted">The app opens this website in its own window, so it is always the latest version. There is nothing to update.</p>
        <div className="set-actions">{shareBtn}</div>
      </Section>
    );
  }

  if (platform === 'ios') {
    return (
      <Section id="app" icon="smartphone" title="Phone app" sub="Add Forkbell to your home screen">
        <ol className="set-steps small">
          <li>Open this page in Safari.</li>
          <li>Tap Share. On newer iPhones it is under the ••• button.</li>
          <li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li>
        </ol>
        <p className="small muted" style={{ marginTop: 12 }}>
          On iPhone the home screen app keeps its own log, apart from Safari’s. Sign in under Account and sync, or
          restore a backup, to bring your log across.
        </p>
      </Section>
    );
  }

  if (platform === 'android') {
    return (
      <Section id="app" icon="smartphone" title="Phone app" sub="Put Forkbell on your home screen">
        <p className="small muted">
          Install it from Chrome, or download the Android app ({APK.size}) to keep or send to friends. Both open this
          website in their own window, so they are always the latest version.
        </p>
        <div className="set-actions">
          {offer && <button type="button" className="btn btn--primary" onClick={install}><Icon name="smartphone" size="sm" />Install Forkbell</button>}
          {apkBtn(!offer)}
        </div>
        <p className="tiny muted" style={{ marginTop: 12 }}>
          When you open the downloaded file, Android asks to allow installs from your browser or Files app: allow it,
          then tap Install. Android may warn that the app is not from the Play Store; choose Install anyway. On a
          Samsung phone, turn off Auto Blocker first, in Settings, Security and privacy. If the app won’t open, use
          Install Forkbell in Chrome instead: it is the same app.
        </p>
      </Section>
    );
  }

  return (
    <Section id="app" icon="smartphone" title="Phone app" sub="Install Forkbell here, or get it on your phone">
      <p className="small muted">
        {offer
          ? 'Install it on this computer to open it in its own window.'
          : 'In Chrome or Edge, click the install button at the right end of the address bar to open Forkbell in its own window.'}{' '}
        On an Android phone, open this site in Chrome and choose Install app, or download the Android app ({APK.size}).
        On an iPhone, open it in Safari, tap Share, then Add to Home Screen.
      </p>
      <div className="set-actions">
        {offer && <button type="button" className="btn btn--primary" onClick={install}><Icon name="download" size="sm" />Install Forkbell</button>}
        {apkBtn(false)}
        {shareBtn}
      </div>
    </Section>
  );
}

/* ---------- profile ---------- */
function ProfileCard() {
  const profile = useStore((s) => s.profile);
  const units = useStore((s) => s.units);
  const custom = useStore((s) => s.custom);
  const goalWeight = useStore((s) => s.goalWeight);
  const setProfile = useStore((s) => s.setProfile);

  const [sex, setSex] = useState<Sex>(profile?.sex ?? 'male');
  const [age, setAge] = useState<number | null>(profile?.age ?? null);
  const startCm = profile?.heightCm ?? null;
  const [cm, setCm] = useState<number | null>(startCm != null ? Math.round(startCm) : null);
  const [ft, setFt] = useState<number | null>(startCm != null ? Math.floor(startCm / CM_PER_IN / 12) : null);
  const [inch, setInch] = useState<number | null>(startCm != null ? Math.round(startCm / CM_PER_IN - Math.floor(startCm / CM_PER_IN / 12) * 12) : null);
  const [weight, setWeight] = useState<number | null>(profile ? Math.round(toUnitW(profile.weightKg, units.weight) * 10) / 10 : null);
  const [activity, setActivity] = useState(profile?.activity ?? 1.55);
  const [goal, setGoal] = useState<Goal>(profile?.goal ?? 'maintain');
  const [lowerBmi, setLowerBmi] = useState(!!profile?.lowerBmi);

  const heightCm = units.height === 'cm' ? cm : ft != null ? (ft * 12 + (inch ?? 0)) * CM_PER_IN : null;
  const weightKg = weight != null ? fromUnitW(weight, units.weight) : null;
  const ageOk = age != null && Number.isInteger(age) && age >= MIN_AGE && age <= MAX_AGE;
  const heightOk = heightCm != null && heightCm >= 120 && heightCm <= 230;
  const weightOk = weightKg != null && weightKg >= 30 && weightKg <= 300;
  const teen = ageOk && isUnder18(age!);
  const bmi = heightOk && weightOk ? bmiOf({ heightCm: heightCm!, weightKg: weightKg! }) : null;
  // under 18 a cut is planned only at a BMI of 30 or more (calc.ts)
  const teenNoCut = teen && (bmi == null || bmi < TEEN_CUT_BMI);
  const next: Profile | null = ageOk && heightOk && weightOk
    ? { sex, age: age!, heightCm: heightCm!, weightKg: weightKg!, activity, goal: teenNoCut && goal === 'lose' ? 'maintain' : goal, ...(lowerBmi ? { lowerBmi: true } : {}) }
    : null;
  const band = bmi != null ? bmiBand({ heightCm: heightCm!, weightKg: weightKg!, lowerBmi }) : null;
  const changed = !!next && (!profile || JSON.stringify(next) !== JSON.stringify({ ...profile, heightCm: profile.heightCm }));

  if (!profile) {
    return (
      <Section id="profile" icon="user" title="Profile" sub="Not set up yet">
        <p className="small muted">Answer a few questions and Forkbell works out your calories and protein.</p>
        <Link className="btn btn--primary" to="/start" style={{ marginTop: 14 }}>Set up my profile<Icon name="right" size="sm" /></Link>
      </Section>
    );
  }

  return (
    <Section id="profile" icon="user" title="Profile" sub="Your calories and macros are worked out from these">
      <form
        className="set-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!next || !changed) return;
          setProfile({ ...next, goal: effectiveGoal(next) });
          toast(custom ? 'Saved. Your own daily numbers still apply.' : goalWeight ? 'Saved. Your goal-weight targets are updated.' : 'Saved. Your daily targets are updated.');
        }}
      >
        <div className="fields fields--2">
          <div className="field"><span className="small set-label">Sex</span><Segmented label="Sex" block value={sex} options={[{ id: 'male', label: 'Male' }, { id: 'female', label: 'Female' }]} onChange={setSex} /></div>
          <NumField label="Age" value={age} onChange={setAge} decimals={false} unit="years" hint={age != null && !ageOk ? `Forkbell is for ages ${MIN_AGE} to ${MAX_AGE}.` : undefined} />
          {units.height === 'cm' ? (
            <NumField label="Height" value={cm} onChange={setCm} unit="cm" hint={cm != null && !heightOk ? 'Enter a height between 120 and 230 cm.' : undefined} />
          ) : (
            <div className="fields fields--2 set-ftin">
              <NumField label="Height, feet" value={ft} onChange={setFt} decimals={false} unit="ft" />
              <NumField label="Inches" value={inch} onChange={setInch} decimals={false} unit="in" hint={ft != null && !heightOk ? 'Check feet and inches.' : undefined} />
            </div>
          )}
          <NumField label="Weight" value={weight} onChange={setWeight} unit={units.weight} hint={weight != null && !weightOk ? 'That weight looks off. Check the number.' : 'Logging a weigh-in on Today updates this too.'} />
        </div>
        {bmi != null && band && (
          <div className="set-bmi">
            <p className="small"><b className="num">BMI {nd(bmi, 1)}</b> · {BMI_BAND_LABEL[band]}</p>
            <label className="set-check small">
              <input type="checkbox" checked={lowerBmi} onChange={(e) => setLowerBmi(e.target.checked)} />
              <span>
                Use the lower BMI cut-offs (23 and 27.5)
                <span className="tiny muted">Advised by NICE for South Asian, Chinese, other Asian, Middle Eastern, Black African and African-Caribbean family backgrounds. <Link to="/train/guide#gd-bmi">Why</Link></span>
              </span>
            </label>
          </div>
        )}
        <div className="field">
          <label className="small set-label" htmlFor="set-activity">How active you are</label>
          <select id="set-activity" className="input" value={activity} onChange={(e) => setActivity(Number(e.target.value))}>
            {ACTIVITY.map((a) => <option key={a.v} value={a.v}>{a.label}: {a.note.toLowerCase()}</option>)}
          </select>
        </div>
        <div className="field">
          <span className="small set-label">Goal</span>
          <Segmented label="Goal" block value={teenNoCut && goal === 'lose' ? 'maintain' : goal} options={GOALS.filter((g) => !(teenNoCut && g.id === 'lose')).map((g) => ({ id: g.id, label: g.label }))} onChange={setGoal} />
          {teen && (
            <span className="tiny muted">
              {teenNoCut
                ? `Under 18, Forkbell plans a calorie cut only at a BMI of ${TEEN_CUT_BMI} or more. Below that you stay at maintenance or build muscle, as you are still growing.`
                : 'Under 18 a cut is gentler: 10% under what you burn. A doctor can help you plan safe weight loss.'}
            </span>
          )}
          {!teen && goal === 'lose' && bmi != null && bmi < 18.5 && <span className="tiny muted">At a BMI under 18.5 Forkbell won’t plan a calorie cut, so your calories stay at maintenance.</span>}
          {(custom || goalWeight) && <span className="tiny muted">{custom ? 'You typed in your own daily numbers, so those stay in use.' : 'You have a goal weight, so its plan sets your calories.'} <Link to="/targets">See targets</Link></span>}
        </div>
        <div className="set-actions">
          <button type="submit" className="btn btn--primary" disabled={!changed}>Save profile</button>
          <Link className="btn btn--ghost" to="/targets">How targets are worked out</Link>
        </div>
      </form>
    </Section>
  );
}

/* ---------- units ---------- */
function UnitsCard() {
  const units = useStore((s) => s.units);
  const setUnits = useStore((s) => s.setUnits);
  const country = useStore((s) => s.country);
  const setCountry = useStore((s) => s.setCountry);
  return (
    <Section id="units" icon="scale" title="Country and units" sub="Your country decides which restaurant menus come first">
      <div className="field" style={{ marginBottom: 18 }}>
        <label className="small set-label" htmlFor="set-country">Country</label>
        <select id="set-country" className="input" value={country} onChange={(e) => setCountry(e.target.value)}>
          {!country && <option value="">Pick your country</option>}
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
        {country && !menuCountry(country) && <span className="tiny muted">We don’t have menus for restaurants in {inCountry(country)} yet, so the food search shows menus from other countries.</span>}
      </div>
      <div className="fields fields--2 fields--stack">
        <div className="field">
          <span className="small set-label">Weight</span>
          <Segmented label="Weight unit" block value={units.weight} options={[{ id: 'kg', label: 'Kilograms (kg)' }, { id: 'lb', label: 'Pounds (lb)' }]} onChange={(w) => setUnits({ ...units, weight: w })} />
        </div>
        <div className="field">
          <span className="small set-label">Height</span>
          <Segmented label="Height unit" block value={units.height} options={[{ id: 'cm', label: 'Centimetres' }, { id: 'ft', label: 'Feet and inches' }]} onChange={(h) => setUnits({ ...units, height: h })} />
        </div>
      </div>
    </Section>
  );
}

/* ---------- habits ---------- */
function HabitsCard() {
  const habits = useStore((s) => s.habits);
  const addHabit = useStore((s) => s.addHabit);
  const removeHabit = useStore((s) => s.removeHabit);
  const setHabits = useStore((s) => s.setHabits);
  const [name, setName] = useState('');
  const clean = name.trim().replace(/\s+/g, ' ');
  const dupe = habits.some((h) => h.name.toLowerCase() === clean.toLowerCase());
  const full = habits.length >= MAX_HABITS;

  const remove = (h: Habit) => {
    const before = habits;
    removeHabit(h.id);
    toast(`Removed “${h.name}”`, { label: 'Undo', run: () => setHabits(before) });
  };

  return (
    <Section id="habits" icon="check" title="Habits" sub="Ticked off on Today, one row each">
      {habits.length ? (
        <ul className="list set-habits">
          {habits.map((h) => (
            <li key={h.id} className="item">
              <span className="set-habit__dot" aria-hidden="true" />
              <span className="item__main">{h.name}</span>
              <button type="button" className="btn btn--ghost btn--icon btn--sm" onClick={() => remove(h)} aria-label={`Remove ${h.name}`}><Icon name="trash" size="sm" /></button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="small muted">No habits yet. Add the small things you want to do every day.</p>
      )}
      <form
        className="set-add"
        onSubmit={(e) => {
          e.preventDefault();
          if (!clean || dupe || full) return;
          addHabit(clean.slice(0, 40));
          setName('');
        }}
      >
        <label className="sr-only" htmlFor="set-habit">New habit</label>
        <input id="set-habit" className="input" value={name} maxLength={40} placeholder={full ? `Up to ${MAX_HABITS} habits` : 'Sleep 8 hours'} disabled={full} onChange={(e) => setName(e.target.value)} />
        <button type="submit" className="btn btn--line" disabled={!clean || dupe || full}><Icon name="plus" size="sm" />Add</button>
      </form>
      {dupe && clean && <p className="tiny muted" style={{ marginTop: 6 }}>You already have that one.</p>}
    </Section>
  );
}

/* ---------- backup ---------- */
type Pending = { data: Data; sessions: number; food: number; weights: number; file: string };

function counts(d: Pick<Data, 'sessions' | 'food' | 'weights'>) {
  return [plural(d.sessions.length, 'session'), plural(d.food.length, 'food entry', 'food entries'), plural(d.weights.length, 'weigh-in')].join(', ');
}

function BackupCard() {
  const state = useStore();
  const importData = useStore((s) => s.importData);
  const [last, setLast] = useState(() => localStorage.getItem(LAST_BACKUP));
  const [pending, setPending] = useState<Pending | null>(null);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const summary = useMemo(() => counts(state), [state]);

  const download = () => {
    const data = snapshot(state);
    const blob = new Blob([JSON.stringify({ app: 'forkbell', saved: new Date().toISOString(), ...data }, null, 1)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `forkbell-backup-${dayKey()}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    const today = dayKey();
    localStorage.setItem(LAST_BACKUP, today);
    setLast(today);
    toast('Backup downloaded. Keep it somewhere safe, like your email or cloud storage.');
  };

  const pick = async (file: File) => {
    setError('');
    if (file.size > 20 * 1024 * 1024) { setError('That file is too big to be a Forkbell backup.'); return; }
    try {
      const raw = JSON.parse(await file.text()) as Partial<Data>;
      if (isPlanFile(raw)) { setError('That is a plan file, not a backup. Add it on the Plans page, with Import a plan.'); return; }
      if (raw?.v !== 1 || !Array.isArray(raw.sessions) || !Array.isArray(raw.food) || !Array.isArray(raw.weights)) {
        setError('That file is not a Forkbell backup. Pick the .json file you downloaded here.');
        return;
      }
      setPending({ data: raw as Data, sessions: raw.sessions.length, food: raw.food.length, weights: raw.weights.length, file: file.name });
    } catch {
      setError('That file could not be read. Pick the .json file you downloaded here.');
    }
  };

  return (
    <Section id="backup" icon="download" title="Backup" sub="Your log is saved in this browser, on this device">
      <div className="set-store">
        <div>
          <b>{summary}</b>
          <span className="small muted">{last ? `Last backup ${dayMonth(last)}` : 'No backup yet'}</span>
        </div>
      </div>
      <p className="small muted" style={{ marginTop: 12 }}>
        Clearing your browser’s data deletes the log, and it does not move to a new phone by itself. Download a backup now
        and then, and restore it here on any device.
      </p>
      <div className="set-actions">
        <button type="button" className="btn btn--primary" onClick={download}><Icon name="download" size="sm" />Download a backup</button>
        <button type="button" className="btn btn--line" onClick={() => fileRef.current?.click()}><Icon name="upload" size="sm" />Restore from a file</button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) void pick(f);
          }}
        />
      </div>
      {error && <p className="set-error small" role="alert">{error}</p>}

      <Sheet
        open={!!pending}
        onClose={() => setPending(null)}
        title="Restore this backup?"
        footer={
          <div className="set-actions" style={{ marginTop: 0, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn--ghost" onClick={() => setPending(null)}>Cancel</button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                if (!pending) return;
                const ok = importData(pending.data);
                setPending(null);
                toast(ok ? 'Backup restored.' : 'That backup could not be restored.');
              }}
            >
              Replace my log
            </button>
          </div>
        }
      >
        {pending && (
          <div className="stack">
            <p className="small"><b>{pending.file}</b> has {counts({ sessions: pending.data.sessions, food: pending.data.food, weights: pending.data.weights })}.</p>
            <p className="small muted">It replaces everything on this device now ({summary}). To keep both, download a backup of this log first.</p>
          </div>
        )}
      </Sheet>
    </Section>
  );
}

/* ---------- start over ---------- */
function ResetCard() {
  const reset = useStore((s) => s.reset);
  const signedIn = useCloud((s) => s.status === 'in' || s.status === 'starting');
  const sessions = useStore((s) => s.sessions.length);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  return (
    <Section id="reset" icon="trash" title="Start over" sub="Delete everything on this device" tone="danger">
      <p className="small muted">This deletes your profile, sessions, food log, weigh-ins and habits from this browser. It cannot be undone.</p>
      <div className="set-actions">
        <button type="button" className="btn btn--danger" onClick={() => { setTyped(''); setOpen(true); }}>Delete everything…</button>
      </div>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Delete everything?"
        footer={
          <div className="set-actions" style={{ marginTop: 0, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn--ghost" onClick={() => setOpen(false)}>Keep my log</button>
            <button
              type="button"
              className="btn btn--danger"
              disabled={typed.trim().toLowerCase() !== 'delete'}
              onClick={async () => {
                await forgetThisDevice();
                reset();
                localStorage.removeItem(LAST_BACKUP);
                setOpen(false);
                navigate('/start', { replace: true });
              }}
            >
              Delete everything
            </button>
          </div>
        }
      >
        <div className="stack">
          <p className="small">{sessions ? `Your ${plural(sessions, 'session')}, food log and weigh-ins will be gone for good.` : 'Your profile and log will be gone for good.'} Download a backup first if you might want them back.</p>
          {signedIn && <p className="small">You will be signed out first. Your Google account keeps its copy: sign in again to bring it back, or delete it under Account and sync.</p>}
          <div className="field">
            <label className="small set-label" htmlFor="set-confirm">Type <b>delete</b> to confirm</label>
            <input id="set-confirm" className="input" value={typed} autoComplete="off" onChange={(e) => setTyped(e.target.value)} />
          </div>
        </div>
      </Sheet>
    </Section>
  );
}
