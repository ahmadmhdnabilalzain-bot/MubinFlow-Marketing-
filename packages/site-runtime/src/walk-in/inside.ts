// Going into a product's page and coming back to the same place.
import type { Stage } from "./stage";

let savedScroll = 0;
let turn = 0;

const pageOf = (i: number): HTMLElement =>
  document.querySelector<HTMLElement>(`article[data-leaf="${i}"]`)!;

const rectOf = (page: HTMLElement) => {
  const r = page.querySelector(".wi-full img")!.getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height };
};

const picture = (page: HTMLElement): Promise<void> =>
  page.querySelector<HTMLImageElement>(".wi-full img")!.decode();

export async function openPage(root: HTMLElement, stage: Stage | null,
  leaf: number, instant: boolean): Promise<void> {
  const mine = ++turn, page = pageOf(leaf);
  savedScroll = scrollY;
  page.hidden = false;
  page.scrollTop = 0;
  root.inert = true;
  root.dataset.inside = String(leaf);
  delete root.dataset.leaving;
  await picture(page);
  if (mine !== turn) return;
  await stage?.enter(leaf, rectOf(page), instant);
  if (mine !== turn) return;
  page.classList.add("shown");
  page.querySelector<HTMLElement>("h2")!.focus({ preventScroll: true });
}

export async function closePage(root: HTMLElement, stage: Stage | null,
  leaf: number): Promise<void> {
  const mine = ++turn, page = pageOf(leaf);
  const rect = rectOf(page);
  delete root.dataset.inside;
  root.dataset.leaving = "";
  root.inert = false;
  page.classList.remove("shown");
  page.inert = true;
  scrollTo({ top: savedScroll, behavior: "instant" });
  root.querySelectorAll<HTMLElement>(".wi-name")[leaf]!
    .focus({ preventScroll: true });
  const left = stage?.leave(leaf, rect);
  setTimeout(() => {
    page.inert = false;
    if (mine === turn || !root.dataset.inside) page.hidden = true;
  }, 240);
  await left;
  if (mine === turn) delete root.dataset.leaving;
}
