// A resend after a crash, later than Zernio keeps an idempotency key (24
// hours): the post is looked up first, so it is never made twice.
import { describe, expect, it } from "vitest";
import { POSTS, type PostResult } from "../src/schedule-core";
import { runPostUnit } from "../src/schedule-send";
import { piece, rig } from "./schedule-kit";

const C = "demo-bakery", AT = "2026-12-21T06:10:00.000Z";
const signed = { how: "client-signed-in" as const,
  at: "2026-12-20T09:00:00Z", fingerprint: "f1" };

/** A post that Zernio took and whose result was then lost. */
async function lost() {
  const r = rig({ pieces: [piece({ approval: signed })] });
  await r.tick("2026-12-21T06:00:00.000Z");
  await r.tick(AT);
  const unit = r.queue[0]!.payload as never;
  const send = () => runPostUnit(r.e, r.ports, C, "o1", unit, AT);
  await send();
  await r.records.put(POSTS, `${C}/o1/s1`, undefined as never);
  r.fake.expireKeys();
  return { r, send };
}

describe("a resend after the key has lapsed", () => {
  it("finds the post already there and records it", async () => {
    const { r, send } = await lost();
    expect(await send()).toBe("posted");
    expect(r.fake.posts.size).toBe(1);
    expect(await r.records.get<PostResult>(POSTS, `${C}/o1/s1`))
      .toMatchObject({ state: "posted", postId: "post-1" });
  });
  it("is recorded as posted though its planned time has passed",
    async () => {
      const { r } = await lost();
      const unit = r.queue[0]!.payload as never;
      expect(await runPostUnit(r.e, r.ports, C, "o1", unit,
        "2026-12-30T06:00:00.000Z")).toBe("posted");
      expect(r.fake.posts.size).toBe(1);
    });
  it("sends nothing while it cannot be looked up", async () => {
    const { r, send } = await lost();
    r.fake.failNext("/posts", [500]);
    await expect(send()).rejects.toThrow(/busy/);
    expect(r.fake.posts.size).toBe(1);
  });
});
