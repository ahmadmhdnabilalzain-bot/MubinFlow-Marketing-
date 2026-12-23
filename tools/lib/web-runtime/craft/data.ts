// Figures with body, from the page's own numbers only: column-towers (a
// table stood up as solid columns) and ring-share (a tilted ring whose
// arcs draw round).
import { all, craft, el, seen, SPRING } from "./kit";

const AR = "٠١٢٣٤٥٦٧٨٩";
export const value = (s: string): number => Number((/\d+(\.\d+)?/.exec(
  s.replace(/[٠-٩]/g, (d) => String(AR.indexOf(d))).replace(/[,٬]/g, "")
    .replace("٫", ".")) ?? ["0"])[0]);

const TOWERS = "[data-mfc=column-towers] table{inline-size:100%;"
  + "border-collapse:collapse;font-variant-numeric:tabular-nums}"
  + "[data-mfc=column-towers] :is(th,td){text-align:start;padding:8px 0;"
  + "border-block-end:.5px solid var(--line)}"
  + "[data-mfc=column-towers] caption{text-align:start;font-weight:700;"
  + "font-size:clamp(20px,3vw,30px)}"
  + ".mfc-towers{display:flex;align-items:flex-end;gap:clamp(14px,4vw,44px);"
  + "block-size:clamp(240px,34vw,360px);padding:30px 24px 0 24px;"
  + "margin-block-end:18px;border-block-end:1px solid var(--line)}"
  + ".mfc-tower{flex:1;position:relative;block-size:var(--h);"
  + "transform-origin:bottom;background:linear-gradient(180deg,"
  + "color-mix(in srgb,currentColor 78%,var(--face)),color-mix(in srgb,"
  + "currentColor 92%,var(--face)) 45%,currentColor);"
  + `transition:scale 1.1s ${SPRING};transition-delay:calc(var(--i)*90ms)}`
  + ".mfc-tower::before{content:'';position:absolute;inset-inline:0;"
  + "bottom:100%;block-size:14px;background:color-mix(in srgb,currentColor "
  + "45%,var(--face));transform-origin:bottom;transform:skewX(-45deg);"
  + "translate:7px}"
  + ".mfc-tower::after{content:'';position:absolute;top:-7px;left:100%;"
  + "inline-size:14px;block-size:100%;background:currentColor;"
  + "transform:skewY(-45deg)}"
  + ".mfc-tower b{position:absolute;inset-inline:0;bottom:calc(100% + 18px);"
  + "text-align:center;font-size:clamp(14px,2.4vw,24px)}"
  + ".mfc-towers[data-flat] .mfc-tower{scale:1 0}";

export const columnTowers = craft("column-towers", TOWERS, (c) => {
  const table = c.host.querySelector("table")!;
  const rows = all(table, "tbody tr") as HTMLTableRowElement[];
  const nums = rows.map((r) => value(r.cells[1]!.textContent!));
  const top = Math.max(...nums, 1);
  const stage = el("div", { class: "mfc-towers", "aria-hidden": "true" });
  rows.forEach((r, i) => {
    const t = el("div", { class: "mfc-tower" },
      el("b", {}, r.cells[1]!.textContent!.trim()));
    t.style.setProperty("--h", `${Math.max(3, nums[i]! / top * 84)}%`);
    t.style.setProperty("--i", String(i));
    stage.append(t);
    const dim = (on: boolean) => (): void => {
      all(stage, ".mfc-tower").forEach((o) => {
        o.style.opacity = on && o !== t ? "0.3" : ""; });
    };
    c.on(r, "pointerenter", dim(true));
    c.on(r, "pointerleave", dim(false));
    r.tabIndex = 0;
    c.on(r, "focus", dim(true));
    c.on(r, "blur", dim(false));
    c.done(() => r.removeAttribute("tabindex"));
  });
  table.before(stage);
  c.done(() => stage.remove());
  if (!c.still) {
    stage.toggleAttribute("data-flat", true);
    seen(c, stage, () => stage.removeAttribute("data-flat"));
  }
});

const RING = "[data-mfc=ring-share]{overflow:clip;display:grid;gap:24px;"
  + "align-items:center;"
  + "grid-template-columns:minmax(0,1fr) minmax(0,1fr)}"
  + "@media (max-width:720px){[data-mfc=ring-share]{grid-template-columns:"
  + "1fr}}"
  + ".mfc-disc{inline-size:min(420px,100%);margin:auto;aspect-ratio:1;"
  + "transform-style:preserve-3d;transform:perspective(1400px) "
  + `rotateX(52deg);transition:transform .9s ${SPRING};display:grid}`
  + ".mfc-disc svg{grid-area:1/1;fill:none;stroke:currentColor;"
  + "overflow:visible}"
  + ".mfc-disc circle{stroke-width:15;transition:stroke-dasharray 1.2s "
  + `${SPRING},stroke-width .3s,opacity .3s}`
  + ".mfc-disc[data-flat] circle{stroke-dasharray:0 100!important}"
  + "[data-mfc=ring-share] ul{list-style:none;padding:0;margin:0}"
  + "[data-mfc=ring-share] li{display:flex;gap:14px;align-items:center;"
  + "padding:12px 8px;border-block-end:.5px solid var(--line);"
  + "font-weight:600;border-radius:8px}"
  + "[data-mfc=ring-share] li>i{inline-size:14px;block-size:14px;"
  + "border-radius:4px;background:currentColor}";

const SVG = "http://www.w3.org/2000/svg";

export const ringShare = craft("ring-share", RING, (c) => {
  const list = c.host.querySelector("ul")!;
  const items = all(list, ":scope>li");
  const nums = items.map((li) => Number(li.dataset.value) || 0);
  const sum = nums.reduce((a, b) => a + b, 0) || 1;
  const disc = el("div", { class: "mfc-disc", "aria-hidden": "true" });
  const tone = (i: number): string =>
    String(1 - (i / Math.max(1, items.length)) * 0.78);
  // the lower copies give the ring its thickness
  const arcs = [0, 1, 2, 3, 4].map((layer) => {
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.style.transform = `translateZ(${(layer - 4) * 5}px)`;
    if (layer < 4) svg.style.filter = "brightness(.62)";
    let from = 25;
    const made = nums.map((n, i) => {
      const a = document.createElementNS(SVG, "circle");
      const part = n / sum * 100;
      for (const [k, v] of [["cx", 50], ["cy", 50], ["r", 40],
        ["pathLength", 100]] as const) a.setAttribute(k, String(v));
      a.style.strokeDasharray = `${Math.max(0.5, part - 0.7)} ${
        100 - Math.max(0.5, part - 0.7)}`;
      a.style.strokeDashoffset = String(from);
      a.style.opacity = tone(i);
      from -= part;
      svg.append(a);
      return a;
    });
    disc.append(svg);
    return made;
  });
  const lift = (n: number): void => arcs.forEach((layer) =>
    layer.forEach((a, i) => { a.style.strokeWidth = i === n ? "21" : ""; }));
  items.forEach((li, i) => {
    const key = el("i", { "aria-hidden": "true" });
    key.style.opacity = tone(i);
    li.prepend(key);
    li.tabIndex = 0;
    for (const t of ["pointerenter", "focus", "click"]) {
      c.on(li, t, () => lift(i));
    }
    for (const t of ["pointerleave", "blur"]) c.on(li, t, () => lift(-1));
    c.done(() => { key.remove(); li.removeAttribute("tabindex"); });
  });
  c.host.prepend(disc);
  c.done(() => disc.remove());
  if (!c.still) {
    disc.toggleAttribute("data-flat", true);
    seen(c, disc, () => disc.removeAttribute("data-flat"));
  }
});
