// While an order only waits for the client, the team is never told that it
// stands still: the row names the client's turn, once a reminder is due.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { ADS_STEPS } from "../src/ads-core";
import { CLIENT_STEPS as LOGO_CLIENT, PAID_STEPS } from "../src/logo-order";
import { orderNet } from "../src/order-net";
import { CLIENT_STEPS } from "../src/order-steps";
import { memoryRecords } from "../src/records";

const C = "demo";
const at = (d: number) => new Date(Date.parse("2026-01-05T00:00:00.000Z")
  + d * 86_400_000).toISOString();

async function told(kind: string, state: object, days: number) {
  const store = marketingMemoryStore();
  const records = memoryRecords();
  await records.put(kind, `${C}/o1`, state);
  const env = { records, ports: {}, owner: "t",
    host: { ports: { store } } } as never;
  for (let d = 0; d < days; d += 1) await orderNet(env, C, at(d));
  const l = await store.list(C, "alarm");
  return l.ok ? l.records.map((r) => JSON.stringify(r.record)) : ["unread"];
}

const TURNS: [string, string][] = [
  ...LOGO_CLIENT.map((s) => ["logo-order", s] as [string, string]),
  ...Object.keys(CLIENT_STEPS).map((s) =>
    ["website-order", s] as [string, string]),
  ...["link", "creatives", "money"].filter((s) =>
    (ADS_STEPS as readonly string[]).includes(s))
    .map((s) => ["ads-order", s] as [string, string])];

describe("an order that only waits for its client", () => {
  it.each(TURNS)("%s at %s is never said to stand still",
    async (kind, step) => {
      const state = { step, since: at(0), failures: {}, held: {},
        creatives: {} };
      expect(await told(kind, state, 1)).toEqual([]);
      for (const row of await told(kind, state, 40)) {
        expect(row).toContain("waiting for the client since");
      }
    });
  it("a logo step of ours is still said to stand still", async () => {
    const [row] = await told("logo-order", { step: PAID_STEPS[1],
      since: at(0) }, 2);
    expect(row).toContain("stands still at");
  });
});
