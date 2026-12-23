// More on request: bottom-sheet (details that rise and can be pulled
// down), peek-card (a picture that follows a link) and card-expand (a
// card that grows into the reading view).
import { all, clamp, craft, drag, el, fly, own, FACE } from "./kit";
import { closer } from "./nav";

const SHEET = "dialog.mfc-sheet{position:fixed;inset-block:auto 0;"
  + "margin:0 auto;inline-size:min(720px,100%);max-block-size:86vh;"
  + "border-radius:28px 28px 0 0;overflow:auto;scrollbar-width:thin;"
  + `${FACE}}`
  + "dialog.mfc-sheet[open]{animation:mfc-rise .6s var(--spring)}"
  + "@keyframes mfc-rise{from{transform:translateY(100%)}}"
  + ".mfc-grip{display:block;inline-size:100%;block-size:36px;border:0;"
  + "touch-action:none;cursor:grab;background:none}"
  + ".mfc-grip::after{content:'';display:block;margin:auto;inline-size:44px;"
  + "block-size:4px;border-radius:2px;background:currentColor;opacity:.3}"
  + ".mfc-sheet>div{padding:0 clamp(20px,5vw,40px) 32px}";

export const bottomSheet = craft("bottom-sheet", SHEET, (c) => {
  const body = c.host.querySelector<HTMLElement>("[data-sheet]")!;
  const open = el("button", { type: "button", "aria-haspopup": "dialog" },
    c.word("label"));
  const d = c.dialog("mfc-sheet");
  d.setAttribute("aria-label", c.word("label"));
  const grip = el("div", { class: "mfc-grip", "aria-hidden": "true" });
  const hold = el("div", {}, closer(c, d));
  const home = document.createComment("sheet");
  body.before(home, open);
  hold.prepend(body);
  d.append(grip, hold);
  c.done(() => { home.replaceWith(body); open.remove(); });
  c.on(open, "click", () => d.showModal());
  drag(c, grip, (_, dy) => { d.style.translate = `0 ${Math.max(0, dy)}px`; },
    (_, dy) => { d.style.translate = ""; if (dy > 110) d.close(); });
});

const PEEK = "[data-mfc=peek-card] ul{list-style:none;padding:0;margin:0}"
  + "[data-mfc=peek-card] li{border-block-end:.5px solid var(--line)}"
  + "[data-mfc=peek-card] a{display:flex;align-items:center;gap:20px;"
  + "justify-content:space-between;color:inherit;text-decoration:none;"
  + "font-size:clamp(22px,4.4vw,44px);font-weight:600;padding-block:18px;"
  + "transition:padding .4s var(--spring),opacity .3s}"
  + "[data-mfc=peek-card] ul:hover a:not(:hover){opacity:.45}"
  + "[data-mfc=peek-card] a:is(:hover,:focus-visible){padding-inline-start:"
  + "18px}"
  + "[data-mfc=peek-card] a img{inline-size:72px;block-size:56px;"
  + "object-fit:cover;border-radius:10px}"
  + "@media (hover:hover) and (min-width:720px){"
  + "[data-mfc=peek-card] a img{display:none}}"
  + ".mfc-peek{position:fixed;left:0;top:0;inline-size:260px;"
  + "block-size:320px;border-radius:18px;overflow:hidden;"
  + "pointer-events:none;opacity:0;z-index:30;transition:opacity .3s,"
  + "transform .5s var(--spring)}"
  + ".mfc-peek img{inline-size:100%;block-size:100%;object-fit:cover}";

export const peekCard = craft("peek-card", PEEK, (c) => {
  const card = el("div", { class: "mfc-peek", "aria-hidden": "true" });
  c.host.append(card);
  c.done(() => card.remove());
  let last = 0;
  const show = (a: HTMLElement, x: number, y: number): void => {
    const img = a.querySelector("img");
    if (!img || !matchMedia("(hover:hover) and (min-width:720px)").matches) {
      return;
    }
    if (card.dataset.of !== img.src) {
      card.dataset.of = img.src;
      card.replaceChildren(img.cloneNode() as Node);
      card.firstElementChild!.setAttribute("style", "display:block");
    }
    const lean = c.still ? 0 : clamp((x - last) * 1.1, -18, 18);
    last = x;
    card.style.opacity = "1";
    card.style.transform = `translate(${clamp(x + 28, 8, innerWidth - 270)}px,`
      + `${clamp(y - 160, 8, innerHeight - 330)}px) perspective(700px) `
      + `rotateY(${lean}deg) rotate(${lean / 5}deg)`;
  };
  for (const a of all(c.host, "a")) {
    c.on(a, "pointermove", (e) => show(a, e.clientX, e.clientY));
    c.on(a, "focus", () => { const r = a.getBoundingClientRect();
      show(a, c.rtl ? r.left + 20 : r.right - 300, r.top + 40); });
    for (const t of ["pointerleave", "blur"]) {
      c.on(a, t, () => { card.style.opacity = "0"; });
    }
  }
});

const GROW = "[data-mfc=card-expand]{display:grid;gap:16px;"
  + "grid-template-columns:repeat(3,minmax(0,1fr))}"
  + "@media (max-width:900px){[data-mfc=card-expand]{"
  + "grid-template-columns:repeat(2,minmax(0,1fr))}}"
  + "[data-mfc=card-expand]>article{margin:0;padding:28px;border-radius:22px;"
  + `${FACE};transition:translate .4s var(--spring)}`
  + "[data-mfc=card-expand]>article:hover{translate:0 -6px}"
  + "[data-mfc=card-expand]>article:first-child{grid-row:span 2}"
  + "[data-mfc=card-expand]>article:first-child{display:flex;"
  + "flex-direction:column;justify-content:flex-end;"
  + "align-items:flex-start}"
  + "[data-mfc=card-expand]>article:first-child h3{font-size:clamp(30px,"
  + "4.4vw,54px)}"
  + "@media (max-width:640px){[data-mfc=card-expand]{grid-template-columns:"
  + "1fr}[data-mfc=card-expand]>article:first-child{grid-row:auto}}"
  + "[data-mfc=card-expand] h3{font-size:clamp(22px,3vw,32px);margin-block:"
  + "0 8px}"
  + "dialog.mfc-grown{inline-size:min(760px,94vw);max-block-size:88vh;"
  + `border-radius:28px;overflow:auto;${FACE}}`
  + "dialog.mfc-grown>div{padding:clamp(24px,6vw,56px)}"
  + "dialog.mfc-grown h3{font-size:clamp(28px,5vw,48px);margin-block:8px}";

export const cardExpand = craft("card-expand", GROW, (c) => {
  const d = c.dialog("mfc-grown");
  let back: (() => void) | null = null;
  const shut = (): void => { back?.(); back = null; };
  c.on(d, "close", shut);
  c.done(shut);
  for (const card of own(c.host).filter((n) => n !== d)) {
    const more = card.querySelector<HTMLElement>("[data-more]");
    if (!more) continue;
    const title = card.querySelector("h3")!.textContent!;
    const open = el("button", { type: "button", "aria-haspopup": "dialog" },
      c.word("label"));
    more.hidden = true;
    card.append(open);
    c.done(() => { open.remove(); more.hidden = false; });
    c.on(open, "click", () => {
      const from = card.getBoundingClientRect();
      const words = el("div", {}, closer(c, d));
      words.append(...[...card.children].filter((n) => n !== open
        && n !== more).map((n) => n.cloneNode(true)));
      const full = more.cloneNode(true) as HTMLElement;
      full.hidden = false;
      words.append(full);
      d.replaceChildren(words);
      d.setAttribute("aria-label", title);
      d.showModal();
      fly(c, d, from);
    });
  }
});
