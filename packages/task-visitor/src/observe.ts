// What a visitor sees: the page's address and title, the visible text
// and the controls in view, with a screenshot. Controls are tagged in
// the page so an action can find the one it named.
import type { Page } from "playwright-core";
import type { Control, Seen } from "./types";

const TEXT_LIMIT = 3000;

/** Runs in the page: tags and lists what is in view. */
function collect(limit: number) {
  const vh = window.innerHeight, vw = window.innerWidth;
  const inView = (r: DOMRect) => r.width > 0 && r.height > 0
    && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
  const shown = (e: Element) => {
    const s = getComputedStyle(e);
    return s.visibility !== "hidden" && s.display !== "none";
  };
  const clean = (s: string | null | undefined) =>
    (s ?? "").replace(/\s+/g, " ").trim();
  const labelOf = (e: HTMLElement) => {
    const ids = e.getAttribute("aria-labelledby");
    if (ids) {
      return clean(ids.split(/\s+/).map((i) =>
        document.getElementById(i)?.textContent).join(" "));
    }
    const l = (e as HTMLInputElement).labels?.[0];
    return l ? clean(l.textContent) : "";
  };
  const tag = (e: HTMLElement) => e.tagName.toLowerCase();
  const roleOf = (e: HTMLElement) => {
    const r = e.getAttribute("role");
    if (r) return r;
    const t = tag(e), ty = (e as HTMLInputElement).type;
    if (t === "a") return "link";
    if (t === "select") return "combobox";
    if (t === "textarea") return "textbox";
    if (t === "summary") return "button";
    if (ty === "checkbox" || ty === "radio") return ty;
    if (["submit", "button", "reset"].includes(ty)) return "button";
    return t === "input" ? "textbox" : "button";
  };
  const nameOf = (e: HTMLElement) => {
    const t = tag(e), ty = (e as HTMLInputElement).type;
    const own = clean(e.getAttribute("aria-label")) || labelOf(e);
    if (own) return own;
    if (t === "input" && ["submit", "button", "reset"].includes(ty)) {
      return clean((e as HTMLInputElement).value);
    }
    if (t === "input" || t === "textarea") {
      return clean(e.getAttribute("placeholder"))
        || clean(e.getAttribute("title"));
    }
    return clean(e.textContent) || clean(e.getAttribute("title"))
      || clean(e.querySelector("img")?.getAttribute("alt"));
  };
  const valueOf = (e: HTMLElement) => {
    if (tag(e) === "select") {
      const s = e as HTMLSelectElement;
      return `${clean(s.selectedOptions[0]?.textContent)} [options: `
        + `${[...s.options].map((o) => clean(o.textContent)).join(" | ")}]`;
    }
    const ty = (e as HTMLInputElement).type;
    if (ty === "checkbox" || ty === "radio") {
      return (e as HTMLInputElement).checked ? "checked" : "unchecked";
    }
    return ["input", "textarea"].includes(tag(e))
      ? (e as HTMLInputElement).value : "";
  };
  const SEL = "a[href],button,input:not([type=hidden]),select,textarea,"
    + "summary,[role=button],[role=link],[role=tab],[role=menuitem]";
  document.querySelectorAll("[data-tv]").forEach((e) =>
    e.removeAttribute("data-tv"));
  const controls: { index: number; role: string; name: string;
    value: string; disabled: boolean }[] = [];
  for (const e of document.querySelectorAll<HTMLElement>(SEL)) {
    if (!shown(e) || !inView(e.getBoundingClientRect())) continue;
    const name = nameOf(e);
    if (!name) continue;
    const index = controls.length;
    e.setAttribute("data-tv", String(index));
    controls.push({ index, role: roleOf(e), name, value: valueOf(e),
      disabled: (e as HTMLButtonElement).disabled === true
        || e.getAttribute("aria-disabled") === "true" });
  }
  const lines: string[] = [];
  const walk = document.createTreeWalker(document.body,
    NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const p = n.parentElement;
    const v = clean(n.nodeValue);
    if (!p || !v || !shown(p) || ["SCRIPT", "STYLE", "NOSCRIPT"]
      .includes(p.tagName)) continue;
    const r = document.createRange();
    r.selectNodeContents(n);
    if (inView(r.getBoundingClientRect())) lines.push(v);
  }
  return { title: document.title, controls,
    text: lines.join("\n").slice(0, limit) };
}

export async function look(page: Page): Promise<Seen> {
  const r = await page.evaluate(collect, TEXT_LIMIT);
  return { url: page.url(), title: r.title, text: r.text,
    controls: r.controls };
}

/** The observation as the words a visitor reads. */
export function describe(s: Seen): string {
  const rows = s.controls.map((c) => `- [${c.role}] "${c.name}"`
    + `${c.value ? ` (${c.value})` : ""}${c.disabled ? " (disabled)" : ""}`);
  return [`Address: ${s.url}`, `Title: ${s.title}`, "Visible text:",
    s.text || "(none)", "Controls in view:",
    rows.length > 0 ? rows.join("\n") : "(none)"].join("\n");
}

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

/** The control a visitor named: exact name first, else one match. */
export function pick(cs: Control[], name: string, fields: boolean):
  { control: Control } | { error: string } {
  const pool = cs.filter((c) => !fields
    || ["textbox", "combobox"].includes(c.role));
  const want = norm(name);
  const exact = pool.filter((c) => norm(c.name) === want);
  const part = pool.filter((c) => norm(c.name).includes(want));
  const hit = exact.length > 0 ? exact : part;
  if (hit.length === 1) return { control: hit[0]! };
  if (hit.length > 1) {
    return { error: `"${name}" matches ${hit.length} controls: `
      + hit.map((c) => `"${c.name}"`).join(", ") };
  }
  return { error: `no ${fields ? "field" : "control"} named "${name}" `
    + "is in view" };
}
