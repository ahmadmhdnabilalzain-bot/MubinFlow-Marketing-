// Accessible validation: errors are text, linked to their field with
// aria-describedby, summarised in a focusable alert, never colour-only.
const MESSAGES = {
  name: 'Enter your name.',
  email: 'Enter an email address such as name@example.com.',
};

function fail(input) {
  const err = document.getElementById(`${input.id}-err`);
  err.textContent = MESSAGES[input.id];
  err.hidden = false;
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', err.id);
}

function clear(input) {
  const err = document.getElementById(`${input.id}-err`);
  if (!err) return;
  err.hidden = true;
  input.removeAttribute('aria-invalid');
  input.removeAttribute('aria-describedby');
}

export function initForm() {
  const form = document.getElementById('contact-form');
  const box = document.getElementById('form-errors');
  const status = document.getElementById('form-status');
  form.addEventListener('input', (e) => clear(e.target));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status.textContent = '';
    const bad = [...form.elements].filter((el) =>
      el.id in MESSAGES && !el.checkValidity());
    form.querySelectorAll('input').forEach(clear);
    bad.forEach(fail);
    box.hidden = bad.length === 0;
    if (bad.length) {
      box.innerHTML = `<p><strong>${bad.length} to fix:</strong></p><ul>`
        + bad.map((b) => `<li><a href="#${b.id}">${MESSAGES[b.id]}</a></li>`)
          .join('') + '</ul>';
      box.focus();
      return;
    }
    status.textContent = 'Thanks. This is a demo: nothing was sent.';
    form.reset();
  });
}
