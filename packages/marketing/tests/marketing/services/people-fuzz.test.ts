import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  marketingPlan, marketingQueue, marketingSwitches,
} from "../../../src/marketing";
import { plannedRig, storePost } from "./people-kit";
import { INHERITED } from "./inherited";

const walk = (o: object) => Object.entries(o)
  .filter(([, v]) => typeof v === "function") as
  [string, (i: unknown) => Promise<any>][];

const nasty = fc.oneof(fc.constant(null), fc.constant(undefined),
  fc.constant({}), fc.constant([]), fc.constant(""), fc.anything(),
  fc.record({ client: fc.anything(), session: fc.anything(),
    action: fc.anything(), shown: fc.anything(), release: fc.anything(),
    batch: fc.anything(), artifact: fc.anything(), version: fc.anything(),
    period: fc.anything(), id: fc.anything(), documents: fc.anything(),
    cardRef: fc.anything(), review: fc.anything(), reason: fc.anything(),
    replies: fc.anything(), arabicCheck: fc.anything(),
    wordsData: fc.anything(), from: fc.anything(), to: fc.anything() },
  { requiredKeys: [] }));

function services(r: any) {
  const ports = r.ports;
  return [...walk(marketingQueue(ports, r.settings)),
    ...walk(marketingPlan(ports, r.billing, r.host.capabilities.billing)),
    ...walk(marketingSwitches(ports))];
}

const inheritedValues = () => INHERITED.flatMap((s) => [s, { client: s,
  action: s, artifact: s, platform: s, piece: s, id: s, kind: s, type: s }]);
const hostile = () => {
  const bomb = { get client(): string { throw new Error("x"); },
    get session(): string { throw new Error("x"); } };
  return [bomb, new Proxy({}, { get() { throw new Error("x"); },
    has() { throw new Error("x"); }, ownKeys() { throw new Error("x"); } }),
  Object.create(null), [bomb], () => 1, Symbol("s"), 10n];
};

describe("no method throws, whatever it is given", () => {
  it("walks every method of the three services with arbitrary values",
    async () => {
      const r = await plannedRig();
      const methods = services(r);
      expect(methods.length).toBe(17);
      for (const [name, f] of methods) {
        await fc.assert(fc.asyncProperty(nasty, async (v) => {
          const a = await f(v);
          expect(typeof a?.ok, name).toBe("boolean");
          if (!a.ok) expect(typeof a.code, name).toBe("string");
        }), { numRuns: 40 });
        for (const v of [...hostile(), null, undefined, 0, "x", [], {},
          ...inheritedValues()]) {
          expect(typeof (await f(v)).ok, name).toBe("boolean");
        }
      }
    });
  it("never throws from a store, an identity or a clock that fails",
    async () => {
      const boom = () => new Proxy({}, { get: () => () => {
        throw new Error("x"); } });
      for (const port of ["store", "identity", "audit", "clock"]) {
        const r = await plannedRig();
        await storePost(r, 1);
        const ports = { ...r.ports, [port]: boom() } as any;
        const all = [...walk(marketingQueue(ports, r.settings)),
          ...walk(marketingPlan(ports, r.billing, r.host.capabilities.billing)),
          ...walk(marketingSwitches(ports))];
        for (const [name, f] of all) {
          const a = await f({ session: r.owner, client: r.client,
            period: "2026-12-01-31d" });
          expect(typeof a.ok, `${port} ${name}`).toBe("boolean");
        }
      }
    });
  it("refuses a card number in any free text", async () => {
    const r = await plannedRig();
    const card = "4242 4242 4242 4242";
    expect(await r.switches.pause({ session: r.owner, client: r.client,
      reason: card })).toMatchObject({ ok: false,
      code: "card-number-refused" });
    expect(await r.queue.approveDocument({ session: r.owner,
      client: r.client, artifact: "budget-allocation", version: 1,
      proof: card })).toMatchObject({ ok: false,
      code: "card-number-refused" });
  });
});
