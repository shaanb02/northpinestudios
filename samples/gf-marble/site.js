// The page works without this file: CSS swaps the stone. This adds the bright saw line that runs along the cut,
// and one quiet demonstration when the page opens.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kitchen = document.querySelector('.kitchen'), saw = document.querySelector('.saw'), stones = [...document.querySelectorAll('.tapes input')];

function cut() {
  if (calm) return;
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
