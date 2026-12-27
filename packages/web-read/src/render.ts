// A page that needs a browser: Chromium, locked to the look's door
// (names resolved and judged once, there), every request judged, only
// reads sent, forms never submitted, nothing clicked or typed. The
// wait for the network is capped. A sign-in wall is reported.
import { launchQuiet }
  from "../../site-look/src/quiet-build.mjs";
import { marketingSiteAddressCheck } from "@payroll/contract";
import {
  findChromium, lock, signInWall, startDoor, watch, WALL_WORDS,
} from "@payroll/marketing-site-look";
import { chromium } from "playwright-core";
import { AGENT, type ReadOptions } from "./types";

export type Rendered = { html: string; status: number; finalUrl: string;
  notes: string[]; wall: boolean };

const guard = (local: boolean) => ({ request: async (a: string) => {
  if (/^(data|blob|about):/.test(a) || local) return null;
  const r = marketingSiteAddressCheck(a);
  return r.ok ? null : r.why;
} });

/** Loads the page in Chromium and gives back the settled HTML. */
export async function render(url: string, o: ReadOptions):
  Promise<Rendered> {
  const exe = o.chromium ?? findChromium();
  if (!exe) throw new Error("no Chromium was found on this machine");
  const door = await startDoor({ ...(o.allowLocal ? { allowLocal: true }
    : {}), ...(o.upstream ? { upstream: o.upstream } : {}) });
  const browser = await launchQuiet(chromium, { executablePath: exe,
    args: lock(door.address) });
  try {
    const context = await browser.newContext({ userAgent: AGENT,
      viewport: { width: 1366, height: 850 }, serviceWorkers: "block",
      acceptDownloads: false, permissions: [], locale: "en-GB" });
    const page = await context.newPage();
    const net = await watch(context, page, guard(o.allowLocal === true));
    net.onStop = () => door.stop();
    const ms = o.timeoutMs ?? 30000;
    const r = await page.goto(url, { waitUntil: "load", timeout: ms })
      .catch((e: Error) => {
        throw new Error(net.stop ?? `the page did not load: ${
          e.message.split("\n")[0]}`);
      });
    await page.waitForLoadState("networkidle", { timeout: 5000 })
      .catch(() => undefined);
    const status = r?.status() ?? 0;
    const why = await signInWall(page, status, url);
    if (o.screenshot) await page.screenshot({ path: o.screenshot })
      .catch(() => undefined);
    const notes = net.blocked.length > 0
      ? [`${net.blocked.length} request(s) not sent`] : [];
    if (why !== null) notes.push(`sign-in wall: ${why}; ${WALL_WORDS}`);
    return { html: await page.content(), status, finalUrl: page.url(),
      notes, wall: why !== null };
  } finally {
    door.stop();
    await browser.close().catch(() => undefined);
    await door.close();
  }
}
