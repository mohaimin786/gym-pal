import { useEffect, useRef } from 'react';
import { StoreTile } from './Account';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { Icon, Toaster, useTick } from './ui';
import type { IconName } from './icons';
import { useStore } from '../lib/store';
import { clock } from '../lib/format';

const NAV: { to: string; label: string; icon: IconName }[] = [
  { to: '/today', label: 'Today', icon: 'today' },
  { to: '/train', label: 'Train', icon: 'train' },
  { to: '/food', label: 'Food', icon: 'food' },
  { to: '/meals', label: 'Meals', icon: 'meals' },
  { to: '/progress', label: 'Progress', icon: 'progress' },
];

/** The sidebar: the tab bar's sections, the exercise library under Train, and Settings. */
const SIDE: { to: string; label: string; icon: IconName }[] = [
  ...NAV.slice(0, 2),
  { to: '/train/exercises', label: 'Exercises', icon: 'book' },
  ...NAV.slice(2),
  { to: '/settings', label: 'Settings', icon: 'settings' },
];

/** The Forkbell mark: a kettlebell with a fork cut out of it, on a 24 grid (the same shape as public/favicon.svg) */
const MARK_HANDLE = 'M5.5 12V5.5a4 4 0 0 1 4-4h5a4 4 0 0 1 4 4V12ZM8.5 12V6.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V12Z';
const MARK_BODY = 'M8.73 22.3A8 8 0 1 1 15.27 22.3ZM9.3 10.6a.6.6 0 0 1 1.2 0V13.2h.9V10.6a.6.6 0 0 1 1.2 0V13.2h.9V10.6a.6.6 0 0 1 1.2 0V13.9a2.7 2.7 0 0 1-1.95 2.59V19.6a.75.75 0 0 1-1.5 0V16.49A2.7 2.7 0 0 1 9.3 13.9Z';
export const Mark = () => (
  <svg className="mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <g fill="currentColor" fillRule="evenodd"><path d={MARK_HANDLE} /><path d={MARK_BODY} /></g>
  </svg>
);

export function Shell() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    // a link to a section (#habits, #backup) scrolls there instead; the page does that
    if (!hash) window.scrollTo(0, 0);
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="shell">
      <aside className="side" aria-label="Main">
        <Link className="brand" to="/today"><Mark />Forkbell</Link>
        <nav aria-label="Sections">
          {SIDE.map((n) => {
            // Train covers its pages but the exercise library, which has its own line under it
            const on = n.to === '/train/exercises' ? pathname.startsWith(n.to)
              : n.to === '/train' ? pathname.startsWith('/train') && !pathname.startsWith('/train/exercises')
                : pathname.startsWith(n.to);
            return (
              <Link key={n.to} to={n.to} className={`navlink${on ? ' active' : ''}`} aria-current={on ? 'page' : undefined}>
                <Icon name={n.icon} />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="side__foot">
          <StoreTile />
          <div className="side__links">
            <a href="/">Home</a>
            <a href="/privacy.html">Privacy</a>
            <a href="/terms.html">Terms</a>
          </div>
        </div>
      </aside>
      <div>
        <header className="topbar">
          <Link className="brand" to="/today"><Mark />Forkbell</Link>
          <NavLink to="/settings" className="btn btn--ghost btn--icon" aria-label="Settings"><Icon name="settings" /></NavLink>
        </header>
        <main className="main" id="main">
          <Outlet />
        </main>
      </div>
      <nav className="tabbar" aria-label="Sections">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} className={({ isActive }) => `tab${isActive || (n.to === '/train' && pathname.startsWith('/train')) ? ' active' : ''}`}>
            <Icon name={n.icon} />
            {n.label}
          </NavLink>
        ))}
      </nav>
      <RestTimer />
      <Toaster />
    </div>
  );
}

/** The rest countdown after a ticked set; it follows the user between pages and buzzes at zero where phones allow. */
export function RestTimer() {
  const rest = useStore((s) => s.rest);
  const addRest = useStore((s) => s.addRest);
  const clearRest = useStore((s) => s.clearRest);
  useTick(!!rest, 250);
  const buzzed = useRef<number | null>(null);
  const left = rest ? (rest.until - Date.now()) / 1000 : 0;
  const done = !!rest && left <= 0;
  useEffect(() => {
    if (!rest || !done) return;
    if (buzzed.current !== rest.until) {
      buzzed.current = rest.until;
      if ('vibrate' in navigator) navigator.vibrate?.([180, 80, 180]);
    }
    const t = window.setTimeout(clearRest, 4000);
    return () => window.clearTimeout(t);
  }, [done, rest, clearRest]);
  if (!rest) return null;
  const C = 2 * Math.PI * 10;
  const k = Math.max(0, Math.min(1, left / rest.total));
  return (
    <div className={`rest${done ? ' rest--done' : ''}`} role="timer" aria-live={done ? 'assertive' : 'off'} aria-label={done ? 'Rest over' : `Rest, ${clock(left)} left`}>
      {done ? (
        <>
          <Icon name="check" />
          <b style={{ fontFamily: 'var(--font)', fontSize: 15, minWidth: 0 }}>Rest over, next set</b>
          <button type="button" className="btn" onClick={clearRest}>OK</button>
        </>
      ) : (
        <>
          <svg className="rest__ring" viewBox="0 0 26 26" aria-hidden="true">
            <circle className="bg" cx="13" cy="13" r="10" />
            <circle className="fg" cx="13" cy="13" r="10" strokeDasharray={C} strokeDashoffset={C * (1 - k)} />
          </svg>
          <span className="small" style={{ opacity: 0.8 }}>Rest</span>
          <b>{clock(Math.ceil(left))}</b>
          <button type="button" className="btn" onClick={() => addRest(30)}>+30 s</button>
          <button type="button" className="btn" onClick={clearRest}>Skip</button>
        </>
      )}
    </div>
  );
}
