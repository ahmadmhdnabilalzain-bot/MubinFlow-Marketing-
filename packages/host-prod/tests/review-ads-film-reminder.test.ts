// An ads order that waits for the client's own film file, through the
// real order machine, its watch and the order rules: one reminder a day
// naming the file, and the close on the day of every other wait.
import { describe, expect, it } from "vitest";
import { runOrderRules } from "@payroll/marketing-site-deploy";
import { at, C, ORDER } from "../../worker-service/tests/ads-kit";
import { youtube } from "../../worker-service/tests/ads-waits-kit";

describe("an order waiting for the client's film file", () => {
  it("is reminded daily by the file's name, then closed on day 30",
    async () => {
      const w = youtube();
      w.film.file = false; w.film.held = null;
      await w.start(); await w.days(1);
      let hour = 24;
      const env = { store: w.r.e.host.ports.store, now: () => at(hour) };
      const watch = { facts: async () => [await w.fact()] };
      const run = async () => {
        await runOrderRules(env as never, C, watch,
          w.r.records as never);
      };
      const sent = async () => {
        const got = await env.store.list(C, "client-message");
        return (got.ok ? got.records.map((x) => x.record as { id: string;
          reason: string; text: { en: string } }) : []);
      };
      for (; hour < 30 * 24; hour++) { await w.r.tick(at(hour)); await run(); }
      const nudges = async () => (await sent())
        .filter((m) => m.reason === "client-reminder");
      expect(await nudges()).toHaveLength(29);
      expect((await nudges())[0]!.text.en)
        .toContain("add the film file your YouTube link plays");
      expect((await sent()).filter((m) => m.reason === "order-closed"))
        .toEqual([]);
      await run();
      const closed = (await sent())
        .filter((m) => m.reason === "order-closed");
      expect(closed).toHaveLength(1);
      expect(closed[0]!.text.en).toContain("add the film file your "
        + "YouTube link plays on 2 December 2026");
      expect(await w.r.records.get("order-close", `${C}/${ORDER}`))
        .toMatchObject({ refund: false });
    }, 200_000);
});
