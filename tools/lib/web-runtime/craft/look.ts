// Looking closer: loupe-glass (a magnifying glass over a picture) and
// hotspot-picture (numbered points that open notes, in layers of depth).
import { all, clamp, craft, el, SPRING, FACE } from "./kit";

const LOUPE = "[data-mfc=loupe-glass] .mfc-lens-on{position:relative;"
  + "overflow:hidden;border-radius:20px;touch-action:none;cursor:crosshair}"
  + "[data-mfc=loupe-glass] img{display:block;inline-size:100%;"
  + "max-block-size:76vh;object-fit:cover}"
  + ".mfc-glass{position:absolute;inline-size:clamp(130px,26vw,240px);"
  + "aspect-ratio:1;border-radius:50%;background-repeat:no-repeat;"
  + "translate:-50% -50%;box-shadow:inset 0 2px 1px rgba(244,246,248,.8),"
  + "inset 0 -10px 24px color-mix(in srgb,#10131a 40%,transparent),0 0 0 "
  + "1px rgba(244,246,248,.6),0 0 0 7px color-mix(in srgb,#10131a 22%,"
  + "transparent);pointer-events:none}";

export const loupeGlass = craft("loupe-glass", LOUPE, (c) => {
  const img = c.host.querySelector("img")!;
  const box = el("div", { class: "mfc-lens-on", tabindex: "0",
    role: "application", "aria-label": img.alt });
  const glass = el("span", { class: "mfc-glass", "aria-hidden": "true" });
  img.replaceWith(box);
  box.append(img, glass);
  c.done(() => box.replaceWith(img));
  const zoom = Number(c.props.zoom ?? 2.4);
  let x = 0.62, y = 0.4;
  const lay = (): void => {
    const w = box.clientWidth, h = box.clientHeight;
    const r = glass.offsetWidth / 2;
    glass.style.left = `${x * w}px`;
    glass.style.top = `${y * h}px`;
    glass.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
    const s = Math.max(w / (img.naturalWidth || w),
      h / (img.naturalHeight || h));
    const bw = (img.naturalWidth || w) * s, bh = (img.naturalHeight || h) * s;
    glass.style.backgroundSize = `${bw * zoom}px ${bh * zoom}px`;
    const px = x * w + (bw - w) / 2, py = y * h + (bh - h) / 2;
    glass.style.backgroundPosition = `${r - px * zoom}px ${r - py * zoom}px`;
  };
  const to = (e: PointerEvent): void => {
    const at = box.getBoundingClientRect();
    x = clamp((e.clientX - at.left) / at.width, 0, 1);
    y = clamp((e.clientY - at.top) / at.height, 0, 1);
    lay();
  };
  c.on(box, "pointermove", to);
  c.on(box, "pointerdown", to);
  c.on(box, "keydown", (e) => {
    const dx = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const dy = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!dx && !dy) return;
    e.preventDefault();
    x = clamp(x + dx * 0.05, 0, 1); y = clamp(y + dy * 0.05, 0, 1); lay();
  });
  c.on(img, "load", lay);
  const size = new ResizeObserver(lay);
  size.observe(box);
  c.done(() => size.disconnect());
});

const SPOTS = "[data-mfc=hotspot-picture] figure{margin:0;perspective:900px}"
  + ".mfc-plate{position:relative;transform-style:preserve-3d;"
  + `transition:transform .5s ${SPRING}}`
  + ".mfc-plate>img{display:block;inline-size:100%;max-block-size:74vh;"
  + "object-fit:cover;border-radius:20px}"
  + "[data-mfc=hotspot-picture] .mfc-dot{position:absolute!important;"
  + "translate:-50% "
  + "-50%;transform:translateZ(46px);z-index:2;padding:0;inline-size:44px;"
  + "border-radius:50%;background:var(--face);font-weight:700;"
  + "box-shadow:0 0 0 7px color-mix(in srgb,var(--face) 35%,transparent)}"
  + "[data-mfc=hotspot-picture] .mfc-dot[aria-expanded=true]{"
  + "background:currentColor}"
  + ".mfc-dot[aria-expanded=true]>span{color:var(--face)}"
  + `.mfc-note{margin-block-start:14px;padding:22px 26px;border-radius:18px;${
    FACE};min-block-size:96px}.mfc-note h3{margin:0 0 6px}`;

export const hotspotPicture = craft("hotspot-picture", SPOTS, (c) => {
  const fig = c.host.querySelector("figure")!;
  const img = fig.querySelector("img")!;
  const list = c.host.querySelector("ol")!;
  const items = all(list, ":scope>li");
  const plate = el("div", { class: "mfc-plate" });
  const note = el("div", { class: "mfc-note", "aria-live": "polite" });
  img.replaceWith(plate);
  plate.append(img);
  const dots = items.map((li, i) => {
    const b = el("button", { type: "button", class: "mfc-dot",
      "aria-label": li.querySelector("h3")!.textContent! }, el("span", {},
      (i + 1).toLocaleString(c.lang === "ar" ? "ar-AE" : "en")));
    b.style.left = `${clamp(Number(li.dataset.x), 4, 96)}%`;
    b.style.top = `${clamp(Number(li.dataset.y), 4, 96)}%`;
    plate.append(b);
    return b;
  });
  const pick = (n: number): void => {
    dots.forEach((d, i) => d.setAttribute("aria-expanded", String(i === n)));
    note.replaceChildren(...[...items[n]!.childNodes].map((x) =>
      x.cloneNode(true)));
    if (!c.still) note.animate([{ opacity: 0, transform:
      "perspective(700px) rotateX(-35deg)" }, {}],
    { duration: 500, easing: SPRING });
  };
  dots.forEach((d, i) => c.on(d, "click", () => pick(i)));
  list.hidden = true;
  c.host.append(note);
  c.done(() => { plate.replaceWith(img); note.remove(); list.hidden = false; });
  if (!c.still) {
    c.on(plate, "pointermove", (e) => {
      const r = fig.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      plate.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 6}deg)`;
    });
    c.on(plate, "pointerleave", () => { plate.style.transform = ""; });
  }
  pick(0);
});
