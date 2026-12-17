// The order of the paths at the hosting step (LEDGER 4np): grant,
// then guide, then the assisted path only when asked or when a stuck
// ticket at hosting has come in. Planted faults, each seen failing
// then removed: the order array swapped; `assisted` always available.
import { describe, expect, it } from "vitest";
import {
  marketingHostingPaths, MARKETING_HOSTING_ORDER, type HostingNext,
} from "../src";

const connect = (o: { provider?: string; route?: boolean;
  guide?: boolean } = {}): HostingNext => ({ kind: "connect",
  provider: o.provider ?? "GoDaddy", note: "", preparedBy: {} as never,
  route: o.route ? { method: "scoped-token", provider: "x", steps: [],
    note: "", guide: "g", agentActs: true, url: "https://x.test/",
    preparedBy: {} as never } : null,
  guide: o.guide === false ? { ready: false, text: "no",
    servedBy: {} as never } : { ready: true, id: "godaddy", lang: "en",
    steps: [], screens: [], servedBy: {} as never } });
const ids = (p: { id: string; available: boolean }[]) =>
  p.map((x) => `${x.id}:${x.available}`);

describe("the three paths, in order", () => {
  it("are grant, guide, assisted, always in that order", () => {
    expect(MARKETING_HOSTING_ORDER).toEqual(["grant", "guide", "assisted"]);
    const p = marketingHostingPaths(connect({ route: true }),
      { asked: false, tickets: [] });
    expect(p.map((x) => x.id)).toEqual(["grant", "guide", "assisted"]);
  });
  it("offers the assisted path only when asked or a stuck ticket came",
    () => {
      const n = connect();
      expect(ids(marketingHostingPaths(n, { asked: false, tickets: [] })))
        .toEqual(["grant:false", "guide:true", "assisted:false"]);
      expect(ids(marketingHostingPaths(n, { asked: true, tickets: [] }))[2])
        .toBe("assisted:true");
      const stuck = [{ state: "open" as const,
        offers: "assisted-path" as const }];
      expect(ids(marketingHostingPaths(n, { asked: false,
        tickets: stuck }))[2]).toBe("assisted:true");
      const closed = [{ state: "closed" as const,
        offers: "assisted-path" as const }];
      expect(ids(marketingHostingPaths(n, { asked: false,
        tickets: closed }))[2]).toBe("assisted:false");
    });
  it("does not offer it for a provider it has no pages for", () => {
    const p = marketingHostingPaths(connect({ provider: "Namecheap" }),
      { asked: true, tickets: [] });
    expect(p[2]).toMatchObject({ available: false, why: "no-provider" });
  });
});
