// Ties the scroll position to the film. The page scrolls natively; the scene eases after it.
const story = document.getElementById('story'), stick = story.querySelector('.stick'), canvas = document.getElementById('film'), clock = document.getElementById('clock'), flood = document.getElementById('flood'), top = document.getElementById('top');
const lines = [...document.querySelectorAll('.ln')], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TIMES = [[0, 810], [.16, 850], [.36, 940], [.57, 1095], [.76, 1367], [1, 1425]];
const BEATS = [[-1, .1], [.27, .42], [.49, .63], [.7, .84], [.955, 2]];
const smooth = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
let shown = '';
function paint(t) {
  let i = 0; while (i < TIMES.length - 2 && t > TIMES[i + 1][0]) i++;
  const [a, m] = TIMES[i], [b, n] = TIMES[i + 1], min = Math.round(m + (n - m) * Math.min(1, Math.max(0, (t - a) / (b - a))));
  const s = Math.floor(min / 60) + '.' + String(min % 60).padStart(2, '0'); if (s !== shown) clock.textContent = shown = s;
  lines.forEach((l, k) => l.classList.toggle('on', t > BEATS[k][0] && t < BEATS[k][1]));
  stick.classList.toggle('dark', t > .25 && t < .965);
  const f = smooth(.94, .985, t); flood.style.opacity = f;
  if (scrollY < story.offsetHeight - 60) top.classList.toggle('lit', t > .25 && f < .5);
}
const progress = () => Math.min(1, Math.max(0, -story.getBoundingClientRect().top / Math.max(1, story.offsetHeight - innerHeight)));

let film = null, box = '';
async function boot() {
  if (/[?&]still/.test(location.search)) return;
  const { start } = await import('./scene.js');
  const portrait = innerHeight > innerWidth, lite = portrait || innerWidth < 900 || (navigator.hardwareConcurrency || 8) <= 4;
  film = start(canvas, { portrait, lite }); film.on = paint; film.ready(() => canvas.classList.add('on')); window.film = film;
  box = innerWidth + 'x' + innerHeight;
  if (calm) { film.tick(20); canvas.classList.add('on'); return; }
  film.set(progress(), true);
  new IntersectionObserver(([e]) => film.run(e.isIntersecting && !document.hidden)).observe(story);
  document.addEventListener('visibilitychange', () => film.run(!document.hidden && story.getBoundingClientRect().bottom > 0));
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') film.look(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); }, { passive: true });
}
let lastY = scrollY;
function onScroll() {
  const p = calm ? 0 : progress(); film && film.set(p); if (!film && !calm) paint(p);
  const y = scrollY, end = story.offsetHeight - innerHeight * .3; top.classList.toggle('away', y > end && y > lastY && !document.body.classList.contains('open'));
  if (y > end) { // read the colour of whatever is under the header
    const el = [...document.querySelectorAll('main>section,.foot')].find(s => { const r = s.getBoundingClientRect(); return r.top <= 50 && r.bottom > 50; });
    top.classList.toggle('lit', !!el && /light|hole|foot/.test(el.className));
  }
  lastY = y;
}
addEventListener('scroll', onScroll, { passive: true });
new ResizeObserver(() => { if (film) film.size(); }).observe(canvas);
paint(calm ? 0 : progress());
boot().catch(e => { console.warn('3D scene unavailable, showing the still picture', e); story.style.height = '100svh'; });
