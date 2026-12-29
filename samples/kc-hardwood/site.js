// The worn floor is painted on a canvas. Rubbing erases it, and the clean floor underneath shows through.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const floor = $('.floor'), canvas = $('canvas'), pen = canvas.getContext('2d'), sander = $('.sander'), hint = $('.hint'), all = $('.all'), worn = $('.worn img');
let strokes = [], last = null, touched = false, W, H, cells;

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
function restart() { strokes = []; last = null; pen.clearRect(0, 0, W, H); floor.classList.remove('done'); $('#bare').checked = true; all.textContent = 'Sand it all'; hint.hidden = false; paint(); }
const at = e => { const b = canvas.getBoundingClientRect(); return { x: (e.clientX - b.left) / b.width, y: Math.max(.36, (e.clientY - b.top) / b.height) }; };

canvas.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' && !last) return;
  const p = at(e); touched = true; if (last) rub(last, p); last = p; place(p); hint.hidden = strokes.length > 12;
});
canvas.addEventListener('pointerdown', e => { touched = true; const p = at(e); rub(p, p); last = p; place(p); });
for (const e of ['pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(e, () => { last = null; });
all.addEventListener('click', () => { touched = true; floor.classList.contains('done') ? restart() : finish(); });
document.querySelectorAll('.stains input').forEach(i => i.addEventListener('change', () => { touched = true; finish(); }));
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
