// The door a calendar or paid plan goes through: an id is given once, an
// agent that follows the refusal files at the second try, and a task
// with no order files none.
import { afterEach, describe, expect, it } from "vitest";
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import { marketingIdsCheck }
  from "../../../src/marketing/services/toolhost-ids";
import {
  m2aRig, RIG, runFor, said, storeDoc, submission, type M2aRig,
} from "./m2a-kit";

const J1 = "C-0001-J001", J2 = "C-0001-J002";
const maker = MARKETING_ARTIFACTS.find((a) => a.id === "content-calendar")!
  .producer as string;
afterEach(() => { RIG.job = undefined; });

const taken = async (r: M2aRig) => {
  await r.ports.store.create(r.client, "job", { client: r.client,
    number: J2, n: 2, kind: "website", title: "Second",
    openedBy: { kind: "system", id: "test" },
    openedAt: "2026-12-01T00:00:00Z" } as never);
  const mine = RIG.job;
  RIG.job = J2;
  await storeDoc(r, "content-calendar", 1, "draft", {}, r.client);
  RIG.job = mine;
};
const submit = async (r: M2aRig, edit = (s: string) => s) => {
  const { host } = await runFor(r, maker, "start", "content-calendar", 1);
  const input = submission("content-calendar", 1, "for-review", r.client);
  return host.call("artifact_submit",
    JSON.parse(edit(JSON.stringify(input))));
};
const idsOf = async (r: M2aRig, job: string) => {
  const l = await r.ports.store.list(r.client, "document", (d) =>
    d.envelope.artifact === "content-calendar" && d.jobNumber === job);
  const body = (l as any).records[0]?.record.body;
  return body && Object.fromEntries(["postSlots", "postContent",
    "postMessage"].map((t) => [t, body[t].map((x: any) => x.id)]));
};

describe("the door of a calendar", () => {
  it("refuses ids an old calendar with no order holds", async () => {
    RIG.job = J1;
    const r = await m2aRig();
    // the first order was paid: an unpaid one is no order of the client
    const l: any = await r.ports.store.list(r.client, "signup-order",
      (o) => o.state !== "paid");
    for (const g of l.records) {
      const put = await r.ports.store.replace(r.client, "signup-order",
        { ...g.record, state: "paid",
          paidAt: "2026-11-20T00:00:00Z" }, g.version);
      expect(put.ok).toBe(true);
    }
    await r.ports.store.create(r.client, "job", { client: r.client,
      number: J2, n: 2, kind: "website", title: "Second",
      openedBy: { kind: "system", id: "test" },
      openedAt: "2026-12-01T00:00:00Z" } as never);
    RIG.job = undefined;
    await storeDoc(r, "content-calendar", 1, "draft", {}, r.client);
    RIG.job = J2;
    expect(said(await submit(r) as never)).toMatch(/given once/);
  });

  it("is refused once, and filed by an agent that does as told",
    async () => {
      RIG.job = J1;
      const r = await m2aRig();
      await taken(r);
      const first = await submit(r);
      const why = said(first as never);
      expect(why).toMatch(/given once/);
      const swaps = [...why.matchAll(/(\w+_\d{6}_\d{3}) \(use (\w+)\)/g)];
      expect(swaps.length).toBeGreaterThan(0);
      const second = await submit(r, (json) => swaps.reduce(
        (s, [, was, now]) => s.replaceAll(was!, now!), json));
      expect(said(second as never)).toBe("");
      const tables = await idsOf(r, J1);
      const free = swaps.map((s) => s[2]).sort();
      for (const ids of Object.values(tables) as string[][]) {
        expect([...ids].sort()).toEqual(free);
      }
    });

  it("is shut to a task with no order", async () => {
    const r = await m2aRig();
    await taken(r);
    expect(said(await submit(r) as never)).toMatch(/has no order/);
  });
});

const asked = (names: string[]) => ({ document: {
  envelope: { artifact: "paid-media-plan", version: 1 },
  body: { structure: { campaigns: names.map((name) => ({ name })) } } } }
) as never;
const check = (job: string | undefined, docs: object[], names: string[]) =>
  marketingIdsCheck(
    { run: { client: "c", task: { jobNumber: job } } } as never,
    { list: async (_c: string, kind: string, keep: any) => ({
    ok: true, records: (kind === "document" ? docs : []).filter(
      (d) => keep(d)).map((record) => ({ record })) }) } as never,
    asked(names));
const plan = (jobNumber: string, name: string) => ({ jobNumber,
  envelope: { artifact: "paid-media-plan", version: 1 },
  body: { structure: { campaigns: [{ name }] } } });

describe("campaign names", () => {
  it("of two Arabic campaigns do not clash", async () => {
    expect(await check(J2, [plan(J1, "رمضان")], ["العيد"])).toBeNull();
    expect(JSON.stringify(await check(J2, [plan(J1, "رمضان")], ["رمضان"])))
      .toMatch(/given once/);
  });

  it("that make one key in one plan are refused, naming both",
    async () => {
      const got = JSON.stringify(await check(J1, [],
        ["Summer Sale", "summer-sale"]));
      expect(got).toContain("Summer Sale and summer-sale");
    });

  it("an order already holds stay its own", async () => {
    const both = [plan(J1, "Eid"), plan(J2, "Eid")];
    expect(await check(J1, both, ["Eid"])).toBeNull();
  });
});
