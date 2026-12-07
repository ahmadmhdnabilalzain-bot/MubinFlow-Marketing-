import { describe, expect, it } from "vitest";
import { marketingIds, marketingMemoryIdentity } from "../../src/marketing";

const OPERATOR = { userId: "u-op", name: "Op", role: "operator" } as const;

describe("a session of the memory identity", () => {
  it("is 32 random bytes, never the same twice", () => {
    const id = marketingMemoryIdentity(marketingIds());
    const seen = new Set<string>();
    for (let i = 0; i < 50; i++) {
      const r = id.test.signIn(OPERATOR, null);
      if (!r.ok) throw new Error("sign-in refused");
      expect(r.session).toMatch(/^[0-9a-f]{64}$/);
      seen.add(r.session);
    }
    expect(seen.size).toBe(50);
  });

  it("is refused once it has lapsed, and not before", async () => {
    let now = 1_000_000;
    const id = marketingMemoryIdentity(marketingIds(),
      { ttlSeconds: 60, now: () => now });
    const r = id.test.signIn(OPERATOR, null);
    if (!r.ok) throw new Error("sign-in refused");
    now += 59_000;
    expect((await id.port.current(r.session)).ok).toBe(true);
    now += 2_000;
    const late = await id.port.current(r.session);
    expect(late.ok).toBe(false);
    if (!late.ok) expect(late.code).toBe("not-signed-in");
    const req = await id.port.require(r.session, "any", ["operator"]);
    expect(req.ok).toBe(false);
  });

  it("lasts twelve hours unless told otherwise", async () => {
    let now = 0;
    const id = marketingMemoryIdentity(marketingIds(), { now: () => now });
    const r = id.test.signIn(OPERATOR, null);
    if (!r.ok) throw new Error("sign-in refused");
    now = 12 * 3600_000 - 1;
    expect((await id.port.current(r.session)).ok).toBe(true);
    now = 12 * 3600_000;
    expect((await id.port.current(r.session)).ok).toBe(false);
  });

  it("answers only the signer and the client", async () => {
    const id = marketingMemoryIdentity(marketingIds());
    const r = id.test.signIn(OPERATOR, null);
    if (!r.ok) throw new Error("sign-in refused");
    const c = await id.port.current(r.session);
    expect(c).toEqual({ ok: true, signer: OPERATOR, client: null });
  });
});
