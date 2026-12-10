// The tag, pixel and consent inspector: one page, visited in fresh
// private windows, as a person would meet it. The first window reads
// what loads before any choice, presses the banner's accept, and reads
// what loads after; the second does the same with reject. Every
// vendor event is seen and then stopped on the wire, so that nothing
// is added to the client's own numbers; nothing is typed or sent.
import { MARKETING_SITE_LIMITS } from "@payroll/contract";
import type { Browser, Page } from "playwright-core";
import { withBrowser } from "./browse";
import { makeGuard, type Guard } from "./guard";
import { watch } from "./net";
import { Failed, load, window, type SiteLookOptions }
  from "./session";
import {
  choiceSource, readConsent, type ConsentState,
} from "./tags-consent";
import { buildReport, type Run, type Seen, type TagReport }
  from "./tags-report";
import { classify, RULES, type Rule } from "./tags-rules";

export type TagOptions = SiteLookOptions & {
  /** The vendors' request shapes; the built-in table if unset. */
  rules?: readonly Rule[];
  /** Milliseconds to wait for tags after load and after a press. */
  settleMs?: number;
};

/** The guard of the inspector: a vendor's events are seen and then
 * stopped, a vendor's library is let in so that it runs. */
function eventGuard(inner: Guard, rules: readonly Rule[]): Guard {
  return { request: async (address, isPage) => {
    const hit = classify(address, rules);
    if (hit !== null && hit.kind === "event") {
      return `${hit.vendor} event watched, not sent`;
    }
    return inner.request(address, isPage);
  } };
}

async function press(page: Page, state: ConsentState,
  want: "accept" | "reject"): Promise<string | null> {
  const c = state.controls.find((k) => k.choice === want);
  if (c === undefined) return null;
  const hit = page.getByRole("button", { name: c.label, exact: true })
    .first();
  try {
    await hit.click({ timeout: 3000 });
    return c.label;
  } catch { return null; }
}

/** One visit: load, read, press `want` (if given), read what follows. */
async function visit(o: TagOptions, browser: Browser,
  refused: Map<string, string>, url: string, allowed: readonly string[],
  want: "accept" | "reject"): Promise<Run> {
  const rules = o.rules ?? RULES;
  const w = await window(browser, "desktop");
  try {
    const net = await watch(w.context, w.page, eventGuard(
      makeGuard(allowed, o), rules));
    net.refused = refused;
    const seen: Seen[] = [];
    let when: Seen["when"] = "before";
    w.context.on("request", (req) => {
      const hit = classify(req.url(), rules);
      if (hit !== null) seen.push({ when, hit });
    });
    const secs = o.seconds ?? MARKETING_SITE_LIMITS.seconds;
    await load(w.page, url, net, secs * 1000);
    await w.page.waitForTimeout(o.settleMs ?? 1200);
    const state = await w.page.evaluate(readConsent, choiceSource()) as
      ConsentState;
    when = "after";
    const pressed = await press(w.page, state, want);
    if (pressed !== null) await w.page.waitForTimeout(o.settleMs ?? 1200);
    return { pressed, state, seen };
  } finally {
    await w.context.close().catch(() => undefined);
  }
}

/** Inspects one page: tags, pixels and consent before and after each
 * choice. `allowed` are the client's own hosts. */
export async function inspectTags(o: TagOptions, address: string,
  allowed: readonly string[]): Promise<TagReport> {
  try {
    return await withBrowser(o, async (browser, refused) => {
      const a = await visit(o, browser, refused, address, allowed,
        "accept");
      const r = a.state.controls.some((c) => c.choice === "reject")
        ? await visit(o, browser, refused, address, allowed, "reject")
        : null;
      return buildReport(address, a, r);
    });
  } catch (e) {
    throw e instanceof Failed ? e : new Failed(String(
      (e as Error).message).split("\n")[0]!.slice(0, 300));
  }
}
