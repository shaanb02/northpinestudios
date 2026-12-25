// Switches the phone between the old site and the new site.
const buttons = document.querySelectorAll('.switch button');
buttons.forEach((button) => {
  button.addEventListener('click', () => {
    buttons.forEach((b) => {
      const chosen = b === button;
      b.setAttribute('aria-pressed', chosen);
      document.getElementById(b.dataset.show).hidden = !chosen;
    });
  });
});
