// LEDGER 5dw, run live: an ads order goes from payment to its first
// released action with no plan approval asked, and a raise above the
// client's figure is refused. The production door and store; the
// platform is recorded (no network, no real ad account).
import fs from "node:fs";
import { expect, it } from "vitest";
import { actAds } from "../../packages/host-prod/src";
import { marketingFixture, marketingWorker } from
  "../../packages/marketing/src/marketing";
import { marketingPayloadHash } from "../../packages/contract/src";
import {
  FORM, launchAds, paidAdsClient, recordedPlatform,
} from "./ads-drive";
import { world } from "./world";

const OUT = process.env.PROOF_OUT;
const lines: string[] = [];
const say = (s: string) => { lines.push(s); };
const uid = (n: number) => `00000000-0000-4000-8000-0000000d${
  String(n).padStart(4, "0")}`;
const CAMP = uid(4);

it("payment to launch with no plan asked; a raise is refused", async () => {
  const p = recordedPlatform();
  const w = await world({ freshSessions: true, ads: p.seams });
  const c = await paidAdsClient(w, { did: (s) => say(`step: ${s}`) });
  say(`paid order ${c.order}, budget AED ${FORM.monthlyAdBudgetAed}`);
  const store = w.h.ports.store;
  const orders = await store.list(c.client, "signup-order") as any;
  const paid = orders.records.map((r: any) => r.record)
    .find((o: any) => o.adYes);
  say(`client's own budget yes on the order: AED ${paid?.adYes?.aed}`);
  const plan = await launchAds(c);
  say(`platform log after launch: ${p.log.join(", ")}`);
  expect(p.log).toContain("start");
  const asked = await c.keys();
  say(`messages queued: ${asked.join(", ")}`);
  expect(asked.filter((k) => /plan-approv/.test(k))).toEqual([]);

  const more = await actAds(w.h, { client: c.client, name: "Noor" },
    c.order, { kind: "approve-money", plan, totalAed: 9000 });
  say(`ads door, a client's act for AED 9000: ${more.ok ? "recorded"
    : `refused, ${more.why}`}; the platform is asked for nothing more`);
  await c.tick(20);
  say(`platform log after it: ${p.log.join(", ")}`);
  expect(p.log.filter((x) => x === "build").length).toBe(1);

  const figure = paid.adYes.aed as number;
  const body = { type: "raise-campaign-total", campaign: CAMP,
    newTotal: `${figure + 1}.00` };
  const hash = marketingPayloadHash("raise-campaign-total", body);
  const ref = uid(1);
  const put = async (kind: string, record: object) => {
    const r = await store.create(c.client, kind as never, record as never);
    if (!r.ok) throw new Error(`${kind}: ${r.message}`);
  };
  const spec = marketingFixture("campaign-spec") as any;
  await put("campaign-spec", { ...spec, id: uid(5), client: c.client,
    common: { ...spec.common, total: `${figure}.00` } });
  await put("platform-campaign", {
    ...marketingFixture("platform-campaign"), id: CAMP, spec: uid(5),
    client: c.client, state: "active", total: `${figure}.00` });
  await put("payload", { client: c.client,
    ref: { type: "raise-campaign-total", ref, hash }, body });
  const action = { id: uid(2), client: c.client,
    classId: "spend-above-client-budget", agent: "managing-director",
    platform: "meta-ads", carriesArabic: false, amount: "1.00",
    item: { type: "campaign", id: CAMP },
    payload: { type: "raise-campaign-total", ref, hash },
    dueAt: w.h.time.iso(), idempotencyKey: "raise-above-1",
    allowedBy: { by: "person", release: uid(3) }, state: "stored",
    attempts: 0 };
  await put("action", action);
  await put("release", { id: uid(3), client: c.client, screen: "queue",
    by: { userId: "u-1", name: "Noor", role: "client-owner" },
    personKind: "client", at: w.h.time.iso(),
    actions: [{ action: action.id, payloadHash: hash }] });
  const ran = await marketingWorker(w.h.ports,
    w.h.pg.capabilities.worker).runClient({ client: c.client });
  const answer = JSON.stringify(ran);
  say(`worker, raise to AED ${figure + 1} released by the client: `
    + answer);
  expect(answer).toContain("over-client-budget");
  if (OUT) fs.writeFileSync(OUT, `${lines.join("\n")}\n`);
});
