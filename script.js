// Switches the phone between the old site and the new site.
const sw = document.querySelector('.switch');
const buttons = sw.querySelectorAll('button');
const screens = document.querySelectorAll('.screen');

function show(name) {
  sw.dataset.on = name; // moves the blue pill (see style.css)
  buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.show === name));
  // "off" also hides the screen from screen readers, because it sets visibility: hidden.
  screens.forEach((s) => s.classList.toggle('off', s.id !== name));
}

show('new');
screens.forEach((s) => { s.hidden = false; });
document.querySelector('.phone').classList.add('ready');
buttons.forEach((b) => b.addEventListener('click', () => show(b.dataset.show)));
