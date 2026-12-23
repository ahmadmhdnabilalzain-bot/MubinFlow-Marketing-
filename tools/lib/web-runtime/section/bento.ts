// bento-grid: unequal cards over the mount's own children. The first is
// large; the last one widens to close the last row at each width. A
// soft light follows a fine pointer.
import type { Adapter } from "../core";
import { INK, kids, styleOnce, unwrap, wrap } from "./dom";

const C = "[data-mf-bento]>*";
const CSS = "[data-mf-bento]{display:grid;gap:16px}"
  + `${C}{box-sizing:border-box;margin:0;padding:24px;border-radius:16px;`
  + `border:1px solid ${INK};position:relative;overflow:hidden}`
  + `${C}>img{max-inline-size:100%;block-size:auto;border-radius:10px}`
  + "@media (min-width:640px){[data-mf-bento]{grid-template-columns:"
  + `repeat(2,minmax(0,1fr))}${C}{grid-column:span var(--mf-two,1)}}`
  + "@media (min-width:1024px){[data-mf-bento]{grid-template-columns:"
  + `repeat(4,minmax(0,1fr))}${C}{grid-column:span var(--mf-four,1);`
  + "grid-row:span var(--mf-tall,1)}}"
  + "@media (hover:hover) and (prefers-reduced-motion:no-preference){"
  + `${C}{transition:transform .2s ease,box-shadow .2s ease}`
  + `${C}:hover{transform:translateY(-2px);`
  + "box-shadow:0 12px 32px -16px rgba(0,0,0,.28)}"
  + `${C}::after{content:"";position:absolute;inset:0;pointer-events:none;`
  + "opacity:0;transition:opacity .2s;background:radial-gradient(280px at "
  + "var(--mf-x) var(--mf-y),color-mix(in srgb,currentColor 7%,transparent)"
  + `,transparent 70%)}${C}:hover::after{opacity:1}}`;

/** Spans at two and four columns that leave no hole. */
function spans(cards: HTMLElement[]): void {
  const n = cards.length;
  const set = (i: number, k: string, v: number): void =>
    cards[i]!.style.setProperty(k, String(v));
  set(0, "--mf-two", 2);
  if ((n - 1) % 2) set(n - 1, "--mf-two", 2);
  if (n === 3) [0, 1, 2].forEach((i) => set(i, "--mf-four", i ? 2 : 4));
  else if (n === 4) [2, 1, 1, 4].forEach((v, i) =>
    set(i, "--mf-four", i === 3 ? 4 : v));
  else {
    set(0, "--mf-four", 2); set(0, "--mf-tall", 2);
    const rest = (n + 3) % 4;
    if (rest) set(n - 1, "--mf-four", 5 - rest);
  }
}

export const bentoGrid: Adapter = (host) => {
  styleOnce("bento", CSS);
  const box = wrap(host, "data-mf-bento");
  const cards = kids(box);
  spans(cards);
  const move = (e: PointerEvent): void => {
    const card = cards.find((c) => c.contains(e.target as Node));
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mf-x", `${e.clientX - r.left}px`);
    card.style.setProperty("--mf-y", `${e.clientY - r.top}px`);
  };
  box.addEventListener("pointermove", move);
  return { dispose: () => {
    box.removeEventListener("pointermove", move);
    cards.forEach((c) => ["--mf-two", "--mf-four", "--mf-tall", "--mf-x",
      "--mf-y"].forEach((k) => c.style.removeProperty(k)));
    unwrap(box);
  } };
};
