// robots.txt for websites (LEDGER 5dq): asked once an origin, through
// the same guard and door as the page, and obeyed as RFC 9309 says. A
// social profile is not a website here: it stays under the one-glance
// rule.
import { marketingSiteIsSocial } from "@payroll/contract";
import type { Page } from "playwright-core";
import { AGENT_TOKEN } from "./audit-crawl";
import {
  allowed, readStatus, robotsFor, UNREACHABLE, type Robots,
} from "./audit-robots";

export type Asked = { status: number; text: string };

/** The robots file of an origin, asked in a window the caller gives.
 * Status 0 is no answer. */
export async function askRobots(page: Page, origin: string,
  ms: number): Promise<Asked> {
  try {
    const r = await page.goto(`${origin}/robots.txt`,
      { waitUntil: "load", timeout: ms });
    return r === null ? { status: 0, text: "" }
      : { status: r.status(), text: await r.text() };
  } catch {
    return { status: 0, text: "" };
  }
}

const refusal = (got: Asked, robots: Robots, u: URL) => {
  if (readStatus(got.status) === "unreachable-all-disallowed") {
    return `${UNREACHABLE} (it answered ${got.status || "nothing"})`;
  }
  return allowed(robots, AGENT_TOKEN, u.pathname + u.search) ? null
    : "robots.txt does not allow this page for a visitor like this one";
};

/** Says, per address, why robots.txt forbids it, or null; each origin's
 * file is asked for once. */
export function robotsKeeper(ask: (origin: string) => Promise<Asked>) {
  const files = new Map<string, Asked>();
  return async (address: string): Promise<string | null> => {
    if (marketingSiteIsSocial(address)) return null;
    const u = new URL(address);
    let got = files.get(u.origin);
    if (got === undefined) {
      got = await ask(u.origin);
      files.set(u.origin, got);
    }
    return refusal(got, robotsFor(got.status, got.text), u);
  };
}
