// One look at one page, as a person would see it: a fresh private
// browser window (no stored cookies, no login), a plain agent name, a
// time limit, nothing typed or sent, every request guarded, and every
// connection made through the door of the look (`proxy.ts`).
import {
  MARKETING_SITE_LIMITS, marketingSiteAddressCheck, type MarketingSiteOutput,
  type MarketingSiteView, type MarketingSiteWidth,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingFiles, type MarketingSite,
} from "@payroll/marketing/marketing";
import type { Page } from "playwright-core";
import { readFacts } from "./facts";
import { makeGuard } from "./guard";
import {
  Failed, Refused, VIEWS, load, open, type SiteLookOptions,
} from "./session";
import { createRead, robotsRefusal } from "./read";
import { watch } from "./net";
import { startDoor, type Door } from "./proxy";
import { botCheck, signInWall, WALL_WORDS } from "./wall";
import { takeShots, widthShots } from "./shots";

/** A file of the site (sitemap or robots), read by the page itself,
 * so that it goes through the browser and the door like every other
 * request, and each hop of a redirect is judged. */
async function fileOf(page: Page, allowed: readonly string[],
  origin: string, path: string, kind: "sitemap" | "robots") {
  const url = new URL(path, origin).href;
  const got = await page.evaluate(async (u) => {
    try {
      const r = await fetch(u, { credentials: "omit" });
      return { status: r.status, ok: r.ok, url: r.url,
        text: r.ok ? (await r.text()).slice(0, 4000) : "" };
    } catch { return null; }
  }, url).catch(() => null);
  if (got === null) return { exists: false, status: 0 };
  const own = allowed.includes(new URL(got.url).hostname.toLowerCase());
  const real = !own ? false : kind === "sitemap"
    ? /<(urlset|sitemapindex)\b/.test(got.text)
    : got.text !== "" && !/^\s*</.test(got.text);
  return { exists: real, status: got.status };
}

/** What a look can be stopped by, from outside, at any moment. */
type Live = { stop?: () => void };

async function run(o: SiteLookOptions, client: string,
  url: string, view: MarketingSiteView, allowed: readonly string[],
  live: Live, widths?: readonly MarketingSiteWidth[]):
  Promise<MarketingSiteOutput> {
  const guard = makeGuard(allowed, o);
  const refused = new Map<string, string>();
  const door = await startDoor({ ...(o.allowLocal ? { allowLocal: true }
    : {}), ...(o.upstream ? { upstream: o.upstream } : {}),
  ...(o.resolve ? { resolve: o.resolve } : {}),
  ...(o.isPrivate ? { isPrivate: o.isPrivate } : {}),
  refused: (h, w) => { refused.set(h.toLowerCase(), w); } });
  live.stop = door.stop;
  const { browser, context, page } = await open(o, view, door)
    .catch(async (e) => { await door.close(); throw e; });
  live.stop = () => { door.stop();
    void browser.close().catch(() => undefined); };
  try {
    const net = await watch(context, page, guard);
    net.refused = refused;
    net.onStop = door.stop;
    const secs = o.seconds ?? MARKETING_SITE_LIMITS.seconds;
    const status = await load(page, url, net, secs * 1000);
    const end = new URL(page.url());
    if (!allowed.includes(end.hostname.toLowerCase())) {
      throw new Refused("the page left the client's own site for "
        + end.href.slice(0, 400));
    }
    const wall = await signInWall(page, status, url);
    if (wall !== null) throw new Refused(`behind a sign-in (${wall}): `
      + WALL_WORDS);
    // an error page is looked at for the audit; its status is in the
    // facts, and the chat's browser does not count it as seen
    const why = await botCheck(page);
    if (why !== null) throw new Refused(why);
    const shots = await takeShots(page, o.files, client,
      VIEWS[view].viewport.height);
    if ("failed" in shots) throw new Failed(shots.failed);
    const facts = await readFacts(page, { status, address: page.url(),
      net, file: (p, k) => fileOf(page, allowed, end.origin, p, k) });
    const wide = widths?.length ? await widthShots(page, o.files, client,
      widths, VIEWS[view].viewport.height) : null;
    if (wide !== null && "failed" in wide) throw new Failed(wide.failed);
    if (net.stop !== null) throw new Refused(net.stop);
    return { view, pictures: shots.pictures,
      pageHeightPx: shots.pageHeightPx,
      ...(wide !== null ? { widthPictures: wide } : {}), facts,
      ...(door.outer ? { resolvedBy: "outer-proxy" as const } : {}) };
  } finally {
    door.stop();
    await browser.close().catch(() => undefined);
    await door.close();
  }
}

/** The Site port over Chromium. */
export function createSiteLook(o: SiteLookOptions): MarketingSite {
  return { ...createRead(o), look: async (client, r) => {
    const a = o.allowLocal ? { ok: true as const, url: r.address }
      : marketingSiteAddressCheck(r.address);
    if (!a.ok) return marketingRefuse("site-refused", a.why);
    const seconds = o.seconds ?? MARKETING_SITE_LIMITS.seconds;
    const closed = await robotsRefusal(o, a.url, r.allowed)
      .catch(() => null);
    if (closed !== null) return marketingRefuse("site-refused", closed);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const live: Live = {};
    const late = new Promise<never>((_, no) => {
      timer = setTimeout(() => { live.stop?.(); no(new Failed("the look "
        + `took longer than ${seconds} seconds`)); }, (seconds + 10) * 1000);
    });
    try {
      const looked = await Promise.race([run(o, client, a.url, r.view,
        r.allowed, live, r.widths), late]);
      return marketingOk({ looked });
    } catch (e) {
      return e instanceof Refused ? marketingRefuse("site-refused",
        e.message) : marketingRefuse("failed", String((e as Error).message)
        .split("\n")[0]!.slice(0, 300));
    } finally {
      clearTimeout(timer);
    }
  } };
}
