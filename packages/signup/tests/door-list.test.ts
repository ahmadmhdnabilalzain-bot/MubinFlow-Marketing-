// LEDGER 5dp/5dq: nobody pays while one must of an ordered service's
// list is missing. The door reads the list itself, on every road.
import { describe, expect, it } from "vitest";
import { marketingIntakeSet } from "@payroll/marketing/marketing";
import { createFlow, storeListMissing, storeTiers } from "../src";
import { PERIOD, signedUp, supplier, world } from "./kit";
import { giveList } from "./list-kit";

const URLS = { success: "https://x.test/ok", cancel: "https://x.test/no" };
const SERVICE = "search-optimisation";

async function setup(service: string | undefined = SERVICE) {
  const w = world();
  const { client } = await signedUp(w);
  const flow = createFlow({ book: w.book, proof: w.proof.port,
    pay: w.pay.port, supplier, texts: w.texts, now: w.now,
    tiers: storeTiers(w.host.ports.store, w.now),
    studyFee: async () => null, prices: { [SERVICE]: 100_000 },
    listMissing: storeListMissing(w.host.ports.store) });
  const o = await flow.choose(client, "standard",
    { start: "2027-03-01", days: PERIOD.days }, service);
  if (!o.ok) throw new Error(o.message);
  const id = o.order.id;
  const give = (s: string, without: string[] = []) =>
    giveList(w.host.ports.store, client, id, s, without);
  return { w, flow, client, id, give,
    pay: () => flow.pay(client, id, URLS) };
}
const shut = { ok: false, code: "list-not-complete" };

describe("the payment door reads the list", () => {
  it("is shut with no intake at all", async () => {
    const d = await setup();
    expect(await d.pay()).toMatchObject(shut);
    expect(await d.flow.payState(d.client, d.id)).toMatchObject(shut);
  });
  it("names the one thing missing, and opens once it is in", async () => {
    const d = await setup();
    await d.give(SERVICE, ["approver"]);
    const r = await d.pay();
    expect(r).toMatchObject(shut);
    expect((r as { message: string }).message).toMatch(/approv/i);
    expect((r as { message: string }).message).toContain("come back");
    await d.give(SERVICE);
    expect(await d.pay()).toMatchObject({ ok: true });
  });
  it("closes again when a line reopens after the yes", async () => {
    const d = await setup();
    await d.give(SERVICE);
    expect(await d.flow.payState(d.client, d.id)).toEqual({ ok: true });
    await d.give(SERVICE, ["approver"]);
    expect(await d.pay()).toMatchObject(shut);
  });
  it("is shut while a yes stands in no message of theirs", async () => {
    const d = await setup();
    const own = marketingIntakeSet(SERVICE).stages
      .flatMap((s) => s.questions).find((q) => q.ownYes === true)!.field!;
    await giveList(d.w.host.ports.store, d.client, d.id, SERVICE, [], [own]);
    expect(await d.pay()).toMatchObject(shut);
    await d.give(SERVICE);
    expect(await d.pay()).toMatchObject({ ok: true });
  });
  it("is shut for a list filed for another order", async () => {
    const d = await setup();
    await giveList(d.w.host.ports.store, d.client, "another", SERVICE);
    expect(await d.pay()).toMatchObject(shut);
  });
  it("asks a tier order for every service in the tier", async () => {
    const d = await setup(undefined);
    expect(await d.pay()).toMatchObject(shut);
    await d.give("organic-social");
    await d.give("paid-social");
    expect(await d.pay()).toMatchObject(shut);
    await d.give(SERVICE);
    expect(await d.pay()).toMatchObject({ ok: true });
  });
});
