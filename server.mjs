/*
  A small web server for hosts that run a Node.js app (for example a Node.js plan that asks for an entry file).
  Build first (npm run build), then start it (npm start). It serves dist/, sends every /app/ page to the app,
  and needs no packages. Hosts that serve dist/ on their own (Vercel, Hostinger's Vite preset) don't use it.
*/
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = path.resolve('dist');
const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg',
  '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json', '.apk': 'application/vnd.android.package-archive',
};
const COMPRESS = new Set(['.html', '.js', '.css', '.json', '.svg', '.txt']);
const SAFETY = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
};

const isFile = (f) => { try { return fs.statSync(f).isFile(); } catch { return false; } };

function resolve(urlPath) {
  let p;
  try { p = decodeURIComponent(urlPath); } catch { return null; }
  const file = path.join(ROOT, path.normalize(p));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return null; // no climbing out of dist/
  if (isFile(file)) return { file, status: 200 };
  if (isFile(path.join(file, 'index.html'))) return { file: path.join(file, 'index.html'), status: 200 };
  if (p.startsWith('/app/')) return { file: path.join(ROOT, 'app', 'index.html'), status: 200 };
  return { file: path.join(ROOT, '404.html'), status: 404 };
}

http.createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (url.pathname === '/app') { res.writeHead(301, { Location: '/app/' + url.search }).end(); return; }
  if (url.pathname === '/gym-pal.apk') { res.writeHead(301, { Location: '/forkbell.apk' }).end(); return; } // the app's old file name
  const hit = resolve(url.pathname);
  if (!hit) { res.writeHead(400, SAFETY).end('Bad request'); return; }
  const ext = path.extname(hit.file);
  const headers = {
    ...SAFETY,
    'Content-Type': TYPES[ext] ?? 'application/octet-stream',
    // pages, the service worker and the Android app are checked for a newer copy every time
    'Cache-Control': ext === '.html' || url.pathname === '/sw.js' || ext === '.apk' ? 'no-cache' : url.pathname.startsWith('/_app/') ? 'public, max-age=31536000, immutable' : 'public, max-age=604800',
  };
  const gzip = COMPRESS.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');
  if (gzip) { headers['Content-Encoding'] = 'gzip'; headers.Vary = 'Accept-Encoding'; }
  res.writeHead(hit.status, headers);
  if (req.method === 'HEAD') { res.end(); return; }
  const stream = fs.createReadStream(hit.file);
  stream.on('error', () => res.destroy());
  (gzip ? stream.pipe(zlib.createGzip()) : stream).pipe(res);
}).listen(PORT, () => console.log(`Forkbell is being served on port ${PORT}`));
