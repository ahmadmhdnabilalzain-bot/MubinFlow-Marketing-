import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { rig } from "./kit";
import { INHERITED } from "./inherited";

const inheritedValues = () => INHERITED.flatMap((s) => [s, { client: s,
  action: s, artifact: s, platform: s, piece: s, id: s, kind: s, type: s }]);

const walk = (o: object) => Object.entries(o)
  .filter(([, v]) => typeof v === "function") as
  [string, (i: unknown) => Promise<any>][];

const nasty = fc.oneof(fc.constant(null), fc.constant(undefined),
  fc.constant({}), fc.constant([]), fc.constant(""), fc.anything(),
  fc.record({ client: fc.anything(), piece: fc.anything(),
    period: fc.anything(), balances: fc.anything(),
    pieces: fc.anything(), session: fc.anything(),
    source: fc.anything(), payload: fc.anything(),
    signature: fc.anything(), id: fc.anything(),
    amount: fc.anything(), cardRef: fc.anything() }, { requiredKeys: [] }),
  fc.record({ client: fc.constant("demo-bakery"),
    balances: fc.anything(), pieces: fc.constant(null),
    reason: fc.anything(), period: fc.constant("2026-12") }));

describe("no method throws, whatever it is given", () => {
  it("answers every method of both services with a boolean ok",
    async () => {
      const r = await rig();
      const methods = [...walk(r.meter), ...walk(r.billing)];
      expect(methods.length).toBeGreaterThanOrEqual(11);
      for (const [name, f] of methods) {
        await fc.assert(fc.asyncProperty(nasty, async (v) => {
          const a = await f(v);
          expect(typeof a?.ok, name).toBe("boolean");
          if (!a.ok) expect(typeof a.code, name).toBe("string");
        }), { numRuns: 60 });
      }
      for (const [name, f] of methods) {
        for (const v of [null, undefined, 0, "x", [], {},
          ...inheritedValues()]) {
          expect(typeof (await f(v)).ok, name).toBe("boolean");
        }
      }
    });
  it("never throws from a store that fails", async () => {
    const r = await rig();
    const boom = new Proxy({}, { get: () => () => { throw new Error("x"); } });
    r.ports.store = boom as any;
    for (const [name, f] of [...walk(r.meter), ...walk(r.billing)]) {
      const a = await f({ client: "demo-bakery", period: "2026-12-01-31d" });
      expect(typeof a.ok, name).toBe("boolean");
    }
  });
});
