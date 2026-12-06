import { describe, expect, it } from "vitest";
import { marketingSwitches, marketingExpertUse } from "../../../src/marketing";
import { rig } from "./kit";
import { MARKETING_ARTIFACTS } from "@payroll/contract";

async function setup() {
  const r: any = await rig();
  const ports = r.ports;
  const rows = async (col: string) => ((await ports.store.list(r.client,
    col)) as any).records.map((x: any) => x.record);
  return { r, rows, ports, sw: marketingSwitches(ports as any) };
}
const audits = async (r: any) => ((await r.host.ports.audit
  .list(r.client)) as any).entries;

describe("choosing and ending 'let the expert decide'", () => {
  it("is the client owner's, audited, and idempotent", async () => {
    const { r, rows, sw } = await setup();
    const end = "2026-12-31";
    expect(await sw.chooseExpert({ session: r.member, client: r.client,
      end })).toMatchObject({ ok: false, code: "wrong-role" });
    const a: any = await sw.chooseExpert({ session: r.owner,
      client: r.client, end });
    expect(a).toMatchObject({ ok: true, already: false });
    const b: any = await sw.chooseExpert({ session: r.owner,
      client: r.client, end });
    expect(b).toMatchObject({ ok: true, already: true, choice: a.choice });
    expect(await rows("expert-choice")).toHaveLength(1);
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
    const { r, rows, sw, ports } = await setup();
    await sw.chooseExpert({ session: r.owner, client: r.client,
      end: "2026-12-31" });
    expect(await sw.endExpert({ session: r.owner, client: r.client }))
      .toMatchObject({ ok: true, already: false });
    expect((await rows("expert-choice"))[0])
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
    const { r, rows, ports } = await chosen();
    const u: any = await marketingExpertUse(ports as any, ask(r) as any);
    expect(u).toMatchObject({ ok: true, already: false });
    const rec = (await rows("expert-use"))[0];
    expect(rec.restsOn).toMatchObject({ name: "Sam Owner" });
    expect(rec.chain[0].role).toBe("maker");
    const ch = (await rows("expert-choice"))[0].id;
    const e = (await audits(r)).filter((x: any) => x.kind === "move");
    expect(e).toHaveLength(1);
    expect(e[0].refersTo).toEqual([ch, rec.id]);
    const again: any = await marketingExpertUse(ports as any,
      ask(r) as any);
    expect(again).toMatchObject({ ok: true, already: true });
    expect(await rows("expert-use")).toHaveLength(1);
  });
  it("is refused past the budget and keeps nothing", async () => {
    const { r, rows, ports } = await chosen();
    const u: any = await marketingExpertUse(ports as any, ask(r,
      { money: { stated: "500.00", committed: "499.00", adds: "2.00" } }
    ) as any);
    expect(u).toMatchObject({ ok: false, code: "rule-refused" });
    expect(u.message).toContain("over-budget");
    expect(await rows("expert-use")).toHaveLength(0);
  });
});
