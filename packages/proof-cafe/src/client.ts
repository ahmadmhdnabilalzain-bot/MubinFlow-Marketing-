// The browser entry. The page works without it; this adds the 3D
// bag, smooth scroll, reveals and the menu filter. Three.js loads
// only when the form is not "static", and after the first paint.
import { chooseForm, detectEnv, reveal, scroll, startSmoothScroll,
  type Block } from "@payroll/marketing-site-runtime";
import { COPY, type Lang } from "./content";
import { mountStory } from "./story";

const env = detectEnv();
const root = document.documentElement;
const lang: Lang = root.lang === "ar" ? "ar" : "en";
root.classList.add("js");
const w = window as unknown as { __cafe: { env: typeof env;
  hero?: Block; lang: Lang } };
w.__cafe = { env, lang };

function filters(): void {
  const rows = [...document.querySelectorAll<HTMLElement>("[data-kind]")];
  const btns = [...document.querySelectorAll<HTMLButtonElement>(
    "[data-filter]")];
  btns.forEach((b) => b.addEventListener("click", () => {
    btns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    rows.forEach((r) => { r.hidden = b.dataset.filter !== "all" &&
      r.dataset.kind !== b.dataset.filter; });
  }));
}

// The label is painted with the page's own faces, so wait for them,
// but never longer than a second and a half.
async function fontsReady(): Promise<void> {
  const f = document.fonts;
  const wait = new Promise((r) => setTimeout(r, 1500));
  await Promise.race([wait, Promise.all([
    f.load('700 76px "Fraunces"'), f.load('700 76px "Noto Kufi Arabic"'),
    f.load('500 28px "Inter"'), f.load('500 28px "Noto Sans Arabic"'),
  ])]).catch(() => undefined);
}

async function hero(stage: HTMLElement): Promise<void> {
  if (chooseForm(env).form === "static") return;
  await fontsReady();
  const { mountBagHero } = await import("./hero");
  const t = COPY[lang];
  const rtl = lang === "ar";
  const base = rtl ? "../" : "";
  const block = mountBagHero(stage, env, {
    glbUrl: `${base}bag.glb`,
    label: { brand: t.brand, line: t.tagline, rtl,
      face: rtl ? '"Noto Kufi Arabic"' : '"Fraunces"',
      faceBody: rtl ? '"Noto Sans Arabic"' : '"Inter"' },
    origin: { eyebrow: t.story.originEyebrow, place: t.story.originH,
      line: t.story.originLine, rows: t.story.originRows, rtl,
      face: rtl ? '"Noto Kufi Arabic"' : '"Fraunces"',
      faceBody: rtl ? '"Noto Sans Arabic"' : '"Inter"' },
  });
  w.__cafe.hero = block;
  await block.ready();
}

function start(): void {
  reveal(document, env);
  void startSmoothScroll(env);
  filters();
  const story = document.querySelector<HTMLElement>("[data-story]");
  if (story) mountStory(story, env);
  document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) =>
    scroll.mountCounter(el, env, { to: Number(el.dataset.count),
      locale: lang }));
  const stage = document.querySelector<HTMLElement>("[data-stage]");
  if (stage) void hero(stage);
}
if (document.readyState === "complete") start();
else window.addEventListener("load", start, { once: true });
