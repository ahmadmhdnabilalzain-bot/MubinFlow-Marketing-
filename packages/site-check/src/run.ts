// `runSiteCheck`: the bar checks at each width, the site judge's
// accessibility sweep and keyboard walk, one picture per width and a
// few scroll frames, from one locked browser. The browser, the bar and
// the walk are passed in (`Deps`) so a test can stand in for each.
import { runBar, type BarOptions, type BarRun } from "./bar/index.mjs";
import { lockedBrowser, AGENT, type Locked } from "./browser";
import { collector } from "./frames";
import { itemsOf, walk, type Walk } from "./judge";
import { BAR_NEVER, neverOf } from "./never";
import { tabletOf, tagsOf } from "./tablet";
import { CheckFailed, CheckRefused, type CheckItem, type SiteCheckOptions,
  type SiteCheckRun } from "./types";

export type Deps = {
  lock(o: SiteCheckOptions): Promise<Locked>;
  bar(browser: unknown, o: BarOptions): Promise<BarRun>;
  walk: Walk;
};

export const REAL: Deps = { lock: lockedBrowser, bar: runBar, walk };

const DEFAULT_SECONDS = 240;
const CONTEXT = { serviceWorkers: "block", permissions: [],
  acceptDownloads: false, userAgent: AGENT };

function barItems(bar: BarRun): CheckItem[] {
  return bar.results.map((r) => ({ id: r.id, status: r.status,
    evidence: r.evidence.slice(0, 600), never: neverOf(BAR_NEVER, r.id) }));
}

async function judged(d: Deps, l: Locked, o: SiteCheckOptions,
  widths: readonly number[]): Promise<CheckItem[]> {
  // The judge has a phone and a desktop profile only: a tablet width
  // is walked with the desktop one.
  const tags = [...new Set(tagsOf(widths)
    .map((t) => t === "tablet" ? "desktop" : t))];
  const walks = [];
  for (const tag of tags) {
    const checks = await d.walk({ url: o.url, phone: tag === "phone",
      locale: o.lang, browser: l.browser, prepare: l.prepare });
    walks.push({ tag, checks });
  }
  return itemsOf(walks);
}

async function inside(d: Deps, l: Locked, o: SiteCheckOptions,
  widths: number[]): Promise<SiteCheckRun> {
  const col = collector(widths, o.framesPerWidth ?? 4);
  const bar = await d.bar(l.browser, { url: o.url, lang: o.lang, widths,
    context: CONTEXT, prepare: l.prepare, onShot: col.onShot });
  const gone = l.stopped();
  if (gone !== null) throw new CheckRefused(gone);
  const a11y = await judged(d, l, o, widths);
  const gone2 = l.stopped();
  if (gone2 !== null) throw new CheckRefused(gone2);
  const { frames, notes } = col.take();
  const tablet = tabletOf(bar.results, widths);
  notes.push(...tablet.notes);
  return { checks: [...barItems(bar), ...tablet.checks, ...a11y],
    pictures: bar.pictures.map((p) => ({ width: p.width,
      bytes: p.bytes, extension: p.ext })),
    frames, notes };
}

export async function runSiteCheck(o: SiteCheckOptions,
  d: Deps = REAL): Promise<SiteCheckRun> {
  const widths = [...new Set(o.widths)].sort((a, b) => a - b);
  if (widths.length === 0) throw new CheckFailed("no width was asked");
  const seconds = o.seconds ?? DEFAULT_SECONDS;
  const l = await d.lock(o);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, no) => {
    timer = setTimeout(() => {
      l.stop();
      no(new CheckFailed(`the check took longer than ${seconds} seconds`));
    }, seconds * 1000);
  });
  try {
    return await Promise.race([inside(d, l, o, widths), late]);
  } finally {
    clearTimeout(timer);
    await l.close();
  }
}
