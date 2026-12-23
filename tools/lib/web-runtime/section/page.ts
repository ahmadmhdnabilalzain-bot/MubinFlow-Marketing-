// hero, process-steps and faq over the client's own markup: style only,
// plus the hero's words gathered beside its picture.
import type { Adapter } from "../core";
import { FOCUS, INK, styled, styleOnce, buttons, unwrap, wrap } from "./dom";

const H = "[data-mf-hero]";
const HERO = `${H}{display:grid;gap:24px;align-items:center}`
  + `${H} h1,${H} h2{font-size:clamp(32px,6vw,56px);line-height:1.15;`
  + `margin:0 0 16px;text-wrap:balance}${H} p{font-size:18px;margin:0 0 24px;`
  + `max-inline-size:56ch}${H} img{display:block;inline-size:100%;`
  + `block-size:auto;border-radius:16px}`
  + `@media (min-width:768px){${H}[data-pic]{grid-template-columns:1fr 1fr;`
  + "gap:32px}}" + buttons(`${H} [data-mf-copy]>a`);

export const heroSection: Adapter = (host) => {
  styleOnce("hero", HERO);
  const box = wrap(host, "data-mf-hero");
  const pic = box.querySelector(":scope>img");
  const copy = wrap(box, "data-mf-copy");
  if (pic) { box.append(pic); box.setAttribute("data-pic", ""); }
  return { dispose: () => { unwrap(copy); unwrap(box); } };
};

const S = "[data-mf-steps]";
export const processSteps: Adapter = styled("steps", "data-mf-steps",
  `${S} ol{list-style:none;margin:0;padding:0;counter-reset:step;`
  + "display:grid;gap:16px;grid-template-columns:repeat(auto-fit,"
  + `minmax(min(240px,100%),1fr))}${S} li{counter-increment:step;`
  + `padding:24px;border:1px solid ${INK};border-radius:16px}`
  + `${S} li::before{content:counter(step);display:flex;align-items:center;`
  + "justify-content:center;inline-size:40px;block-size:40px;"
  + `border-radius:50%;background:${INK};font-weight:700}`
  + `${S} h3{margin:16px 0 8px}${S} p{margin:0}`);

const Q = "[data-mf-faq]";
export const faqList: Adapter = styled("faq", "data-mf-faq",
  `${Q}{max-inline-size:768px}${Q} details{border-block-end:1px solid `
  + `${INK}}${Q} summary{display:flex;align-items:center;`
  + "justify-content:space-between;gap:16px;min-block-size:56px;"
  + `cursor:pointer;font-weight:600;list-style:none}${Q} summary::after`
  + `{content:"+";font-size:24px}${Q} summary::-webkit-details-marker`
  + `{display:none}${Q} details[open]>summary::after{content:"\\2212"}`
  + `${Q} summary:focus-visible{${FOCUS}}${Q} details>p{margin:0 0 16px}`);
