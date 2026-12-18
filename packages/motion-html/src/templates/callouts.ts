// Callouts: a highlight ring round a target, a short label and an arrow
// between them. In Arabic the label hangs from the right edge of the
// ring, the arrow is mirrored and words keep their joined letters.
import { anim, type Anim } from "../runtime";
import { esc } from "../tokens";
import { toWorld } from "../walkthrough/geometry";
import { scrollAt, type Plan } from "../walkthrough/plan";
import type { Beat, Rect } from "../walkthrough/spec";
import type { Part } from "./scene";

type Callout = Extract<Beat, { verb: "callout" }>;

export type CalloutBox = {
  ring: Rect;
  /** Distance of the label from the reading start edge, and its top. */
  label: { start: number; top: number; above: boolean };
  words: string[];
};

const PAD = 0.9;
const LABEL_H = 5;

/** Where a callout sits, in world px; pure, so it can be tested. */
export function calloutBox(p: Plan, b: Callout): CalloutBox {
  const u = Math.min(p.layout.w, p.layout.h) / 100;
  const t = toWorld(p.layout, b.target, scrollAt(p, b.screen, b.at));
  const ring = { x: t.x - PAD * u, y: t.y - PAD * u, w: t.w + 2 * PAD * u,
    h: t.h + 2 * PAD * u };
  const above = ring.y + ring.h + 10.5 * u > p.layout.h * 0.94;
  const top = above ? ring.y - (5 + LABEL_H) * u : ring.y + ring.h + 5 * u;
  const start = p.rtl ? p.layout.w - (ring.x + ring.w) : ring.x;
  return { ring, label: { start, top, above },
    words: b.label.split(/\s+/).filter(Boolean) };
}

const CSS = `
.cr{position:absolute;border:calc(var(--u)*.55) solid var(--accent);
border-radius:calc(var(--u)*1.6);opacity:0}
.cl{position:absolute;display:flex;gap:.28em;align-items:center;
background:var(--accent);color:var(--accent-ink);
font:800 calc(var(--u)*2.6)/1 var(--display);white-space:nowrap;
padding:calc(var(--u)*1.2) calc(var(--u)*2.2);
border-radius:calc(var(--u)*5);opacity:0}
.cw{display:inline-block;opacity:0}
.ca{position:absolute;width:calc(var(--u)*4);height:calc(var(--u)*4);
opacity:0}
.cav{display:block;width:100%;height:100%;overflow:visible}
.rtl .cav{transform:scaleX(-1)}
.dn{rotate:180deg}`;

function html(p: Plan, b: Callout, n: number, c: CalloutBox): string {
  const pt = (v: number) => `${v.toFixed(2)}px`;
  const r = c.ring;
  const words = c.words.map((w, i) =>
    `<span class="cw" id="cw${n}_${i}">${esc(w)}</span>`).join("");
  const u = Math.min(p.layout.w, p.layout.h) / 100;
  const arrowTop = c.label.above ? r.y - 4.5 * u : r.y + r.h + 0.5 * u;
  const arrowStart = c.label.start + 2 * u;
  return `<div class="cr" id="cr${n}" style="left:${pt(r.x)};` +
    `top:${pt(r.y)};width:${pt(r.w)};height:${pt(r.h)}"></div>` +
    `<div class="cl" id="cl${n}" style="inset-inline-start:` +
    `${pt(c.label.start)};top:${pt(c.label.top)}">${words}</div>` +
    `<div class="ca" id="ca${n}" style="inset-inline-start:` +
    `${pt(arrowStart)};top:${pt(arrowTop)}"><svg class="cav` +
    `${c.label.above ? " dn" : ""}" viewBox="0 0 24 24"><path d="M5 23 ` +
    `C5 14 14 12 14 3 M8.5 8 L14 2.5 L19.5 8" fill="none" ` +
    `stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" ` +
    `stroke-linejoin="round"/></svg></div>`;
}

function anims(b: Callout, n: number, c: CalloutBox): Anim[] {
  const ring = `#cr${n}`;
  const out: Anim[] = [
    anim(ring, b.at, 0.55, { opacity: 0, scale: 1.35 },
      { opacity: 1, scale: 1 }, "spring"),
    anim(`#cl${n}`, b.at + 0.15, 0.4, { opacity: 0, y: 24 },
      { opacity: 1, y: 0 }, "expo"),
    anim(`#ca${n}`, b.at + 0.2, 0.4, { opacity: 0 }, { opacity: 1 }, "out"),
  ];
  c.words.forEach((_, i) => out.push(anim(`#cw${n}_${i}`,
    b.at + 0.25 + i * 0.09, 0.4, { opacity: 0, y: 14 },
    { opacity: 1, y: 0 }, "expo")));
  const sel = `${ring},#cl${n},#ca${n}`;
  out.push(anim(sel, b.until - 0.25, 0.25, { opacity: 1 },
    { opacity: 0 }, "linear"));
  return out;
}

export function calloutLayer(p: Plan): Part {
  const list = p.spec.choreography.beats.filter(
    (b): b is Callout => b.verb === "callout");
  const boxes = list.map((b) => calloutBox(p, b));
  return { html: list.map((b, n) => html(p, b, n, boxes[n]!)).join(""),
    css: CSS, anims: list.flatMap((b, n) => anims(b, n, boxes[n]!)) };
}
