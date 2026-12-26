// One old record for each list of allowed values that 5di shortened.
// A removed value never stops the store.
import { MARKETING_STANDING_RELEASES, marketingStatedWords }
  from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { loadFixture } from "../../../contract/tests/marketing-fixture";
import { product } from "../../../contract/tests/marketing-product-fixture";
import { MARKETING_COLLECTIONS, type MarketingCollection }
  from "../../src/marketing/ports/collections";
import { marketingHoldsRemoved, marketingReadRetired }
  from "../../src/marketing/ports/stored-retired";
import { marketingReadStored }
  from "../../src/marketing/ports/stored-upgrade";

type Rec = Record<string, any>;
const AT = "2026-12-11T08:00:00Z";
const ID = "00000000-0000-4000-8000-000000000001";
/** Today's sample of each kind that has no fixture. */
const MADE: Record<string, () => Rec> = {
  alarm: () => ({ client: "demo-bakery", kind: "post-behind",
    subject: "p1", raisedAt: AT, answerBy: AT, figures: "30 of 100",
    clientWords: "A post did less.", owner: "account-manager" }),
  "service-price": () => ({ client: "sample-cafe", service: "search",
    period: "2026-12-20-45d", priceForPeriod: "1500.00", tier: "growth",
    writtenAt: AT }),
  "service-order": () => ({ id: ID, client: "demo-cafe", route: "logo",
    inquiry: "brief-1", openedAt: AT, state: "inquiry" }),
  "intake-chat": () => ({ client: "demo-bakery", order: "o-1",
    service: "website", status: "open", scenario: null, turns: [],
    floor: {}, brief: {}, briefVersion: 0, uploads: [], study: null,
    ready: false, startedAt: AT }),
  "standing-release": () => {
    const k = MARKETING_STANDING_RELEASES.find((x) => x.basedOn !== null
      && x.fromLevel === 2)!;
    return { id: "clinic-release", kind: k.id, client: "test-clinic",
      owner: k.owner, basedOn: { artifact: k.basedOn, version: 1 },
      states: Object.fromEntries(marketingStatedWords(k.id)
        .map((w) => [w, `We state ${w}.`])), level: 2,
      limits: { budgetCap: "5000.00", perActionCap: "500.00", perDay: 3 },
      start: "2027-01-01", end: "2027-06-30", status: "active",
      releasedBy: { name: "Layla", role: "Director" },
      releasedOn: "2026-12-20" };
  },
  "logo-brief": () => {
    const f = loadFixture("logo-brief");
    return { client: "demo-bakery", envelope: { ...f.envelope,
      client: "demo-bakery" }, body: f.body };
  },
};
/** A record that is sound today, then given the old value. */
function old(name: string, put: (r: Rec) => void, collection?: string) {
  const r = MADE[name]?.() ?? product(name);
  if (collection) {
    const s = MARKETING_COLLECTIONS[collection as MarketingCollection];
    expect(s.schema.safeParse(r).error?.issues ?? [], `${name} sample`)
      .toEqual([]);
  }
  put(r);
  return r;
}
const DOC = { artifact: "account-plan", version: 1 };

/** A list entry holding the value is left out; the record is read. */
const CUT: [string, string, string, (r: Rec) => void, string][] = [
  ["services in scope", "scope", "scope",
    (r) => r.inScope.push("conversion"), "conversion"],
  ["services out of scope", "scope", "scope", (r) => r.out.push(
    { service: "email-and-messaging", reason: "Not sold" }),
  "email-and-messaging"],
  ["content kinds", "content-choice", "content-choice",
    (r) => r.kinds.push("customer-content"), "customer-content"],
  ["mix weights", "default-mix", "default-mix", (r) => r.weights.push(
    { kind: "customer-content", weight: 1 }), "customer-content"],
  ["documents built from", "task", "task",
    (r) => r.builtFrom.push(DOC), "account-plan"],
  ["ad platforms of a profile", "profile", "client-profile",
    (r) => r.links.push({ platform: "pinterest-ads",
      url: "https://pinterest.com/demo" }), "pinterest-ads"],
  ["how a client came", "profile", "client-profile",
    (r) => { r.cameBy = "proposal"; }, "cameBy"],
  ["where a logo is used", "document", "logo-brief", (r) => {
    r.body.uses.push({ use: "vehicle",
      smallest: "1 m", largest: "3 m" });
  }, "vehicle"],
];
/** A seat that has left is read as it is named. */
const KEPT: [string, string, string, (r: Rec) => void, string][] = [
  ["the seat of an action", "action", "action",
    (r) => { r.agent = "community-manager"; }, "community-manager"],
  ["the seat of a task", "task", "task",
    (r) => { r.agent = "colourist"; }, "colourist"],
];
/** The record is itself removed work: not read. */
const HIDDEN: [string, string, string, (r: Rec) => void][] = [
  ["action classes", "action", "action",
    (r) => { r.classId = "send-creator-brief"; }],
  ["document kinds", "task", "task",
    (r) => { r.artifact = "lifecycle-map"; }],
  ["money states", "provider-charge", "provider-charge",
    (r) => { r.state = "authorised"; }],
  ["release screens", "release", "release",
    (r) => { r.screen = "status"; }],
  ["platforms of a connection", "connection", "connection",
    (r) => { r.platform = "pinterest-ads"; }],
  ["alarm kinds", "alarm", "alarm", (r) => { r.kind = "rounds-near"; }],
  ["standing releases", "standing-release", "standing-release",
    (r) => { r.kind = "test-programme"; }],
  ["priced services", "service-price", "service-price",
    (r) => { r.service = "email"; }],
  ["order routes", "service-order", "service-order",
    (r) => { r.route = "profile"; }],
  ["chat services", "intake-chat", "intake-chat",
    (r) => { r.service = "conversion"; }],
];

describe("records stored before values were removed", () => {
  it.each(CUT)("%s: left out", (_n, c, name, put, gone) => {
    const was = old(name, put, c);
    const read = marketingReadStored(c, was);
    expect(read).toBeDefined();
    expect(JSON.stringify(read)).not.toContain(gone);
    expect(JSON.stringify(was)).toContain(gone);
  });
  it.each(KEPT)("%s: read as named", (_n, c, name, put, seat) => {
    expect(JSON.stringify(marketingReadStored(c, old(name, put, c))))
      .toContain(seat);
  });
  it.each(HIDDEN)("%s: not read", (_n, c, name, put) => {
    expect(marketingReadRetired(c, old(name, put, c)))
      .toEqual({ hidden: true });
  });
  it.each(["talent", "ugc-request", "ugc-strike"])(
    "%s: the whole kind is not read", (c) => {
      expect(marketingReadRetired(c, null)).toEqual({ hidden: true });
    });
  it("a fault no removal explains is not excused", () => {
    expect(marketingHoldsRemoved(
      old("task", (r) => { r.talent = "yes"; }))).toBe(false);
  });
});
