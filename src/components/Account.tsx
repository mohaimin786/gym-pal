/*
  Google sign-in on screen: the button, the Account card in Settings, the sync tile in the sidebar and the offer on
  the first setup step. All of it stays hidden until firebase-config.ts holds a config (see lib/cloud.ts).
*/
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Icon, Sheet, toast } from './ui';
import {
  cloudEnabled, deleteCloudAccount, preloadCloud, signInWithGoogle, signOutCloud, syncNow, useCloud,
} from '../lib/cloud';
import '../styles/account.css';

/** Google's "G", in Google's colours, as its sign-in branding asks */
export function GoogleG({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" className="gbtn__g">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/** "Sign in with Google". Firebase loads in the background while it is on screen, so the Google window opens at once. */
export function GoogleButton({ label = 'Sign in with Google', block }: { label?: string; block?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  useEffect(() => preloadCloud(), []);
  if (!cloudEnabled) return null;
  return (
    <div className="gbtn-wrap">
      <button
        type="button"
        className={`gbtn${block ? ' gbtn--block' : ''}`}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setProblem(null);
          setProblem(await signInWithGoogle());
          setBusy(false);
        }}
      >
        <GoogleG />
        <span>{busy ? 'Waiting for Google…' : label}</span>
      </button>
      {problem && <p className="small acct-problem" role="alert">{problem}</p>}
    </div>
  );
}

const firstName = (name: string, email: string) => name.split(' ')[0] || email.split('@')[0] || 'Signed in';
const initials = (name: string, email: string) =>
  (name.trim() ? name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]) : [email[0] ?? '?']).join('').toUpperCase();

/** "just now", "4 min ago", "at 14:05", "on 3 Dec" */
export function ago(ms: number | null, now = Date.now()): string {
  if (!ms) return 'not yet';
  const s = Math.max(0, Math.round((now - ms) / 1000));
  if (s < 45) return 'just now';
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`;
  const d = new Date(ms);
  if (d.toDateString() === new Date(now).toDateString()) return `at ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
  return `on ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`;
}

/** One line on the sync, for the card's heading */
export function SyncLine() {
  const { status, syncing, lastSync, problem } = useCloud();
  useMinuteTick(status === 'in');
  if (status === 'out') return <>Your log is only in this browser</>;
  if (status === 'starting') return <>Connecting to your account…</>;
  if (syncing) return <>Syncing…</>;
  if (problem) return <>Not synced yet</>;
  return <>Synced {ago(lastSync)}</>;
}

function useMinuteTick(on: boolean) {
  const [, set] = useState(0);
  useEffect(() => {
    if (!on) return;
    const t = window.setInterval(() => set((n) => n + 1), 30_000);
    return () => window.clearInterval(t);
  }, [on]);
}

/** The body of Settings' "Account and sync" card */
export function AccountPanel() {
  const { status, user, syncing, problem } = useCloud();
  const [confirmOut, setConfirmOut] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  if (status === 'off') return null;
  if (status === 'out') {
    return (
      <div className="acct">
        <p className="acct__lead">
          Sign in to keep a copy of your log in your Google account. Then the same log is on your phone and your computer,
          and it is safe if this browser’s data is cleared.
        </p>
        <GoogleButton />
        <p className="tiny muted">
          Google shares your name, email address and profile picture, never your password. <a href="/privacy.html#account">How your account copy is kept</a>
        </p>
      </div>
    );
  }

  const out = async (force: boolean) => {
    setBusy(true);
    const p = await signOutCloud(force);
    setBusy(false);
    if (p) setConfirmOut(p);
    else { setConfirmOut(null); toast('Signed out. Your log stays in this browser.'); }
  };

  return (
    <div className="acct">
      <div className="acct__who">
        <span className="acct__avatar" aria-hidden="true">{user ? initials(user.name, user.email) : '…'}</span>
        <span className="grow">
          <b>{user?.name || 'Your account'}</b>
          <span>{user?.email ?? 'Connecting…'}</span>
        </span>
        <GoogleG size={20} />
      </div>
      {problem ? (
        <p className="small acct-problem" role="status"><Icon name="cloud-off" size="sm" />{problem}</p>
      ) : (
        <p className="small muted acct__ok"><Icon name="cloud" size="sm" />Your log is kept in this browser and in your account, and syncs a few seconds after each change.</p>
      )}
      <div className="row acct__actions">
        <button type="button" className="btn btn--line btn--sm" disabled={syncing || status !== 'in'} onClick={async () => { const p = await syncNow(); if (!p) toast('Synced'); }}>
          <Icon name="refresh" size="sm" />{syncing ? 'Syncing…' : 'Sync now'}
        </button>
        <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => out(false)}>
          <Icon name="log-out" size="sm" />Sign out
        </button>
        <span className="grow" />
        <button type="button" className="link-btn acct__delete" onClick={() => setConfirmDelete(true)}>Delete my account</button>
      </div>

      <Sheet
        open={confirmOut != null}
        onClose={() => setConfirmOut(null)}
        title="Sign out without syncing?"
        footer={
          <div className="row">
            <button type="button" className="btn btn--line" onClick={() => setConfirmOut(null)}>Stay signed in</button>
            <button type="button" className="btn btn--primary" disabled={busy} onClick={() => out(true)}>Sign out anyway</button>
          </div>
        }
      >
        <p>{confirmOut}</p>
        <p className="small muted">If you sign out anyway, the changes stay in this browser and go to your account the next time you sign in here.</p>
      </Sheet>

      <Sheet
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete your account?"
        footer={
          <div className="row">
            <button type="button" className="btn btn--line" onClick={() => setConfirmDelete(false)}>Keep it</button>
            <button
              type="button"
              className="btn btn--danger"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const p = await deleteCloudAccount();
                setBusy(false);
                if (p) toast(p);
                else { setConfirmDelete(false); toast('Your account and its copy of your log are deleted.'); }
              }}
            >
              {busy ? 'Deleting…' : 'Delete account'}
            </button>
          </div>
        }
      >
        <p>This deletes the copy of your log in your account and removes your Google sign-in from Forkbell. Google asks you to sign in once more to confirm.</p>
        <p className="small muted">The log in this browser stays. To delete that as well, use Start over below. Other devices keep their own copy until you start over there too.</p>
      </Sheet>
    </div>
  );
}

/** The sidebar's tile: where the log is kept, linking to the matching Settings card */
export function StoreTile() {
  const { status, user, syncing, problem } = useCloud();
  useMinuteTick(status === 'in');
  if (status === 'off') {
    return (
      <Link to="/settings#backup" className="store-tile">
        <span className="store-tile__ico"><Icon name="download" size="sm" /></span>
        <span className="grow"><b>On this device</b><span>Back up your log</span></span>
        <Icon name="right" size="sm" />
      </Link>
    );
  }
  if (status === 'out') {
    return (
      <Link to="/settings#account" className="store-tile">
        <span className="store-tile__ico"><Icon name="cloud-off" size="sm" /></span>
        <span className="grow"><b>On this device</b><span>Sign in to sync</span></span>
        <Icon name="right" size="sm" />
      </Link>
    );
  }
  const who = user ? firstName(user.name, user.email) : 'Your account';
  const line = status === 'starting' ? 'Connecting…' : syncing ? 'Syncing…' : problem ? 'Not synced yet' : `Synced ${ago(useCloud.getState().lastSync)}`;
  return (
    <Link to="/settings#account" className={`store-tile${problem ? ' store-tile--warn' : ''}`}>
      <span className="store-tile__ico"><Icon name={problem ? 'cloud-off' : 'cloud'} size="sm" /></span>
      <span className="grow"><b>{who}</b><span>{line}</span></span>
      <Icon name="right" size="sm" />
    </Link>
  );
}
