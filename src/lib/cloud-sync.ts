/*
  The Firebase half of sign-in and sync, loaded only when someone signs in (lib/cloud.ts loads it).

  In Firestore, one account per Google sign-in:
    users/{uid}               { parts: { [part]: { at, by } } }  which part changed last, and from which device
    users/{uid}/parts/{part}  { d: the part as JSON text, at, by }
  The parts come from lib/syncparts.ts: one per setting, one per month for food and for workouts.

  A sync reads users/{uid} (one read), fetches only the parts another device changed, merges them into this
  browser's log, then writes the parts this browser changed. It runs a few seconds after each change, when the
  page comes back into view, when the connection returns and every two minutes while the page is open.
  Firestore Lite keeps the download small; it has no live listeners, which this does not need.
*/
import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider, browserLocalPersistence, browserPopupRedirectResolver, connectAuthEmulator, deleteUser,
  indexedDBLocalPersistence, initializeAuth, onAuthStateChanged, reauthenticateWithCredential, reauthenticateWithPopup,
  signInWithCredential, signInWithPopup, signOut, type Auth, type User,
} from 'firebase/auth';
import {
  collection, connectFirestoreEmulator, doc, getDoc, getDocs, getFirestore, writeBatch, type Firestore,
} from 'firebase/firestore/lite';
import type { FirebaseWebConfig } from '../firebase-config';
import { snapshot, useStore, type Data } from './store';
import { LOCAL_ONLY, hashOf, isEmptyLog, mergePart, partsOf, withParts } from './syncparts';
import { explain, readMeta, useCloud, writeMeta, type CloudUser, type SyncMeta } from './cloud';
import { toast } from '../components/ui';

let auth: Auth;
let db: Firestore;
const google = new GoogleAuthProvider();
google.setCustomParameters({ prompt: 'select_account' });

let testMode = false;
export function init(cfg: FirebaseWebConfig, emulator = false) {
  if (auth) return;
  const app = initializeApp(cfg);
  auth = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence],
    popupRedirectResolver: browserPopupRedirectResolver,
  });
  db = getFirestore(app);
  if (import.meta.env.DEV && emulator) {
    // local testing against `firebase emulators:start`: a fake Google account signs in without the pop-up
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
    testMode = true;
    const cred = (sub: string, email: string, name: string) => GoogleAuthProvider.credential(JSON.stringify({ sub, email, name, email_verified: true }));
    Object.assign(window, {
      __gympalTest: {
        signIn: (sub: string, email: string, name: string) => { start(); return signInWithCredential(auth, cred(sub, email, name)); },
        sync: () => sync(),
        reauth: (sub: string, email: string, name: string) => reauthenticateWithCredential(auth.currentUser!, cred(sub, email, name)),
        token: () => auth.currentUser?.getIdToken(),
      },
    });
  }
}

let started = false;
/** Follow the sign-in state; a restored or new sign-in starts syncing. */
export function start() {
  if (started) return;
  started = true;
  onAuthStateChanged(auth, (u) => (u ? begin(u) : end()));
}

export async function signIn() {
  await signInWithPopup(auth, google);
}

/* ---------- following the store ---------- */
const SYNCED = (Object.keys(snapshot(useStore.getState())) as (keyof Data)[]).filter((k) => !LOCAL_ONLY.has(k));
let user: User | null = null;
let unsub: (() => void) | null = null;
let timer = 0;
let poll = 0;
/** true while a sync writes into the store, so that write does not schedule another sync */
let applying = false;
/** true while the account is being deleted */
let halted = false;

const schedule = (ms: number) => { window.clearTimeout(timer); timer = window.setTimeout(() => void sync(), ms); };
const onVisible = () => {
  if (document.visibilityState === 'hidden') {
    if (timer) { window.clearTimeout(timer); timer = 0; void sync(); }
  } else if (Date.now() - (useCloud.getState().lastSync ?? 0) > 20_000) void sync();
};
const onOnline = () => void sync();

function begin(u: User) {
  if (user?.uid === u.uid) return;
  user = u;
  halted = false;
  const cu: CloudUser = { uid: u.uid, name: u.displayName ?? '', email: u.email ?? '' };
  const m = readMeta();
  m.uid = u.uid;
  m.user = cu;
  writeMeta(m);
  useCloud.setState({ status: 'in', user: cu, problem: null });
  unsub = useStore.subscribe((s, prev) => {
    if (!applying && SYNCED.some((k) => s[k] !== prev[k])) schedule(3000);
  });
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('online', onOnline);
  poll = window.setInterval(() => { if (document.visibilityState === 'visible') void sync(); }, 120_000);
  void sync();
}

function end() {
  user = null;
  unsub?.();
  unsub = null;
  window.clearTimeout(timer);
  window.clearInterval(poll);
  timer = 0;
  document.removeEventListener('visibilitychange', onVisible);
  window.removeEventListener('online', onOnline);
  const m = readMeta();
  delete m.uid;
  delete m.user;
  writeMeta(m);
  useCloud.setState({ status: 'out', user: null, syncing: false });
}

/* ---------- one sync ---------- */
let running: Promise<boolean> | null = null;
let again = false;

/** Sync now; resolves true when this browser and the account match. Calls during a sync run once more after it. */
export function sync(): Promise<boolean> {
  if (!user || halted) return Promise.resolve(false);
  if (running) { again = true; return running; }
  timer = 0;
  running = (async () => {
    useCloud.setState({ syncing: true });
    try {
      do {
        again = false;
        await cycle(user!.uid);
      } while (again && user && !halted);
      const now = Date.now();
      const m = readMeta();
      m.lastSync = now;
      writeMeta(m);
      useCloud.setState({ lastSync: now, problem: null });
      return true;
    } catch (err) {
      useCloud.setState({ problem: explain(err) || null });
      return false;
    } finally {
      running = null;
      useCloud.setState({ syncing: false });
    }
  })();
  return running;
}

type Head = Record<string, { at: number; by: string }>;

async function cycle(uid: string) {
  const m = readMeta();
  const head = await getDoc(doc(db, 'users', uid));
  const remote: Head = (head.exists() && (head.data().parts as Head)) || {};
  if (m.owner !== uid) return first(uid, m, remote);

  // 1. take in what other devices changed
  const changed = Object.keys(remote).filter((id) => remote[id].at !== m.parts[id]?.at);
  if (changed.length) {
    const got = await fetchParts(uid, changed);
    const local = partsOf(snapshot(useStore.getState()), Object.keys(m.parts));
    const take = new Map<string, unknown>();
    for (const [id, r] of got) {
      let theirs: unknown;
      try { theirs = JSON.parse(r.d); } catch { continue; }
      const mine = local.get(id);
      const changedHere = mine !== undefined && hashOf(mine) !== m.parts[id]?.h;
      take.set(id, changedHere ? mergePart(id, JSON.parse(mine), theirs) : theirs);
      m.parts[id] = { at: r.at, h: hashOf(r.d) };
    }
    put(take);
  }

  // 2. send what this browser changed
  await sendChanges(uid, m);
  writeMeta(m);
}

/** The first sync of this browser with this account. */
async function first(uid: string, m: SyncMeta, remote: Head) {
  const otherOwner = m.owner !== undefined && m.owner !== uid;
  const all = Object.keys(remote).length ? await fetchParts(uid) : new Map<string, { d: string; at: number }>();
  m.parts = {};

  if (all.size === 0) {
    // a new account: it starts with this browser's log, unless that log is someone else's
    if (otherOwner && !isEmptyLog(useStore.getState())) {
      applying = true;
      try { useStore.getState().reset(); } finally { applying = false; }
      toast('This browser had another account’s log, so it was cleared here. That log is still in its own account.');
    }
  } else {
    const theirs = new Map<string, unknown>();
    for (const [id, r] of all) {
      try { theirs.set(id, JSON.parse(r.d)); } catch { continue; }
      m.parts[id] = { at: r.at, h: hashOf(r.d) };
    }
    const mineEmpty = isEmptyLog(useStore.getState());
    if (mineEmpty || otherOwner) {
      // this browser had nothing, or someone else's log: use the account's log
      applying = true;
      try {
        if (otherOwner) useStore.getState().reset();
        useStore.setState((s) => withParts(s, theirs));
      } finally { applying = false; }
      if (otherOwner) toast('Loaded your account’s log. The other account’s log was cleared from this browser.');
    } else {
      // both have a log: keep everything from both, with the account's settings
      const mine = partsOf(snapshot(useStore.getState()));
      const merged = new Map<string, unknown>();
      for (const id of new Set([...mine.keys(), ...theirs.keys()])) {
        const a = mine.has(id) ? JSON.parse(mine.get(id)!) : undefined;
        merged.set(id, mergePart(id, a, theirs.get(id), 'theirs'));
      }
      put(merged);
      toast('Your account’s log and this browser’s log are now one.');
    }
  }
  m.owner = uid;
  await sendChanges(uid, m);
  writeMeta(m);
}

function put(parts: Map<string, unknown>) {
  if (!parts.size) return;
  applying = true;
  try { useStore.setState((s) => withParts(s, parts)); } finally { applying = false; }
}

/** Write every part whose text differs from the last synced version, in batches of at most about 4 MB. */
async function sendChanges(uid: string, m: SyncMeta) {
  if (isEmptyLog(useStore.getState()) && !Object.keys(m.parts).length) return; // nothing worth an account copy yet
  const local = partsOf(snapshot(useStore.getState()), Object.keys(m.parts));
  const out = [...local].filter(([id, d]) => hashOf(d) !== m.parts[id]?.h);
  const at = Date.now();
  for (let i = 0; i < out.length;) {
    const b = writeBatch(db);
    const head: Head = {};
    const sent: [string, string][] = [];
    let bytes = 0;
    while (i < out.length && sent.length < 200 && (sent.length === 0 || bytes + out[i][1].length < 4_000_000)) {
      const [id, d] = out[i++];
      b.set(doc(db, 'users', uid, 'parts', id), { d, at, by: m.device });
      head[id] = { at, by: m.device };
      sent.push([id, d]);
      bytes += d.length;
    }
    b.set(doc(db, 'users', uid), { parts: head, v: 1 }, { merge: true });
    await b.commit();
    for (const [id, d] of sent) m.parts[id] = { at, h: hashOf(d) };
    writeMeta(m);
  }
}

async function fetchParts(uid: string, ids?: string[]): Promise<Map<string, { d: string; at: number }>> {
  const out = new Map<string, { d: string; at: number }>();
  const keep = (id: string, data: Record<string, unknown> | undefined) => {
    if (data && typeof data.d === 'string' && typeof data.at === 'number') out.set(id, { d: data.d, at: data.at });
  };
  if (!ids || ids.length > 12) {
    const snap = await getDocs(collection(db, 'users', uid, 'parts'));
    const want = ids && new Set(ids);
    snap.forEach((s) => { if (!want || want.has(s.id)) keep(s.id, s.data()); });
  } else {
    const snaps = await Promise.all(ids.map((id) => getDoc(doc(db, 'users', uid, 'parts', id))));
    snaps.forEach((s) => { if (s.exists()) keep(s.id, s.data()); });
  }
  return out;
}

/* ---------- signing out and deleting ---------- */
export async function signOutNow(force: boolean): Promise<boolean> {
  if (!force && user && !(await sync())) return false;
  await signOut(auth);
  return true;
}

/** Delete the account copy (every part, then users/{uid}) and the sign-in itself. This browser's log stays. */
export async function removeAccount() {
  const u = auth.currentUser;
  if (!u) return;
  halted = true;
  window.clearTimeout(timer);
  try {
    // Google asks for a fresh sign-in before an account can be deleted; doing it first means nothing is
    // deleted unless the whole thing can go
    if (!(import.meta.env.DEV && testMode)) await reauthenticateWithPopup(u, google);
    const snap = await getDocs(collection(db, 'users', u.uid, 'parts'));
    const refs = snap.docs.map((d) => d.ref);
    for (let i = 0; i < refs.length; i += 400) {
      const b = writeBatch(db);
      refs.slice(i, i + 400).forEach((r) => b.delete(r));
      await b.commit();
    }
    const b = writeBatch(db);
    b.delete(doc(db, 'users', u.uid));
    await b.commit();
    await deleteUser(u);
    const m = readMeta();
    delete m.owner;
    m.parts = {};
    writeMeta(m);
  } catch (err) {
    halted = false;
    throw err;
  }
}
