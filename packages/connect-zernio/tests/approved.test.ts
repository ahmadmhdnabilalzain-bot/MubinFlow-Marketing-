// The post door itself refuses a post that carries no approval,
// whoever calls it, and sends nothing.
import { describe, expect, it } from "vitest";
import { createZernio, fakeZernio } from "../src";

const post = { content: "Fresh bread", idempotencyKey: "k-approval-1",
  platforms: [{ platform: "instagram", accountId: "ig1" }],
  mediaItems: [{ type: "image" as const, url: "https://cdn.fake/m1" }],
  scheduledFor: "2026-12-24T15:30:00Z" };
const door = () => {
  const f = fakeZernio([]);
  return { f, z: createZernio({ apiKey: "k", http: f.http,
    now: () => "2026-12-23T00:00:00Z" }) };
};

describe("a post with no approval", () => {
  for (const [name, over] of [
    ["scheduled", {}],
    ["to go now", { scheduledFor: undefined, publishNow: true }],
    ["a draft that also says go now", { isDraft: true, publishNow: true }],
    ["approved at no readable time", { approval: { at: "yes" } }],
  ] as const) {
    it(`is refused when ${name}`, async () => {
      const { f, z } = door();
      await expect(z.post({ ...post, ...over } as never)).rejects
        .toThrow(/not approved/);
      expect(f.calls).toHaveLength(0);
    });
  }
  it("may still be checked (dry run) or saved as a draft", async () => {
    const { f, z } = door();
    await z.post({ ...post, dryRun: true });
    await z.post({ ...post, scheduledFor: undefined as never,
      isDraft: true, idempotencyKey: "k-approval-2" });
    expect(f.calls).toHaveLength(2);
  });
  it("an approved post goes, and the approval is not sent", async () => {
    const { f, z } = door();
    await z.post({ ...post, approval: { at: "2026-12-22T09:00:00Z" } });
    expect(f.calls).toHaveLength(1);
    expect(JSON.stringify(f.calls[0])).not.toContain("approval\":");
  });
});
