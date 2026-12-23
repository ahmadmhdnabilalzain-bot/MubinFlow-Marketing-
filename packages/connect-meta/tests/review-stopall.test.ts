// A "stop all" that stopped only some campaigns can be sent again under
// the same key, and stops what is left.
import { describe, expect, it } from "vitest";
import { ads, CLIENT, ready } from "./adskit";
import { json } from "./kit";

const KEY = (n: number) => `stop-key-${String(n).padStart(8, "0")}`;
const err = () => json(400, { error: { code: 2, message: "try later" } });

/** A stand-in that lists what still runs, as Meta does. */
function running() {
  const x = { broken: true, h: undefined as any };
  x.h = ads({ hook: (q) => {
    const path = new URL(q.url).pathname;
    if (q.method === "GET" && /act_\d+\/campaigns$/.test(path)) {
      return json(200, { data: ["9301", "9302"]
        .filter((id) => x.h.status.get(id) !== "PAUSED")
        .map((id) => ({ id, name: id })) });
    }
    return x.broken && q.method === "POST" && /\/9302$/.test(path)
      ? err() : undefined;
  } });
  return x;
}

async function half() {
  const x = running();
  const { r, w } = await ready(x.h);
  const stop = () => r.ads.stopAll(w, CLIENT,
    { idempotencyKey: KEY(20) }) as Promise<any>;
  expect((await stop()).failed).toMatchObject([{ id: "9302" }]);
  x.broken = false;
  return { x, stop };
}

describe("a partly failed stop all", () => {
  it("is finished by a repeat, and then remembered", async () => {
    const { x, stop } = await half();
    expect(await stop()).toMatchObject({ ok: true, failed: [],
      paused: [{ id: "9302" }] });
    expect(x.h.status.get("9302")).toBe("PAUSED");
    const n = x.h.seen.posts.length;
    expect(await stop()).toMatchObject({ ok: true, replayed: true });
    expect(x.h.seen.posts).toHaveLength(n);
  });
  it("pauses again one that was switched on in between", async () => {
    const { x, stop } = await half();
    x.h.status.set("9301", "ACTIVE");
    await stop();
    expect(x.h.status.get("9301")).toBe("PAUSED");
  });
});
