// Paper that moves: fold-panels (a folded leaflet that opens out) and
// page-book (leaves that turn on a spine).
import { craft, drag, el, own, seen, FACE, SPRING } from "./kit";
import { ARROWS, arrows } from "./pictures";

const FOLD = ".mfc-fold{display:grid;grid-template-columns:repeat(3,"
  + "minmax(0,1fr));perspective:1600px}"
  + ".mfc-fold>*{margin:0;padding:clamp(18px,3vw,36px);min-block-size:360px;"
  + `${FACE};transition:transform 1.1s ${SPRING},filter 1.1s;`
  + "transform-style:preserve-3d}"
  + ".mfc-fold>:first-child{transform-origin:100% 50%;border-radius:20px 0 0 "
  + "20px;transition-delay:.15s}"
  + ".mfc-fold>:last-child{transform-origin:0 50%;border-radius:0 20px 20px 0}"
  + "[dir=rtl] .mfc-fold>:first-child{transform-origin:0 50%;border-radius:"
  + "0 20px 20px 0}[dir=rtl] .mfc-fold>:last-child{transform-origin:100% 50%;"
  + "border-radius:20px 0 0 20px}"
  + ".mfc-fold[data-shut]>:first-child{transform:rotateY(var(--in));"
  + "filter:brightness(.7)}"
  + ".mfc-fold[data-shut]>:last-child{transform:rotateY(calc(var(--in)*-1));"
  + "filter:brightness(.8)}.mfc-fold{--in:68deg}[dir=rtl] .mfc-fold{--in:"
  + "-68deg}"
  + ".mfc-fold img{inline-size:100%;aspect-ratio:4/3;object-fit:cover;"
  + "border-radius:12px}.mfc-fold h3{font-size:clamp(22px,2.6vw,34px)}"
  + "@media (max-width:720px){.mfc-fold{grid-template-columns:1fr}"
  + ".mfc-fold>*{min-block-size:0;border-radius:20px!important;"
  + "transform-origin:50% 0!important;margin-block-end:4px}"
  + ".mfc-fold[data-shut]>*:not(:nth-child(2)){transform:rotateX(-80deg)}}"
  + "[data-mfc=fold-panels]>button{display:block;margin:14px auto 0}";

export const foldPanels = craft("fold-panels", FOLD, (c) => {
  const panels = own(c.host);
  const fold = el("div", { class: "mfc-fold" }, ...panels);
  const b = el("button", { type: "button", "aria-pressed": "true" },
    c.word("label"));
  const set = (open: boolean): void => {
    fold.toggleAttribute("data-shut", !open);
    b.setAttribute("aria-pressed", String(open));
  };
  c.host.append(fold, b);
  c.done(() => { c.host.append(...panels); fold.remove(); b.remove(); });
  c.on(b, "click", () => set(fold.hasAttribute("data-shut")));
  if (!c.still) { set(false); seen(c, fold, () => set(true), 0.5); }
});

const BOOK = ".mfc-book{display:grid;perspective:2200px;inline-size:min(960px,"
  + "100%);margin:auto;position:relative;touch-action:pan-y}"
  + ".mfc-book>*{grid-area:1/1;justify-self:end;inline-size:50%;margin:0;"
  + "box-sizing:border-box;padding:clamp(18px,3.4vw,44px);min-block-size:420px;"
  + `${FACE};transform-origin:0 50%;border-radius:4px 18px 18px 4px;`
  + `transition:transform .9s ${SPRING},filter .9s;backface-visibility:`
  + "hidden}"
  + "[dir=rtl] .mfc-book>*{transform-origin:100% 50%;border-radius:18px 4px "
  + "4px 18px}"
  + ".mfc-book>.mfc-read-page{justify-self:start;z-index:0;"
  + "transform:none;border-radius:18px 4px 4px 18px;transition:none}"
  + "[dir=rtl] .mfc-book>.mfc-read-page{border-radius:4px 18px 18px 4px}"
  + ".mfc-read-page>b{margin:auto;display:block;text-align:center;"
  + "font-size:clamp(24px,3.4vw,40px);padding-block-start:30%}"
  + ".mfc-book img{inline-size:100%;aspect-ratio:4/3;object-fit:cover;"
  + "border-radius:10px}.mfc-book h3{font-size:clamp(20px,2.8vw,34px)}"
  + "@media (max-width:720px){.mfc-book>*{inline-size:100%}.mfc-book::before"
  + ".mfc-book>.mfc-read-page{display:none}}" + ARROWS;

export const pageBook = craft("page-book", BOOK, (c) => {
  const pages = own(c.host);
  const book = el("div", { class: "mfc-book", tabindex: "0",
    role: "group", "aria-label": c.word("label"), "aria-live": "polite" },
  ...pages);
  // the page already read lies open on the other side of the spine
  const read = el("div", { class: "mfc-read-page", "aria-hidden": "true" });
  book.append(read);
  let at = 0, wait = 0;
  c.done(() => clearTimeout(wait));
  const rest = (): void => read.replaceChildren(...(at
    ? [...pages[at - 1]!.childNodes].map((n) => n.cloneNode(true))
    : [el("b", {}, c.word("label"))]));
  const lay = (): void => pages.forEach((p, i) => {
    const gone = i < at;
    p.style.transform = gone ? `rotateY(${c.dir * -180}deg)` : "";
    p.style.zIndex = String(gone ? i + 1 : pages.length - i);
    p.inert = i !== at;
  });
  const nav = (): void => [...c.host.querySelectorAll<HTMLButtonElement>(
    "[data-by]")].forEach((b) => { b.disabled = Number(b.dataset.by) < 0
    ? at === 0 : at === pages.length - 1; });
  const go = (by: number): void => {
    at = Math.min(pages.length - 1, Math.max(0, at + by));
    lay(); nav();
    clearTimeout(wait);
    // it shows once the turning leaf has come down on it
    if (c.still || by < 0) rest();
    else wait = window.setTimeout(rest, 520);
  };
  c.host.append(book, arrows(c, go));
  c.done(() => { c.host.append(...pages);
    pages.forEach((p) => { p.removeAttribute("style"); p.inert = false; });
    book.remove(); c.host.querySelector(".mfc-arrows")?.remove(); });
  c.on(book, "keydown", (e) => {
    if (e.key === "ArrowRight") go(c.dir);
    if (e.key === "ArrowLeft") go(-c.dir);
  });
  drag(c, book, () => {}, (dx) => {
    if (Math.abs(dx) > 50) go(dx * c.dir < 0 ? 1 : -1);
  });
  go(0);
});
