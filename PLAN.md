# Forkbell: plan

Forkbell is a free website with a workout log, a food diary, meal plans and progress charts in one
place. Anyone can open it and start; nothing to sign up for in the first version.

## 1. Who it is for

- **For:** people who train in a gym or at home, from first program to a few years in, who want a
  plan to follow, the numbers from last time beside every set, and a calorie target that fits them.
- **Not for:** athletes on a coach's periodised plan, anyone who needs a dietitian for a medical
  condition, under-18s, and pregnant users (the calorie maths assumes healthy adults; the app says so).
- **What they use today:** a notes app for sets, a separate calorie app, a spreadsheet, or memory.

## 2. Pages

| Path | What it is |
| --- | --- |
| `/` | The public landing page (static HTML, built with the taste kit) |
| `/app/` | The app: onboarding on the first visit, then Today |
| `/app/today` | Today: calories left, the day's session, water, sleep, steps, own habits |
| `/app/train` | Program picker, this week's sessions, history |
| `/app/train/log` | The session logger: sets, last time's numbers, rest timer, finish summary |
| `/app/exercises` | The exercise library with how-to cues |
| `/app/food` | The food diary by meal: search the food list, quick add, day totals |
| `/app/meals` | Recipes with macros, meal plans by goal, the grocery list |
| `/app/progress` | Body weight with a 7-day average, measurements, personal bests, streak calendar |
| `/app/settings` | Profile and targets, units, custom habits, export and import, reset |
| `/privacy.html`, `/terms.html` | Plain pages: data stays in the browser; not medical advice |

## 3. First version (built now)

- **Onboarding:** sex, age, height, weight, activity, goal (lose fat, maintain, build muscle), units.
  - Targets: Mifflin-St Jeor BMR x activity factor (1.2 / 1.375 / 1.55 / 1.725 / 1.9).
  - Goal: lose -20%, maintain 0, build +10%.
  - Floors: 1,200 kcal (female) and 1,500 kcal (male).
  - Protein: 2.0 g/kg to lose or build, 1.6 g/kg to maintain.
  - Fat: 25% of calories. Carbs: the rest.
  - Then pick a program.
- **Training:** five programs (full body 3 days, upper/lower 4, push/pull/legs 6, home bodyweight 3,
  dumbbells only 3). The logger:
  - Shows each set beside last session's weight x reps; tick a set to start the rest timer.
  - Swap an exercise; add a set.
  - Finish with a summary: volume, sets, time and new bests (Epley: weight x (1 + reps / 30)).
- **Exercises:** the library with the muscles worked, the equipment and three how-to cues each.
- **Food:**
  - Built-in food list, per 100 g: kcal, protein, carbs, fat.
  - Grams or servings; quick add by calories and macros; copy yesterday's meal.
- **Meals:** recipes whose macros come from the food list; a three-day meal plan per goal; a grocery
  list that adds up the grams across a plan.
- **Progress:** daily weigh-ins with the 7-day average; waist, chest, hips and arm measurements;
  personal bests per lift; a streak calendar of training days.
- **Today:** calories and macros left, water (+250 ml taps), sleep hours, steps, own habits ticked.
- **Settings:** kg/lb and cm/in, edit profile (targets recalculate), JSON export and import, reset.
- **Phone first:** bottom tab bar under 1024px, side bar from 1024px. Works offline once loaded.

## 4. Later

1. Accounts and sync between devices (Supabase: email login, Postgres rows per user).
2. Install as an app (PWA manifest and service worker), reminders.
3. Barcode scanning and a large food database (Open Food Facts).
4. Build your own program; plate calculator; deload weeks.
5. Photos of progress (needs accounts and storage: never in local storage).

## 5. Data (browser local storage, one versioned key)

`profile` (sex, birth year, height, weight, activity, goal, units) - `targets` (kcal, protein, carbs,
fat, water) - `programId`, `programDay` - `sessions[]` (date, program day, exercises with sets
{weight, reps, done}, duration) - `foodLog{date: entries[]}` (food id or quick entry, grams, meal) -
`weights[]` (date, kg) - `measurements[]` - `habits{date: {water, sleep, steps, custom{}}}` -
`customHabits[]`. Stored in kg and cm; shown in the user's units.

## 6. Safety and privacy

- Not medical advice: said in onboarding, in Settings and on the terms page.
- Calorie floors as above. Under-18s and pregnancy: shown a note, and the goal is held at maintenance.
- Nothing leaves the browser. Clearing browser data deletes the log, so Settings offers an export.

## 7. Hosting

Hostinger (the owner's plan; Node.js web app):

- Connect the GitHub repo, branch `main`.
- Build command `npm run build`, output folder `dist`.
- Hostinger redeploys when `main` changes.

The site is plain files, so any static host works. The build also copies the app's page into each
route folder and ships `.htaccess`, `vercel.json` and `_redirects`, so deep links open on Hostinger,
Vercel or Netlify.

Phone app:

- The site is an installable web app (`public/app.webmanifest`, standalone) with a service worker
  (`public/sw.js`, filled in by the build) that keeps the app working offline.
- `android/` builds `public/forkbell.apk`, a Trusted Web Activity that opens the live site full screen, so it
  never needs updating for site changes. `public/.well-known/assetlinks.json` ties it to the site. The signing
  key is kept by the owner, outside the repo. Settings (Phone app) and the home page (#app) link to it.

## 8. Stack

- Vite + React + TypeScript; react-router; zustand with local storage.
- Charts drawn in SVG by hand.
- The landing page is static HTML in `public/`, with the taste kit in `public/assets/`.
- The app's entry is `app/index.html`; its source is in `src/`. Built assets go to `dist/_app/`, so
  they never clash with the kit's `/assets/`.

## 9. Design

- **Kit:** tasteskill 2.5.1. Everything below was dealt by its scripts, never picked by taste.
- **Colour and type:**
  - Palette `plaster-rose`: warm plaster ground, ink `#2c2325`, accent `#9a3c4c`.
  - Fonts: Host Grotesk with JetBrains Mono.
  - Radius `round`; lit ground `sand`.
- **Motion in the app** (Emil Kowalski's rules):
  - Ease-out `cubic-bezier(0.23, 1, 0.32, 1)`.
  - Under 300 ms for UI (sheets up to 500 ms); press scale 0.97.
  - Transform and opacity only; nothing on high-frequency actions; reduced motion respected.

### Landing page plan

```
software
deal: hero collage, nav-mega, footer-statement, close-type, rhythm dark-band, buttons tonal, mark dots,
      palette plaster-rose (the chalk-pale plaster of a gym wall and the deep red of a 25 kg bumper plate),
      type host, radius round, ground sand, grounds programs bg-halo + faq bg-band,
      effect fluted-glass (hero art, held still), card ground silk-folds (#food),
      moments liquid-type (#statement), marquee-row (last row of #programs)
```

| id | idea | picture | screens |
| --- | --- | --- | --- |
| hero | Workout log and food diary for gym-goers | today's session window cut by the frame; "Session saved" card loops | 1 |
| workouts | the logger shows last time's numbers | app-frame: the week's sessions list beside the open logger | 1 |
| food | food diary, targets, meal plans, groceries | features-2x2 on silk-folds: search, target diagram, plan, list | 2 |
| statement | the one idea: beat last week's numbers | liquid-type headline | 1 |
| progress | weight, bests, streak, measurements | tabs-tour on the dark band | 1 |
| habits | water, sleep, steps on Today | split-text-left: the Today checklist | 1 |
| programs | five programs; the exercise names | rows + marquee-row of exercises (bg-halo) | 1 |
| faq | free, data, devices, advice, equipment | the open FAQ (bg-band) | 1 |
| close | Get your plan | close-type on footer-statement | 1 |

### Fact sheet

- **What it is:** a workout log and food diary with meal plans and progress charts, free, in the
  browser.
- **For whom:** gym-goers and home trainers, beginner to intermediate. Not for: athletes with a
  coach, medical diets, under-18s.
- **Instead today:** a notes app for sets, a separate calorie app, a spreadsheet.
- **The true difference:** training, food, progress and habits in one place; last session's numbers
  beside each set; targets from height, weight, age and goal; no account.
- **Numbers:** the counts in `src/data` (programs, exercises, foods, recipes), as shipped.
- **A limit:** each browser keeps its own log; there is no sync between phone and laptop yet.
- **An enemy:** guessing what you lifted last week.
- **The offer:** free, no sign-up. Main action: **Get your plan**.

### Voice card

```
Voice: the product as the hero (copy-registers.md 11), one move from 7: a moment from the gym floor
Pairs: exact, not clinical; sure, not loud
Person: "you" for what the lifter gets; Forkbell is the subject of feature lines; no "we" in the hero
Sentences: mostly 8 to 16 words; one longer line a section where it explains a number
Humour: none in the hero, the FAQ or the numbers
House words: program, session, set, target, log, best, streak: the same word every time
Never: virtue words, "journey", "transform", "best version of yourself", invented user counts
```
