// Wires the five beats. Beat 1 scrubs the frame sequence, beat 2 the
// opening line, beat 3 is the one pinned section, beat 4 the two cards
// and beat 5 is the call to action (plain HTML, nothing to wire).
import { detectEnv, scroll } from "@payroll/marketing-site-runtime";
import {
  mountScrub, mountStory, type Beat,
} from "../../site-runtime/src/scroll-timeline";
import { FRAMES } from "./frames";

const env = detectEnv();
const q = new URLSearchParams(location.search);
const force = q.get("force") === "motion" ? { force: "motion" as const } : {};
const $ = <T extends HTMLElement>(s: string): T =>
  document.querySelector<T>(s)!;
const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
const slide = (rtl: boolean) => `translateX(${rtl ? -1 : 1}.5rem)`;

const frame = (i: number) => `/frames/f-${String(i).padStart(3, "0")}.svg`;
const seq = scroll.mountSequence($<HTMLCanvasElement>("#seq"),
  $("#hero"), env, { count: FRAMES, src: frame, ahead: 8 });

const rtl = document.documentElement.dir === "rtl";
const ws = all(".w");
const story = ws.map((el, i) => mountScrub(el, env, { ...force,
  from: { opacity: 0.14, transform: "translateY(0.6rem)" },
  to: { opacity: 1, transform: "translateY(0rem)" },
  span: [0.04 + (i / ws.length) * 0.3, 0.16 + (i / ws.length) * 0.3] }));

const beats: Beat[] = all("[data-note]").map((el, i) => ({ el,
  from: { opacity: 0, transform: `${slide(rtl)} translateY(1rem)` },
  to: { opacity: 1, transform: "translateX(0rem) translateY(0rem)" },
  at: [0.08 + i * 0.26, 0.24 + i * 0.26] }));
const pin = mountStory($("#pin"), $("#pin-in"), env,
  { length: 4, beats, ...force });
if (pin.mode === "still") document.documentElement.classList.add("is-still");

const cards = all("[data-card]").map((el, i) => mountScrub(el, env,
  { ...force, from: { opacity: 0, transform: "translateY(3rem)" },
    to: { opacity: 1, transform: "translateY(0rem)" },
    span: [0.05 + i * 0.1, 0.45 + i * 0.1] }));

(window as never as { __proof: object }).__proof = {
  seq, story, pin, cards, mode: pin.mode, form: pin.form };
