// The browser of a check, locked to the door of `site-look`: every
// name is resolved and judged there, and every page guarded on the
// wire. Nothing is typed, sent or signed in.
import { chromium, type Browser, type BrowserContext, type Page }
  from "playwright-core";
import { findChromium, lock, startDoor, watch, type Door }
  from "@payroll/marketing-site-look";
import { makeGuard } from "../../site-look/src/guard";
import { launchQuiet } from "../../site-look/src/quiet-build.mjs";
import { CheckFailed, CheckRefused, type SiteCheckOptions }
  from "./types";

export const AGENT = "MubinFlow-SiteCheck/1.0";

/** The browser, the door and what stops them together. */
export type Locked = {
  browser: Browser;
  /** Installs the guard on a new page; remembers its net. */
  prepare(ctx: BrowserContext, page: Page): Promise<void>;
  /** The reason the check must end, if a page tried to leave. */
  stopped(): string | null;
  stop(): void; close(): Promise<void>;
};

export async function lockedBrowser(o: SiteCheckOptions): Promise<Locked> {
  const refused = new Map<string, string>();
  const door: Door = await startDoor({
    ...(o.allowLocal ? { allowLocal: true } : {}),
    ...(o.upstream ? { upstream: o.upstream } : {}),
    refused: (h, w) => { refused.set(h.toLowerCase(), w); } });
  const exe = o.chromium ?? findChromium();
  if (!exe) {
    await door.close();
    throw new CheckFailed("no Chromium was found on this machine");
  }
  const browser = await launchQuiet(chromium, { executablePath: exe,
    args: lock(door.address) }).catch(async (e) => {
    await door.close();
    throw e;
  });
  const own = new URL(o.url).hostname.toLowerCase();
  const hosts = o.hosts ?? [own, own.replace(/^www\./, ""),
    `www.${own.replace(/^www\./, "")}`];
  const guard = makeGuard(hosts, o.allowLocal ? { allowLocal: true } : {});
  const nets: Awaited<ReturnType<typeof watch>>[] = [];
  return { browser,
    prepare: async (ctx, page) => {
      const net = await watch(ctx, page, guard);
      net.refused = refused;
      net.onStop = door.stop;
      nets.push(net);
    },
    stopped: () => nets.find((n) => n.stop !== null)?.stop ?? null,
    stop: () => door.stop(),
    close: async () => {
      door.stop();
      await browser.close().catch(() => undefined);
      await door.close();
    } };
}

export { CheckRefused };
