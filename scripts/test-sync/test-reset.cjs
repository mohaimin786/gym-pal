const { chromium } = require('playwright');
const fs = require('fs');
const seeded = fs.readFileSync(__dirname + '/demo-state.json', 'utf8');
const BASE = 'http://127.0.0.1:5173/app';
const FS = 'http://127.0.0.1:8080/v1/projects/demo-gympal/databases/(default)/documents';
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } });
  await ctx.addInitScript(([s]) => { localStorage.setItem('gympal:emulator', '1'); if (!sessionStorage.getItem('seeded')) { localStorage.setItem('gympal:v1', s); sessionStorage.setItem('seeded', '1'); } }, [seeded]);
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  const data = () => p.evaluate(() => JSON.parse(localStorage.getItem('gympal:v1')).state);
  const signIn = () => p.evaluate(async () => { for (let i = 0; i < 80 && !window.__gympalTest; i++) await new Promise((r) => setTimeout(r, 100)); await window.__gympalTest.signIn('dana-sub', 'dana@example.com', 'Dana'); });
  await p.goto(BASE + '/settings');
  await signIn();
  await p.waitForFunction(() => document.querySelector('.store-tile')?.textContent?.includes('Synced'), null, { timeout: 15000 });
  const before = (await data()).food.length;
  const uid = JSON.parse(await p.evaluate(() => localStorage.getItem('gympal:cloud'))).uid;
  // Start over while signed in
  await p.getByRole('button', { name: 'Delete everything…' }).click();
  ok(await p.getByText('You will be signed out first.').isVisible(), 'Start over warns that it signs out first');
  await p.locator('#set-confirm').fill('delete');
  await p.locator('dialog').getByRole('button', { name: 'Delete everything' }).click();
  await p.waitForURL(/\/app\/start/, { timeout: 10000 });
  await p.waitForTimeout(4000); // longer than the sync delay: nothing may be uploaded now
  const cloud = await (await fetch(`${FS}/users/${uid}/parts/profile`, { headers: { Authorization: 'Bearer owner' } })).json();
  ok(cloud.fields?.d?.stringValue && cloud.fields.d.stringValue !== 'null', 'the account still has the profile after Start over');
  ok((await data()).food.length === 0, 'this browser is empty');
  // sign in again: the account's log comes back
  await signIn();
  await p.waitForURL(/\/app\/today/, { timeout: 15000 }).catch(() => {});
  ok(p.url().endsWith('/app/today'), 'signing in again skips setup');
  ok((await data()).food.length === before, `the log came back (${(await data()).food.length} of ${before} food entries)`);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no page errors');
  await b.close();
})();
