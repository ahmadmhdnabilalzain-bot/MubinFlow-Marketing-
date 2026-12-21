// A number you scrub: drag sideways, use the arrow keys, or type it.
// Digits may be shown in Arabic-Indic form (١٢٥٠) and typed in either
// script; the value underneath is always one plain number.
import { COPY, type Lang } from "./copy";
import { announce, hiddenText, isReduced, uid, type Control } from "./live";
import { injectStyle } from "./style";

const ARAB = "٠١٢٣٤٥٦٧٨٩", PERSIAN = "۰۱۲۳۴۵۶۷۸۹";

// A number as text. `arabic` asks for Arabic-Indic digits; otherwise the
// digits stay Western, as ui-library does for UAE pages.
export function formatDigits(n: number, lang: Lang, arabic = false): string {
  const nu = arabic ? "arab" : "latn";
  const tag = lang === "ar" ? `ar-AE-u-nu-${nu}` : "en-AE";
  return new Intl.NumberFormat(tag).format(n);
}

// Typed text back to a number: either script, either separator.
export function parseDigits(text: string): number | null {
  let s = "";
  for (const ch of text.trim()) {
    const a = ARAB.indexOf(ch), p = PERSIAN.indexOf(ch);
    if (a >= 0) s += a; else if (p >= 0) s += p;
    else if (ch === "٫") s += ".";
    else if (ch === "٬" || ch === "," || ch === " ") continue;
    else s += ch;
  }
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}

export interface Range { min: number; max: number; step: number }
const clamp = (v: number, r: Range) => Math.min(r.max, Math.max(r.min, v));

// The next value for a key; null when the key is not one of ours.
export function scrubKey(value: number, key: string, r: Range): number | null {
  switch (key) {
    case "ArrowUp": case "ArrowRight": return clamp(value + r.step, r);
    case "ArrowDown": case "ArrowLeft": return clamp(value - r.step, r);
    case "PageUp": return clamp(value + r.step * 10, r);
    case "PageDown": return clamp(value - r.step * 10, r);
    case "Home": return r.min;
    case "End": return r.max;
    default: return null;
  }
}

// A drag of `dx` pixels from `start`, `px` pixels for one step.
export const scrubDrag = (start: number, dx: number, px: number,
  r: Range): number => clamp(start + Math.round(dx / px) * r.step, r);

export interface ScrubOpts {
  label: string;
  value: number;
  min?: number; max?: number; step?: number;
  lang?: Lang;
  arabicDigits?: boolean;
  unit?: string;
  onChange?: (v: number) => void;
  reduced?: boolean;
}

export function mountScrub(host: HTMLElement, o: ScrubOpts): Control {
  const doc = host.ownerDocument;
  injectStyle(doc);
  const lang = o.lang ?? "en", copy = COPY[lang];
  const r: Range = { min: o.min ?? 0, max: o.max ?? 100000, step: o.step ?? 1 };
  const el = doc.createElement("div");
  el.className = "mt-scrub"; el.tabIndex = 0;
  el.setAttribute("role", "spinbutton"); el.setAttribute("aria-label", o.label);
  const hint = hiddenText(doc, uid("mt-scrub-hint"), copy.scrubHint);
  el.setAttribute("aria-describedby", hint.id);
  el.setAttribute("aria-valuemin", String(r.min));
  el.setAttribute("aria-valuemax", String(r.max));
  host.append(el, hint);
  let value = clamp(o.value, r), buf = "", from = 0, startV = 0, drag = false;
  const text = (v: number) => formatDigits(v, lang, o.arabicDigits) +
    (o.unit ? ` ${o.unit}` : "");
  const show = () => {
    el.setAttribute("aria-valuenow", String(value));
    el.setAttribute("aria-valuetext", text(value));
    el.textContent = buf || text(value);
  };
  const setValue = (v: number) => {
    if (v === value) return;
    value = v; show(); o.onChange?.(v);
  };
  const commit = () => {
    const n = parseDigits(buf); buf = "";
    if (n !== null) setValue(clamp(n, r));
    show(); // a same-value commit still replaces the typed digits
    announce(text(value), doc);
  };
  const typed = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return false; // browser keys
    if (/^[\d٠-٩۰-۹]$/.test(e.key)) { buf += e.key; show(); return true; }
    if (e.key === "Backspace" && buf) {
      buf = buf.slice(0, -1); show(); return true;
    }
    if (e.key === "Enter" && buf) { commit(); return true; }
    if (e.key === "Escape" && buf) { buf = ""; show(); return true; }
    return false;
  };
  el.addEventListener("keydown", (e) => {
    if (typed(e)) return e.preventDefault();
    const n = scrubKey(value, e.key, r);
    if (n !== null) { e.preventDefault(); setValue(n); }
  });
  el.addEventListener("blur", () => { if (buf) commit(); });
  el.addEventListener("pointerdown", (e) => {
    drag = true; from = e.clientX; startV = value;
    el.setPointerCapture?.(e.pointerId);
  });
  el.addEventListener("pointermove", (e) => {
    if (drag) setValue(scrubDrag(startV, e.clientX - from, 4, r));
  });
  for (const t of ["pointerup", "pointercancel"] as const)
    el.addEventListener(t, () => { drag = false; });
  show();
  return { el, state: () => String(value),
    destroy() { el.remove(); hint.remove(); } };
}
