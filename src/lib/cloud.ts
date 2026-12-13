/*
  Sign in with Google and keep a copy of the log in the person's account, so the same log is on their phone and
  their computer. The log still lives in this browser first: everything works offline and without an account.
  This file is small and always loaded. Firebase itself (lib/cloud-sync.ts) loads only for people who sign in,
  and only once firebase-config.ts has a config in it.
*/
import { create } from 'zustand';
import { firebaseConfig, type FirebaseWebConfig } from '../firebase-config';

/** Development only: with localStorage "gympal:emulator" set to 1, talk to Firebase's local emulators instead */
export const emulator = import.meta.env.DEV && typeof localStorage !== 'undefined' && localStorage.getItem('gympal:emulator') === '1';
const config: FirebaseWebConfig | null =
  firebaseConfig ?? (emulator ? { apiKey: 'demo-key', authDomain: 'demo-gympal.firebaseapp.com', projectId: 'demo-gympal', appId: 'demo' } : null);
export const cloudEnabled = config != null;

export interface CloudUser { uid: string; name: string; email: string }
/** off: not set up on this site · out: signed out · starting: loading or checking · in: signed in */
export type CloudStatus = 'off' | 'out' | 'starting' | 'in';
interface CloudState {
  status: CloudStatus;
  user: CloudUser | null;
  syncing: boolean;
  lastSync: number | null;
  /** what went wrong last, in plain words; null when all is well */
  problem: string | null;
}

/** What this browser remembers about syncing, beside the log itself. */
export interface SyncMeta {
  /** a random id for this browser, so a sync can tell its own writes from another device's */
  device: string;
  /** the account signed in now, so the next visit loads Firebase straight away */
  uid?: string;
  user?: CloudUser;
  /** the account this browser's log belongs to; kept after signing out */
  owner?: string;
  /** per part of the log: the version last synced, and a fingerprint of its text then */
  parts: Record<string, { at: number; h: string }>;
  lastSync?: number;
}
const META = 'gympal:cloud';
const rand = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export function readMeta(): SyncMeta {
  try {
    const m = JSON.parse(localStorage.getItem(META) ?? 'null') as SyncMeta | null;
    if (m && typeof m.device === 'string' && m.parts && typeof m.parts === 'object') return m;
  } catch { /* a damaged entry starts afresh */ }
  const m: SyncMeta = { device: rand(), parts: {} };
  writeMeta(m);
  return m;
}
export function writeMeta(m: SyncMeta) {
  try { localStorage.setItem(META, JSON.stringify(m)); } catch { /* storage full: the next sync retries */ }
}

const boot = cloudEnabled ? readMeta() : null;
export const useCloud = create<CloudState>(() => ({
  status: !cloudEnabled ? 'off' : boot?.uid ? 'starting' : 'out',
  user: boot?.user ?? null,
  syncing: false,
  lastSync: boot?.lastSync ?? null,
  problem: null,
}));

type Engine = typeof import('./cloud-sync');
let engine: Promise<Engine> | null = null;
function load(): Promise<Engine> {
  if (!config) return Promise.reject(Object.assign(new Error('Sign-in is not set up'), { code: 'off' }));
  const cfg = config;
  engine ??= import('./cloud-sync').then((m) => { m.init(cfg, emulator); return m; });
  engine.catch(() => { engine = null; });
  return engine;
}

/** Start loading Firebase a moment after a sign-in button appears, so Google's window opens straight from the
    click (Safari blocks pop-ups that open later). Returns nothing, so it can be an effect. */
export function preloadCloud(): void {
  if (!cloudEnabled) return;
  window.setTimeout(() => { load().catch(() => undefined); }, 1200);
}

/** On app start: someone who was signed in gets their account checked and synced; nobody else loads Firebase. */
export function bootCloud() {
  if (!cloudEnabled || !boot?.uid) return;
  load().then((e) => e.start()).catch((err) => useCloud.setState({ status: 'in', problem: explain(err) }));
}

/** Google's sign-in fails inside the Instagram, Facebook, TikTok and similar in-app browsers. */
export const inAppBrowser = () => /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|Snapchat|LinkedInApp|Twitter/i.test(navigator.userAgent);

/** Each returns null when it worked, or a problem to show. */
export async function signInWithGoogle(): Promise<string | null> {
  if (inAppBrowser()) return 'Google sign-in does not work inside this app’s browser. Open this page in Chrome or Safari, then sign in.';
  try {
    const e = await load();
    e.start();
    await e.signIn();
    return null;
  } catch (err) {
    return explain(err) || null;
  }
}

/** Sync first, so nothing logged here is lost; with force, sign out even if that fails. */
export async function signOutCloud(force = false): Promise<string | null> {
  try {
    const e = await load();
    return (await e.signOutNow(force)) ? null : 'Your latest changes could not be saved to your account. Connect to the internet and try again, or sign out anyway.';
  } catch (err) {
    return explain(err) || 'Could not sign out. Try again.';
  }
}

export async function syncNow(): Promise<string | null> {
  try {
    const e = await load();
    return (await e.sync()) ? null : useCloud.getState().problem;
  } catch (err) {
    return explain(err);
  }
}

/**
 * For "Start over": sign out without syncing, and forget which account this browser's log belonged to.
 * The next sign-in then loads the account's log here, instead of sending this now-empty log up over it.
 */
export async function forgetThisDevice(): Promise<void> {
  if (!cloudEnabled) return;
  if (useCloud.getState().status !== 'out') await signOutCloud(true);
  const m = readMeta();
  delete m.owner;
  delete m.uid;
  delete m.user;
  delete m.lastSync;
  m.parts = {};
  writeMeta(m);
}

/** Delete the account copy and the sign-in itself. The log on this device stays. */
export async function deleteCloudAccount(): Promise<string | null> {
  try {
    const e = await load();
    await e.removeAccount();
    return null;
  } catch (err) {
    return explain(err) || 'Could not delete the account. Try again.';
  }
}

/** Firebase's error codes, in plain words. An empty string means "say nothing" (the person closed the window). */
export function explain(e: unknown): string {
  const code = String((e as { code?: string })?.code ?? '');
  const text = String((e as { message?: string })?.message ?? '');
  if (/dynamically imported module|Importing a module script failed|Failed to fetch/i.test(text)) return OFFLINE;
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
    case 'auth/user-cancelled':
      return '';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google window. Allow pop-ups for this site, then try again.';
    case 'auth/network-request-failed':
    case 'unavailable':
    case 'deadline-exceeded':
      return OFFLINE;
    case 'auth/unauthorized-domain':
      return 'Sign-in is not allowed on this web address yet. Site owner: add it in Firebase, under Authentication, Settings, Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'Google sign-in is switched off. Site owner: turn on Google in Firebase, under Authentication, Sign-in method.';
    case 'auth/invalid-api-key':
    case 'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
      return 'The Firebase settings in firebase-config.ts do not match a project. Site owner: copy them again from Firebase.';
    case 'auth/web-storage-unsupported':
      return 'This browser blocks the storage that sign-in needs. Try Chrome, Safari or Firefox, and not in a private window.';
    case 'auth/too-many-requests':
      return 'Too many tries. Wait a minute, then try again.';
    case 'auth/user-disabled':
      return 'This account has been switched off.';
    case 'auth/requires-recent-login':
      return 'For safety, Google needs you to sign in again before deleting the account. Try again.';
    case 'permission-denied':
      return 'Your account copy refused the change. Site owner: publish the rules from firestore.rules in Firebase.';
    case 'not-found':
      return 'The account database is not set up. Site owner: create the Firestore database in Firebase.';
    case 'resource-exhausted':
      return 'Syncing has hit the site’s daily limit. Your log is safe on this device and will sync later.';
    default:
      return `Sign-in or sync did not work (${code || text.slice(0, 60) || 'unknown error'}). Your log is safe on this device.`;
  }
}
const OFFLINE = 'No connection right now. Your log is safe on this device and will sync when you are back online.';
