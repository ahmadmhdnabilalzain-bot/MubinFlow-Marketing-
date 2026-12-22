// The contact form: chooses the product named in the address, says in the
// page's language what is missing, and sends without leaving the page.
// Nothing is stored in the browser.
(() => {
  const form = document.querySelector('form[data-form]');
  if (!form) return;
  const openedAt = Date.now();
  const newId = () => `${Date.now()}-${
    Math.random().toString(36).slice(2, 10)}`;
  let sendId = newId();
  let consentAt;
  const wanted = new URLSearchParams(location.search).get('product');
  const select = form.elements.product;
  if ([...select.options].some((o) => o.value === wanted)) {
    select.value = wanted;
  }
  const show = (state) => form.querySelectorAll('[data-state]')
    .forEach((p) => { p.hidden = p.dataset.state !== state; });
  const mark = () => {
    const bad = [...form.querySelectorAll('[required]')]
      .filter((f) => !f.validity.valid);
    form.querySelectorAll('[required]').forEach((f) => f
      .setAttribute('aria-invalid', String(bad.includes(f))));
    if (bad.length) bad[0].focus();
    return bad.length === 0;
  };
  form.noValidate = true;
  form.elements.consent.addEventListener('change', (e) => {
    consentAt = e.target.checked ? Date.now() : undefined;
  });
  const post = () => fetch(form.action, { method: 'POST',
    body: new URLSearchParams({ ...Object.fromEntries(new FormData(form)),
      formId: form.dataset.form, lang: form.dataset.lang,
      submissionId: sendId, openedAt, consentAt: consentAt ?? '' }) });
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
    if (!mark()) return show('invalid');
    // a tick the browser restored raises no change event
    if (form.elements.consent.checked) consentAt ??= Date.now();
    const button = form.querySelector('button');
    button.disabled = true;
    const ok = await deliver();
    button.disabled = ok;
    return show(ok ? 'success' : 'failed');
  });
})();
