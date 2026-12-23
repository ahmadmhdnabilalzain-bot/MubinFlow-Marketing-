// Places and objects: depth-window (a view behind an arched opening),
// floor-index (a building's floors with a lift that rides to one) and
// spin-viewer (a product turned by hand through its own frames).
import { all, clamp, craft, drag, el, onScroll, own, FACE, SPRING }
  from "./kit";

const WINDOW = "[data-mfc=depth-window] figure{margin:0;display:grid;"
  + "grid-template-columns:repeat(12,1fr);align-items:end;perspective:"
  + "1100px}"
  + ".mfc-arch{grid-area:1/1/2/7;overflow:hidden;border-radius:999px 999px "
  + "24px 24px;block-size:clamp(380px,60vw,680px);position:relative;"
  + "box-shadow:inset 0 0 0 1px var(--line)}"
  + ".mfc-arch>img{position:absolute;inset:-8%;inline-size:116%;"
  + "block-size:116%;max-inline-size:none;object-fit:cover}"
  + ".mfc-arch::after{content:'';position:absolute;inset:0;border-radius:"
  + "inherit;box-shadow:inset 0 18px 40px color-mix(in srgb,#10131a 34%,"
  + "transparent),inset 0 0 0 10px color-mix(in srgb,var(--face) 55%,"
  + "transparent)}"
  + "[data-mfc=depth-window] figcaption{grid-area:1/6/2/13;z-index:1;"
  + `margin-block-end:40px;padding:clamp(20px,3vw,40px);border-radius:24px;${
    FACE};transition:transform .4s ${SPRING}}`
  + "[data-mfc=depth-window] h3{font-size:clamp(28px,4.4vw,56px);margin:0 0 "
  + "10px;line-height:1.15}"
  + "@media (max-width:720px){.mfc-arch{grid-area:1/1/2/13}"
  + "[data-mfc=depth-window] figcaption{grid-area:2/2/3/12;margin-block:"
  + "-48px 0}}";

export const depthWindow = craft("depth-window", WINDOW, (c) => {
  const img = c.host.querySelector("img")!;
  const words = c.host.querySelector<HTMLElement>("figcaption")!;
  const arch = el("div", { class: "mfc-arch" });
  img.replaceWith(arch);
  arch.append(img);
  c.done(() => { arch.replaceWith(img); img.removeAttribute("style");
    words.removeAttribute("style"); });
  if (c.still) return;
  let px = 0, py = 0, sy = 0;
  const lay = (): void => {
    img.style.transform = `translate(${-px * 5}%,${-py * 3 + sy * 6}%)`;
    words.style.transform = `translate3d(${px * 16}px,${-sy * 34}px,30px)`;
  };
  onScroll(c, () => {
    const r = c.host.getBoundingClientRect();
    sy = clamp((innerHeight / 2 - r.top - r.height / 2) / innerHeight, -1, 1);
    lay();
  });
  // the keys look round the opening as the pointer does
  arch.tabIndex = 0;
  arch.setAttribute("aria-label", img.alt);
  arch.setAttribute("role", "group");
  c.on(arch, "keydown", (e) => {
    const dx = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dx) return;
    px = clamp(px + dx * 0.2, -0.5, 0.5);
    lay();
  });
  c.on(c.host, "pointermove", (e) => {
    const r = c.host.getBoundingClientRect();
    px = (e.clientX - r.left) / r.width - 0.5;
    py = (e.clientY - r.top) / r.height - 0.5;
    lay();
  });
});

const FLOORS = "[data-mfc=floor-index]{display:grid;gap:24px;align-items:"
  + "center;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}"
  + "@media (max-width:720px){[data-mfc=floor-index]{grid-template-columns:"
  + "1fr}}"
  + ".mfc-tower-cut{position:relative;padding-inline-start:52px;"
  + `border-radius:20px 20px 6px 6px;padding-block:12px;${FACE}}`
  + ".mfc-shaft{position:absolute;inset-block:12px;inset-inline-start:14px;"
  + "inline-size:24px;border-radius:6px;background:var(--line)}"
  + ".mfc-car{position:absolute;inset-inline:3px;block-size:44px;"
  + "border-radius:4px;background:currentColor;top:0;"
  + `transition:translate .9s ${SPRING}}`
  + ".mfc-tower-cut>button{display:flex;gap:16px;align-items:center;"
  + "inline-size:100%;block-size:58px;border:0;border-radius:0;background:"
  + "none;border-block-end:1px solid var(--line);text-align:start;"
  + "font-size:clamp(16px,2.2vw,21px);font-weight:600;padding:0 14px}"
  + ".mfc-tower-cut>button>b{font-size:13px;opacity:.6;min-inline-size:2ch;"
  + "font-variant-numeric:tabular-nums}"
  + ".mfc-tower-cut>button[aria-pressed=true]{background:var(--line)}"
  + ".mfc-floor{min-block-size:150px}.mfc-floor h3{font-size:clamp(26px,"
  + "3.6vw,42px);margin:0 0 8px}";

export const floorIndex = craft("floor-index", FLOORS, (c) => {
  const list = c.host.querySelector("ol")!;
  const items = all(list, ":scope>li");
  const car = el("i", { class: "mfc-car" });
  const cut = el("div", { class: "mfc-tower-cut" },
    el("span", { class: "mfc-shaft", "aria-hidden": "true" }, car));
  const said = el("div", { class: "mfc-floor", "aria-live": "polite" });
  const keys = items.map((li) => el("button", { type: "button" },
    el("b", {}, li.dataset.floor!),
    el("span", {}, li.querySelector("h3")!.textContent!)));
  const pick = (n: number): void => {
    keys.forEach((k, i) => k.setAttribute("aria-pressed", String(i === n)));
    const k = keys[n]!;
    car.style.translate = `0 ${k.offsetTop - 12
      + (k.offsetHeight - 44) / 2}px`;
    said.replaceChildren(...[...items[n]!.childNodes].map((x) =>
      x.cloneNode(true)));
  };
  keys.forEach((k, i) => { cut.append(k); c.on(k, "click", () => pick(i)); });
  c.on(cut, "keydown", (e) => {
    const by = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    const now = keys.indexOf(e.target);
    if (!by || now < 0) return;
    e.preventDefault();
    const next = clamp(now + by, 0, keys.length - 1);
    keys[next]!.focus(); pick(next);
  });
  list.hidden = true;
  c.host.append(cut, said);
  c.done(() => { cut.remove(); said.remove(); list.hidden = false; });
  // the ground floor is the last in the list: the lift starts there
  pick(keys.length - 1);
});

const SPIN = ".mfc-turn{position:relative;display:grid;place-items:center;"
  + "touch-action:pan-y;cursor:ew-resize;border-radius:24px;padding:24px "
  + "24px 56px;background:radial-gradient(60% 55% at 50% 40%,color-mix(in "
  + "srgb,currentColor 4%,var(--face)),transparent),radial-gradient(45% 9% "
  + "at 50% 88%,color-mix(in srgb,currentColor 24%,transparent),transparent),"
  + "var(--face)}"
  + ".mfc-turn>img{grid-area:1/1;max-block-size:60vh;inline-size:auto;"
  + "object-fit:contain;border-radius:12px;opacity:0}"
  + ".mfc-turn>img[data-on]{opacity:1}"
  + ".mfc-turn>input{position:absolute!important;inset-block-end:4px;"
  + "inline-size:min("
  + "320px,80%);block-size:44px;accent-color:currentColor}";

export const spinViewer = craft("spin-viewer", SPIN, (c) => {
  const frames = own(c.host).filter((n) => n.tagName === "IMG");
  const box = el("div", { class: "mfc-turn" }, ...frames);
  const range = el("input", { type: "range", min: "0",
    max: String(frames.length - 1), value: "0",
    "aria-label": c.word("label") });
  let at = 0, from = 0;
  const show = (n: number): void => {
    at = ((n % frames.length) + frames.length) % frames.length;
    frames.forEach((f, i) => f.toggleAttribute("data-on", i === at));
    range.value = String(at);
  };
  box.append(range);
  c.host.append(box);
  c.done(() => { c.host.append(...frames);
    frames.forEach((f) => f.removeAttribute("data-on")); box.remove(); });
  c.on(range, "input", () => show(Number(range.value)));
  c.on(range, "pointerdown", (e) => e.stopPropagation());
  c.on(box, "pointerdown", () => { from = at; });
  drag(c, box, (dx) => show(from + Math.round(dx * c.dir / 36)), () => {});
  show(0);
});
