// Runs in the page: validates, shows each state, sends nothing.
import { check, reference, normaliseMobile, type FormValues }
  from "./validate";

interface Msgs { errors: Record<string, string>;
  states: Record<string, string> }

const $ = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const form = $<HTMLFormElement>("book");
const msgs: Msgs = JSON.parse($("msgs").textContent ?? "{}");
const SERVICES: string[] = JSON.parse($("svc").textContent ?? "[]");
const FIELDS = ["name", "mobile", "service", "day", "slot", "email",
  "consent"] as const;
let last: FormValues | null = null;

function read(): FormValues {
  const d = new FormData(form);
  const s = (k: string) => String(d.get(k) ?? "");
  return { name: s("name"), mobile: s("mobile"), email: s("email"),
    service: s("service"), day: s("day"), slot: s("slot"),
    consent: d.get("consent") === "on" };
}

function mark(id: string, on: boolean): void {
  const box = form.querySelector(`[data-field="${id}"]`);
  document.getElementById("e-" + id)?.toggleAttribute("hidden", !on);
  box?.classList.toggle("is-bad", on);
  form.querySelectorAll(`[name="${id}"]`).forEach((el) =>
    on ? el.setAttribute("aria-invalid", "true")
      : el.removeAttribute("aria-invalid"));
}

function show(errors: Record<string, true | undefined>): string[] {
  FIELDS.forEach((id) => mark(id, Boolean(errors[id])));
  if (errors.email) $<HTMLDetailsElement>("opt").open = true;
  return FIELDS.filter((id) => errors[id]);
}

function setBusy(busy: boolean): void {
  const b = $<HTMLButtonElement>("submit");
  b.disabled = busy;
  b.setAttribute("aria-busy", String(busy));
  b.textContent = busy ? msgs.states.sending ?? ""
    : msgs.states.submit ?? "";
  form.classList.toggle("is-sending", busy);
}

function panel(which: "ok" | "fail" | null): void {
  $("s-ok").hidden = which !== "ok";
  $("s-fail").hidden = which !== "fail";
  form.hidden = which !== null;
  if (which) $("s-" + which).focus();
}

let tries = 0;
function simulate(): "ok" | "fail" {
  const q = new URLSearchParams(location.search).get("simulate");
  tries += 1;
  if (q === "error" || (q === "error-once" && tries === 1)) return "fail";
  return "ok";
}

function send(v: FormValues): void {
  last = v;
  setBusy(true);
  const wait = new URLSearchParams(location.search).has("slow") ? 3000 : 900;
  setTimeout(() => {
    setBusy(false);
    const out = simulate();
    if (out === "ok") {
      $("ref").textContent = reference(v.mobile, new Date());
    }
    panel(out);
  }, wait);
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const v = read();
  const bad = show(check(v, SERVICES, new Date()));
  $("summary").hidden = bad.length === 0;
  $("summary").textContent = bad.length ? msgs.states.summary ?? "" : "";
  if (bad.length) {
    (form.querySelector(`#f-${bad[0]}`) as HTMLElement | null)?.focus();
    return;
  }
  v.mobile = normaliseMobile(v.mobile) ?? v.mobile;
  send(v);
});

form.addEventListener("input", (e) => {
  const id = (e.target as HTMLInputElement).name;
  if ($("e-" + id)?.hidden !== false) return;
  if (!check(read(), SERVICES, new Date())[id as "name"]) mark(id, false);
});

$("retry").addEventListener("click", () => {
  panel(null);
  if (last) send(last);
});
$("again").addEventListener("click", () => {
  form.reset();
  panel(null);
});
const day = $<HTMLInputElement>("f-day");
const now = new Date();
const pad = (n: number) => String(n).padStart(2, "0");
day.min = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`
  + `-${pad(now.getDate())}`;
