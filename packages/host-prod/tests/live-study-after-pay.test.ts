// A live run of the page study's gate (LEDGER 4vd, 4kg): a content
// order whose form is filed gets no study unit while it is unpaid; the
// verified payment, taken through the real order starter and the
// social machine, queues the study once, under the order's key.
// Real host, real queue, real records, real form writer.
// Run: npx vitest run packages/host-prod/tests/live-study-after-pay.test.ts
// (the test kit needs vitest); its output is filed in
// docs/verification/fix-followups-1.txt.
import { expect, it } from "vitest";
import { workRound } from "@payroll/marketing-queue";
import { machinesOf, orderStarter } from "../src";
import { pgRecords } from "../src/kv";
import { writeSocialForm } from "../src/social-form";
import { CLIENT, freshDb, host } from "../tests/kit";

const OID = "00000000-0000-4000-8000-0000000000a1";
const out: string[] = [];
const say = (k: string, v: unknown) => out.push(`${k}: ${
  typeof v === "string" ? v : JSON.stringify(v)}`);
const social = { orders: async () => [OID], facts: async () => ({
  briefConfirmed: true, paid: true, regulated: false, count: 1,
  business: "Demo" }),
makeSet: async () => ({ ok: true as const, pieces: [] }),
senior: async () => ({ ok: true as const }),
repair: async (_c: string, _o: string, p: never) => p,
revise: async (_c: string, _o: string, p: never) => p,
acts: async () => [], settle: async () => undefined,
deliver: async () => ({ ok: true as const, ref: "zips/x.zip",
  sha256: "a".repeat(64) }) };

it("queues the page study only once the order is paid", async () => {
  process.env["MARKETING_PAYMENTS"] = "1";
  const h = await host(await freshDb());
  const studies = async () => (await h.db.query("select unique_key "
    + "from queue_units where kind = 'profile-study'")).rows
    .map((r) => String(r["unique_key"]));
  h.useStartOrder(orderStarter(h, await machinesOf(h,
    { env: {}, social } as never, "w")));
  const form = await writeSocialForm(pgRecords(h.db, h.time.iso), CLIENT,
    OID, { platforms: [{ platform: "instagram", handle: "demo.bakes" }],
      goal: "orders", package: 1 });
  say("1 form filed, order unpaid", form.ok);
  say("2 study units while unpaid", await studies());
  await h.ports.store.create(CLIENT, "signup-payment", { id: "evt-live",
    client: CLIENT, order: OID, kind: "paid", amountFils: 100,
    at: new Date().toISOString() } as never);
  await h.queue.enqueue({ client: CLIENT, kind: "website-order-start",
    key: `order:${OID}`, payload: { order: OID } });
  await workRound({ db: h.db, now: h.time.ms, handlers: h.queue.handlers,
    id: "w", slots: 1, settings: h.queue.settings });
  say("3 verified payment taken; study units", await studies());
  await h.close();
  console.log(out.join("\n"));
  expect(out[1]).toBe("2 study units while unpaid: []");
  expect(out[2]).toContain(`study:${OID}`);
}, 60_000);
