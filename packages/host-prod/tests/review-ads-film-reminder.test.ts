// An ads order that waits for the client's own film file, through the
// real order machine, its watch and the order rules: one reminder a day,
// and no close for a silence about a thing no message has named.
import { describe, expect, it } from "vitest";
import { runOrderRules } from "@payroll/marketing-site-deploy";
import { at, C, ORDER } from "../../worker-service/tests/ads-kit";
import { youtube } from "../../worker-service/tests/ads-waits-kit";

describe("an order waiting for the client's film file", () => {
  it("is reminded once a day for 40 days and never closed", async () => {
    const w = youtube();
    w.film.file = false; w.film.held = null;
    await w.start(); await w.days(1);
    let hour = 24;
    const env = { store: w.r.e.host.ports.store, now: () => at(hour) };
    const watch = { facts: async () => [await w.fact()] };
    for (; hour <= 40 * 24; hour++) {
      await w.r.tick(at(hour));
      await runOrderRules(env as never, C, watch, w.r.records as never);
    }
    const got = await env.store.list(C, "client-message");
    const sent = got.ok ? got.records.map((x) =>
      x.record as { id: string; reason: string }) : [];
    expect(sent.filter((m) => m.reason === "client-reminder"))
      .toHaveLength(40);
    expect(sent.filter((m) => m.reason === "order-closed")).toEqual([]);
    expect(await w.r.records.get("order-close", `${C}/${ORDER}`))
      .toBeUndefined();
  }, 200_000);
});
