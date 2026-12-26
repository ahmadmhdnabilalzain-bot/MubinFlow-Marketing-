// The read-back asks under the paid order's own service (LEDGER 4tz):
// it books the cost and picks what the reader is shown. No service, or
// one the pool does not know, is refused before anything is asked.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { hostReadBack } from "../src/read-back-wiring";

const asked: string[] = [];
vi.mock("../src/model-ask", async (real) => ({
  ...await real<typeof import("../src/model-ask")>(),
  askOf: async (_: unknown, o: { service: string }) => {
    asked.push(`write ${o.service}`);
    return async () => '{"en":"Your order.","ar":"طلبك."}';
  },
  readerOf: async (_: unknown, o: { service: string }) => {
    asked.push(`check ${o.service}`);
    return async () => "OK";
  } }));
// the owner's hold (4ts) asks nothing; here it is off, so the call shows
vi.mock("../../../tools/lib/gen-loop-config.mjs",
  () => ({ loopConfig: () => ({ reviewHold: { held: false } }) }));

const page = async (service?: string) => (await hostReadBack({})).page({
  client: "c1", order: "o1", corrections: [], talks: [],
  keep: async () => {}, said: async () => "",
  facts: { order: service === undefined ? {} : { service } } });

beforeEach(() => { asked.length = 0; });

describe("the service of a read-back", () => {
  it.each([["website", "website"],
    ["logo-identity", "logo-and-identity"],
    ["organic-social", "social-content"],
    ["search-optimisation", "seo-geo"],
    ["paid", "social-campaigns"],
    ["paid-social", "social-campaigns"]])("a %s order asks as %s",
    async (ordered, pool) => {
      expect(await page(ordered)).toMatchObject({ en: "Your order." });
      expect(asked).toEqual([`write ${pool}`, `check ${pool}`]);
    });

  it.each([[undefined, /names no service/], ["always", /names no service/],
    ["payroll", /not a service/]])("refuses %s aloud, asking nothing",
    async (ordered, why) => {
      await expect(page(ordered)).rejects.toThrow(why);
      expect(asked).toEqual([]);
    });
});
