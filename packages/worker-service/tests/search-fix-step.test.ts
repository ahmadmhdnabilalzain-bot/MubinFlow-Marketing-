// The fix lane of the search order (LEDGER 4vy): offered after the
// hand-over, written only after the client's yes, rolled back on ask.
import { describe, expect, it } from "vitest";
import { CLIENT, rec, rig } from "../../connect-wordpress/tests/kit";
import { clientApprove } from "../src/search-client";
import { fixAct, type FixTools } from "../src/search-fix-step";
import {
  clientStep, newOrder, nextStep, tick, type SearchOrder, type SearchPorts,
} from "../src/search-order";
import {
  memoryFixLog, proposeFix, type FixDoor, type FixPorts,
} from "../src/search-fixes";
import type { Approval, FindingIn } from "../src/search-set";

const RULES = { seat: "performance-lead" };
const AT = "2026-12-20T08:00:00.000Z";
const ev = [{ url: "https://demo.example/p1/" }];
const FOUND: FindingIn[] = [{ id: "title-missing", level: "high",
  owner: "seo-specialist", count: 1, evidence: ev }];

async function lane(connected = true) {
  const r = await rig();
  r.fake.db.set("page:1", rec(1, { title: { raw: "About us" } }));
  let n = 0;
  const told: { key: string; en: string }[] = [];
  const ports: FixPorts = { door: r.wp as unknown as FixDoor,
    log: memoryFixLog(), now: () => AT, id: () => `fix-${++n}` };
  const tools: FixTools = { ports, propose: async (o) => {
    const x = await proposeFix(ports, o.client, o.set!, [{ kind: "title",
      type: "page", id: 1, finding: "title-missing",
      to: "About Demo Bakery" }]);
    return x.ok ? { ...x, left: [] } : x;
  } };
  const p: SearchPorts = {
    seen: async (_o: unknown, work: string) =>
      ({ brief: "b", client: "c", work }),
    audit: async (s) => s === "audit-onpage" ? FOUND : [],
    approve: async (_s, seat): Promise<Approval> => ({ seat,
      verdict: "approved", at: "", notes: [] }),
    store: async () => undefined,
    storeZip: async () => "zips/c1/stand-in.zip",
    tell: async (_o, key, _k, line) => { told.push({ key, en: line.en }); },
    ...(connected ? { fixes: async () => tools } : {}),
  };
  const o = newOrder("S-1", CLIENT, "https://demo.example/", false, undefined,
    ["en", "ar"]);
  clientStep(o, "brief"); clientStep(o, "readback", "yes");
  clientStep(o, "payment", "evt");
  return { r, p, o, told, writes: () => r.fake.log
    .filter((l) => l.method === "POST").length };
}

const toOffer = async (x: Awaited<ReturnType<typeof lane>>) => {
  await tick(x.o, x.p, AT, RULES);
  clientApprove(x.o);
  return tick(x.o, x.p, AT, RULES);
};

describe("the fix lane", () => {
  it("offers the changes and writes nothing before the yes", async () => {
    const x = await lane();
    const r = await toOffer(x);
    expect(x.o.done).toContain("handover");
    expect(x.o.fix?.status).toBe("offered");
    expect(x.o.fix?.at).toBe(AT);
    expect(r.waitingFor).toBe("fix-approval");
    expect(x.writes()).toBe(0);
    expect(x.told.map((t) => t.key)).toContain("search/S-1/fix-offer");
    // time passes and ticks run again: still nothing is written
    await tick(x.o, x.p, "2026-12-30T08:00:00.000Z", RULES);
    expect(x.writes()).toBe(0);
  });
  it("writes nothing that holds a private contact", async () => {
    const x = await lane();
    await toOffer(x);
    x.p.publicOf = async () => Object.assign([],
      { known: ["050 999 8888"] });
    const set = JSON.stringify(x.o.fix!.fix!.set)
      .replaceAll("About Demo Bakery", "Ring 050•999•8888");
    x.o.fix!.fix!.set = JSON.parse(set) as never;
    await fixAct(x.o, x.p, AT, "yes", "Client owner");
    await tick(x.o, x.p, AT, RULES).catch(() => undefined);
    expect(x.writes()).toBe(0);
    expect(x.o.fix!.status).not.toBe("applied");
  });
  it("applies after the yes, and only then", async () => {
    const x = await lane();
    await toOffer(x);
    expect(await fixAct(x.o, x.p, AT, "yes", "Client owner"))
      .toEqual({ ok: true });
    expect(x.writes()).toBe(0);
    const r = await tick(x.o, x.p, AT, RULES);
    expect(r.ran).toContain("fix-apply");
    expect(x.o.fix?.status).toBe("applied");
    expect(x.writes()).toBeGreaterThan(0);
    expect(x.r.fake.db.get("page:1")!["title"]).toMatchObject({
      raw: "About Demo Bakery" });
    expect(nextStep(x.o)).toBeNull();
  });
  it("writes nothing after a no, and says so", async () => {
    const x = await lane();
    await toOffer(x);
    await fixAct(x.o, x.p, AT, "no");
    await tick(x.o, x.p, AT, RULES);
    expect(x.o.fix?.status).toBe("declined");
    expect(x.writes()).toBe(0);
    expect(x.told.map((t) => t.key)).toContain("search/S-1/fix-declined");
  });
  it("refuses a yes when nothing was offered, and a second yes", async () => {
    const x = await lane();
    expect(await fixAct(x.o, x.p, AT, "yes")).toMatchObject({ ok: false });
    await toOffer(x);
    await fixAct(x.o, x.p, AT, "yes");
    expect(await fixAct(x.o, x.p, AT, "yes")).toMatchObject({ ok: false });
    expect(clientStep(x.o, "fix-approval", "x")).toMatchObject({
      ok: false });
  });
  it("puts the changes back when the client asks", async () => {
    const x = await lane();
    await toOffer(x);
    expect(await fixAct(x.o, x.p, AT, "rollback")).toMatchObject({
      ok: false });
    await fixAct(x.o, x.p, AT, "yes");
    await tick(x.o, x.p, AT, RULES);
    expect(await fixAct(x.o, x.p, AT, "rollback")).toEqual({ ok: true });
    await tick(x.o, x.p, AT, RULES);
    expect(x.o.fix?.status).toBe("rolled-back");
    expect(x.r.fake.db.get("page:1")!["title"]).toMatchObject({
      raw: "About us" });
    expect(x.told.map((t) => t.key)).toContain("search/S-1/fix-undone");
  });
  it("without a connected WordPress the lane is skipped", async () => {
    const x = await lane(false);
    const r = await toOffer(x);
    expect(r.waitingFor).toBeNull();
    expect(x.o.fix).toMatchObject({ status: "none" });
    expect(x.writes()).toBe(0);
  });
});
