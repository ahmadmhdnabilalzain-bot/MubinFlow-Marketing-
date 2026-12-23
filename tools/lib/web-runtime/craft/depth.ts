// Depth that explains: iso-stack (layers as isometric slabs that part)
// and depth-timeline (milestones that come forward as the page moves).
import { all, clamp, craft, el, onScroll, seen, FACE, SPRING }
  from "./kit";

const ISO = "[data-mfc=iso-stack]{display:grid;gap:24px;align-items:center;"
  + "grid-template-columns:minmax(0,1fr) minmax(0,1fr)}"
  + "@media (max-width:720px){[data-mfc=iso-stack]{grid-template-columns:"
  + "1fr}}"
  + ".mfc-iso{block-size:clamp(340px,44vw,460px);position:relative;"
  + "perspective:2000px}"
  + ".mfc-slab{position:absolute;inset:0;margin:auto;inline-size:52%;"
  + "aspect-ratio:1;border-radius:18px;transform-style:preserve-3d;"
  + `${FACE};border:.5px solid var(--line);transition:transform .9s ${
    SPRING},filter .4s;cursor:pointer}`
  + ".mfc-slab::before,.mfc-slab::after{content:'';position:absolute;"
  + "background:color-mix(in srgb,currentColor 26%,var(--face))}"
  + ".mfc-slab::before{inset-inline:9px;top:100%;height:18px;"
  + "transform-origin:top;transform:rotateX(-90deg)}"
  + ".mfc-slab::after{inset-block:9px;left:100%;width:18px;"
  + "transform-origin:left;transform:rotateY(90deg)}"
  + ".mfc-slab b{position:absolute;inset:auto 14px 14px auto;font-size:42px;"
  + "opacity:.55}"
  + ".mfc-slab[data-on]{background:currentColor}"
  + ".mfc-slab[data-on] b{color:var(--face);opacity:1}"
  + "[data-mfc=iso-stack] ol{list-style:none;padding:0;margin:0}"
  + "[data-mfc=iso-stack] li{border-block-end:.5px solid var(--line)}"
  + "[data-mfc=iso-stack] li>button{display:block;inline-size:100%;"
  + "text-align:start;border:0;background:none;border-radius:8px;"
  + "padding:14px 4px;font-size:clamp(18px,2.6vw,26px);font-weight:700}"
  + "[data-mfc=iso-stack] li>button[aria-expanded=false]{opacity:.55}"
  + "[data-mfc=iso-stack] li>p{margin:0 4px 16px}";

export const isoStack = craft("iso-stack", ISO, (c) => {
  const list = c.host.querySelector("ol")!;
  const items = all(list, ":scope>li");
  const stack = el("div", { class: "mfc-iso", "aria-hidden": "true" });
  const slabs = items.map((_, i) => el("div", { class: "mfc-slab" },
    el("b", {}, (i + 1).toLocaleString(c.lang === "ar" ? "ar-AE" : "en"))));
  stack.append(...slabs);
  let at = 0, open = c.still;
  const lay = (): void => slabs.forEach((s, i) => {
    const lift = (slabs.length - 1) / 2 - i;
    const gap = open ? Math.min(64, 240 / slabs.length) : 20;
    s.style.transform = `translateY(${-lift * gap - (i === at ? 14 : 0)}px) `
      + `rotateX(58deg) rotateZ(${c.dir * 45}deg)`;
    s.style.zIndex = String(slabs.length - i);
    s.toggleAttribute("data-on", i === at);
  });
  const pick = (n: number): void => {
    at = n; open = true; lay();
    items.forEach((li, i) => {
      li.querySelector("button")!.setAttribute("aria-expanded",
        String(i === n));
      li.querySelector("p")!.hidden = i !== n;
    });
  };
  items.forEach((li, i) => {
    const h = li.querySelector("h3")!;
    const b = el("button", { type: "button" }, h.textContent!);
    h.replaceWith(b);
    c.done(() => { b.replaceWith(h); li.querySelector("p")!.hidden = false; });
    c.on(b, "click", () => pick(i));
    c.on(slabs[i]!, "click", () => pick(i));
  });
  c.host.prepend(stack);
  c.done(() => stack.remove());
  pick(0); open = c.still; lay();
  seen(c, stack, () => { open = true; lay(); });
});

const LINE = "[data-mfc=depth-timeline] ol{list-style:none;margin:0;"
  + "padding:0;padding-inline-start:36px;position:relative;"
  + "perspective:1000px}"
  + ".mfc-rail{position:absolute;inset-block:0;inset-inline-start:8px;"
  + "inline-size:2px;background:var(--line)}"
  + ".mfc-rail>i{position:absolute;inset:0;background:currentColor;"
  + "transform-origin:top;scale:1 0}"
  + "[data-mfc=depth-timeline] li{position:relative;margin-block-end:28px;"
  + `padding:24px;border-radius:20px;${FACE};`
  + "transform-origin:0 50%}"
  + "[dir=rtl] [data-mfc=depth-timeline] li{transform-origin:100% 50%}"
  + "[data-mfc=depth-timeline] li::before{content:'';position:absolute;"
  + "inset-inline-start:-33px;inset-block-start:30px;inline-size:10px;"
  + "block-size:10px;border-radius:50%;background:currentColor}"
  + "[data-mfc=depth-timeline] time{font-size:clamp(28px,5vw,52px);"
  + "font-weight:700;display:block;font-variant-numeric:tabular-nums}"
  + "[data-mfc=depth-timeline] h3{margin:4px 0}";

export const depthTimeline = craft("depth-timeline", LINE, (c) => {
  const list = c.host.querySelector("ol")!;
  const items = all(list, ":scope>li");
  const fill = el("i");
  const rail = el("span", { class: "mfc-rail", "aria-hidden": "true" }, fill);
  list.prepend(rail);
  c.done(() => { rail.remove();
    items.forEach((li) => { li.removeAttribute("style");
      li.removeAttribute("tabindex"); }); });
  // a keyboard steps from date to date; the page scrolls each into view
  items.forEach((li) => { li.tabIndex = 0;
    c.on(li, "focus", () => li.scrollIntoView({ block: "center" })); });
  if (c.still) { fill.style.scale = "1 1"; return; }
  onScroll(c, () => {
    const box = list.getBoundingClientRect();
    const line = innerHeight * 0.72;
    fill.style.scale = `1 ${clamp((line - box.top) / box.height, 0, 1)}`;
    for (const li of items) {
      const top = li.parentElement!.getBoundingClientRect().top
        + li.offsetTop;
      const k = clamp((innerHeight - top) / (innerHeight * 0.4), 0, 1);
      li.style.transform = `translateZ(${(k - 1) * 260}px) `
        + `rotateY(${c.dir * (1 - k) * 26}deg)`;
      li.style.opacity = String(0.2 + 0.8 * k);
    }
  });
});
