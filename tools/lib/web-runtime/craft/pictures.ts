// The order's own pictures: lightbox-flight (a picture flies out of its
// place to fill the screen) and coverflow-stage (pictures on a lit arc).
import { clientLine } from "../../../../org/client-arabic/lines";
import { all, clamp, craft, drag, el, fly, own, type Craft, FACE }
  from "./kit";
import { closer } from "./nav";

export function arrows(c: Craft, step: (by: number) => void): HTMLElement {
  const make = (by: number, sign: string, key: string) => {
    const b = el("button", { type: "button", "data-by": String(by),
      "aria-label": clientLine(`ui-words.${key}`)[c.lang] },
    el("span", { "aria-hidden": "true" }, sign));
    c.on(b, "click", () => step(by));
    return b;
  };
  return el("div", { class: "mfc-arrows" },
    make(-1, c.rtl ? "→" : "←", "previous"),
    make(1, c.rtl ? "←" : "→", "next"));
}
export const ARROWS = ".mfc-arrows{display:flex;gap:10px;"
  + "justify-content:center;padding-block:14px}";

const LIGHT = "[data-mfc=lightbox-flight]{display:grid;gap:10px;"
  + "grid-template-columns:repeat(6,1fr);grid-auto-rows:clamp(90px,14vw,"
  + "200px);grid-auto-flow:dense}"
  + "[data-mfc=lightbox-flight]>figure{margin:0;grid-column:span 2;"
  + "overflow:hidden;border-radius:14px;cursor:zoom-in;position:relative}"
  + "[data-mfc=lightbox-flight]>figure:nth-child(4n+1){grid-column:span 4;"
  + "grid-row:span 2}"
  + "@media (max-width:640px){[data-mfc=lightbox-flight]>figure,"
  + "[data-mfc=lightbox-flight]>figure:nth-child(4n+1){grid-column:span 6}"
  + "[data-mfc=lightbox-flight]{grid-auto-rows:clamp(150px,44vw,240px)}}"
  + "[data-mfc=lightbox-flight]>figure>img{inline-size:100%;block-size:100%;"
  + "object-fit:cover;transition:scale .8s var(--spring)}"
  + "[data-mfc=lightbox-flight]>figure:hover>img{scale:1.06}"
  + "[data-mfc=lightbox-flight] figcaption{position:absolute;"
  + "inset-block-end:8px;inset-inline-start:8px;padding:4px 12px;"
  + "border-radius:999px;background:var(--face);font-size:14px}"
  + "[data-mfc=lightbox-flight] figure>button{position:absolute!important;"
  + "inset:0;"
  + "inline-size:100%;opacity:0;border-radius:14px}"
  + "[data-mfc=lightbox-flight] figure>button:focus-visible{opacity:1;"
  + "background:none}"
  + "dialog.mfc-light{inline-size:100vw;block-size:100dvh;background:"
  + "radial-gradient(70% 60% at 50% 30%,#2a2f3a,#0c0e13 75%);color:#f4f6f8}"
  + "dialog.mfc-light[open]{display:grid;grid-template-rows:auto 1fr auto;"
  + "justify-items:center;padding:14px;box-sizing:border-box;--line:"
  + "rgba(244,246,248,.2);--soft:rgba(244,246,248,.08)}"
  + ".mfc-light .mfc-x{justify-self:end;color:#f4f6f8}"
  + ".mfc-light figure{margin:0;display:grid;grid-template-rows:1fr auto;"
  + "min-block-size:0;justify-items:center;gap:10px}"
  + ".mfc-light figure img{max-block-size:100%;min-block-size:0;"
  + "object-fit:contain;border-radius:10px}"
  + ARROWS;

export const lightboxFlight = craft("lightbox-flight", LIGHT, (c) => {
  const items = own(c.host).filter((n) => n.tagName === "FIGURE");
  const d = c.dialog("mfc-light");
  d.style.color = "#f4f6f8";
  const stage = el("figure");
  let at = 0;
  const show = (n: number, from?: DOMRect): void => {
    at = (n + items.length) % items.length;
    const img = items[at]!.querySelector("img")!;
    const big = img.cloneNode() as HTMLImageElement;
    const cap = items[at]!.querySelector("figcaption");
    stage.replaceChildren(big,
      el("figcaption", {}, cap?.textContent ?? img.alt));
    d.setAttribute("aria-label", img.alt);
    if (from) fly(c, big, from);
    else if (!c.still) big.animate([{ opacity: 0, scale: "0.94" },
      { opacity: 1, scale: "1" }], { duration: 320 });
  };
  d.append(closer(c, d), stage, arrows(c, (by) => show(at + by)));
  items.forEach((f, i) => {
    const b = el("button", { type: "button", "aria-haspopup": "dialog",
      "aria-label": f.querySelector("img")!.alt });
    f.append(b);
    c.done(() => b.remove());
    c.on(b, "click", () => {
      d.showModal();
      show(i, f.getBoundingClientRect());
    });
  });
  c.on(d, "keydown", (e) => {
    const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (by) show(at + by * c.dir);
  });
  drag(c, stage, () => {}, (dx) => {
    if (Math.abs(dx) > 50) show(at - Math.sign(dx) * c.dir);
  });
});

const FLOW = "[data-mfc=coverflow-stage]{overflow:hidden;border-radius:24px;"
  + `padding-block:36px 8px;${FACE}}`
  + ".mfc-arc{display:grid;perspective:1100px;transform-style:preserve-3d;"
  + "touch-action:pan-y;cursor:grab;padding-block-end:64px}"
  + ".mfc-arc>figure{grid-area:1/1;justify-self:center;margin:0;"
  + "inline-size:clamp(200px,38%,420px);transition:transform .7s "
  + "var(--spring),filter .5s,opacity .5s;-webkit-box-reflect:below 6px "
  + "linear-gradient(transparent 72%,rgba(0,0,0,.22))}"
  + ".mfc-arc img{inline-size:100%;aspect-ratio:4/5;object-fit:cover;"
  + "border-radius:16px;display:block}"
  + ".mfc-arc figcaption{text-align:center;padding-block-start:10px;"
  + "font-weight:600;opacity:0;transition:opacity .4s}"
  + ".mfc-arc>[aria-current] figcaption{opacity:1}"
  + "@media (max-width:640px){.mfc-arc>figure{inline-size:66%}}" + ARROWS;

export const coverflowStage = craft("coverflow-stage", FLOW, (c) => {
  const items = own(c.host).filter((n) => n.tagName === "FIGURE");
  const arc = el("div", { class: "mfc-arc", tabindex: "0",
    role: "group", "aria-label": c.word("label") }, ...items);
  const tilt = Number(c.props.tilt ?? 48);
  let at = Math.floor((items.length - 1) / 2);
  const lay = (shift = 0): void => items.forEach((f, i) => {
    const k = i - at + shift;
    const side = clamp(k, -1, 1);
    f.style.transform = `translateX(${c.dir * (side * 52 + (k - side) * 24)}%)`
      + ` translateZ(${-Math.min(Math.abs(k), 3) * 190}px)`
      + ` rotateY(${-c.dir * side * tilt}deg)`;
    f.style.zIndex = String(50 - Math.round(Math.abs(k) * 2));
    f.style.filter = `brightness(${1 - Math.min(Math.abs(k), 3) * 0.14})`;
    f.style.opacity = Math.abs(k) > 3.2 ? "0" : "1";
    f.toggleAttribute("aria-current", Math.round(k) === 0);
  });
  const go = (to: number): void => {
    at = clamp(to, 0, items.length - 1); lay();
    for (const b of all(c.host, "[data-by]")) {
      (b as HTMLButtonElement).disabled = Number(b.dataset.by) < 0
        ? at === 0 : at === items.length - 1;
    }
  };
  c.host.append(arc, arrows(c, (by) => go(at + by)));
  c.done(() => { c.host.append(...items);
    items.forEach((f) => f.removeAttribute("style"));
    arc.remove(); c.host.querySelector(".mfc-arrows")?.remove(); });
  c.on(arc, "keydown", (e) => {
    const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (by) { e.preventDefault(); go(at + by * c.dir); }
  });
  drag(c, arc, (dx) => lay(dx * c.dir / 240), (dx) => {
    const by = Math.round(-dx * c.dir / 140);
    go(at + by);
  });
  items.forEach((f, i) => c.on(f, "click", () => go(i)));
  go(at);
});
