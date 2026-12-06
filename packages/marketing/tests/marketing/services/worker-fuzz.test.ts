import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { workerHost } from "./worker-kit";
import { INHERITED } from "./inherited";

const inheritedValues = () => INHERITED.flatMap((s) => [s, { client: s,
  action: s, artifact: s, platform: s, piece: s, id: s, kind: s, type: s }]);

const CODES = ["invalid-input", "not-permitted", "unavailable", "not-found",
  "not-waiting"];

describe("every method, with anything", () => {
  it("answers ok or a listed code, never throws, and acts on nothing",
    async () => {
      const h = await workerHost();
      const methods = Object.entries(h.worker)
        .filter(([, f]) => typeof f === "function") as
        [string, (x: unknown) => Promise<any>][];
      expect(methods.map((m) => m[0]).sort())
        .toEqual(["confirmHolder", "runClient", "runDue"]);
      const value = fc.oneof(fc.anything(), fc.jsonValue(),
        fc.record({ client: fc.anything(), action: fc.anything() }),
        fc.record({ client: fc.string(), action: fc.string() }),
        fc.constant(undefined), fc.constant(null));
      for (const [name, method] of methods) {
        await fc.assert(fc.asyncProperty(value, async (input) => {
          const r = await method(input);
          expect(typeof r.ok, name).toBe("boolean");
          if (!r.ok) expect(CODES).toContain(r.code);
        }), { numRuns: 150 });
      }
      for (const [name, method] of methods) {
        for (const input of inheritedValues()) {
          const r = await method(input);
          expect(typeof r.ok, name).toBe("boolean");
          if (!r.ok) expect(CODES).toContain(r.code);
        }
      }
      expect(h.conn.callLog()).toEqual([]);
    });
});
