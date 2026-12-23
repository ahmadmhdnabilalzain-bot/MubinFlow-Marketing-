// The order's own pictures: finish-picker (swatches that turn the piece
// over to another finish) and coverflow-stage (pictures on a lit arc).
import { clientLine } from "../../../../org/client-arabic/lines";
import { all, clamp, craft, drag, el, own, type Craft, FACE } from "./kit";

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

const FINISH = "[data-mfc=finish-picker]{text-align:center;"
  + "perspective:1400px}"
  + ".mfc-shown-piece{display:grid;justify-items:center;margin:auto;"
  + "max-inline-size:620px;padding:24px 24px 30px;border-radius:28px;"
  + `${FACE};transform-style:preserve-3d}`
  + ".mfc-shown-piece>figure{grid-area:1/1;margin:0;inline-size:100%}"
  + ".mfc-shown-piece img{inline-size:100%;max-block-size:56vh;"
  + "object-fit:cover;border-radius:18px;display:block;margin:auto}"
  + ".mfc-shown-piece figcaption{font-size:clamp(20px,3vw,32px);"
  + "font-weight:700;padding-block-start:14px}"
  + ".mfc-shown-piece>[hidden]{display:none}"
  + ".mfc-swatches{display:flex;flex-wrap:wrap;justify-content:center;"
  + "gap:14px;padding-block-start:18px}"
  + "[data-mfc=finish-picker] .mfc-swatches>button{inline-size:52px;"
  + "block-size:52px;padding:0;border-radius:50%;background:radial-gradient("
  + "circle at 34% 28%,color-mix(in srgb,#f4f6f8 70%,var(--c)),var(--c) 46%,"
  + "color-mix(in srgb,#10131a 45%,var(--c)));border:.5px solid var(--line);"
  + "outline-offset:4px}"
  + "[data-mfc=finish-picker] .mfc-swatches>button[aria-checked=true]{"
  + "outline:1.5px solid currentColor}";

export const finishPicker = craft("finish-picker", FINISH, (c) => {
  const items = own(c.host).filter((n) => n.tagName === "FIGURE");
  const piece = el("div", { class: "mfc-shown-piece", "aria-live":
    "polite" }, ...items);
  const row = el("div", { class: "mfc-swatches", role: "radiogroup",
    "aria-label": c.word("label") });
  let at = 0, turn: Animation | null = null;
  const dots = items.map((f) => {
    const b = el("button", { type: "button", role: "radio",
      "aria-label": f.querySelector("figcaption")!.textContent!.trim() });
    b.style.setProperty("--c", f.dataset.swatch!);
    row.append(b);
    return b;
  });
  const set = (): void => {
    items.forEach((f, i) => { f.hidden = i !== at; });
    dots.forEach((d, i) => { d.setAttribute("aria-checked", String(i === at));
      d.tabIndex = i === at ? 0 : -1; });
  };
  const pick = (n: number): void => {
    if (n === at) return;
    const side = Math.sign(n - at) * c.dir;
    at = n;
    turn?.cancel();
    if (c.still) return set();
    // the card turns edge on, changes, and comes round with the new one
    turn = piece.animate([{ transform: `rotateY(${side * 90}deg)` }],
      { duration: 240, easing: "cubic-bezier(.5,0,1,.6)" });
    turn.onfinish = () => { set(); piece.animate([{ transform:
      `rotateY(${-side * 90}deg)` }, { transform: "none" }],
    { duration: 520, easing: "cubic-bezier(.2,.9,.3,1)" }); };
  };
  dots.forEach((d, i) => c.on(d, "click", () => pick(i)));
  c.on(row, "keydown", (e) => {
    const by = e.key === "ArrowRight" ? c.dir
      : e.key === "ArrowLeft" ? -c.dir : 0;
    if (!by) return;
    pick((at + by + items.length) % items.length);
    dots[at]!.focus();
  });
  c.host.append(piece, row);
  c.done(() => { c.host.append(...items);
    items.forEach((f) => { f.hidden = false; }); piece.remove();
    row.remove(); });
  set();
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
