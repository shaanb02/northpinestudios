// The page works without this file: CSS swaps the stone. This adds the bright saw line that runs along the cut,
// and one quiet demonstration when the page opens.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kitchen = document.querySelector('.kitchen'), saw = document.querySelector('.saw'), stones = [...document.querySelectorAll('.tapes input')];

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

// The outline of one piece of torn tape, tilted like the real one. Same numbers as the clip-path in style.css.
const slide = glider(document.querySelector('.tapes'), label => {
  const r = label.getBoundingClientRect(), s = getComputedStyle(label, '::before'), w = r.width, h = r.height;
  const turn = (parseFloat(s.rotate) || 0) * Math.PI / 180, up = parseFloat(s.translate.split(' ')[1]) || 0;
  return [[0, 0], [3, .14], [0, .3], [4, .48], [1, .66], [4, .84], [0, 1], [w - 2, 1], [w, .82], [w - 4, .62], [w, .44], [w - 3, .26], [w, .1], [w - 3, 0]].map(([x, y]) => {
    const X = x - w / 2, Y = (y - .5) * h;
    return [r.left + w / 2 + X * Math.cos(turn) - Y * Math.sin(turn), r.top + h / 2 + X * Math.sin(turn) + Y * Math.cos(turn) + up];
  });
});

function cut() {
  slide(); if (calm) return;
  saw.getAnimations().forEach(a => a.cancel());
  saw.animate([{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${kitchen.clientWidth}px)`, opacity: 1 }], { duration: 800, easing: 'cubic-bezier(.6,.05,.3,1)' });
}
stones.forEach(s => s.addEventListener('change', cut));

// Show once that the stone can change: marble to black granite, unless the visitor already did something.
let touched = false;
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { touched = true; }, { once: true });
const next = document.querySelector('.s-black img');
if (!calm && document.querySelector('#marble').checked) next.decode().then(() => setTimeout(() => {
  if (touched || scrollY > innerHeight / 2) return;
  document.querySelector('#black').checked = true; cut();
}, 2200)).catch(() => {});
