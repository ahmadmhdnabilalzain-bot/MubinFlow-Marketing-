// A post Zernio accepted is not out yet: it is kept as a public post only
// once it is read back as published, and a later failure is told.
import { describe, expect, it } from "vitest";
import { queuedMessages } from "../src/client-messages";
import { piece, rig } from "./schedule-kit";

const SIGNED = { how: "client-signed-in" as const,
  at: "2026-12-20T09:00:00Z", fingerprint: "f1" };
const NOW = "2026-12-21T06:00:00Z";
const AFTER = "2027-01-10T06:00:00Z";

async function sent(status: string) {
  const r = rig({ pieces: [piece({ approval: SIGNED })],
    cfg: { campaign: false } });
  const kept: unknown[] = [];
  r.ports.posted = async (x) => { kept.push(x); };
  await r.tick(NOW);
  await r.drain(NOW);
  for (const p of r.fake.posts.values()) {
    (p as { status: string }).status = status;
  }
  const said = async () => (await queuedMessages(r.records)).map((m) => m);
  return { r, kept, said };
}

describe("a post Zernio accepted", () => {
  it("is not kept as public while still scheduled", async () => {
    const { r, kept } = await sent("scheduled");
    expect(kept).toEqual([]);
    await r.tick(AFTER);
    expect(kept).toEqual([]);
  });
  it("is kept once, after it is read back as published", async () => {
    const { r, kept } = await sent("published");
    await r.tick(NOW); // its time has not come: not asked yet
    expect(kept).toEqual([]);
    await r.tick(AFTER);
    await r.tick(AFTER);
    expect(kept).toHaveLength(1);
    expect(kept[0]).toMatchObject({ piece: "s1", postId: "post-1" });
  });
  it("that failed later is told and never kept or sent again", async () => {
    const { r, kept, said } = await sent("failed");
    await r.tick(AFTER);
    await r.tick(AFTER);
    expect(kept).toEqual([]);
    const held = (await said()).filter((m) => m.key.includes("/held/s1/"));
    expect(held).toHaveLength(1);
    expect(held[0]!.en).toContain("did not publish");
    expect(r.queue).toHaveLength(0);
    expect(r.fake.posts.size).toBe(1);
  });
});
