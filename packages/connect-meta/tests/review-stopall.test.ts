// A "stop all" that stopped only some campaigns can be sent again under
// the same key, and stops what is left.
import { describe, expect, it } from "vitest";
import { ads, CLIENT, ready } from "./adskit";
import { json } from "./kit";

const KEY = (n: number) => `stop-key-${String(n).padStart(8, "0")}`;
const err = (code: number) => json(400, { error: { code,
  message: "try later" } });

describe("a partly failed stop all", () => {
  it("is finished by a repeat, and then remembered", async () => {
    let broken = true;
    const h = ads({ hook: (q) => broken && q.method === "POST"
      && /\/9302$/.test(new URL(q.url).pathname) ? err(2) : undefined });
    const { r, w } = await ready(h);
    const stop = () => r.ads.stopAll(w, CLIENT,
      { idempotencyKey: KEY(20) }) as Promise<any>;
    expect((await stop()).failed).toMatchObject([{ id: "9302" }]);
    broken = false;
    const again = await stop();
    expect(again).toMatchObject({ ok: true, failed: [],
      paused: [{ id: "9302" }] });
    expect(h.status.get("9302")).toBe("PAUSED");
    const n = h.seen.posts.length;
    expect(await stop()).toMatchObject({ ok: true, replayed: true });
    expect(h.seen.posts).toHaveLength(n);
  });
});
