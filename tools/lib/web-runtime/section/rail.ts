// card-rail: the mount's own cards in a row that swipes and snaps, with
// previous and next buttons that stop at the ends.
import { clientLine } from "../../../../org/client-arabic/lines";
import type { Adapter } from "../core";
import { langOf } from "../lang";
import { FOCUS, INK, kids, styleOnce, unwrap, wrap } from "./dom";

const R = "[data-mf-rail]";
const CSS = `${R}{display:flex;gap:16px;overflow-x:auto;`
  + "scroll-snap-type:x mandatory;overscroll-behavior-inline:contain;"
  + "padding-block:4px 12px;scrollbar-width:thin}"
  + `${R}>*{flex:0 0 70%;box-sizing:border-box;margin:0;padding:24px 0;`
  + `border-block-start:1px solid ${INK};scroll-snap-align:start}`
  + `${R}>:first-child{flex-basis:88%;padding:24px;border-radius:16px;`
  + `border:1px solid ${INK}}`
  + `${R}>*>img{max-inline-size:100%;block-size:auto;border-radius:10px}`
  + `@media (min-width:640px){${R}>*{flex-basis:36%}`
  + `${R}>:first-child{flex-basis:58%}}`
  + `@media (min-width:1024px){${R}>*{flex-basis:24%}`
  + `${R}>:nth-child(even){flex-basis:30%}${R}>:first-child{`
  + `flex-basis:44%}}`
  + "[data-mf-arrows]{display:flex;gap:8px;justify-content:flex-end}"
  + "[data-mf-step]{inline-size:44px;block-size:44px;border-radius:50%;"
  + `border:1px solid ${INK};background:transparent;color:inherit;`
  + "font:20px/1 system-ui;cursor:pointer}"
  + "[data-mf-step]:disabled{opacity:.35;cursor:default}"
  + `[data-mf-step]:focus-visible,${R}:focus-visible{${FOCUS}}`
  + "[dir=rtl] [data-mf-step] span{display:inline-block;scale:-1 1}";

function arrow(dir: number, name: string): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.setAttribute("data-mf-step", String(dir));
  b.setAttribute("aria-label", name);
  const sign = document.createElement("span");
  sign.setAttribute("aria-hidden", "true");
  sign.textContent = dir < 0 ? "←" : "→";
  b.append(sign);
  return b;
}

export const cardRail: Adapter = (host, _p, env) => {
  styleOnce("rail", CSS);
  const lang = langOf(host);
  const rail = wrap(host, "data-mf-rail");
  rail.tabIndex = 0;
  const rtl = getComputedStyle(rail).direction === "rtl";
  const bar = document.createElement("div");
  bar.setAttribute("data-mf-arrows", "");
  const back = arrow(-1, clientLine("ui-words.previous")[lang]);
  const on = arrow(1, clientLine("ui-words.next")[lang]);
  bar.append(back, on);
  host.append(bar);
  const state = (): void => {
    const at = Math.abs(rail.scrollLeft);
    back.disabled = at < 2;
    on.disabled = at > rail.scrollWidth - rail.clientWidth - 2;
  };
  const step = (dir: number) => (): void => {
    const card = kids(rail)[0]!.getBoundingClientRect().width + 16;
    rail.scrollBy({ left: dir * card * (rtl ? -1 : 1),
      behavior: env.reducedMotion ? "auto" : "smooth" });
  };
  back.addEventListener("click", step(-1));
  on.addEventListener("click", step(1));
  rail.addEventListener("scroll", state, { passive: true });
  const size = new ResizeObserver(state);
  size.observe(rail);
  return { dispose: () => { size.disconnect(); bar.remove();
    rail.removeEventListener("scroll", state);
    unwrap(rail); } };
};
