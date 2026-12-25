// A real logo order is never served by the stand-in makers: while a port
// the real ones need is missing, the order is paid, held with the reason
// and the team is told (5aw, 4ts, 4tr).
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { logoEvents } from "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import { logoWiring } from "../src/logo-wiring";
import { CLIENT, freshDb, host } from "./kit";

const paid = async () => {
  const h = await host(await freshDb());
  const w = logoWiring(h, () => ({ env: {} }) as never, "t");
  const at = h.time.iso();
  const r = await w.machine.paid({ client: CLIENT, order: "l1", at,
    event: { id: "evt-held", amountFils: 100 } });
  return { h, w, r, records: pgRecords(h.db, h.time.iso) };
};

describe("the logo order on the production host", () => {
  it("keeps the payment and says why making is held", async () => {
    const { h, r, records } = await paid();
    expect(r.ok).toBe(true);
    expect(r.message).toMatch(/held: .*MF_JOBS_ROOT/);
    expect(r.message).toMatch(/judging is held/);
    expect(await logoEvents(records).list(CLIENT, "l1")).toContainEqual(
      expect.objectContaining({ kind: "paid" }));
    await h.close();
  }, 60_000);

  it("makes nothing, lists nothing and tells the team", async () => {
    const { h, w, records } = await paid();
    const port = w.jobs.logoOrders!;
    expect(await port.orders(CLIENT)).toEqual([]);
    const ran = await port.run(CLIENT, "l1", "routes", h.time.iso());
    expect(ran).toMatchObject({ ok: false,
      message: expect.stringContaining("judging is held") });
    expect(await records.get("logo-work", `${CLIENT}/l1`)).toBeFalsy();
    const day = h.time.iso().slice(0, 10);
    expect(await h.alerts.book.get(`logo-held:${day}`)).toBeTruthy();
    await h.close();
  }, 60_000);

  it("imports no stand-in maker anywhere in the host", () => {
    const src = path.join(import.meta.dirname, "../src");
    const files = fs.readdirSync(src, { recursive: true, encoding: "utf8" })
      .filter((f) => f.endsWith(".ts"));
    // the search reached the host's source, so an empty answer means none
    expect(files).toContain("build.ts");
    const bad = files.filter((f) =>
      fs.readFileSync(path.join(src, f), "utf8").includes("standInMakers"));
    expect(bad).toEqual([]);
  });
});
