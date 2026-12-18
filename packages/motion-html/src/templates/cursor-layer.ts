// The cursor: the arrow of packages/cursor-library (a touch dot on a
// phone), travelling on eased paths, pressing, with a ripple on each
// tap. It sits in the camera, so a zoom carries it with the screen.
import { MARKETING_ARROW_PATH } from "@payroll/marketing-cursor-library/arrow";
import { anim, type Anim, type Ease } from "../runtime";
import type { Pt } from "../walkthrough/geometry";
import type { Plan } from "../walkthrough/plan";
import { startPoint, stopsOf, type Stop } from "../walkthrough/track";
import type { Part } from "./scene";

const CSS = `
.cur{position:absolute;left:0;top:0;opacity:0}
.cur-s{position:absolute;left:0;top:0;transform-origin:0 0}
.arrow{position:absolute;left:0;top:0;overflow:visible;
width:calc(var(--u)*4.2);height:calc(var(--u)*6.9)}
.rtl .arrow{transform:scaleX(-1);transform-origin:0 0}
.dot{position:absolute;width:calc(var(--u)*5.2);height:calc(var(--u)*5.2);
left:calc(var(--u)*-2.6);top:calc(var(--u)*-2.6);border-radius:50%;
background:var(--dot);
border:calc(var(--u)*.45) solid var(--accent)}
.rip{position:absolute;border-radius:50%;opacity:0;
width:calc(var(--u)*9);height:calc(var(--u)*9);
border:calc(var(--u)*.6) solid var(--accent)}`;

const art = (p: Plan): string => p.cursor === "touch"
  ? `<div class="dot"></div>`
  : `<svg class="arrow" viewBox="0 0 15.6 25.6"><path d="` +
    `${MARKETING_ARROW_PATH}" fill="var(--ink)" stroke="var(--ground)" ` +
    `stroke-width="1.6" stroke-linejoin="round"/></svg>`;

/** x and y get different eases so the path bends instead of running
 * straight; both end on the target at the same frame. */
function travel(t0: number, t1: number, a: Pt, b: Pt, ease?: Ease): Anim[] {
  const tall = Math.abs(b.y - a.y) > Math.abs(b.x - a.x);
  const ex: Ease = ease ?? (tall ? "out" : "smooth");
  const ey: Ease = ease ?? (tall ? "smooth" : "out");
  return [anim("#cur", t0, t1 - t0, { x: a.x }, { x: b.x }, ex),
    anim("#cur", t0, t1 - t0, { y: a.y }, { y: b.y }, ey)];
}

const press = (at: number, up: number): Anim[] => [
  anim("#cur-s", at, 0.1, { scale: 1 }, { scale: 0.8 }, "out"),
  anim("#cur-s", up, 0.12, { scale: 0.8 }, { scale: 1 }, "out")];

function ripple(n: number, at: number): Anim[] {
  const sel = `#rip${n}`;
  return [anim(sel, at, 0.08, { opacity: 0, scale: 0.3 },
    { opacity: 0.9, scale: 0.6 }, "out"),
  anim(sel, at + 0.08, 0.5, { opacity: 0.9, scale: 0.6 },
    { opacity: 0, scale: 1.7 }, "out")];
}

function stopAnims(s: Stop, from: Pt, n: number): Anim[] {
  const out = travel(s.t0, s.t1, from, s.p);
  if (s.verb === "tap") out.push(...press(s.t1, s.t1 + 0.14),
    ...ripple(n, s.t1));
  if (s.verb === "drag") {
    out.push(...press(s.t1, s.t1 + s.drag!),
      ...travel(s.t1, s.t1 + s.drag!, s.p, s.to!, "smooth"));
  }
  if (s.verb === "scroll") out.push(...press(s.t1, s.t1 + s.hold!));
  return out;
}

/** The touch dot's fill: the ink at 45%, as plain rgba (no colour-mix,
 * so every raster of it is the same). */
function dotFill(ink: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(ink.slice(i, i + 2), 16));
  return `rgba(${r},${g},${b},.45)`;
}

export function cursorLayer(p: Plan, ink = "#ffffff"): Part {
  const stops = stopsOf(p);
  const anims: Anim[] = [];
  let at = startPoint(p);
  let taps = 0;
  for (const s of stops) {
    anims.push(...stopAnims(s, at, s.verb === "tap" ? taps++ : -1));
    at = s.to ?? s.p;
  }
  const first = stops[0], last = stops[stops.length - 1];
  const rips = stops.filter((s) => s.verb === "tap").map((s, n) =>
    `<div class="rip" id="rip${n}" style="left:calc(${s.p.x}px - ` +
    `var(--u)*4.5);top:calc(${s.p.y}px - var(--u)*4.5)"></div>`).join("");
  if (first) anims.unshift(anim("#cur", first.t0, 0.2, { opacity: 0 },
    { opacity: 1 }, "out"));
  if (last) {
    const end = last.t1 + (last.drag ?? last.hold ?? 0) + 0.5;
    anims.push(anim("#cur", end, 0.3, { opacity: 1 }, { opacity: 0 },
      "linear"));
  }
  const html = `${rips}<div class="cur" id="cur"><div class="cur-s" ` +
    `id="cur-s">${art(p)}</div></div>`;
  return { html, css: `#root{--dot:${dotFill(ink)}}${CSS}`, anims };
}
