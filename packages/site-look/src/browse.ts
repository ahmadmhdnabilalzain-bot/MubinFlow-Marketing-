// A browser for a batch of pages, locked to the door of the look: the
// door, the browser, and the table of hosts the door refused. Each
// caller opens a window of its own for each page.
import type { Browser } from "playwright-core";
import { startDoor } from "./proxy";
import { launch, type SiteLookOptions } from "./session";

/** Runs `work` with a locked browser, and closes everything after. */
export async function withBrowser<T>(o: SiteLookOptions,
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
