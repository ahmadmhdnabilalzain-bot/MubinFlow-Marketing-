// The contact form. TODO(owner inbox): this posts to nothing live. On
// submit the data stays in the page and a plain thank-you shows; delivery
// is wired once the owner names the inbox. Nothing is sent or stored.
const SECTORS = ["marketing", "insurance"];

export function wireContact() {
  const form = document.querySelector("form.contact");
  const thanks = document.querySelector(".thanks");
  const note = form.querySelector(".form-error");
  const want = new URLSearchParams(location.search).get("sector");
  if (SECTORS.includes(want)) form.elements.sector.value = want;

  const problem = () => {
    const f = form.elements;
    for (const k of ["name", "company", "email", "sector", "message"]) {
      if (!f[k].value.trim()) return [f[k], "required"];
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.value.trim())) {
      return [f.email, "email"];
    }
    if (!f.consent.checked) return [f.consent, "consent"];
    return null;
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = problem();
    for (const el of form.elements) el.removeAttribute("aria-invalid");
    note.hidden = !bad;
    if (bad) {
      bad[0].setAttribute("aria-invalid", "true");
      note.textContent = form.dataset[`err${bad[1][0].toUpperCase()}`
        + bad[1].slice(1)];
      bad[0].focus();
      return;
    }
    form.hidden = true;
    thanks.hidden = false;
    thanks.focus();
  });
}
