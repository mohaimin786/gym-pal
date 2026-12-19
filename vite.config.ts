import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { PROGRAMS } from './src/data/programs';

/*
  The site is two parts:
  - public/      the home page, privacy and terms pages and their assets, copied to dist/ as they are;
  - app/ + src/  the Forkbell app, a React single-page app served under /app/.
  Every app route also gets its own copy of app/index.html in dist/, so a refresh on /app/food works on any
  static host, with or without rewrite rules; that includes the page of each built-in plan. The few left (a plan
  you made yourself) are caught by public/404.html, and on most hosts by the rewrite rules beside it.
*/
export const APP_ROUTES = [
  'start', 'today', 'train', 'train/session', 'train/exercises', 'train/plans', 'train/find', 'train/build',
  'train/guide', 'food', 'meals', 'progress', 'targets', 'settings',
  ...PROGRAMS.map((p) => `train/plans/${p.id}`),
];

function appRoutes(): Plugin {
  const rewrite = (req: { url?: string }, _res: unknown, next: () => void) => {
    const [p, q] = (req.url ?? '/').split('?');
    if (p === '/app' || (p.startsWith('/app/') && !path.extname(p))) req.url = '/app/index.html' + (q ? `?${q}` : '');
    else if (p === '/') req.url = '/index.html' + (q ? `?${q}` : '');
    next();
  };
  return {
    name: 'gym-pal-app-routes',
    configureServer(server) { server.middlewares.use(rewrite); },
    configurePreviewServer(server) { server.middlewares.use(rewrite); },
    closeBundle() {
      const html = path.resolve('dist/app/index.html');
      if (!fs.existsSync(html)) return;
      for (const r of APP_ROUTES) {
        const dir = path.resolve('dist/app', r);
        fs.mkdirSync(dir, { recursive: true });
        fs.copyFileSync(html, path.join(dir, 'index.html'));
      }
    },
  };
}

/*
  Fills in public/sw.js (copied to dist/sw.js) with the list of the app's built files and a version made from
  them, so the service worker saves this build for offline use and a deploy that changes anything installs anew.
*/
function serviceWorker(): Plugin {
  const files = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(path.join(dir, d.name)) : [path.join(dir, d.name)]));
  return {
    name: 'gym-pal-service-worker',
    apply: 'build',
    closeBundle() {
      const sw = path.resolve('dist/sw.js');
      if (!fs.existsSync(sw)) return;
      const list = [...files('dist/_app'), ...files('dist/fonts').filter((f) => f.endsWith('.woff2') || f.endsWith('.css')),
        'dist/app.webmanifest', 'dist/favicon.svg', 'dist/icons/icon-192.png']
        .map((f) => '/' + path.relative('dist', f).split(path.sep).join('/'))
        .filter((f) => !f.endsWith('.map'))
        .sort();
      const src = fs.readFileSync(sw, 'utf8');
      const hash = createHash('sha256').update(src);
      for (const f of ['/app/index.html', ...list]) hash.update(f).update(fs.readFileSync(path.join('dist', f)));
      const out = src
        .replace("const VERSION = 'dev';", `const VERSION = '${hash.digest('hex').slice(0, 12)}';`)
        .replace('const FILES = [];', `const FILES = ${JSON.stringify(list)};`);
      if (out.includes("const VERSION = 'dev';") || out.includes('const FILES = [];')) throw new Error('sw.js: the VERSION and FILES lines were not found');
      fs.writeFileSync(sw, out);
    },
  };
}

export default defineConfig({
  plugins: [react(), appRoutes(), serviceWorker()],
  appType: 'mpa',
  build: {
    assetsDir: '_app',
    rollupOptions: { input: { app: path.resolve('app/index.html') } },
  },
});
