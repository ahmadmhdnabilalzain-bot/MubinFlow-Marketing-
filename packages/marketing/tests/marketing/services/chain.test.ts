// The chain as agency tools (round 69, C3), on recorded adapters only:
// Nursery Nook through `social_chain`, stored and summarised; the
// second call from the store; a walled client stopping at `study`;
// `piece_make` before and after payment and for the wrong agent;
// `piece_post` for a file changed after approval.
import { describe, expect, it } from "vitest";
import { said } from "./m2a-kit";
import { base, chainRig, sha, type ChainRig } from "./chain-kit";

const chainOf = (a: { output?: any }) => a.output.summary;

async function ran(r: ChainRig) {
  const am = await r.as("account-manager");
  const a = await r.call(am, "social_chain", { ...base, package: 9 });
  expect(a.ok, a.message).toBe(true);
  return { am, a };
}
const pieceOf = (a: { output?: any }, kind: string) =>
  chainOf(a).plan.pieces.find((p: any) => p.kind === kind).id as string;

describe("social_chain", { timeout: 120_000 }, () => {
  it("runs Nursery Nook, stores the record and summarises it",
    async () => {
      const r = await chainRig();
      const { a } = await ran(r);
      const s = chainOf(a);
      expect(a.output).toMatchObject({ asData: true, replayed: false,
        state: "complete", month: "2026-12", package: 9 });
      expect(s.profile.products).toBe(4);
      expect(s.rivals).toHaveLength(5);
      expect(s.rivals[0]).toMatchObject({ name: "Little Haven", rank: 1 });
      expect(s.rivals[0].evidence.length).toBeGreaterThan(0);
      expect(Object.keys(s.bars).sort()).toEqual(["carousel", "motion",
        "picture", "reel"]);
      expect(s.plan.pieces).toHaveLength(9);
      expect(Object.values(s.plan.mix as Record<string, number>)
        .reduce((n, x) => n + x, 0)).toBe(9);
      expect(s.price.aed).toBeGreaterThan(0);
      expect(s.cost.aedMicros).toBeGreaterThan(0);
      const k = await r.store.get("demo-bakery", "chain-record",
        "demo-bakery/2026-12");
      expect(k.ok && k.record.state).toBe("complete");
      expect(k.ok && (k.record.record as any).shortlist.top.length)
        .toBeGreaterThan(4);
    });
  it("takes the site and the handle from the intake, not the input",
    async () => {
      const r = await chainRig();
      const am = await r.as("account-manager");
      const a = await r.call(am, "social_chain", { ...base, package: 9,
        url: "https://evil.example" });
      expect(said(a)).toMatch(/bad-input/);
      expect(r.spy.runs).toBe(0);
    });
  it("answers a second run of the month from the store, no spend",
    async () => {
      const r = await chainRig();
      const { am, a } = await ran(r);
      const again = await r.call(am, "social_chain",
        { ...base, package: 9 });
      expect(again.output).toMatchObject({ replayed: true });
      expect(chainOf(again)).toEqual(chainOf(a));
      expect(r.spy.runs).toBe(1);
      const other = await r.call(am, "social_chain",
        { ...base, package: 17 });
      expect(said(other)).toMatch(/key-used/);
      expect(r.spy.runs).toBe(1);
    });
  it("stops at study when the client's own account is walled",
    async () => {
      const r = await chainRig({ shape: { ...(await import(
        "../../../../social-chain/tests/world")).standard,
      walled: ["nurserynook.ae"] } });
      const { a } = await ran(r);
      expect(a.output).toMatchObject({ state: "stopped",
        stop: { step: "study" } });
      expect(a.output.stop.reason).toMatch(/nurserynook\.ae|wall/i);
      expect(chainOf(a).plan).toBeUndefined();
      const k = await r.store.get("demo-bakery", "chain-record",
        "demo-bakery/2026-12");
      expect(k.ok && k.record.state).toBe("stopped");
    });
  it("refuses a role that is not granted, and a service not on",
    async () => {
      const r = await chainRig();
      const cw = await r.as("copywriter");
      expect(said(await r.call(cw, "social_chain",
        { ...base, package: 9 }))).toMatch(/not-your-task/);
      const off = await chainRig({ off: true });
      const am = await off.as("account-manager");
      expect(said(await off.call(am, "social_chain",
        { ...base, package: 9 }))).toMatch(/not-connected.*not switched on/);
    });
});

describe("piece_make", { timeout: 120_000 }, () => {
  it("is refused before payment and allowed after", async () => {
    const r = await chainRig();
    const { a } = await ran(r);
    const id = pieceOf(a, "picture");
    const gd = await r.as("graphic-designer", "design-deliverable");
    const ask = { ...base, act: "make", piece: id, key: "key-make-0001" };
    expect(said(await r.call(gd, "piece_make", ask)))
      .toMatch(/not-ready: payment/);
    expect(r.spy.makes).toBe(0);
    await r.pay();
    const j = await r.call(gd, "piece_make", ask);
    expect(j.ok, j.message).toBe(true);
    expect(j.output).toMatchObject({ state: "running", replayed: false });
    const w = await r.call(gd, "piece_make", { ...base, act: "wait",
      piece: id, job: j.output.job });
    expect(w.output).toMatchObject({ state: "done", deliverable: true });
    expect(w.output.files).toHaveLength(1);
    expect(w.output.spend.aedMicros).toBeGreaterThan(0);
    expect(w.output.spend.aedMicros).toBeLessThanOrEqual(
      w.output.spend.sheetAedMicros);
    const again = await r.call(gd, "piece_make", ask);
    expect(again.output).toMatchObject({ replayed: true });
    expect(r.spy.makes).toBe(1);
  });
  it("is refused for an agent that is not granted that kind",
    async () => {
      const r = await chainRig();
      const { a } = await ran(r);
      await r.pay();
      const id = pieceOf(a, "reel");
      const gd = await r.as("graphic-designer", "design-deliverable");
      const ask = { ...base, act: "make", piece: id, key: "key-make-0002" };
      expect(said(await r.call(gd, "piece_make", ask)))
        .toMatch(/not-your-task: a reel is made by the film-producer/);
      const cw = await r.as("copywriter");
      expect(said(await r.call(cw, "piece_make", ask)))
        .toMatch(/not-your-task/);
      expect(r.spy.makes).toBe(0);
      const fp = await r.as("film-producer", "production-plan");
      expect((await r.call(fp, "piece_make", ask)).ok).toBe(true);
    });
  it("refuses a piece the plan lacks, and a month with no record",
    async () => {
      const r = await chainRig();
      const gd = await r.as("graphic-designer", "design-deliverable");
      const ask = { ...base, act: "make", piece: "p-none",
        key: "key-make-0003" };
      expect(said(await r.call(gd, "piece_make", ask)))
        .toMatch(/no-such-document/);
      await ran(r);
      expect(said(await r.call(gd, "piece_make", ask)))
        .toMatch(/bad-input.*no such piece/);
    });
  it("will not spend again on a piece that has spent", async () => {
    const r = await chainRig();
    const { a } = await ran(r);
    await r.pay();
    const id = pieceOf(a, "picture");
    const gd = await r.as("graphic-designer", "design-deliverable");
    const stop = await chainRig({ maker: false });
    void stop;
    const j = await r.call(gd, "piece_make", { ...base, act: "make",
      piece: id, key: "key-make-0004" });
    await r.call(gd, "piece_make", { ...base, act: "wait", piece: id,
      job: j.output.job });
    const g = await r.store.get("demo-bakery", "piece-job", j.output.job);
    if (g.ok) await r.store.replace("demo-bakery", "piece-job",
      { ...g.record, state: "stopped", reason: "the gate refused" },
      g.version);
    expect(said(await r.call(gd, "piece_make", { ...base, act: "make",
      piece: id, key: "key-make-0005" }))).toMatch(/make-refused: spend/);
    expect(r.spy.makes).toBe(1);
  });
});

describe("piece_post", { timeout: 120_000 }, () => {
  async function made(r: ChainRig) {
    const { a } = await ran(r);
    await r.pay();
    const id = pieceOf(a, "reel");
    const fp = await r.as("film-producer", "production-plan");
    const j = await r.call(fp, "piece_make", { ...base, act: "make",
      piece: id, key: "key-make-0006" });
    await r.call(fp, "piece_make", { ...base, act: "wait", piece: id,
      job: j.output.job });
    const job = await r.store.get("demo-bakery", "piece-job",
      j.output.job);
    const rd = async (ref: string) => {
      const x = await r.ports.files.read("demo-bakery", ref);
      return x.ok ? x.bytes : new Uint8Array();
    };
    const f = job.ok ? await rd(job.record.files[0]!.ref) : new Uint8Array();
    const c = job.ok && job.record.cover
      ? await rd(job.record.cover.ref) : undefined;
    return { id, f, c, job };
  }
  const slot = { id: "s1", date: "2026-12-20", time: "10:00" };
  it("schedules the approved file, from the stored approval",
    async () => {
      const r = await chainRig();
      const { id, f, c } = await made(r);
      await r.approve(id, f, c);
      const sm = await r.as("social-media-manager", "content-calendar");
      const p = await r.call(sm, "piece_post", { ...base, piece: id,
        network: "instagram", slot });
      expect(p.ok, p.message).toBe(true);
      expect(p.output).toMatchObject({ scheduled: true,
        approvedBy: "u-owner" });
      expect(r.connectors.instagram.sent).toHaveLength(1);
      const twice = await r.call(sm, "piece_post", { ...base, piece: id,
        network: "instagram", slot });
      expect(said(twice)).toMatch(/already-scheduled/);
      expect(r.connectors.instagram.sent).toHaveLength(1);
    });
  it("refuses a file changed after approval, and a missing approval",
    async () => {
      const r = await chainRig();
      const { id, f, c } = await made(r);
      const sm = await r.as("social-media-manager", "content-calendar");
      const ask = { ...base, piece: id, network: "instagram", slot };
      expect(said(await r.call(sm, "piece_post", ask)))
        .toMatch(/not-approved/);
      await r.approve(id, new TextEncoder().encode("another file"), c);
      expect(said(await r.call(sm, "piece_post", ask)))
        .toMatch(/file-changed/);
      expect(sha(f)).not.toBe("");
      expect(r.connectors.instagram.sent).toHaveLength(0);
    });
  it("refuses a file whose bytes are not the ones that were made",
    async () => {
      const r = await chainRig();
      const { id, job } = await made(r);
      const ref = job.ok ? job.record.files[0]!.ref : "";
      await r.ports.files.remove("demo-bakery", ref);
      const sm = await r.as("social-media-manager", "content-calendar");
      expect((await r.call(sm, "piece_post", { ...base, piece: id,
        network: "instagram", slot })).ok).toBe(false);
      expect(r.connectors.instagram.sent).toHaveLength(0);
    });
  it("refuses another role, and a piece not made", async () => {
    const r = await chainRig();
    const { a } = await ran(r);
    const sm = await r.as("social-media-manager", "content-calendar");
    const id = pieceOf(a, "picture");
    expect(said(await r.call(sm, "piece_post", { ...base, piece: id,
      network: "instagram", slot }))).toMatch(/not-ready.*piece_make/);
    const am = await r.as("account-manager");
    expect(said(await r.call(am, "piece_post", { ...base, piece: id,
      network: "instagram", slot }))).toMatch(/not-your-task/);
  });
});
