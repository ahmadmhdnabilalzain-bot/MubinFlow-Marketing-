// Time and order: countdown-tiles (flip tiles to a date on file),
// wheel-picker (a drum of choices) and scroll-deck (cards that pile up
// as the page moves).
import { clientLine } from "../../../../org/client-arabic/lines";
import { all, clamp, craft, el, onScroll, own, FACE, SPRING }
  from "./kit";

const COUNT = "[data-mfc=countdown-tiles]{text-align:center}"
  + ".mfc-clock{display:flex;justify-content:center;gap:clamp(8px,2vw,18px);"
  + "perspective:700px;margin-block:12px}"
  + ".mfc-clock>div{min-inline-size:clamp(68px,17vw,150px);padding:"
  + "clamp(14px,3vw,28px) 8px;border-radius:18px;background:currentColor;"
  + "position:relative}"
  + ".mfc-clock>div::after{content:'';position:absolute;inset-inline:0;"
  + "top:44%;block-size:1px;background:var(--face);opacity:.25}"
  + ".mfc-clock b{display:block;color:var(--face);font-size:clamp(30px,7vw,"
  + "76px);line-height:1.1;font-variant-numeric:tabular-nums;"
  + "transform-origin:50% 0}"
  + ".mfc-clock span{color:var(--face);opacity:.7;font-size:13px}";

export const countdownTiles = craft("countdown-tiles", COUNT, (c) => {
  const end = Date.parse(c.host.querySelector("time")!.dateTime);
  const keys = c.still ? ["days", "hours", "minutes"]
    : ["days", "hours", "minutes", "seconds"];
  const nums = keys.map(() => el("b"));
  const clock = el("div", { class: "mfc-clock", role: "timer" },
    ...keys.map((k, i) => el("div", {}, nums[i]!,
      el("span", {}, clientLine(`ui-words.${k}`)[c.lang]))));
  const over = el("p", { role: "status" });
  const fmt = new Intl.NumberFormat(c.lang === "ar" ? "ar-AE" : "en",
    { minimumIntegerDigits: 2, useGrouping: false });
  let frame = 0, wait = 0, live = true;
  const tick = (): void => {
    const left = Math.max(0, Math.floor((end - Date.now()) / 1000));
    const parts = [Math.floor(left / 86400), Math.floor(left / 3600) % 24,
      Math.floor(left / 60) % 60, left % 60];
    nums.forEach((n, i) => {
      const text = fmt.format(parts[i]!);
      if (n.textContent === text) return;
      const first = !n.textContent;
      n.textContent = text;
      if (!first && !c.still) n.animate([{ transform: "rotateX(-90deg)" },
        {}], { duration: 420, easing: SPRING });
    });
    over.textContent = left ? "" : c.word("ended");
    if (!left || !live) return;
    // frames are held by the shared pause control, so the clock is too
    wait = window.setTimeout(() => { frame = requestAnimationFrame(tick); },
      c.still ? 15000 : 250);
  };
  c.host.append(clock, over);
  if (!c.still) c.host.setAttribute("data-mf-moves", "");
  c.done(() => { live = false; clearTimeout(wait);
    cancelAnimationFrame(frame); clock.remove(); over.remove();
    c.host.removeAttribute("data-mf-moves"); });
  tick();
});

const DRUM = "[data-mfc=wheel-picker]{display:grid;gap:24px;align-items:"
  + "center;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}"
  + "@media (max-width:720px){[data-mfc=wheel-picker]{grid-template-columns:"
  + "1fr}}"
  + ".mfc-drum{block-size:280px;overflow-y:auto;scroll-snap-type:y "
  + "mandatory;scrollbar-width:none;border-radius:24px;perspective:700px;"
  + `padding-block:112px;box-sizing:border-box;${FACE}}`
  + ".mfc-drum>button{display:block;inline-size:100%;block-size:56px;"
  + "border:0;background:none;scroll-snap-align:center;font-size:clamp(20px,"
  + "3vw,30px);font-weight:700;border-radius:12px;white-space:nowrap}"
  + ".mfc-shown{min-block-size:150px}.mfc-shown h3{font-size:clamp(28px,4vw,"
  + "46px);margin:0 0 8px}";

export const wheelPicker = craft("wheel-picker", DRUM, (c) => {
  const list = c.host.querySelector("ul")!;
  const items = all(list, ":scope>li");
  const rows = items.map((li) => el("button", { type: "button",
    role: "option" }, li.querySelector("h3")!.textContent!));
  const drum = el("div", { class: "mfc-drum", role: "listbox",
    "aria-label": c.word("label") }, ...rows);
  const shown = el("div", { class: "mfc-shown", "aria-live": "polite" });
  let at = -1;
  const turn = (): void => {
    const mid = drum.scrollTop / 56;
    rows.forEach((r, i) => {
      const k = clamp(i - mid, -3, 3);
      if (!c.still) r.style.transform = `rotateX(${-k * 26}deg) `
        + `translateZ(${-Math.abs(k) * 22}px)`;
      r.style.opacity = String(1 - Math.min(0.82, Math.abs(k) * 0.34));
    });
    const now = clamp(Math.round(mid), 0, rows.length - 1);
    if (now === at) return;
    at = now;
    rows.forEach((r, i) => { r.setAttribute("aria-selected",
      String(i === at)); r.tabIndex = i === at ? 0 : -1; });
    shown.replaceChildren(...[...items[at]!.childNodes].map((x) =>
      x.cloneNode(true)));
  };
  const to = (i: number): void => drum.scrollTo({ top: i * 56,
    behavior: c.still ? "auto" : "smooth" });
  rows.forEach((r, i) => c.on(r, "click", () => to(i)));
  c.on(drum, "scroll", turn, { passive: true });
  c.on(drum, "keydown", (e) => {
    const by = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    const next = clamp(at + by, 0, rows.length - 1);
    to(next); rows[next]!.focus({ preventScroll: true });
  });
  list.hidden = true;
  c.host.append(drum, shown);
  c.done(() => { drum.remove(); shown.remove(); list.hidden = false; });
  turn();
});

const PILE = "[data-mfc=scroll-deck]{perspective:1400px}"
  + "[data-mfc=scroll-deck]>*{position:sticky;margin:0 0 10vh;box-sizing:"
  + "border-box;min-block-size:min(62vh,520px);padding:clamp(24px,5vw,56px);"
  + "border-radius:28px;display:grid;gap:24px;align-content:space-between;"
  + `transform-origin:50% 0;${FACE}}`
  + "[data-mfc=scroll-deck] h3{font-size:clamp(30px,5.6vw,68px);margin:0;"
  + "line-height:1.15}"
  + "[data-mfc=scroll-deck] img{inline-size:100%;max-block-size:30vh;"
  + "object-fit:cover;border-radius:16px}"
  + "@media (min-width:820px){[data-mfc=scroll-deck]>:has(img){"
  + "grid-template-columns:1fr 1fr;align-items:end}"
  + "[data-mfc=scroll-deck]>*>img{grid-column:2;grid-row:1/4;"
  + "block-size:100%;max-block-size:none}}";

export const scrollDeck = craft("scroll-deck", PILE, (c) => {
  const cards = own(c.host);
  cards.forEach((card, i) => { card.style.top = `${16 + i * 16}px`; });
  // a keyboard steps from card to card; the page brings each into view
  cards.forEach((card) => { card.tabIndex = 0;
    c.on(card, "focus", () => card.scrollIntoView({ block: "nearest" })); });
  c.done(() => cards.forEach((n) => { n.removeAttribute("style");
    n.removeAttribute("tabindex"); }));
  if (c.still) return;
  onScroll(c, () => cards.forEach((card, i) => {
    let over = 0;
    for (const later of cards.slice(i + 1)) {
      const gap = later.getBoundingClientRect().top
        - card.getBoundingClientRect().top;
      over += clamp(1 - gap / card.offsetHeight, 0, 1);
    }
    card.style.transform = `translateZ(${-over * 70}px) `
      + `rotateX(${-Math.min(over, 1) * 5}deg)`;
    card.style.filter = over ? `brightness(${1 - Math.min(over, 3) * 0.08})`
      : "";
  }));
});
