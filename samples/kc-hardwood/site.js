// The worn floor is painted on a canvas. Rubbing erases it, and the clean floor underneath shows through.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const floor = $('.floor'), canvas = $('canvas'), pen = canvas.getContext('2d'), sander = $('.sander'), hint = $('.hint'), all = $('.all'), worn = $('.worn img');
let strokes = [], last = null, touched = false, W, H, cells;

// The highlight slides to the new choice: its front edge leaves first and the back edge catches up.
// CSS alone already marks the choice, so this only draws the trip. corners(label) lists the outline as [x, y] points.
function glider(box, corners) {
  const mark = document.createElement('i'); mark.className = 'mark'; mark.setAttribute('aria-hidden', 'true'); box.append(mark);
  const chosen = () => box.querySelector('input:checked').parentNode, out = x => 1 - (1 - x) ** 3, part = (t, a, b) => out(Math.min(1, Math.max(0, (t - a) / (b - a))));
  let last = chosen(), trip;
  return () => {
    const to = chosen(); if (to === last || calm) { last = to; return; }
    const o = mark.getBoundingClientRect(), place = l => corners(l).map(p => [p[0] - o.left, p[1] - o.top]);
    // Tapped again on the way? Start from where the highlight is now.
    const mid = trip && [...getComputedStyle(mark).clipPath.matchAll(/(-?[\d.]+)px (-?[\d.]+)px/g)].map(m => [+m[1], +m[2]]);
    const b = place(to), a = mid && mid.length === b.length ? mid : place(last); last = to; if (trip) trip.cancel();
    const center = (s, k) => s.reduce((n, p) => n + p[k], 0) / s.length, d = [0, 1].map(k => center(b, k) - center(a, k));
    const k = Math.abs(d[0]) > Math.abs(d[1]) ? 0 : 1, front = b.map(p => (p[k] - center(b, k)) * d[k] > 0);
    const frames = Array.from({ length: 17 }, (_, n) => {
      const t = n / 16, lead = part(t, 0, .7), tail = part(t, .25, 1);
      return { clipPath: `polygon(${b.map((p, i) => { const e = front[i] ? lead : tail; return [0, 1].map(q => (a[i][q] + (p[q] - a[i][q]) * e).toFixed(1) + 'px').join(' '); }).join()})` };
    });
    box.classList.add('gliding'); const mine = trip = mark.animate(frames, 320);
    trip.onfinish = () => { if (trip === mine) { trip = null; box.classList.remove('gliding'); } };
  };
}

// The white frame: around the outside one way, then around the inside the other way, which leaves the middle open.
const slide = glider($('.stains'), label => {
  const r = label.getBoundingClientRect(), s = getComputedStyle(label, '::before'), w = parseFloat(s.width), h = parseFloat(s.height), x = r.left, y = r.top + (parseFloat(s.translate.split(' ')[1]) || 0);
  const o = [x - 6, y - 6, x + w + 6, y + h + 6], i = [x - 3, y - 3, x + w + 3, y + h + 3];
  return [[o[0], o[1]], [o[2], o[1]], [o[2], o[3]], [o[0], o[3]], [o[0], o[1]], [i[0], i[1]], [i[0], i[3]], [i[2], i[3]], [i[2], i[1]], [i[0], i[1]]];
});

// Things further back in the room look smaller, so the sander and its path shrink toward the wall.
const size = y => 0.45 + 0.75 * Math.max(0, y - 0.3);
const start = { x: .3, y: .72 };

function paint() {
  W = floor.clientWidth; H = floor.clientHeight;
  const d = Math.min(devicePixelRatio, 2); canvas.width = W * d; canvas.height = H * d; pen.setTransform(d, 0, 0, d, 0, 0);
  const k = Math.max(W / worn.naturalWidth, H / worn.naturalHeight), w = worn.naturalWidth * k, h = worn.naturalHeight * k;
  pen.drawImage(worn, (W - w) / 2, H - h, w, h);   // same crop as the CSS: centered, resting on the bottom edge
  cells = new Set(); strokes.forEach(s => rub(s[0], s[1], true));
  place(last || start);
}
function place(p) {
  const w = sander.offsetWidth, h = sander.offsetHeight;
  sander.style.transform = `translate(${p.x * W - w / 2}px, ${p.y * H - h * .88}px) scale(${size(p.y)})`;
}
function rub(a, b, replay) {
  const r = Math.min(W * .15, 120) * size(b.y) * 1.25; if (!replay) strokes.push([a, b]);
  pen.globalCompositeOperation = 'destination-out';
  const steps = Math.max(1, Math.ceil(Math.hypot((b.x - a.x) * W, (b.y - a.y) * H) / (r * .3)));
  for (let i = 0; i <= steps; i++) {
    const x = (a.x + (b.x - a.x) * i / steps) * W, y = (a.y + (b.y - a.y) * i / steps) * H;
    pen.save(); pen.translate(x, y); pen.scale(1, .55);     // a round pad seen at an angle is an oval
    const g = pen.createRadialGradient(0, 0, r * .72, 0, 0, r); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000');
    pen.fillStyle = g; pen.beginPath(); pen.arc(0, 0, r, 0, 7); pen.fill(); pen.restore();
    for (let c = -2; c <= 2; c++) for (let q = -1; q <= 1; q++) { const X = Math.floor((x + c * r * .4) / W * 12), Y = Math.floor((y + q * r * .4) / H * 12); if (X >= 0 && X < 12 && Y >= 4 && Y < 12) cells.add(X + Y * 12); }
  }
  pen.globalCompositeOperation = 'source-over';
  if (cells.size > 72) finish();                          // three quarters done: finish the rest for them
}
function finish() { floor.classList.add('done'); hint.hidden = true; all.textContent = 'Start over'; }
function restart() { strokes = []; last = null; pen.clearRect(0, 0, W, H); floor.classList.remove('done'); $('#bare').checked = true; slide(); all.textContent = 'Sand it all'; hint.hidden = false; paint(); }
const at = e => { const b = canvas.getBoundingClientRect(); return { x: (e.clientX - b.left) / b.width, y: Math.max(.36, (e.clientY - b.top) / b.height) }; };

canvas.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' && !last) return;
  const p = at(e); touched = true; if (last) rub(last, p); last = p; place(p); hint.hidden = strokes.length > 12;
});
canvas.addEventListener('pointerdown', e => { touched = true; const p = at(e); rub(p, p); last = p; place(p); });
for (const e of ['pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(e, () => { last = null; });
all.addEventListener('click', () => { touched = true; floor.classList.contains('done') ? restart() : finish(); });
document.querySelectorAll('.stains input').forEach(i => i.addEventListener('change', () => { touched = true; slide(); finish(); }));
new ResizeObserver(() => { if (floor.clientWidth !== W || floor.clientHeight !== H) paint(); }).observe(floor);

// One short pass by itself, so visitors see what the sander does.
function demo() {
  const t0 = performance.now(); let p = start;
  (function step(t) {
    if (touched) return; const k = Math.min(1, (t - t0) / 1500), e = k * k * (3 - 2 * k), q = { x: start.x + .42 * e, y: start.y - .06 * Math.sin(e * 3.1) };
    rub(p, q); p = q; place(q); if (k < 1) requestAnimationFrame(step);
  })(t0);
}
Promise.all([worn.decode(), sander.decode()]).then(() => {
  document.documentElement.classList.add('js'); sander.hidden = hint.hidden = all.hidden = false; paint();
  if (calm) rub(start, { x: .72, y: .72 }); else setTimeout(demo, 900);
}).catch(() => {});                                       // pictures failed: the half-done CSS version stays
