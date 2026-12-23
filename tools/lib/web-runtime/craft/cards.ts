// Sorting through: swipe-deck (cards in a stack, thrown to the back) and
// filter-shuffle (items glide to their new places).
import { all, clamp, craft, drag, el, fly, own, FACE, SPRING } from "./kit";
import { ARROWS, arrows } from "./pictures";

const DECK = "[data-mfc=swipe-deck]{overflow:clip}"
  + ".mfc-deck{display:grid;perspective:1200px;inline-size:min(460px,"
  + "100%);margin:auto;padding-block:72px 40px;position:relative;"
  + "isolation:isolate;touch-action:pan-y}"
  + ".mfc-deck>*{grid-area:1/1;margin:0;padding:28px;border-radius:24px;"
  + `box-sizing:border-box;min-block-size:300px;${FACE};cursor:grab;`
  + "transition:transform .6s var(--spring),opacity .4s;"
  + "transform-origin:50% 0}"
  + ".mfc-deck::after{content:'';position:absolute;inset-inline:6%;"
  + "inset-block-end:0;block-size:44px;z-index:-1;background:radial-"
  + "gradient(50% 50%,color-mix(in srgb,currentColor 16%,transparent),"
  + "transparent)}"
  + ".mfc-deck img{inline-size:100%;aspect-ratio:3/2;object-fit:cover;"
  + "border-radius:14px}" + ARROWS;

export const swipeDeck = craft("swipe-deck", DECK, (c) => {
  const cards = own(c.host);
  const deck = el("div", { class: "mfc-deck", role: "group", tabindex: "0",
    "aria-label": c.word("label"), "aria-live": "polite" }, ...cards);
  let top = 0;
  const lay = (): void => cards.forEach((card, i) => {
    const k = (i - top + cards.length) % cards.length;
    const fan = k === 0 ? 0 : (k % 2 ? 1 : -1) * c.dir * (2 + k * 1.6);
    card.style.transform = `translate3d(0,${-Math.min(k, 3) * 24}px,`
      + `${-Math.min(k, 3) * 80}px) rotate(${fan}deg)`;
    card.style.zIndex = String(cards.length - k);
    card.style.opacity = k > 3 ? "0" : "1";
    card.inert = k > 0;
  });
  const go = (by: number, side = 1): void => {
    const gone = cards[top]!;
    top = (top + by + cards.length) % cards.length;
    lay();
    if (c.still) return;
    const moved = by > 0 ? gone : cards[top]!;
    const out = { transform: `translateX(${side * c.dir * 115}%) rotate(`
      + `${side * c.dir * 14}deg)`, zIndex: cards.length + 1 };
    moved.animate(by > 0 ? [{ offset: 0.45, ...out }]
      : [out, {}], { duration: 620, easing: "cubic-bezier(.3,.7,.3,1)" });
  };
  c.host.append(deck, arrows(c, (by) => go(by)));
  c.done(() => { c.host.append(...cards);
    cards.forEach((n) => { n.removeAttribute("style"); n.inert = false; });
    deck.remove(); c.host.querySelector(".mfc-arrows")?.remove(); });
  c.on(deck, "keydown", (e) => {
    if (e.key === "ArrowRight") go(c.dir);
    if (e.key === "ArrowLeft") go(-c.dir);
  });
  drag(c, deck, (dx) => {
    cards[top]!.style.transition = "none";
    cards[top]!.style.transform = `translateX(${dx}px) rotate(${
      clamp(dx / 18, -14, 14)}deg)`;
  }, (dx) => {
    cards[top]!.style.transition = "";
    if (Math.abs(dx) > 90) go(1, Math.sign(dx) * c.dir);
    else lay();
  });
  lay();
});

const SHUFFLE = "[data-mfc=filter-shuffle]>.mfc-chips{display:flex;"
  + "flex-wrap:wrap;gap:8px;margin-block-end:20px}"
  + ".mfc-chips>[aria-pressed=true]{background:currentColor}"
  + ".mfc-chips>[aria-pressed=true]>span{color:var(--face)}"
  + ".mfc-pool{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,"
  + "minmax(min(100%,230px),1fr))}"
  + `.mfc-pool>*{margin:0;padding:18px;border-radius:18px;${FACE}}`
  + ".mfc-pool img{inline-size:100%;aspect-ratio:4/3;object-fit:cover;"
  + "border-radius:10px}.mfc-pool>[hidden]{display:none}";

export const filterShuffle = craft("filter-shuffle", SHUFFLE, (c) => {
  const items = own(c.host);
  const kinds = [...new Set(items.map((i) => i.dataset.kind!))];
  const pool = el("div", { class: "mfc-pool" }, ...items);
  const bar = el("div", { class: "mfc-chips", role: "group" });
  const choose = (kind: string): void => {
    const was = new Map(items.filter((i) => !i.hidden)
      .map((i) => [i, i.getBoundingClientRect()]));
    items.forEach((i) => { i.hidden = !!kind && i.dataset.kind !== kind; });
    all(bar, "button").forEach((b) => b.setAttribute("aria-pressed",
      String(b.dataset.pick === kind)));
    for (const i of items.filter((n) => !n.hidden)) {
      const old = was.get(i);
      if (old) fly(c, i, old);
      else if (!c.still) i.animate([{ opacity: 0, transform:
        "perspective(700px) rotateX(-50deg) translateY(30px)" }, {}],
      { duration: 600, easing: SPRING });
    }
  };
  for (const kind of ["", ...kinds]) {
    const b = el("button", { type: "button", "data-pick": kind },
      el("span", {}, kind || c.word("all")));
    c.on(b, "click", () => choose(kind));
    bar.append(b);
  }
  c.host.append(bar, pool);
  c.done(() => { c.host.append(...items);
    items.forEach((i) => { i.hidden = false; }); bar.remove();
    pool.remove(); });
  choose("");
});
