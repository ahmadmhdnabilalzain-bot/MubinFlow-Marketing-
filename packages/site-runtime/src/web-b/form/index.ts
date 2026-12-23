// The enquiry form on a built page (W-WEB-FIX-SITE). The form's own
// markup is the block's fallback and carries no script: this adapter,
// in the one hashed runtime, adds what the form handler reads (a
// submission id, the time the form was opened and the time consent was
// given) and sends the form without leaving the page, saying whether it
// went. A field the markup lacks is added as a hidden input; the form
// still posts without script.
import { FRESH_MS, holdsCard, send, type Sent } from "./send";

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

/** A form bound by the site build has an action and no id or language
 * fields of its own: both are read from the page. */
function name(f: HTMLFormElement): void {
  const action = f.getAttribute("action") ?? "";
  const id = hidden(f, "formId");
  id.value ||= f.dataset.form || action.split("/").pop() || "";
  const lang = hidden(f, "lang");
  const said = f.closest("[lang]")?.getAttribute("lang") ?? "en";
  lang.value ||= said.startsWith("ar") ? "ar" : "en";
}

function notice(f: HTMLFormElement): HTMLElement {
  const had = f.querySelector<HTMLElement>(".mf-notice");
  if (had) return had;
  const p = document.createElement("p");
  p.className = "mf-notice";
  p.setAttribute("role", "status");
  f.append(p);
  return p;
}

function say(f: HTMLFormElement, state: Sent["state"], words: string) {
  const p = notice(f);
  p.hidden = false;
  p.textContent = words;
  f.setAttribute("data-state", state);
}

function wire(f: HTMLFormElement): () => void {
  const id = hidden(f, "submissionId");
  const openedAt = hidden(f, "openedAt");
  const filled = hidden(f, "filledMs");
  const consent = f.elements.namedItem("consent") as
    HTMLInputElement | null;
  const at = consent ? hidden(f, "consentAt") : null;
  let opened = performance.now();
  let busy = false;
  const restart = () => {
    id.value = newId();
    openedAt.value = String(Date.now());
    opened = performance.now();
  };
  const stamp = () => {
    const oldest = Date.now() - FRESH_MS;
    filled.value = String(Math.round(
      Math.min(performance.now() - opened, FRESH_MS)));
    for (const el of [openedAt, at]) {
      if (el?.value) el.value = String(Math.max(Number(el.value), oldest));
    }
  };
  const deliver = async (e: Event) => {
    stamp();
    if (!f.getAttribute("action")) return;
    e.preventDefault();
    if (busy) return;
    if (holdsCard(f)) return say(f, "failed", f.dataset.card ?? "");
    busy = true;
    f.removeAttribute("data-state");
    const out = await send(f);
    busy = false;
    if (out.state === "sent") {
      f.reset();
      if (at) at.value = "";
      restart();
    } else if (out.newId) id.value = newId();
    say(f, out.state, out.words);
  };
  const on = () => {
    if (at) at.value = consent!.checked ? String(Date.now()) : "";
  };
  name(f);
  restart();
  f.addEventListener("submit", deliver);
  consent?.addEventListener("change", on);
  return () => {
    f.removeEventListener("submit", deliver);
    consent?.removeEventListener("change", on);
  };
}

export function siteForm(host: HTMLElement): { dispose: () => void } {
  const forms = [...host.querySelectorAll("form")];
  if (!forms.length) throw new Error("no form in this block");
  const offs = forms.map(wire);
  return { dispose: () => offs.forEach((o) => o()) };
}
