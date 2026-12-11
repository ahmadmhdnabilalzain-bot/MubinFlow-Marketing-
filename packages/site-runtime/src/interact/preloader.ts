// A preloader that measures real loading: the images in the page, the
// web fonts and the load event. Progress is settled items over total
// items, never a timer. It never traps the reader: a hard time limit
// ends it, and if everything is already loaded it never appears. With
// reduced motion it simply goes, without a fade.
import type { Env } from "../capabilities";
import { formatPercent, progressOf } from "./math";

export interface PreloaderOptions {
  selector?: string; // images counted, default every img in the page
  maxMs?: number;
  locale?: string;
  arabicIndic?: boolean; // Arabic-Indic digits, off by default
}
export interface Preloader {
  progress: () => number;
  done: Promise<void>;
  dispose: () => void;
}

const settle = (img: HTMLImageElement): Promise<void> =>
  img.complete ? Promise.resolve() : new Promise((r) => {
    img.addEventListener("load", () => r(), { once: true });
    img.addEventListener("error", () => r(), { once: true });
  });

// `hidden` alone loses to an author `display:` rule, so also set it.
const hide = (el: HTMLElement): void => {
  el.hidden = true;
  el.style.display = "none";
};

export function mountPreloader(el: HTMLElement, env: Env,
  o: PreloaderOptions = {}, doc: Document = el.ownerDocument): Preloader {
  const imgs = [...doc.querySelectorAll<HTMLImageElement>(
    o.selector ?? "img")].filter((i) => !i.complete);
  const fonts = doc.fonts?.status === "loading" ? [doc.fonts.ready] : [];
  const jobs: Promise<unknown>[] = [...imgs.map(settle), ...fonts];
  const loaded = doc.readyState === "complete" ? [] : [new Promise<void>(
    (r) => addEventListener("load", () => r(), { once: true }))];
  jobs.push(...loaded);
  let settled = 0, gone = false;
  const lang = o.locale ?? doc.documentElement.lang ?? "en";
  const show = () => {
    const f = progressOf(settled, jobs.length);
    el.style.setProperty("--progress", String(f));
    el.setAttribute("aria-valuenow", String(Math.round(f * 100)));
    const out = el.querySelector("[data-preloader-count]");
    if (out) out.textContent = formatPercent(f, lang, o.arabicIndic);
  };
  let finish!: () => void;
  const done = new Promise<void>((r) => { finish = r; });
  const end = () => {
    if (gone) return;
    gone = true;
    clearTimeout(timer);
    el.style.setProperty("--progress", "1");
    el.dataset.state = "done";
    if (env.reducedMotion) hide(el);
    else setTimeout(() => hide(el), 400);
    finish();
  };
  const timer = setTimeout(end, o.maxMs ?? 4000);
  el.setAttribute("role", "progressbar");
  el.setAttribute("aria-valuemin", "0");
  el.setAttribute("aria-valuemax", "100");
  show();
  if (!jobs.length) end();
  jobs.forEach((j) => void j.then(() => { settled++; show();
    if (settled >= jobs.length) end(); }));
  return { progress: () => progressOf(settled, jobs.length), done,
    dispose() { gone = true; clearTimeout(timer); hide(el); } };
}
