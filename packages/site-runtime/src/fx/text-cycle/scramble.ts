// Scramble, decrypt and shuffle: each unit shows changing glyphs
// until its turn, then settles on the true one. The last frame is the
// exact final string. Cursive words never cycle letters: an unsettled
// word is hidden whole and then shown whole.
import { cut, finiteOr, seeded, type Cut } from "./units";
import { run, type Clock, type Run, type RunEnv } from "./clock";
import { splitGraphemes } from "../../split-text";

export const DEFAULT_CHARSET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+=<>?";

export interface ScrambleOptions {
  duration?: number;
  charset?: string;
  seed?: number;
  order?: "start" | "random";
}
export interface Cell { text: string; final: string; settled: boolean }
export interface Frame { cells: Cell[]; text: string }
export interface Plan {
  cut: Cut;
  settle: number[];
  glyphs: string[];
  duration: number;
}

// When each unit settles, 0..1; the last one settles exactly at 1.
export function settleTimes(cutText: Cut, order: "start" | "random",
  rng: () => number): number[] {
  const idx = cutText.units.flatMap((u, i) => (u.fixed ? [] : [i]));
  const rank = idx.map((_, k) => k);
  if (order === "random") {
    for (let k = rank.length - 1; k > 0; k--) {
      const j = Math.floor(rng() * (k + 1));
      [rank[k], rank[j]] = [rank[j]!, rank[k]!];
    }
  }
  const out = cutText.units.map(() => 0);
  idx.forEach((u, k) => { out[u] = (rank[k]! + 1) / idx.length; });
  return out;
}

export function planScramble(text: string, o: ScrambleOptions = {}): Plan {
  const c = cut(text);
  const settle = settleTimes(c, o.order ?? "start", seeded(o.seed ?? 1));
  return {
    cut: c,
    settle,
    glyphs: splitGraphemes(o.charset ?? DEFAULT_CHARSET),
    duration: settle.some((t) => t > 0) ? finiteOr(o.duration, 1200) : 0,
  };
}

// The frame at progress t (0..1). At t >= 1 every unit is settled.
export function frameAt(p: Plan, t: number, rng: () => number): Frame {
  const cells = p.cut.units.map((u, i): Cell => {
    const done = u.fixed || t >= p.settle[i]!;
    const word = p.cut.grain === "word";
    const text = done || word ? u.text
      : p.glyphs[Math.floor(rng() * p.glyphs.length)] ?? u.text;
    return { text, final: u.text, settled: done };
  });
  const shown = (c: Cell): string =>
    p.cut.grain === "word" && !c.settled ? "" : c.text;
  return { cells, text: cells.map(shown).join("") };
}

export interface ScrambleSink {
  frame(f: Frame, grain: "glyph" | "word"): void;
  finish(text: string): void;
}

export function runScramble(text: string, sink: ScrambleSink,
  env: RunEnv, o: ScrambleOptions = {}, clock?: Clock): Run {
  const p = planScramble(text, o);
  const rng = seeded((o.seed ?? 1) + 7);
  return run(p.duration, env,
    (ms) => sink.frame(frameAt(p, ms / p.duration, rng), p.cut.grain),
    () => sink.finish(text), clock);
}

// DOM sink: glyph text is one text node; cursive text is one span a
// word, hidden until its word settles so the layout never moves.
export function domSink(el: HTMLElement, text: string): ScrambleSink {
  const had = el.getAttribute("aria-label");
  const saved = Array.from(el.childNodes); // the client's own markup
  el.setAttribute("aria-label", text);
  let spans: HTMLElement[] = [];
  const build = (f: Frame): void => {
    el.textContent = "";
    spans = f.cells.map((c) => {
      const s = el.ownerDocument.createElement("span");
      s.textContent = c.final;
      s.setAttribute("aria-hidden", "true");
      el.append(s);
      return s;
    });
  };
  return {
    frame(f, grain) {
      if (grain === "glyph") {
        el.textContent = f.text;
        return;
      }
      if (spans.length === 0) build(f);
      f.cells.forEach((c, i) => {
        spans[i]!.style.visibility = c.settled ? "" : "hidden";
      });
    },
    finish() {
      el.replaceChildren(...saved);
      if (had === null) el.removeAttribute("aria-label");
      else el.setAttribute("aria-label", had);
    },
  };
}

export function scramble(el: HTMLElement, env: RunEnv,
  o: ScrambleOptions = {}, clock?: Clock): Run {
  const text = (el.textContent ?? "").trim();
  return runScramble(text, domSink(el, text), env, o, clock);
}
