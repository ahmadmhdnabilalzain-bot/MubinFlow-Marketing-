import { describe, expect, it } from "vitest";
import { marketingSwitches, marketingExpertUse } from "../../../src/marketing";
import { rig } from "./kit";
import { MARKETING_ARTIFACTS } from "@payroll/contract";

/** The two new collections, kept in memory, behind the real rest. */
function fakeStore() {
  const rows = new Map<string, { record: any; version: number }[]>();
  const ops = {
    list: async (_c: string, col: string, f?: (r: any) => boolean) =>
      ({ ok: true, records: (rows.get(col) ?? [])
        .filter((x) => !f || f(x.record)) }),
    create: async (_c: string, col: string, record: any) => {
      const l = rows.get(col) ?? [];
      if (l.some((x) => x.record.id === record.id)) {
        return { ok: false, code: "exists", message: "exists" };
      }
      rows.set(col, [...l, { record, version: 1 }]);
      return { ok: true };
    },
    replace: async (_c: string, col: string, record: any, v: number) => {
      const l = rows.get(col) ?? [];
      const at = l.findIndex((x) => x.record.id === record.id
        && x.version === v);
      if (at < 0) return { ok: false, message: "version" };
      l[at] = { record, version: v + 1 };
      return { ok: true };
    },
  };
  return { ops, rows,
    transaction: async (_c: string, step: any) => step(ops) };
}

async function setup() {
  const r: any = await rig();
  const store = fakeStore();
  const ports = { ...r.ports, store };
  return { r, store, ports, sw: marketingSwitches(ports as any) };
}
const audits = async (r: any) => ((await r.host.ports.audit
  .list(r.client)) as any).entries;

describe("choosing and ending 'let the expert decide'", () => {
  it("is the client owner's, audited, and idempotent", async () => {
    const { r, store, sw } = await setup();
    const end = "2026-12-31";
    expect(await sw.chooseExpert({ session: r.member, client: r.client,
      end })).toMatchObject({ ok: false, code: "wrong-role" });
    const a: any = await sw.chooseExpert({ session: r.owner,
      client: r.client, end });
    expect(a).toMatchObject({ ok: true, already: false });
    const b: any = await sw.chooseExpert({ session: r.owner,
      client: r.client, end });
    expect(b).toMatchObject({ ok: true, already: true, choice: a.choice });
    expect(store.rows.get("expert-choice")).toHaveLength(1);
    expect((await audits(r)).filter((e: any) => e.kind === "setting"))
      .toHaveLength(1);
  });
  it("refuses a period that is too long or already over", async () => {
    const { r, sw } = await setup();
    expect(await sw.chooseExpert({ session: r.owner, client: r.client,
      end: "2030-01-01" })).toMatchObject({ ok: false });
    expect(await sw.chooseExpert({ session: r.owner, client: r.client,
      end: "2000-01-01" })).toMatchObject({ ok: false });
  });
  it("can be ended at any time, then covers nothing", async () => {
    const { r, store, sw, ports } = await setup();
    await sw.chooseExpert({ session: r.owner, client: r.client,
      end: "2026-12-31" });
    expect(await sw.endExpert({ session: r.owner, client: r.client }))
      .toMatchObject({ ok: true, already: false });
    expect(store.rows.get("expert-choice")![0]!.record)
      .toMatchObject({ status: "ended" });
    expect(await sw.endExpert({ session: r.owner, client: r.client }))
      .toMatchObject({ ok: true, already: true });
    const u: any = await marketingExpertUse(ports as any, ask(r) as any);
    expect(u).toMatchObject({ ok: false, code: "rule-refused" });
  });
});

const E = MARKETING_ARTIFACTS.find((e) => e.signOff !== null
  && e.reviewers.length > 0 && e.approval === null)!;
const ask = (r: any, over: object = {}) => ({ client: r.client,
  covers: "piece", ref: { artifact: E.id, version: 1 }, major: false,
  required: [...E.reviewers],
  envelope: { artifact: E.id, client: r.client, version: 1,
    date: "2026-12-01", author: E.producer, status: "signed-off",
    builtFrom: [], openItems: [], handOff: [],
    reviews: E.reviewers.map((by) => ({ by, verdict: "agree",
      date: "2026-12-01" })),
    signOff: { by: E.signOff, date: "2026-12-01" } },
  money: { stated: "500.00", committed: "0.00", adds: "0.00" },
  regulatedSector: false, claims: { regulated: false, needsProof: false },
  flags: [], viewerHolds: [], ...over });

describe("a use of the choice", () => {
  async function chosen() {
    const s = await setup();
    await s.sw.chooseExpert({ session: s.r.owner, client: s.r.client,
      end: "2026-12-31" });
    return s;
  }
  it("is kept with whose choice it rests on, and audited", async () => {
    const { r, store, ports } = await chosen();
    const u: any = await marketingExpertUse(ports as any, ask(r) as any);
    expect(u).toMatchObject({ ok: true, already: false });
    const rec = store.rows.get("expert-use")![0]!.record;
    expect(rec.restsOn).toMatchObject({ name: "Sam Owner" });
    expect(rec.chain[0].role).toBe("maker");
    const ch = store.rows.get("expert-choice")![0]!.record.id;
    const e = (await audits(r)).filter((x: any) => x.kind === "move");
    expect(e).toHaveLength(1);
    expect(e[0].refersTo).toEqual([ch, rec.id]);
    const again: any = await marketingExpertUse(ports as any,
      ask(r) as any);
    expect(again).toMatchObject({ ok: true, already: true });
    expect(store.rows.get("expert-use")).toHaveLength(1);
  });
  it("is refused past the budget and keeps nothing", async () => {
    const { r, store, ports } = await chosen();
    const u: any = await marketingExpertUse(ports as any, ask(r,
      { money: { stated: "500.00", committed: "499.00", adds: "2.00" } }
    ) as any);
    expect(u).toMatchObject({ ok: false, code: "rule-refused" });
    expect(u.message).toContain("over-budget");
    expect(store.rows.get("expert-use")).toBeUndefined();
  });
});
