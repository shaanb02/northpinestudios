// The hunt: ask for one thing at a time. Tapping a find lifts it out and leaves its shelf label.
const finds = [...document.querySelectorAll('.find')], ask = document.querySelector('.ask'), help = document.querySelector('.help');
const next = () => finds.find(f => !f.classList.contains('found'));   // the thing we are asking for now
const say = (before, name, after = '') => { const b = document.createElement('b'); b.textContent = name; ask.replaceChildren(before, b, after); };
let back;                                  // timer that puts the lifted thing back on its shelf

function found(f) {
  clearTimeout(back);
  finds.forEach(o => o.classList.remove('now', 'hint', 'first'));   // the last one goes back on its shelf
  if (!f.classList.contains('found')) f.classList.add('first');     // only a new find grows its label
  f.classList.add('found', 'now');
  back = setTimeout(() => f.classList.remove('now'), 2200);
  f.setAttribute('aria-label', `${f.dataset.name}, found. ${f.dataset.kind}`);
  const n = next();
  if (n) say('You found the ' + f.dataset.name + '. Now tap the ', n.dataset.name, '.');
  else { say('All six! ', 'Now come see the real shelves', ', Wednesday to Sunday.'); help.textContent = 'Again'; }
}
finds.forEach(f => f.addEventListener('click', e => { e.stopPropagation(); found(f); }));

// Tapping anything else on the shelves gives a friendly nudge.
document.querySelector('.shelf').addEventListener('click', () => { const n = next(); if (n) say('Not that one. Look for the ', n.dataset.name, '.'); });

help.addEventListener('click', () => {
  const n = next();
  if (!n) {   // start over
    finds.forEach(f => { f.classList.remove('found', 'now', 'first'); f.setAttribute('aria-label', f.dataset.name); });
    help.textContent = 'Show me'; return say('Six things to find. Tap the ', next().dataset.name, '.');
  }
  n.classList.remove('hint'); void n.offsetWidth; n.classList.add('hint');   // reading the width restarts the wiggle
  const r = n.getBoundingClientRect(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (r.top < 0 || r.bottom > innerHeight - 90) n.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
});
