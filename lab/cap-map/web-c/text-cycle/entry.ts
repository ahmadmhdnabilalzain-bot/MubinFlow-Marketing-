import { textCycle } from "../../../../packages/site-runtime/src/index";

const el = (id: string) => document.getElementById(id)!;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const env = { reducedMotion: reduced };

// Called by the proof script; returns when every effect has settled.
(window as unknown as Record<string, unknown>).__go = () => Promise.all([
  textCycle.scramble(el("en-scr"), env, { duration: 1600 }).finished,
  textCycle.scramble(el("ar-scr"), env, { duration: 1600 }).finished,
  textCycle.typewriter(el("en-typ"), env, { cps: 22, caret: "hold" })
    .finished,
  textCycle.typewriter(el("ar-typ"), env, { cps: 22, caret: "hold" })
    .finished,
]);
(window as unknown as Record<string, unknown>).__ready = true;
