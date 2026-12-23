// A split-flap departure board: a row of cells, each a drum of
// characters that clacks forward, one flap at a time, to its new
// character. Joined scripts (Arabic) are never cut into letters: such
// a phrase takes one cell a word and each cell flips once.
import type { Env } from "../../capabilities";
import { isCursive, splitGraphemes, splitWords } from "../../split-text";
import { realClock, type Clock } from "./clock";
import { announce, hide, makeLive } from "./live";
import { ensureStyle } from "./style";

export const DEFAULT_CHARSET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:-./";

export interface FlapOptions {
  cols?: number; dwell?: number; stepMs?: number; stagger?: number;
  charset?: string; maxSteps?: number; rtl?: boolean; clock?: Clock;
}
export interface FlapBoard {
  index: () => number; show: (i: number) => void; cells: () => string[];
  dispose: () => void;
}
export interface ColumnPlan { col: number; steps: string[]; delay: number }

export const boardText = (s: string): string => s.toLocaleUpperCase("en");

// The flaps a drum shows from `from` to `to`: forward only, never more
// than maxSteps (a long way round starts nearer the target, as a fast
// drum would). A character off the drum flips straight to its target.
export function flapSteps(from: string, to: string,
  charset = DEFAULT_CHARSET, maxSteps = 12): string[] {
  if (from === to) return [];
  const a = [...charset].indexOf(from), b = [...charset].indexOf(to);
  if (a < 0 || b < 0) return [to];
  const n = [...charset].length;
  const dist = (b - a + n) % n;
  const steps = Math.min(dist, Math.max(1, maxSteps));
  const out: string[] = [];
  for (let k = steps - 1; k >= 0; k--) out.push([...charset][(b - k + n) % n]!);
  return out;
}

// One cell per grapheme, or per word for joined scripts; cut or padded
// with blanks to exactly `cols` cells.
export function cellsOf(text: string, cols: number): string[] {
  const t = boardText(text.trim());
  const parts = isCursive(t) ? splitWords(t) : splitGraphemes(t);
  const cells = parts.slice(0, cols);
  while (cells.length < cols) cells.push(" ");
  return cells;
}

export function flapPlan(from: string[], to: string[], stagger: number,
  charset = DEFAULT_CHARSET, maxSteps = 12): ColumnPlan[] {
  return to.map((c, col) => ({ col, delay: col * stagger,
    steps: flapSteps(from[col] ?? " ", c, charset, maxSteps) }));
}

// The time the whole board takes to settle on a phrase.
export const settleTime = (plan: ColumnPlan[], stepMs: number): number =>
  Math.max(0, ...plan.map((p) => p.delay + p.steps.length * stepMs));

interface Cell { el: HTMLElement; top: HTMLElement; bot: HTMLElement;
  ft: HTMLElement; fb: HTMLElement; char: string }

function half(doc: Document, cls: string, ch: string): HTMLElement {
  const h = doc.createElement("span");
  h.className = "mf-half " + cls;
  h.append(doc.createElement("span"));
  h.firstElementChild!.textContent = ch;
  return h;
}

const paint = (h: HTMLElement, ch: string) => {
  h.firstElementChild!.textContent = ch;
};

function makeCell(doc: Document, ch: string): Cell {
  const el = hide(doc.createElement("span"));
  el.className = "mf-cell";
  const top = half(doc, "mf-top", ch), bot = half(doc, "mf-bot", ch);
  const ft = half(doc, "mf-ft", ch), fb = half(doc, "mf-fb", ch);
  el.append(top, bot, ft, fb);
  const c: Cell = { el, top, bot, ft, fb, char: ch };
  el.dataset["char"] = ch;
  fb.addEventListener("animationend", () => paint(bot, c.char));
  return c;
}

// One flap: the old top folds down, the new bottom folds up behind it.
function flapTo(c: Cell, ch: string, animate: boolean): void {
  const old = c.char;
  c.char = ch;
  c.el.dataset["char"] = ch;
  c.el.toggleAttribute("data-wide", ch.length > 1);
  paint(c.top, ch); paint(c.fb, ch); paint(c.ft, old); paint(c.bot, old);
  if (!animate) { paint(c.bot, ch); return; }
  c.el.classList.remove("mf-go");
  void c.el.offsetWidth;
  c.el.classList.add("mf-go");
}

// A board reads the way its phrase reads: Arabic words right to left,
// Latin letters left to right, whatever the page direction. An explicit
// `rtl` option wins.
export const boardDir = (text: string, rtl?: boolean): "rtl" | "ltr" =>
  rtl === undefined ? (isCursive(text) ? "rtl" : "ltr") : rtl ? "rtl" : "ltr";

function build(el: HTMLElement, phrases: string[], cols: number,
  stepMs: number, rtl?: boolean) {
  const doc = el.ownerDocument;
  const root = doc.createElement("span");
  root.className = "mf-flap";
  root.style.setProperty("--mf-step", `${stepMs}ms`);
  root.dir = boardDir(phrases[0] ?? "", rtl);
  const cells = cellsOf(phrases[0] ?? "", cols).map((ch) => {
    const c = makeCell(doc, ch);
    c.el.toggleAttribute("data-wide", ch.length > 1);
    return c;
  });
  const live = makeLive(doc, phrases[0] ?? "");
  root.append(...cells.map((c) => c.el));
  el.replaceChildren(root, live);
  return { cells, live, root };
}

export function mountFlapBoard(el: HTMLElement, phrases: string[], env: Env,
  o: FlapOptions = {}): FlapBoard {
  const cols = o.cols ?? 6, clock = o.clock ?? realClock;
  const dwell = o.dwell ?? 3000, stepMs = o.stepMs ?? 60;
  const stagger = o.stagger ?? 40;
  ensureStyle(el.ownerDocument);
  const saved = Array.from(el.childNodes);
  const { cells, live, root } = build(el, phrases, cols, stepMs, o.rtl);
  let idx = 0, timers: Array<() => void> = [], dead = false;
  const clear = () => { timers.forEach((t) => t()); timers = []; };
  // Returns the time this phrase takes to settle.
  const show = (i: number): number => {
    clear();
    if (phrases.length === 0) return 0;
    idx = ((i % phrases.length) + phrases.length) % phrases.length;
    announce(live, phrases[idx]!);
    root.dir = boardDir(phrases[idx]!, o.rtl);
    const to = cellsOf(phrases[idx]!, cols);
    const plan = flapPlan(cells.map((c) => c.char), to, stagger,
      o.charset, o.maxSteps);
    for (const p of plan) {
      const cell = cells[p.col]!;
      if (env.reducedMotion) { flapTo(cell, to[p.col]!, false); continue; }
      p.steps.forEach((ch, k) => timers.push(clock.after(
        () => flapTo(cell, ch, true), p.delay + k * stepMs)));
    }
    return env.reducedMotion ? 0 : settleTime(plan, stepMs);
  };
  const loop = (wait: number) => {
    if (dead || phrases.length < 2) return;
    timers.push((clock.rest ?? clock.after).call(clock,
      () => loop(dwell + show(idx + 1)), wait));
  };
  loop(dwell);
  return { index: () => idx, show: (i) => { clear(); loop(dwell + show(i)); },
    cells: () => cells.map((c) => c.char),
    dispose() {
      dead = true; clear(); el.replaceChildren(...saved);
    } };
}
