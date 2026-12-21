// The motion pieces and the headline presets on a page (R2B). The
// words come from the client's own fallback markup (see fill-more.ts);
// nothing is a sample. Reduced motion holds the finished picture, and
// the fallback comes back if a piece cannot be drawn.
import { uiMotionPiece } from "@pk/ui-motion";
import { makePlan, toCss, unitStyle } from "@pk/text-presets";
import { fillOf } from "./fill";
import { styleOnce, swapIn } from "./swap";
import type { Adapter } from "../core";

const esc = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;").replace(/"/g, "&quot;");

export const uiMotion: Adapter = (host, p, env) => {
  const f = fillOf("ui-motion-piece", host.innerHTML, p);
  if (!f.ok) throw new Error(f.why);
  const lang = p["lang"] === "ar" ? "ar" : "en";
  const piece = uiMotionPiece(p["id"], { lang, label: f.props["label"],
    accent: p["accent"], still: p["still"] || env.reducedMotion,
    values: f.props["values"], names: f.props["names"] });
  styleOnce(`motion-${p["id"]}`, piece.css);
  swapIn(host, lang, (box) => {
    box.innerHTML = piece.html;
    const note = box.querySelector(".mfu-card span");
    if (note && f.props["note"]) note.textContent = f.props["note"];
  });
};

function line(plan: ReturnType<typeof makePlan>): string {
  const words = new Map<number, number[]>();
  plan.units.forEach((u, i) => words.set(u.word,
    [...(words.get(u.word) ?? []), i]));
  const inner = [...words.values()].map((ix) => `<span class="tp-w">${
    ix.map((i) => `<span class="tp-u" aria-hidden="true" style="${
      unitStyle(plan, i)}">${esc(plan.units[i]!.text)}</span>`).join("")
  }</span>`).join(" ");
  return `<div class="tp${plan.rtl ? " tp-rtl" : ""}" role="img" `
    + `aria-label="${esc(plan.text)}">${inner}</div>`;
}

const BASE = ".tp{display:flex;flex-wrap:wrap;gap:0 .3em;font:inherit;"
  + "color:inherit;justify-content:inherit;text-align:inherit}"
  + ".tp-w{display:inline-block;white-space:nowrap}"
  + ".tp-rtl{letter-spacing:0}";

export const textPreset: Adapter = (host, p, env) => {
  const f = fillOf("text-preset", host.innerHTML, p);
  if (!f.ok) throw new Error(f.why);
  const plan = makePlan(f.props["text"], p["preset"], { start: p["start"],
    reducedMotion: env.reducedMotion });
  styleOnce(`text-${p["preset"]}`, `${BASE}\n${toCss(plan)}`);
  swapIn(host, plan.rtl ? "ar" : "en", (box) => {
    box.innerHTML = line(plan);
  });
};
