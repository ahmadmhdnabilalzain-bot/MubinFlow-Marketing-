// The cheap read of pages (LEDGER 4bl): text, headings, links, forms and
// metadata of many pages in one browser, no picture; and a file of the
// site (its map, its robots file) as text. Every request goes through
// the same guard and the same door as a look: a page that leaves the
// client's own site is refused, one behind a sign-in is marked.
import {
  MARKETING_SITE_LIMITS, MarketingPageRead, marketingSiteAddressCheck,
  type MarketingPageReadResult,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingSite,
} from "@payroll/marketing/marketing";
import type { Browser, Page } from "playwright-core";
import { readCheap } from "./cheap";
import { makeGuard } from "./guard";
import { watch, type Net } from "./net";
import { askRobots, robotsKeeper } from "./obey";
import { startDoor } from "./proxy";
import {
  Failed, launch, load, window, type SiteLookOptions,
} from "./session";
import { systemOf } from "./system";
import { signInWall, unread } from "./wall";

const CONTROLS = new RegExp("[\\u0000-\\u0008\\u000b-\\u001f\\u007f-\\u009f"
  + "\\u202a-\\u202e\\u2066-\\u2069]", "g");

/** Page text without control or direction-forcing characters. */
function deep(v: unknown): unknown {
  if (typeof v === "string") return v.replace(CONTROLS, " ");
  if (Array.isArray(v)) return v.map(deep);
  if (v !== null && typeof v === "object") {
    return Object.fromEntries(Object.entries(v).map(([k, x]) =>
      [k, deep(x)]));
  }
  return v;
}

type Ask = { addresses: readonly string[]; allowed: readonly string[] };

/** A browser for the batch: the door and the browser; each page gets
 * a window of its own, so that one page's end cannot spoil the next. */
async function session<T>(o: SiteLookOptions,
  work: (browser: Browser, refused: Map<string, string>) => Promise<T>) {
  const refused = new Map<string, string>();
  const door = await startDoor({ ...(o.allowLocal ? { allowLocal: true }
    : {}), ...(o.upstream ? { upstream: o.upstream } : {}),
  ...(o.resolve ? { resolve: o.resolve } : {}),
  ...(o.isPrivate ? { isPrivate: o.isPrivate } : {}),
  refused: (h, w) => { refused.set(h.toLowerCase(), w); } });
  const browser = await launch(o, door).catch(async (e) => {
    await door.close();
    throw e;
  });
  try {
    return await work(browser, refused);
  } finally {
    door.stop();
    await browser.close().catch(() => undefined);
    await door.close();
  }
}

/** One window, watched, and its end. */
async function watched<T>(o: SiteLookOptions, browser: Browser,
  refused: Map<string, string>, allowed: readonly string[],
  work: (page: Page, net: Net) => Promise<T>) {
  const w = await window(browser, "desktop");
  try {
    const net = await watch(w.context, w.page, makeGuard(allowed, o));
    net.refused = refused;
    return await work(w.page, net);
  } finally {
    await w.context.close().catch(() => undefined);
  }
}

/** The batch's robots files, each asked in a window of its own. */
function robotsOf(o: SiteLookOptions, browser: Browser,
  refused: Map<string, string>, allowed: readonly string[]) {
  const ms = (o.seconds ?? MARKETING_SITE_LIMITS.seconds) * 1000;
  const ask = robotsKeeper((origin) => watched(o, browser, refused,
    allowed, async (page) => {
      const got = await askRobots(page, origin, ms);
      // a host the guard or the door refuses is refused with its own
      // reason when the page is asked for; nothing reaches it
      return refused.has(new URL(origin).hostname.toLowerCase())
        ? { status: 404, text: "" } : got;
    }));
  return (address: string) => allowed.includes(new URL(address).hostname
    .toLowerCase()) ? ask(address) : Promise.resolve(null);
}

/** Why robots.txt forbids a page, or null: for a look. */
export async function robotsRefusal(o: SiteLookOptions, address: string,
  allowed: readonly string[]) {
  return session(o, (browser, refused) =>
    robotsOf(o, browser, refused, allowed)(address));
}

async function readPage(o: SiteLookOptions, page: Page, net: Net,
  address: string, allowed: readonly string[]):
  Promise<MarketingPageReadResult> {
  const a = o.allowLocal ? { ok: true as const, url: address }
    : marketingSiteAddressCheck(address);
  if (!a.ok) return { address, refused: a.why };
  try {
    const secs = o.seconds ?? MARKETING_SITE_LIMITS.seconds;
    const status = await load(page, a.url, net, secs * 1000);
    if (!allowed.includes(new URL(page.url()).hostname.toLowerCase())) {
      return { address, refused: "the page left the client's own site "
        + `for ${page.url().slice(0, 400)}` };
    }
    const wall = await signInWall(page, status, a.url);
    const why = wall === null ? await unread(page, status) : null;
    if (why !== null) return { address, refused: why };
    const got = await page.evaluate(readCheap);
    const system = await page.evaluate(systemOf);
    const read = MarketingPageRead.safeParse(deep({ ...got, status,
      ...(system === null ? {} : { system }),
      address: page.url().slice(0, 400), wall: wall !== null }));
    return read.success ? { address, read: read.data } : { address,
      refused: "the page's reading did not fit its shape" };
  } catch (e) {
    return { address, refused: String((e as Error).message).split("\n")[0]!
      .slice(0, 300) };
  }
}

async function readBatch(o: SiteLookOptions, r: Ask) {
  return session(o, async (browser, refused) => {
    const reads: MarketingPageReadResult[] = [];
    const forbidden = robotsOf(o, browser, refused, r.allowed);
    for (const address of r.addresses) {
      // a closed page is not loaded at all
      const why = marketingSiteAddressCheck(address).ok || o.allowLocal
        ? await forbidden(address) : null;
      if (why !== null) {
        reads.push({ address, refused: why });
        continue;
      }
      reads.push(await watched(o, browser, refused, r.allowed,
        (page, net) => readPage(o, page, net, address, r.allowed)));
    }
    return reads;
  });
}

async function textOf(o: SiteLookOptions, r: { address: string;
  allowed: readonly string[] }) {
  const a = o.allowLocal ? { ok: true as const, url: r.address }
    : marketingSiteAddressCheck(r.address);
  if (!a.ok) throw new Failed(a.why);
  return session(o, (browser, refused) => watched(o, browser, refused,
    r.allowed, async (page) => {
      const secs = o.seconds ?? MARKETING_SITE_LIMITS.seconds;
      const resp = await page.goto(a.url, { waitUntil: "load",
        timeout: secs * 1000 });
      if (resp === null) throw new Failed("no answer");
      if (!r.allowed.includes(new URL(page.url()).hostname
        .toLowerCase())) {
        throw new Failed("the file is not on the client's own site");
      }
      return { status: resp.status(), text: String(deep(
        (await resp.text()).slice(0, 2_000_000))) };
    }));
}

/** Runs one call under a limit of time and turns what goes wrong into
 * a refusal. */
async function guarded<T extends object>(o: SiteLookOptions, n: number,
  f: () => Promise<T>) {
  const secs = (o.seconds ?? MARKETING_SITE_LIMITS.seconds) * n + 10;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, no) => {
    timer = setTimeout(() => no(new Failed(`the read took longer than ${
      secs} seconds`)), secs * 1000);
  });
  try { return marketingOk(await Promise.race([f(), late])); } catch (e) {
    return marketingRefuse("failed", String((e as Error).message)
      .split("\n")[0]!.slice(0, 300));
  } finally { clearTimeout(timer); }
}

/** The cheap read and the text of a file, over Chromium. */
export function createRead(o: SiteLookOptions):
  Pick<MarketingSite, "read" | "text"> {
  return {
    read: async (_client, r) => guarded(o, r.addresses.length,
      async () => ({ reads: await readBatch(o, r) })),
    text: async (_client, r) => guarded(o, 1, () => textOf(o, r)),
  };
}
