// The launch gate where money starts (LEDGER 4sl): taking a real
// payment is launching, so a live key takes no money while any launch
// service has an open rival row. The data is imported (the web app
// bundles it); the rule is the `open` half of launchGate in
// tools/lib/rival-gaps.mjs, and tests/launch.test.ts holds the two
// together.
import type { PayPort } from "@payroll/marketing-signup";
import catalogue from "../../../org/service-chats.json";
import logo from "../../../org/rival-gaps/logo.json";
import seoGeo from "../../../org/rival-gaps/seo-geo.json";
import socialCampaigns from
  "../../../org/rival-gaps/social-campaigns.json";
import socialContent from "../../../org/rival-gaps/social-content.json";
import website from "../../../org/rival-gaps/website.json";

type Gaps = Record<string, { rows: { status: string }[] } | undefined>;
const GAPS: Gaps = { website, logo, "social-content": socialContent,
  "seo-geo": seoGeo, "social-campaigns": socialCampaigns };
const LAUNCH = catalogue.services.filter((s) => s.launch).map((s) => s.id);
const HOLDS = ["open", "building"];
export const TEST_KEY = /^(sk|rk)_test_/;

/** The launch services that may not launch yet. */
export function launchBlockers(services: string[] = LAUNCH,
  gaps: Gaps = GAPS): string[] {
  return services.filter((s) =>
    gaps[s]?.rows.some((r) => HOLDS.includes(r.status)) ?? true);
}

/** Said on the payment page; the reason is for our log alone. */
const CLOSED = "Card payments are not open yet.";
const closed = async () => ({ ok: false as const,
  code: "not-connected" as const, message: CLOSED });

/** A provider that takes nothing and accepts no call-back. A call-back
 * refused here is sent again by its provider, so none is lost. */
export const closedPort: PayPort = { create: closed, verify: closed };

/** The provider's port, taking no new money while a live key meets an
 * open gate. Only the taking is refused: the world still opens, so
 * invoices, verified call-backs and releases keep working. Anything
 * not plainly a test key counts as live. */
export function launchGated(key: string, port: PayPort): PayPort {
  if (TEST_KEY.test(key)) return port;
  const held = launchBlockers();
  if (held.length === 0) return port;
  console.error("live payments refused: the rival gate is not closed "
    + `for ${held.join(", ")} (node tools/rival-gaps-index.mjs)`);
  const hold = port.hold && { ...port.hold, createHold: closed,
    capture: closed };
  return { verify: port.verify, create: closed,
    ...(port.paidSince ? { paidSince: port.paidSince } : {}),
    ...(port.expire ? { expire: port.expire } : {}),
    ...(hold ? { hold } : {}) };
}
