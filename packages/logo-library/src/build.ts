// A logo as an svg string: colours checked, the name set, the load
// motion written as css inside the svg (so it moves when pasted into a
// page, and is switched off by the visitor's reduced-motion setting).
import { deepShade } from "./colour";
import { marketingSoften } from "./finish";
import { part } from "./kit";
import { marketingLockup, marketingNameOnly } from "./lockup";
import type { MarketingLogo, MarketingLogoMotion,
  MarketingLogoOptions } from "./types";

const HEX = /^#[0-9a-fA-F]{6}$/;
const NAME = /^[^<>"]{1,40}$/;
export const MARKETING_PLACEHOLDER_NAME = "Namesake";

/** The name's default ink: the mark's first colour, taken to a deep,
 * quiet shade of the same hue, so the two belong together. */
export const marketingLogoInk = (l: MarketingLogo): string =>
  deepShade(l.colours[0]!);

const KEYS: Record<MarketingLogoMotion, string> = {
  pop: "@keyframes mfp{from{opacity:0;transform:scale(.2)}to{opacity:1;"
    + "transform:scale(1)}}",
  turn: "@keyframes mfp{from{opacity:0;transform:rotate(-70deg) "
    + "scale(.6)}to{opacity:1;transform:none}}",
  draw: "@keyframes mfp{from{opacity:0;stroke-dashoffset:1}to{opacity:1;"
    + "stroke-dashoffset:0}}",
  rise: "@keyframes mfp{from{opacity:0;transform:translateY(14px)}to{"
    + "opacity:1;transform:none}}",
  slide: "@keyframes mfp{from{opacity:0;transform:translateX(-16px)}to{"
    + "opacity:1;transform:none}}",
};

const EASE: Record<MarketingLogoMotion, string> = {
  pop: "cubic-bezier(.2,.9,.3,1.25)", turn: "cubic-bezier(.2,.8,.2,1)",
  draw: "ease-out", rise: "cubic-bezier(.2,.8,.2,1)", slide: "ease-out",
};

/** The css of one motion; every rule is under the logo's own class. */
export function marketingLogoCss(m: MarketingLogoMotion, id: string):
  string {
  const k = `.mf-${id}`;
  const draw = m === "draw"
    ? `${k} .a path[stroke]{stroke-dasharray:1;stroke-dashoffset:0}` : "";
  return `${KEYS[m]}@keyframes mft{from{opacity:0;transform:translateX(`
    + `-8px)}to{opacity:1;transform:none}}${draw}${k} .a{transform-box:`
    + `view-box;transform-origin:var(--cx) var(--cy);animation:mfp .7s `
    + `${EASE[m]} both;animation-delay:calc(var(--i)*80ms)}${k} .t{`
    + "animation:mft .6s ease-out both;animation-delay:.4s}"
    + `${k}:hover .a{animation:mfp .5s ${EASE[m]} both;`
    + `animation-delay:calc(var(--i)*40ms)}`
    + "@media(prefers-reduced-motion:reduce){"
    + `${k} .a,${k} .t,${k}:hover .a{animation:none}}`;
}

/** The roles a logo can recolour: its own, then the name's ink. */
export const marketingLogoRoles = (l: MarketingLogo): string[] =>
  [...l.roles, "ink"];

/** Colours given, checked: one hex each; fewer than the roles is fine. */
export function marketingLogoColours(logo: MarketingLogo,
  given?: string[]): string[] {
  const roles = marketingLogoRoles(logo);
  const base = [...logo.colours, marketingLogoInk(logo)];
  if (given === undefined) return base;
  if (given.length > roles.length) {
    throw new Error(`${logo.id}: ${given.length} colours for `
      + `${roles.length} roles (${roles.join(", ")})`);
  }
  for (const c of given) {
    if (!HEX.test(c)) {
      throw new Error(`${logo.id}: "${c}" is not a #rrggbb colour`);
    }
  }
  return base.map((d, i) => given[i] ?? d);
}

export function marketingLogoSvgOf(logo: MarketingLogo,
  o: MarketingLogoOptions = {}): string {
  const c = marketingLogoColours(logo, o.colours);
  const type = { ...logo.type, ...(o.layout ? { layout: o.layout } : {}),
    ...(o.font ? { font: o.font } : {}) };
  const set = { ...logo, type };
  const name = o.name ?? (type.layout === "split" ? "Name Sake"
    : MARKETING_PLACEHOLDER_NAME);
  if (!NAME.test(name)) {
    throw new Error(`${logo.id}: the name must be 1 to 40 characters `
      + "without < > or double quotes");
  }
  if (o.ground !== undefined && !HEX.test(o.ground)) {
    throw new Error(`${logo.id}: the ground "${o.ground}" is not #rrggbb`);
  }
  const art = logo.draw(c, name);
  const shaped = art.includes('class="a"') ? art : part(0, art);
  const mark = o.finish === "flat" ? shaped : marketingSoften(logo.id,
    shaped, logo.size[0], logo.size[1]);
  const only = o.part === "mark";
  const ink = c[c.length - 1]!;
  const lk = only ? { w: logo.size[0], h: logo.size[1], cx: logo.size[0] / 2,
    cy: logo.size[1] / 2, mark, name: "" }
    : o.part === "name" ? marketingNameOnly(set, name, ink)
      : marketingLockup(set, mark, name, ink);
  const w = Math.round(lk.w * 100) / 100, h = Math.round(lk.h * 100) / 100;
  const px = o.width === undefined ? "" : ` width="${o.width}" height="${
    Math.round(o.width * h / w)}"`;
  const css = o.animate === false ? "" : `<style>${marketingLogoCss(
    logo.motion, logo.id)}</style>`;
  const ground = o.ground === undefined ? ""
    : `<rect width="${w}" height="${h}" fill="${o.ground}"/>`;
  // the name itself is drawn as outlines; only these words are XML text
  const aria = (only ? logo.name : o.part === "name" ? name
    : `${logo.name}, ${name}`).replace(/&/g, "&amp;");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"`
    + `${px} role="img" aria-label="${aria}" class="mf-${logo.id}" `
    + `style="--cx:${Math.round(lk.cx * 100) / 100}px;--cy:${Math.round(
      lk.cy * 100) / 100}px"><title>${aria}</title>${css}${ground}`
    + `${lk.mark}${lk.name}</svg>`;
}
