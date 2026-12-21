// Typewriter with a caret. Cadence is characters a second, with a
// little jitter and a pause after punctuation. Cursive text is typed a
// word at a time so a joined word never appears in a broken shape.
import { cut, finiteOr, glyphCount, seeded } from "./units";
import { run, type Clock, type Run, type RunEnv } from "./clock";

export interface TypeOptions {
  cps?: number;
  jitter?: number;
  pause?: number;
  delay?: number;
  seed?: number;
  caret?: "hold" | "hide";
}

const STOPS = /[.,!?;:\u060c\u061b\u061f\u2026]$/;

// End time in ms of each unit; entry k is when unit k is on screen.
export function schedule(units: string[], o: TypeOptions = {}): number[] {
  const rng = seeded(o.seed ?? 1);
  const cps = finiteOr(o.cps, 18);
  const per = 1000 / (cps > 0 ? cps : 18);
  const jit = Math.min(Math.max(finiteOr(o.jitter, 0.35), 0), 0.95);
  let t = Math.max(finiteOr(o.delay, 0), 0);
  return units.map((u) => {
    const wobble = 1 + jit * (rng() * 2 - 1);
    t += glyphCount(u) * per * wobble;
    if (STOPS.test(u)) t += Math.max(finiteOr(o.pause, 220), 0);
    return t;
  });
}

// How many units are on screen after ms.
export function shown(ends: number[], ms: number): number {
  return ends.filter((e) => e <= ms).length;
}

export interface TypeSink {
  frame(typed: string, rest: string): void;
  finish(text: string, caret: boolean): void;
}

export function runType(text: string, sink: TypeSink, env: RunEnv,
  o: TypeOptions = {}, clock?: Clock): Run {
  const parts = cut(text).units.map((u) => u.text);
  const ends = schedule(parts, o);
  const total = ends[ends.length - 1] ?? 0;
  let last = -1;
  return run(total, env, (ms) => {
    const n = shown(ends, ms);
    if (n === last) return;
    last = n;
    sink.frame(parts.slice(0, n).join(""), parts.slice(n).join(""));
  }, () => sink.finish(text, o.caret === "hold"), clock);
}

export const CARET_CSS =
  ".tc-caret{display:inline-block;inline-size:.08em;block-size:1em;" +
  "margin-inline-start:.08em;vertical-align:text-bottom;" +
  "background:currentColor}" +
  "@media (prefers-reduced-motion:no-preference){.tc-caret" +
  "{animation:tc-blink 1s steps(1) infinite}}" +
  "@keyframes tc-blink{50%{opacity:0}}";

function ensureCaretStyle(doc: Document): void {
  if (doc.querySelector("style[data-tc]")) return;
  const s = doc.createElement("style");
  s.dataset.tc = "";
  s.textContent = CARET_CSS;
  doc.head.append(s);
}

function node(doc: Document, tag: string, cls: string): HTMLElement {
  const n = doc.createElement(tag);
  n.className = cls;
  n.setAttribute("aria-hidden", "true");
  return n;
}

// DOM sink: typed text, the caret, then the untyped rest kept in the
// flow but invisible, so lines never rewrap while typing.
export function domTypeSink(el: HTMLElement, text: string): TypeSink {
  const doc = el.ownerDocument;
  ensureCaretStyle(doc);
  const had = el.getAttribute("aria-label");
  el.setAttribute("aria-label", text);
  const typed = node(doc, "span", "tc-typed");
  const caret = node(doc, "span", "tc-caret");
  const rest = node(doc, "span", "tc-rest");
  rest.style.visibility = "hidden";
  const saved = Array.from(el.childNodes);
  el.textContent = "";
  el.append(typed, caret, rest);
  rest.textContent = text;
  return {
    frame(t, r) {
      typed.textContent = t;
      rest.textContent = r;
    },
    finish(final, hold) {
      el.replaceChildren(...saved);
      if (hold) el.append(node(doc, "span", "tc-caret"));
      if (had === null) el.removeAttribute("aria-label");
      else el.setAttribute("aria-label", had);
    },
  };
}

export function typewriter(el: HTMLElement, env: RunEnv,
  o: TypeOptions = {}, clock?: Clock): Run {
  const text = (el.textContent ?? "").trim();
  return runType(text, domTypeSink(el, text), env, o, clock);
}
