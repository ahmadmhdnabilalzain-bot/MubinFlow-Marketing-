// Browser entry for the beam lab page: builds the path from where the
// timeline's milestone dots really sit, then mounts the beam on it.
import { detectEnv } from "../../capabilities";
import { mountBeam, pathThrough, type Point } from "./index";

const q = new URLSearchParams(location.search);
const force = q.get("force") as "native" | "motion" | null;
const rtl = q.get("dir") === "rtl";
document.documentElement.dir = rtl ? "rtl" : "ltr";
document.documentElement.lang = rtl ? "ar" : "en";
const $ = (id: string) => document.getElementById(id)!;

function build(): void {
  const tl = $("tl");
  const svg = tl.querySelector("svg")!;
  const w = tl.clientWidth, h = tl.clientHeight;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  const box = tl.getBoundingClientRect();
  // Written the left-to-right way; the beam mirrors it for a rtl page.
  const pts: Point[] = [...tl.querySelectorAll(".dot")].map((d) => {
    const r = d.getBoundingClientRect();
    const x = r.left - box.left + r.width / 2;
    return [rtl ? w - x : x, r.top - box.top + r.height / 2];
  });
  const path = svg.querySelector("path")!;
  path.setAttribute("d", pathThrough(pts, w, false));
  const beam = mountBeam(path, detectEnv(), {
    marker: svg.querySelector("circle")!, rtl,
    ...(force ? { force } : {}),
  });
  (window as never as { __beam: object }).__beam = { beam, path };
}
if (document.readyState === "complete") build();
else addEventListener("load", build);
