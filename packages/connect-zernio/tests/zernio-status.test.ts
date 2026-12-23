// A status change is one intent, never a remembered answer; the status
// is read from the network, never assumed.
import { describe, expect, it } from "vitest";
import { createZernio, fakeZernio, readLiveStatus } from "../src";

const setUp = () => {
  const f = fakeZernio([]);
  f.campaigns.set("c1", { paused: false, spent: 0, body: {} });
  return { f, z: createZernio({ apiKey: "k", http: f.http }) };
};

describe("pausing a second time", () => {
  it("is made again, not believed from memory", async () => {
    const { f, z } = setUp();
    await z.pauseCampaign("c1", "facebook");
    f.campaigns.get("c1")!.paused = false;
    await z.pauseCampaign("c1", "facebook");
    expect(f.campaigns.get("c1")!.paused).toBe(true);
    expect(await z.campaignStatus("c1")).toBe("paused");
  });
  it("is one call when the same intent is repeated", async () => {
    const { f, z } = setUp();
    await z.pauseCampaign("c1", "facebook", "i1");
    f.campaigns.get("c1")!.paused = false;
    await z.pauseCampaign("c1", "facebook", "i1");
    expect(f.campaigns.get("c1")!.paused).toBe(false);
  });
});

describe("the status read", () => {
  it("is unknown unless it was read now", () => {
    expect(readLiveStatus({ platformStatus: "PAUSED",
      statusReadAt: null })).toBe("unknown");
    for (const [said, is] of [["ACTIVE", "live"], ["ENABLE", "live"],
      ["DISABLE", "paused"], ["DELETED", "ended"], ["X", "unknown"]]) {
      expect(readLiveStatus({ platformStatus: said,
        statusReadAt: "2026-12-23T00:00:00Z" })).toBe(is);
    }
  });
});
