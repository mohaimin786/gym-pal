// Two "devices" (separate browser contexts) syncing through the Firebase emulators, using the app's real sync code.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const SHOTS = path.join(require('os').tmpdir(), 'gympal-sync-shots');
fs.mkdirSync(SHOTS, { recursive: true });
const seeded = fs.readFileSync(path.join(__dirname, 'demo-state.json'), 'utf8');
const BASE = 'http://127.0.0.1:5173/app';
const FS = 'http://127.0.0.1:8080/v1/projects/demo-gympal/databases/(default)/documents';
const errors = [];
const ok = (cond, msg) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}`); if (!cond) process.exitCode = 1; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function device(browser, name, state) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  await ctx.addInitScript(([s]) => {
    localStorage.setItem('gympal:emulator', '1');
    if (s && !sessionStorage.getItem('seeded')) { localStorage.setItem('gympal:v1', s); sessionStorage.setItem('seeded', '1'); }
  }, [state]);
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${name}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`${name}: ${e}`));
  const api = {
    page,
    data: () => page.evaluate(() => JSON.parse(localStorage.getItem('gympal:v1') || '{"state":{}}').state),
    meta: () => page.evaluate(() => JSON.parse(localStorage.getItem('gympal:cloud') || '{}')),
    signIn: (sub, email, nm) => page.evaluate(async ([a, b, c]) => {
      for (let i = 0; i < 50 && !window.__gympalTest; i++) await new Promise((r) => setTimeout(r, 100));
      await window.__gympalTest.signIn(a, b, c);
    }, [sub, email, nm]),
    sync: () => page.evaluate(() => window.__gympalTest.sync()),
    token: () => page.evaluate(() => window.__gympalTest.token()),
  };
  return api;
}
// the app loads Firebase lazily; make sure the test hook exists by visiting Settings (its Google button preloads it)
async function ready(d) {
  await d.page.goto(`${BASE}/settings`);
  await d.page.waitForFunction(() => !!window.__gympalTest, null, { timeout: 15000 });
}
const counts = (s) => ({ sessions: s.sessions?.length, food: s.food?.length, weights: s.weights?.length, measures: s.measures?.length, profile: !!s.profile });
async function rest(pathname) {
  const r = await fetch(`${FS}/${pathname}`, { headers: { Authorization: 'Bearer owner' } });
  return r.status === 200 ? r.json() : { status: r.status };
}

(async () => {
  await fetch('http://127.0.0.1:8080/emulator/v1/projects/demo-gympal/databases/(default)/documents', { method: 'DELETE' });
  await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-gympal/accounts', { method: 'DELETE' });
  const browser = await chromium.launch();

  // 1. device A has a log and signs in: everything goes up
  const A = await device(browser, 'A', seeded);
  await A.page.goto(`${BASE}/settings`);
  await A.page.waitForTimeout(800);
  await A.page.screenshot({ path: `${SHOTS}/settings-signed-out.png`, clip: { x: 230, y: 0, width: 1050, height: 560 } });
  ok(await A.page.getByRole('button', { name: 'Sign in with Google' }).isVisible(), 'A: Settings shows "Sign in with Google"');
  ok((await A.page.locator('.store-tile').innerText()).includes('Sign in to sync'), 'A: sidebar tile says "Sign in to sync"');
  await A.page.waitForFunction(() => !!window.__gympalTest, null, { timeout: 15000 });
  await A.signIn('alice-sub', 'alice@example.com', 'Alice Khan');
  await A.page.waitForFunction(() => document.querySelector('.store-tile')?.textContent?.includes('Synced'), null, { timeout: 15000 });
  const aMeta = await A.meta();
  const uid = aMeta.uid;
  ok(!!uid && aMeta.owner === uid, `A: signed in, owner set (${uid})`);
  const head = await rest(`users/${uid}`);
  const partIds = Object.keys(head.fields?.parts?.mapValue?.fields ?? {});
  ok(partIds.length > 10, `cloud: head lists ${partIds.length} parts (${partIds.filter((p) => p.includes('.')).length} monthly)`);
  const listed = await rest(`users/${uid}/parts?pageSize=300`);
  ok((listed.documents ?? []).length === partIds.length, `cloud: ${listed.documents?.length} part documents match the head`);
  ok(!partIds.includes('active') && !partIds.includes('rest'), 'cloud: the workout in progress and rest timer are not uploaded');
  await A.page.screenshot({ path: `${SHOTS}/settings-signed-in.png`, clip: { x: 230, y: 0, width: 1050, height: 560 } });
  await A.page.screenshot({ path: `${SHOTS}/sidebar-signed-in.png`, clip: { x: 0, y: 760, width: 232, height: 100 } });
  const aCounts = counts(await A.data());

  // 2. device B is new: signing in on the first setup step brings the whole log and skips setup
  const B = await device(browser, 'B', null);
  await B.page.goto(`${BASE}/start`);
  await B.page.waitForTimeout(600);
  ok(await B.page.getByText('Used Forkbell before?').isVisible(), 'B: setup step 1 offers sign-in');
  await B.page.screenshot({ path: `${SHOTS}/setup-offer.png`, fullPage: true });
  await B.page.waitForFunction(() => !!window.__gympalTest, null, { timeout: 15000 });
  await B.signIn('alice-sub', 'alice@example.com', 'Alice Khan');
  await B.page.waitForURL(/\/app\/today/, { timeout: 15000 }).catch(() => {});
  ok(B.page.url().endsWith('/app/today'), `B: went from setup to Today (${B.page.url()})`);
  const bCounts = counts(await B.data());
  ok(JSON.stringify(aCounts) === JSON.stringify(bCounts), `B: same log as A ${JSON.stringify(bCounts)}`);

  // 3. a change on B reaches A
  await B.page.goto(`${BASE}/meals`);
  await B.page.getByRole('button', { name: /Add all of Day 1 to today/ }).click();
  await B.page.waitForTimeout(4500); // the 3 s debounce, then the upload
  await A.sync();
  const aFood = (await A.data()).food.filter((e) => /meal plan/.test(e.detail || '')).length;
  ok(aFood === 4, `A: received B's 4 meal-plan entries (${aFood})`);

  // 4. both change the same month before syncing: nothing is lost
  await A.page.goto(`${BASE}/meals`);
  await B.page.goto(`${BASE}/meals`);
  await A.page.locator('.ml-meal').nth(0).getByRole('button', { name: 'Add' }).click(); // breakfast on A
  await B.page.locator('.ml-meal').nth(3).getByRole('button', { name: 'Add' }).click(); // snack on B
  await A.sync();
  await B.sync();
  await A.sync();
  const fa = (await A.data()).food.length, fb = (await B.data()).food.length;
  ok(fa === fb && fa === aCounts.food + 6, `both: food lists merged (${fa} on A, ${fb} on B, expected ${aCounts.food + 6})`);

  // 5. a deletion on A reaches B when B has not changed that month
  await A.page.goto(`${BASE}/food`);
  const before = (await A.data()).food.length;
  const id = (await A.data()).food.find((e) => /meal plan/.test(e.detail || '')).id;
  await A.page.evaluate((x) => { const s = JSON.parse(localStorage.getItem('gympal:v1')); s.state.food = s.state.food.filter((e) => e.id !== x); localStorage.setItem('gympal:v1', JSON.stringify(s)); }, id);
  await A.page.reload(); await A.page.waitForFunction(() => !!window.__gympalTest || true); await A.page.waitForTimeout(2500);
  await A.page.waitForFunction(() => !!window.__gympalTest, null, { timeout: 15000 }).catch(() => {});
  await A.sync();
  await B.sync();
  ok((await B.data()).food.length === before - 1, `B: a deletion made on A arrived (${(await B.data()).food.length} = ${before - 1})`);

  // 6. the rules: another account cannot read Alice's log
  const C = await device(browser, 'C', null);
  await ready(C);
  await C.signIn('bob-sub', 'bob@example.com', 'Bob');
  await C.page.waitForTimeout(1500);
  const bobToken = await C.token();
  const r1 = await fetch(`${FS}/users/${uid}/parts/profile`, { headers: { Authorization: `Bearer ${bobToken}` } });
  const r2 = await fetch(`${FS}/users/${uid}/parts/profile`, { headers: { Authorization: `Bearer ${await A.token()}` } });
  const r3 = await fetch(`${FS}/users/${uid}/parts/profile`);
  ok(r1.status === 403 && r2.status === 200 && r3.status === 403, `rules: Bob ${r1.status}, Alice ${r2.status}, signed out ${r3.status}`);

  // 7. B signs out (keeps the log), then Bob signs in on B: Alice's log is cleared from B, not merged into Bob's
  await B.page.goto(`${BASE}/settings`);
  await B.page.getByRole('button', { name: 'Sign out' }).click();
  await B.page.waitForFunction(() => document.querySelector('.store-tile')?.textContent?.includes('Sign in to sync'), null, { timeout: 10000 });
  ok(counts(await B.data()).food === fb - 1, 'B: signed out, the log stays in the browser');
  await B.signIn('bob-sub', 'bob@example.com', 'Bob');
  await B.page.waitForTimeout(3000);
  const bAfter = counts(await B.data());
  ok(!bAfter.profile && bAfter.food === 0, `B: Alice's log cleared when Bob signed in ${JSON.stringify(bAfter)}`);
  const bobUid = (await B.meta()).uid;
  const bobHead = await rest(`users/${bobUid}`);
  ok(bobHead.status === 404 || !Object.keys(bobHead.fields?.parts?.mapValue?.fields ?? {}).some((k) => k.startsWith('food')), 'cloud: none of Alice\'s food went into Bob\'s account');

  // 8. A deletes the account: the cloud copy goes, the browser copy stays
  await A.page.goto(`${BASE}/settings`);
  await A.page.getByRole('button', { name: 'Delete my account' }).click();
  await A.page.locator('dialog').getByRole('button', { name: 'Delete account' }).click();
  await A.page.waitForFunction(() => document.querySelector('.store-tile')?.textContent?.includes('Sign in to sync'), null, { timeout: 15000 }).catch(() => {});
  const gone = await rest(`users/${uid}/parts?pageSize=300`);
  const headGone = await rest(`users/${uid}`);
  ok(!(gone.documents ?? []).length && headGone.status === 404, `cloud: Alice's parts deleted (${(gone.documents ?? []).length} left, head ${headGone.status ?? 200})`);
  ok(counts(await A.data()).food > 0, 'A: the log in the browser stays after deleting the account');
  const users = await (await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-gympal/accounts', { headers: { Authorization: 'Bearer owner' } })).json().catch(() => ({}));
  console.log('auth emulator accounts left:', JSON.stringify(users).slice(0, 160));

  await browser.close();
  const real = errors.filter((e) => !/Failed to load resource.*(403|404)/.test(e));
  console.log(real.length ? 'ERRORS:\n' + real.join('\n') : 'no console errors');
})().catch((e) => { console.error(e); process.exit(1); });
