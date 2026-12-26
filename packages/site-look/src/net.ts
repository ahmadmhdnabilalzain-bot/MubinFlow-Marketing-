// What the look watches on the wire: every request is checked before
// it goes, nothing but a read goes out, and the weight, the count and
// the console's errors are kept. A page that tries to leave the
// client's own site ends the look, and then nothing more is sent.
import { NAME_SHIM } from "./name-shim.mjs";
import type {
  BrowserContext, CDPSession, Page,
} from "playwright-core";
import type { Guard } from "./guard";

const MAX_BYTES = 60 * 1024 * 1024;

/** Defaults hold unless a caller says otherwise: a capture may raise
 * the weight limit, or leave video and audio unloaded. */
export type WatchOptions = { maxBytes?: number; skipMedia?: boolean };

/** What was seen on the wire and the console. */
export type Net = {
  requests: number; bytes: number; sizes: Map<string, number>;
  console: string[]; blocked: string[];
  /** Hosts the door refused, with the reason, in the door's words. */
  refused: Map<string, string>;
  /** Set when the look must end: the reason, as words for the agent. */
  stop: string | null;
  /** Runs once when the look ends: nothing more may leave. */
  onStop: (() => void) | undefined;
};

/** Nothing is sent from a form, by a person or by the page's own
 * script: a submit is stopped in the page, and a send is refused on
 * the wire as well. `__name` is a helper some transpilers add to the
 * functions that are run in the page; the page has none, so it is set.
 * A frame starts no worker: one in another site's process could send
 * before the watch had reached it. */
const NO_SUBMIT = `${NAME_SHIM}
document.addEventListener("submit", (e) =>
  e.preventDefault(), true);
HTMLFormElement.prototype.submit = () => undefined;
HTMLFormElement.prototype.requestSubmit = () => undefined;
navigator.sendBeacon = () => true;
window.open = () => null;
window.SharedWorker = undefined;
if (window !== window.top) window.Worker = undefined;`;

function end(net: Net, why: string) {
  if (net.stop !== null) return;
  net.stop = why;
  net.onStop?.();
}

type Paused = { requestId: string; frameId?: string; resourceType?: string;
  request: { url: string; method: string } };

/** Decides one paused request, including each hop of a redirect:
 * Playwright's own routes never see a hop, the protocol's does. */
async function decide(net: Net, guard: Guard, cdp: CDPSession,
  main: string, e: Paused, skipMedia: boolean) {
  const page = e.resourceType === "Document" && e.frameId === main;
  let why: string | null = null;
  if (skipMedia && e.resourceType === "Media") {
    why = "video and audio left unloaded";
  } else if (!READS.includes(e.request.method)) {
    why = `${e.request.method} not sent`;
  } else {
    why = await guard.request(e.request.url, page);
    if (why !== null && page) end(net, why);
  }
  if (why !== null) net.blocked.push(why);
  const done = why === null
    ? cdp.send("Fetch.continueRequest", { requestId: e.requestId })
    : cdp.send("Fetch.failRequest", { requestId: e.requestId,
      errorReason: "BlockedByClient" });
  await done.catch(() => undefined);
}

const READS = ["GET", "HEAD"];

/** The protocol's watch below sees the page and no other. This one is
 * the whole window's: a frame of another site or a worker sends nothing
 * either, and a window the page opens loads nothing at all, so no script
 * of it ever runs. Such a window is left to close with the look: closing
 * it at once lets go of requests still held here. */
async function readOnly(context: BrowserContext, page: Page, net: Net) {
  await context.route("**/*", async (route) => {
    const request = route.request();
    let own = false; // a new window has no frame yet, and `frame` throws
    try { own = request.frame().page() === page; } catch { own = false; }
    const why = !own ? "a new window loads nothing"
      : READS.includes(request.method()) ? null
        : `${request.method()} not sent`;
    if (why === null) return route.fallback();
    net.blocked.push(why);
    await route.abort("blockedbyclient").catch(() => undefined);
  });
}

/** Starts watching a context and its page. */
export async function watch(context: BrowserContext, page: Page,
  guard: Guard, opts: WatchOptions = {}): Promise<Net> {
  const maxBytes = opts.maxBytes ?? MAX_BYTES;
  const net: Net = { requests: 0, bytes: 0, sizes: new Map(),
    console: [], blocked: [], refused: new Map(), stop: null,
    onStop: undefined };
  await context.addInitScript(NO_SUBMIT);
  await readOnly(context, page, net);
  const cdp = await context.newCDPSession(page);
  const tree = await cdp.send("Page.getFrameTree");
  cdp.on("Fetch.requestPaused", (e) => { void decide(net, guard, cdp,
    tree.frameTree.frame.id, e as Paused, opts.skipMedia === true); });
  await cdp.send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  await context.routeWebSocket(/.*/, (ws) => { void ws.close(); });
  context.on("request", () => { net.requests += 1; });
  context.on("requestfinished", (req) => { void req.sizes().then((s) => {
    const n = s.responseBodySize + s.responseHeadersSize;
    net.bytes += n;
    net.sizes.set(req.url(), s.responseBodySize);
    if (net.bytes > maxBytes) end(net, "the page is heavier than a "
      + "look may load");
  }).catch(() => undefined); });
  page.on("console", (m) => {
    if (m.type() === "error") net.console.push(m.text());
  });
  page.on("pageerror", (e) => { net.console.push(e.message); });
  return net;
}
