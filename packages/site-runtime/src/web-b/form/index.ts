// The enquiry form on a built page (W-WEB-FIX-SITE). The form's own
// markup is the block's fallback and carries no script: this adapter,
// in the one hashed runtime, adds what the form handler reads: a
// submission id, the time the form was opened and the time consent was
// given (cleared when it is unticked). A field the markup lacks is
// added as a hidden input; the form still posts without script.

const hidden = (f: HTMLFormElement, name: string): HTMLInputElement => {
  let el = f.elements.namedItem(name) as HTMLInputElement | null;
  if (!el) {
    el = document.createElement("input");
    el.type = "hidden";
    el.name = name;
    f.append(el);
  }
  return el;
};

// randomUUID needs https; getRandomValues works on any page
const newId = (): string => typeof crypto.randomUUID === "function"
  ? crypto.randomUUID()
  : [...crypto.getRandomValues(new Uint8Array(16))]
    .map((b) => b.toString(16).padStart(2, "0")).join("");

export function siteForm(host: HTMLElement): { dispose: () => void } {
  const forms = [...host.querySelectorAll("form")];
  if (!forms.length) throw new Error("no form in this block");
  const offs: (() => void)[] = [];
  for (const f of forms) {
    hidden(f, "submissionId").value = newId();
    hidden(f, "openedAt").value = String(Date.now());
    const opened = performance.now();
    const filled = hidden(f, "filledMs");
    const took = () => { filled.value = String(Math.round(
      performance.now() - opened)); };
    f.addEventListener("submit", took);
    offs.push(() => f.removeEventListener("submit", took));
    const consent = f.elements.namedItem("consent") as
      HTMLInputElement | null;
    if (!consent) continue;
    const at = hidden(f, "consentAt");
    const on = () => { at.value = consent.checked ? String(Date.now()) : ""; };
    consent.addEventListener("change", on);
    offs.push(() => consent.removeEventListener("change", on));
  }
  return { dispose: () => offs.forEach((o) => o()) };
}
