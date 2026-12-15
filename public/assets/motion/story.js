/*
  Gym Pal's scroll story for the home page. story.css holds the looks; this file only times them.
  Load it after motion.js:  <script type="module" src="assets/motion/story.js"></script>

  - reveals: blocks below the fold fade up as they come into view, a row at a time (70ms apart);
    frames and the app window rise further, the program rows slide in from the side.
  - headings: each h2 below the fold rises word by word, then gets its own text back.
  - the logger (#workouts): the last deadlift set is typed in and ticked, the rest timer restarts at 3:00
    and the next set is marked. Under 5 s, then it stops; the pointer entering the app window plays it again.
  - the weight chart (#progress): the weigh-ins pop in left to right, the average line draws through
    them and the number counts down to 81.4 kg.
  - the method (#method): today's weight counts up from last week's.
  - the hero: on a mouse, the two pieces of the picture follow the pointer a few pixels, and the
    note card drifts up as the page scrolls.

  Nothing runs under prefers-reduced-motion, with <html data-motion="off">, or in a headless browser
  unless <html data-motion="live">: the page then shows its finished picture. Only what is still below
  the fold at load is hidden, so a page scrolled half way, or a script that fails, never hides content.
*/
const html = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const off = () => reduced.matches || html.dataset.motion === 'off'
  || (/HeadlessChrome/.test(navigator.userAgent) && html.dataset.motion !== 'live');

const STEP = 70;                    // ms between blocks that come in together
const below = el => { const r = el.getBoundingClientRect(); return r.height > 0 && r.top > innerHeight; };
const later = (ms, f) => setTimeout(f, ms);

/* ------------------------------------------------------------------ reveals */
const BLOCKS = [
  'main .section .section-head > p',
  'main .section :is(.stack-4, .stack-6) > :is(p, .link, ul, .tabs)',
  'main .section .grid > p.t-lead',
  '.gp-pair > div', '#food .card', '.gp-foods', '.faq__item', '.gp-lib',
  '.closing__cta .section-head > p', '.closing__cta > .btn',
];
const BIG = ['main .frame', 'main .ui.app'];
const SIDE = ['main .rows > li'];
const SKIP = '.hero, .nav, .ui, .frame, .card, .faq__item, .gp-foods, .gp-credits, .gp-lib';   // never reveal inside these

function pick(list, kind, into) {
  document.querySelectorAll(list.join(',')).forEach(el => {
    if (into.has(el) || el.parentElement?.closest(SKIP) || !below(el)) return;
    into.set(el, kind);
  });
}

/* a heading: its words go into masks; the original nodes come back once they have risen */
function split(h) {
  const saved = [...h.childNodes].map(n => n.cloneNode(true));
  const label = h.textContent.replace(/\s+/g, ' ').trim();
  const sr = document.createElement('span');
  sr.className = 'sr-only';
  sr.textContent = label;
  const shown = document.createElement('span');
  shown.setAttribute('aria-hidden', 'true');
  shown.append(...h.childNodes);
  let i = 0;
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 1) return walk(n);
    if (n.nodeType !== 3) return;
    const frag = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) return frag.append(' ');
      const w = document.createElement('span');
      w.className = 'st-w';
      const inner = document.createElement('span');
      inner.className = 'st-w__in';
      inner.style.setProperty('--i', i++);
      inner.textContent = part;
      w.append(inner);
      frag.append(w);
    });
    n.replaceWith(frag);
  });
  walk(shown);
  h.replaceChildren(sr, shown);
  h.classList.add('st-split');
  h.__st = { saved, words: i };
}

function show(el, delay) {
  el.style.setProperty('--st-d', delay + 'ms');
  el.classList.add('st-in');
  const sp = el.__st;
  const ms = delay + (sp ? sp.words * 40 + 900 : 1000) + 150;
  later(ms, () => {
    if (sp) { el.replaceChildren(...sp.saved); el.classList.remove('st-split'); delete el.__st; }
    el.classList.remove('st', 'st--big', 'st--side', 'st-in');
    el.style.removeProperty('--st-d');
  });
}

function reveals() {
  const found = new Map();
  pick(BIG, 'st--big', found);
  pick(SIDE, 'st--side', found);
  pick(BLOCKS, '', found);
  const heads = [...document.querySelectorAll('main .section:not(.hero) h2:not([data-moment]), #close-h')].filter(below);
  if (!found.size && !heads.length) return;
  found.forEach((kind, el) => el.classList.add('st', ...(kind ? [kind] : [])));
  heads.forEach(split);
  html.classList.add('st-on');

  const io = new IntersectionObserver(entries => {
    const hits = entries.filter(e => e.isIntersecting).map(e => e.target);
    const at = el => el.getBoundingClientRect();
    hits.sort((a, b) => (at(a).top - at(b).top) || (at(a).left - at(b).left));
    hits.forEach((el, i) => { io.unobserve(el); show(el, Math.min(i, 6) * STEP); });
  }, { rootMargin: '0px 100000px -10% 100000px' });   // only the scroll matters: a block pushed off to the side still comes in
  [...found.keys(), ...heads].forEach(el => io.observe(el));
}

/* ------------------------------------------------------------------ numbers */
/* when `host` (el itself unless given) comes near, `el` shows `from`; when `share` of the host is in view,
   it counts to its own text */
function countOnView(el, from, share, { delay = 0, ms = 1400, host = el } = {}) {
  const own = el.textContent;
  const m = own.match(/-?\d+(?:\.\d+)?/);
  if (!m || !below(el)) return;
  const to = parseFloat(m[0]);
  const dec = (m[0].split('.')[1] || '').length;
  const text = v => own.slice(0, m.index) + v.toFixed(dec) + own.slice(m.index + m[0].length);
  let state = 'wait';
  const io = new IntersectionObserver(([e]) => {
    if (state === 'wait' && e.isIntersecting) { state = 'near'; el.textContent = text(from); }
    if (state === 'near' && e.intersectionRatio >= share) {
      state = 'done';
      io.disconnect();
      const t0 = performance.now() + delay;
      const tick = now => {
        const k = Math.min(1, Math.max(0, (now - t0) / ms));
        el.textContent = k < 1 ? text(from + (to - from) * (1 - Math.pow(1 - k, 3))) : own;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }, { threshold: [0, share] });
  io.observe(host);
}

/* ------------------------------------------------------------------ the logger (#workouts) */
/* The page shows all three deadlift sets done. While the logger is below the fold the last set is put back
   to "not done yet"; in view, its reps are typed in, it is ticked and the rest timer restarts at 3:00, which
   is the picture the page had. The deadlift sits at the top of the log, so every screen size sees it. */
function logger() {
  const log = document.querySelector('#workouts .gp-log');
  const [dead, next] = log ? log.querySelectorAll('.gp-ex') : [];
  const rest = dead?.querySelector('.gp-rest');
  const clock = rest?.querySelector('b');
  const last = dead ? [...dead.querySelectorAll('.gp-set:not(.gp-set--cols)')].pop() : null;   // deadlift set 3
  const first = next?.querySelector('.gp-set:not(.gp-set--cols)');                              // split squat set 1
  if (!clock || !last || !first || !below(log)) return;
  const reps = s => s.querySelectorAll('.gp-in')[1];
  const tick = s => s.querySelector('.gp-tick');
  const DONE = reps(last).textContent;   // "5"
  const CHECK = tick(last).innerHTML;    // the page's own check mark
  const time = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const START = 72, REST = 180;          // the 1:12 the page shows; the deadlift's 3:00
  let timers = [], every = 0, left = START, playing = false;

  const at = (ms, f) => timers.push(later(ms, f));
  const stop = () => { timers.forEach(clearTimeout); timers = []; clearInterval(every); playing = false; };
  const before = () => {
    stop();
    left = START;
    clock.textContent = time(left);
    rest.classList.remove('st-flash');
    last.classList.remove('is-done', 'st-ticked');
    reps(last).textContent = '';
    reps(last).classList.remove('st-typing');
    tick(last).replaceChildren();
    reps(first).classList.remove('st-focus');
  };
  const play = () => {
    before();
    playing = true;
    every = setInterval(() => { left = Math.max(0, left - 1); clock.textContent = time(left); }, 1000);
    at(600, () => reps(last).classList.add('st-typing'));
    at(1050, () => { reps(last).textContent = DONE; });
    at(1700, () => {
      reps(last).classList.remove('st-typing');
      tick(last).innerHTML = CHECK;
      last.classList.add('is-done', 'st-ticked');
    });
    at(1850, () => {                   // ticking a set starts its rest
      left = REST;
      clock.textContent = time(left);
      rest.classList.remove('st-flash');
      void rest.offsetWidth;
      rest.classList.add('st-flash');
    });
    at(2700, () => reps(first).classList.add('st-focus'));   // the next set to fill in
    at(4600, stop);
  };

  before();
  let seen = false;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || seen) return;
    seen = true;
    io.disconnect();
    play();
  }, { threshold: 0.45 });
  io.observe(log);
  log.closest('.ui.app')?.addEventListener('pointerenter', e => {
    if (seen && !playing && e.pointerType === 'mouse') play();
  });
}

/* ------------------------------------------------------------------ the weight chart (#progress) */
function weight() {
  const w = document.querySelector('.gp-w');
  if (!w || !below(w)) return;
  w.querySelectorAll('.gp-w__dots circle').forEach((c, i) => c.style.setProperty('--i', i));
  w.classList.add('st-wait');
  const num = w.querySelector('.gp-w__num');
  if (num) countOnView(num, 83.2, 0.5, { delay: 350, ms: 1500, host: w });
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    w.classList.add('st-play');
    w.classList.remove('st-wait');
    later(2400, () => w.classList.remove('st-play'));
  }, { threshold: 0.5 });
  io.observe(w);
}

/* ------------------------------------------------------------------ the hero's depth */
function depth() {
  const hero = document.querySelector('.hero');
  const main = hero?.querySelector('.hero__art > .ly-piece--main');
  const note = hero?.querySelector('.hero__art > .ly-piece--note');
  if (!main || !note) return;
  const pieces = [main, note];
  const set = (k, v) => pieces.forEach(p => p.style.setProperty(k, v));

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const ease = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      set('--st-x', x.toFixed(3));
      set('--st-y', y.toFixed(3));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(ease) : 0;
    };
    const aim = (nx, ny) => { tx = nx; ty = ny; if (!raf) raf = requestAnimationFrame(ease); };
    hero.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      aim(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    });
    hero.addEventListener('pointerleave', () => aim(0, 0));
  }

  let queued = false, inView = true;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(hero);
  const drift = () => { queued = false; set('--st-s', Math.min(scrollY * 0.06, 40).toFixed(1)); };
  addEventListener('scroll', () => { if (inView && !queued) { queued = true; requestAnimationFrame(drift); } }, { passive: true });
  drift();
}

function start() {
  if (off()) return;
  const run = (name, f) => { try { f(); } catch (e) { console.warn('story.js: ' + name, e); } };
  run('reveals', reveals);
  run('logger', logger);
  run('weight', weight);
  run('method', () => { const now = document.querySelector('.gp-pair__now'); if (now) countOnView(now, 60, 0.6, { ms: 1300 }); });
  run('depth', depth);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
else start();
