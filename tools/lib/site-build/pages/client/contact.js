// The contact form: chooses the product named in the address, says in the
// page's language what is missing, and sends without leaving the page.
// Nothing is stored in the browser.
(() => {
  const form = document.querySelector('form[data-form]');
  if (!form) return;
  // a duration, not a time: the visitor's clock may be wrong
  const opened = performance.now();
  const newId = () => `${Date.now()}-${
    Math.random().toString(36).slice(2, 10)}`;
  let sendId = newId();
  const wanted = new URLSearchParams(location.search).get('product');
  const select = form.elements.product;
  if ([...select.options].some((o) => o.value === wanted)) {
    select.value = wanted;
  }
  const show = (state) => form.querySelectorAll('[data-state]')
    .forEach((p) => { p.hidden = p.dataset.state !== state; });
  const needed = [...form.querySelectorAll('[required]')];
  // spaces alone are no name and no message
  const wrong = (f) => !f.validity.valid
    || (f.type !== 'checkbox' && !f.value.trim());
  // each field's own words stand beside it and are read with it
  const say = (f, bad) => {
    const note = form.querySelector(`#e-${f.name}`);
    f.setAttribute('aria-invalid', String(bad));
    if (bad) f.setAttribute('aria-describedby', note.id);
    else f.removeAttribute('aria-describedby');
    note.hidden = !bad;
  };
  const mark = () => {
    needed.forEach((f) => say(f, wrong(f)));
    const first = needed.find(wrong);
    first?.focus();
    return !first;
  };
  // a mended field loses its words at once
  const mended = (e) => {
    const f = e.target;
    if (needed.includes(f) && f.getAttribute('aria-invalid') === 'true'
      && !wrong(f)) say(f, false);
  };
  form.addEventListener('input', mended);
  form.addEventListener('change', mended);
  form.noValidate = true;
  // a card number is never sent: 13 to 19 digits with a good check digit
  const luhn = (d) => [...d].reverse().reduce((sum, c, i) => sum
    + (i % 2 ? (c < 5 ? c * 2 : c * 2 - 9) : Number(c)), 0) % 10 === 0;
  const latin = (s) => s.replace(/[\u0660-\u0669\u06f0-\u06f9]/g,
    (c) => c.charCodeAt(0) % 16);
  const card = () => [...new FormData(form)].some(([, v]) => (latin(
    String(v)).match(/(?<![\d+])[2-6](?:[ .-]?\d){12,18}(?!\d)/g) ?? [])
    .some((m) => luhn(m.replace(/\D/g, ''))));
  // no answer in 20 seconds is no answer: the button comes back
  const post = () => {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(),
      Number(form.dataset.timeout) || 20000);
    return fetch(form.action, { method: 'POST', signal: stop.signal,
      body: new URLSearchParams({ ...Object.fromEntries(new FormData(form)),
        formId: form.dataset.form, lang: form.dataset.lang,
        submissionId: sendId,
        filledMs: Math.round(performance.now() - opened) }) })
      .finally(() => clearTimeout(timer));
  };
  // a held send is never repeated by the doors, so the next is a new one;
  // no answer at all keeps the id, so a resend cannot double
  const deliver = () => post().then(async (r) => {
    if (r.ok) return true;
    const answer = await r.json().catch(() => ({}));
    if (answer.code === 'held') sendId = newId();
    return false;
  }, () => false);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    show(null);
    if (!mark()) return;
    if (card()) return show('card');
    const button = form.querySelector('button');
    button.disabled = true;
    const ok = await deliver();
    button.disabled = ok;
    show(ok ? 'success' : 'failed');
  });
})();
