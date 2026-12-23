// The hourly alarm pass is for clients. The operator's own books are
// kept in the same store and are not one.
import { describe, expect, it } from "vitest";
import { putPasses } from "../src";
import { CLIENT, freshDb, host } from "./kit";

describe("the alarm pass by the clock", () => {
  it("is queued for each client and never for our own books", async () => {
    const h = await host(await freshDb());
    const at = h.time.iso();
    await h.ports.store.create("operator-own", "client-number", { client:
      "operator-own", n: 12, owner: CLIENT, at });
    await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
      number: "C-0012", strict: false, createdAt: at });
    const all = await h.ports.store.operatorViewClientIds();
    expect(all.ok && all.clients).toEqual(
      expect.arrayContaining(["operator", "operator-own", CLIENT]));
    expect(await putPasses(h)).toBe(1);
    const units = await h.db.query("select client from queue_units "
      + "where kind = 'alarm-pass'");
    expect(units.rows.map((r) => r.client)).toEqual([CLIENT]);
  });
});
