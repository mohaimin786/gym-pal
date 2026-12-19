# Putting Forkbell online

Forkbell is a set of ready-made files (`npm run build` makes them in `dist/`), so it runs on almost any host.
Pick one option below. Every option updates the site on its own each time new work is pushed to GitHub,
except option C.

## Before you publish

1. **Your contact email.** Set to mohaiminbaseer@gmail.com in the last section of `public/privacy.html` and
   `public/terms.html`. To change it, edit the two files on GitHub (pencil icon) or ask Claude.
2. **Google sign-in** (optional). Follow `docs/firebase-setup.md`. Without it, the site works and the
   sign-in button simply doesn't show.
3. **Your domain.** Once you know it, add it in Firebase (step 10 of the Firebase guide) and send it to
   Claude, who will point the share image and search engine links at it.

## Option A: Vercel (free, the quickest)

1. Go to <https://vercel.com>, click **Sign Up**, and choose **Continue with GitHub**.
2. Click **Add New…**, then **Project**. If asked, install Vercel's GitHub app and allow it the
   `gym-pal` repository. Click **Import** next to `gym-pal`.
3. Leave the settings as they are (the project's `vercel.json` sets them: build `npm run build`, output
   `dist`) and click **Deploy**.
4. After about a minute you get an address like `gym-pal-xxxx.vercel.app`. Open it and try `/app/`.
5. For your own domain: open the project, then **Settings, Domains**, add the domain, and copy the DNS
   records Vercel shows into your domain's DNS settings (at Hostinger: **Domains, DNS / Nameservers**).

## Option B: Hostinger Node.js web app

For Hostinger plans that include Node.js web apps (Business and Cloud).

1. In hPanel open **Websites**, click **Add website**, and choose **Node.js web app**.
2. Choose **Import Git repository**, connect GitHub, and pick `gym-pal` and the `main` branch.
3. Check the settings Hostinger fills in: framework **Vite**, build command `npm run build`, output
   directory `dist`, Node.js **20 or newer**. Click **Deploy**.
   If it asks for an entry file or start command instead, use `server.mjs` and `npm start`.
4. Connect your domain when asked, then make sure SSL is on: **Security, SSL**, and switch on
   **Force HTTPS**.

## Option C: Hostinger web hosting, by uploading files

For plans without Node.js. Ask Claude for a fresh `forkbell-site.zip` (the contents of `dist/`), then:

1. In hPanel open **Websites, Dashboard, File Manager**, and open `public_html`.
2. Delete the placeholder `default.php` if there is one, upload the zip, right-click it, choose
   **Extract**, and extract it into `public_html`. Delete the zip afterwards.
3. The included `.htaccess` file makes every app page work, and the `.well-known` folder lets the
   Android app open full screen; File Manager may hide both (names starting with a dot). Switch on **Force HTTPS** under
   **Security, SSL**.

This option does not update by itself: repeat it with a new zip after changes.

## After it is live

- Put Forkbell on your phone: on Android, tap **Download for Android** on the home page (or Chrome's **Install
  app**); on iPhone, Safari's **Share**, then **Add to Home Screen**. Both open the live site full screen.
- Open `/.well-known/assetlinks.json` on the site: it should show a short text naming `app.gympal.android`.
  Without it the Android app still works, but shows an address bar at the top.
- Check `/privacy.html`, `/terms.html`, and a few app pages, then refresh one (it should stay on that page).
- If Google sign-in is set up: sign in on two devices and check that a change on one appears on the other.
