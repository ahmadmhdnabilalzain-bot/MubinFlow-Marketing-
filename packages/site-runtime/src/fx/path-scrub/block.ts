// The beam as a block of a page: the mount's own children are the
// milestones. The line is built here, at run time, through the middle
// of each milestone as it sits on the page, so no author draws a shape
// (4sf): a path through measured points, the way a progress rail runs.
import { isRtl, type Env } from "../../capabilities";
import { mountBeam, type Beam } from "./index";
import { pathThrough, type Point } from "./spec";

const NS = "http://www.w3.org/2000/svg";
const GUTTER = 48;                     // px beside the milestones
const HEX = /^#[0-9a-fA-F]{6}$/;

export interface PathScrubProps { colour?: string; weight?: number }

const el = <K extends string>(tag: K, at: Record<string, string>) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(at)) n.setAttribute(k, v);
  return n;
};

/** Where each milestone's middle sits in the mount, written the
 * left-to-right way: the beam mirrors them in a right-to-left page. */
export function milestonePoints(host: HTMLElement): Point[] {
  const kids = Array.from(host.children) as HTMLElement[];
  return kids.map((k, i) => [GUTTER * (i % 2 ? 0.7 : 0.3),
    k.offsetTop + k.offsetHeight / 2] as Point);
}

export function mountPathScrub(host: HTMLElement, env: Env,
  o: PathScrubProps = {}): Beam {
  // the milestones and the line are measured from the mount itself
  const position = host.style.position;
  if (getComputedStyle(host).position === "static") {
    host.style.position = "relative";
  }
  const pts = milestonePoints(host);
  if (pts.length < 2) {
    host.style.position = position;
    throw new Error("path-scrub: needs two milestones");
  }
  const colour = o.colour && HEX.test(o.colour) ? o.colour : "#b8892e";
  const rtl = isRtl(host);
  const h = Math.max(host.scrollHeight, ...pts.map((p) => p[1] + 8));
  const had = host.style.paddingInlineStart;
  host.style.paddingInlineStart = `${GUTTER + 16}px`;
  const svg = el("svg", { "aria-hidden": "true",
    viewBox: `0 0 ${GUTTER} ${h}` });
  svg.style.cssText = `position:absolute;top:0;inset-inline-start:0;` +
    `width:${GUTTER}px;height:${h}px;overflow:visible;` +
    "pointer-events:none";
  const path = el("path", { d: pathThrough(pts, GUTTER, false),
    fill: "none", stroke: colour, "stroke-linecap": "round",
    "stroke-width": `${o.weight ?? 2}` });
  const dots = pts.map(([x, y]) => el("circle", { r: "4", fill: colour,
    cx: `${rtl ? GUTTER - x : x}`, cy: `${y}` }));
  const head = el("circle", { r: "6", fill: colour, cx: "0", cy: "0" });
  svg.append(path, ...dots, head);
  host.prepend(svg);
  const beam = mountBeam(path as unknown as SVGGeometryElement, env,
    { marker: head, rtl });
  return { ...beam, dispose() {
    beam.dispose();
    svg.remove();
    host.style.paddingInlineStart = had;
    host.style.position = position;
  } };
}
