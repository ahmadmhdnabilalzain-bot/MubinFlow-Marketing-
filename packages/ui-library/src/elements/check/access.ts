// The access rules every block answers to, measured in Chromium over a
// page of [data-spec] sections: forced colours, 200% text, the
// keyboard, still mode, right to left, and a pause for whatever moves.
import type { Browser, Page } from "playwright-core";

export type Found = Record<string, string[]>;

/** In the page: what can be used with a mouse alone, and what a
 * right-to-left page sets left to right without saying so. */
function reachInPage(rtl: boolean): Found {
  const out: Found = {};
  const own = "a[href],button,input,select,textarea,summary,label,"
    + "[tabindex],audio[controls],video[controls]";
  document.querySelectorAll("[data-spec]").forEach((s) => {
    const bad = out[s.getAttribute("data-spec")!] = [] as string[];
    s.querySelectorAll<HTMLElement>("[data-sample] *").forEach((e) => {
      const c = getComputedStyle(e);
      if (c.cursor === "pointer" && !e.closest(own) && !e.querySelector(own))
        bad.push(`pointer only: ${e.tagName}.${e.getAttribute("class")}`);
      if (rtl && c.direction === "ltr" && !e.closest("[dir=ltr],svg,[lang=en]")
        && !e.matches("input,[dir]"))
        bad.push(`left to right: ${e.tagName}.${e.getAttribute("class")}`);
    });
  });
  return out;
}

/** In the page: words cut off or pushed off the page at 200% text. */
function textInPage(before: number[]): Found {
  const out: Found = {};
  const own = (e: Element) => [...e.childNodes].some((n) => n.nodeType === 3
    && n.textContent!.trim() !== "");
  let k = 0;
  document.querySelectorAll("[data-spec]").forEach((s) => {
    const bad = out[s.getAttribute("data-spec")!] = [] as string[];
    s.querySelectorAll<HTMLElement>("[data-sample] *").forEach((e) => {
      const was = before[k++] ?? 0;
      // kept for a screen reader only, or hidden from it
      if (e.closest(".mf-sr,[aria-hidden=true],[inert],svg") || !own(e))
        return;
      const c = getComputedStyle(e), name = `${e.tagName}.${
        e.getAttribute("class") ?? ""} "${e.textContent!.trim().slice(0, 20)}"`;
      if (was && parseFloat(c.fontSize) < was * 1.3 && was < 32)
        bad.push(`text does not grow: ${name}`);
      const clips = (v: string) => v === "hidden" || v === "clip";
      // the words themselves, not what a look parks outside the box
      const box = e.getBoundingClientRect(), r = document.createRange();
      const spills = [...e.childNodes].filter((n) => n.nodeType === 3
        && n.textContent!.trim() !== "").some((n) => {
        r.selectNodeContents(n);
        return [...r.getClientRects()].some((t) =>
          (clips(c.overflowX) && (t.right > box.right + 2
            || t.left < box.left - 2))
          || (clips(c.overflowY) && (t.bottom > box.bottom + 4
            || t.top < box.top - 4)));
      });
      if (spills) bad.push(`text is cut off: ${name}`);
      if (e.getBoundingClientRect().right > innerWidth + 1
        && !e.closest("[data-run],[data-still],[tabindex],.mf-command"))
        bad.push(`text leaves the page: ${name}`);
    });
  });
  return out;
}

const sizes = (): number[] => [...document.querySelectorAll(
  "[data-spec] [data-sample] *")].map((e) =>
  parseFloat(getComputedStyle(e).fontSize));

/** In the page: per spec, whether something still moves. Loading signs
 * and clocks are the information itself, so they are not counted. */
async function movingInPage(ms: number): Promise<Record<string, boolean>> {
  const spare = "[role=progressbar],[role=status],[role=timer],"
    + "[aria-busy=true]";
  const moved = new Set<Element>();
  const watch = new MutationObserver((l) => l.forEach((m) => {
    const t = m.target.nodeType === 1 ? m.target as Element
      : m.target.parentElement!;
    if (!t.closest(spare)) moved.add(t);
  }));
  document.querySelectorAll("[data-sample]").forEach((s) => watch.observe(s,
    { subtree: true, childList: true, characterData: true,
      attributeFilter: ["style", "class", "transform", "d"] }));
  await new Promise((ok) => setTimeout(ok, ms));
  watch.disconnect();
  for (const a of document.getAnimations()) {
    const t = (a.effect as KeyframeEffect | null)?.target;
    const long = Number(a.effect?.getComputedTiming().endTime) > 5000;
    if (a.playState === "running" && long && t && !t.closest(spare))
      moved.add(t);
  }
  return Object.fromEntries([...document.querySelectorAll("[data-spec]")]
    .map((s) => [s.getAttribute("data-spec")!,
      [...moved].some((e) => s.contains(e))]));
}

/** In the page: the focused control shows a ring that forced colours
 * keep (a shadow or a background alone is taken away). */
function ringInPage(): [string, string] | null {
  const e = document.activeElement as HTMLElement | null;
  const spec = e?.closest("[data-spec]")?.getAttribute("data-spec");
  if (!e || !spec) return null;
  const shows = (n: Element | null, at?: string) => {
    if (!n) return false;
    const c = getComputedStyle(n, at);
    return c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0;
  };
  const near = [e, e.nextElementSibling, e.parentElement,
    e.parentElement?.parentElement ?? null];
  const ok = near.some((n) => shows(n)) || shows(e, "::after")
    || shows(e, "::before") || shows(e.nextElementSibling, "::before");
  return [spec, ok ? "" : `no ring in forced colours: ${e.tagName}.${
    e.getAttribute("class") ?? ""}`];
}

const add = (into: Found, from: Found, tag: string) => {
  for (const [id, list] of Object.entries(from))
    (into[id] ??= []).push(...[...new Set(list)].map((m) => `${tag}: ${m}`));
};

type Open = (lang: "en" | "ar", still: boolean, forced?: boolean) =>
  Promise<Page>;

async function rings(open: Open, out: Found): Promise<void> {
  const p = await open("en", true, true);
  const most = await p.evaluate(() => document.querySelectorAll(
    "a[href],button,input,select,textarea,summary,[tabindex]").length);
  for (let i = 0; i < most + 5; i++) {
    await p.keyboard.press("Tab");
    const got = await p.evaluate(ringInPage);
    if (got?.[1]) add(out, { [got[0]]: [got[1]] }, "forced colours");
  }
  await p.close();
}

async function textTwice(open: Open, out: Found): Promise<void> {
  for (const lang of ["en", "ar"] as const) {
    const p = await open(lang, true);
    const before = await p.evaluate(sizes);
    await p.addStyleTag({ content: "html{font-size:200%!important}" });
    await p.waitForTimeout(200);
    add(out, await p.evaluate(textInPage, before), `${lang} 200% text`);
    await p.close();
  }
}

async function motion(open: Open, out: Found): Promise<void> {
  const still = await open("en", true);
  const a = await still.evaluate(movingInPage, 1500);
  for (const [id, on] of Object.entries(a)) if (on)
    (out[id] ??= []).push("still mode: it still moves");
  await still.close();
  const p = await open("en", false);
  await p.waitForTimeout(5200);
  for (const [id, on] of Object.entries(await p.evaluate(movingInPage, 2500))) {
    if (!on) continue;
    const button = p.locator(`[data-spec="${id}"] [data-sample]`)
      .getByRole("button", { name: /pause/i });
    if (await button.count() === 0)
      (out[id] ??= []).push("moves past five seconds with no pause");
  }
  await p.close();
}

/** Every access rule over one built page; problems by spec id. */
export async function accessProblems(b: Browser, url: string,
  width = 1280): Promise<Found> {
  const open: Open = async (lang, still, forced = false) => {
    const page = await b.newPage({ viewport: { width, height: 900 },
      reducedMotion: still ? "reduce" : "no-preference",
      forcedColors: forced ? "active" : "none" });
    await page.addInitScript("window.__name = (f) => f");
    await page.goto(`${url}?lang=${lang}&mode=light`);
    await page.waitForSelector("[data-spec]");
    await page.waitForTimeout(400);
    return page;
  };
  const out: Found = {};
  for (const lang of ["en", "ar"] as const) {
    const p = await open(lang, true);
    add(out, await p.evaluate(reachInPage, lang === "ar"), `${lang} keyboard`);
    await p.close();
  }
  await rings(open, out);
  await textTwice(open, out);
  await motion(open, out);
  return Object.fromEntries(Object.entries(out).filter(([, l]) => l.length));
}
