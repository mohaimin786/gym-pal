import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

/*
  The site is two parts:
  - public/      the home page, privacy and terms pages and their assets, copied to dist/ as they are;
  - app/ + src/  the Gym Pal app, a React single-page app served under /app/.
  Every app route also gets its own copy of app/index.html in dist/, so a refresh on /app/food works on any
  static host, with or without rewrite rules.
*/
export const APP_ROUTES = ['start', 'today', 'train', 'train/session', 'train/exercises', 'food', 'meals', 'progress', 'targets', 'settings'];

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

export default defineConfig({
  plugins: [react(), appRoutes()],
  appType: 'mpa',
  build: {
    assetsDir: '_app',
    rollupOptions: { input: { app: path.resolve('app/index.html') } },
  },
});
