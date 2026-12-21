import { describe, expect, it } from "vitest";
import { DATE } from "./m2a-kit";
import { VIDEO_KEY, calendarBody, put } from "./w1-kit";
import { ask, maker, scene, t9Rig } from "./t9-kit";
import { addPiece, rig, uid } from "./kit";

// A released calendar whose first slot shows on the given platforms;
// the piece key is that slot's, and its production plan is signed off.
async function withSlot(platforms: string[], contentType = "video",
  size?: { width: number; height: number }) {
  const r = await t9Rig();
  const b = calendarBody();
  const slot = b["postSlots"][0];
  const body = { ...b,
    postSlots: [...platforms.map((platform) => ({ ...slot, platform })),
      ...b["postSlots"].slice(1)],
    postContent: b["postContent"].map((c: any, i: number) => i === 0
      ? { ...c, contentType } : c) };
  await put(r, "content-calendar", "released", { body, envelope: {
    release: { by: "Faisal", date: DATE, level: 1 },
    clientApproval: { name: "Faisal", role: "Owner", date: DATE,
      proof: "App" } } });
  await put(r, "production-plan", "signed-off", { envelope: {
    signOff: { by: "creative-director", date: DATE } } }, VIDEO_KEY);
  const { host } = await maker(r, VIDEO_KEY);
  const out = ask(await host.call("media_render", scene({
    piece: VIDEO_KEY, mode: "draft", times: undefined,
    ...(size ? { size } : {}) })));
  const jobs: any = await r.ports.store.list(r.client, "media-job");
  return { r, out, job: jobs.records[0]?.record };
}

describe("4i: a render is made at the size its destinations show", () => {
  it("holds a vertical film to X's stated 720p, saying why", async () => {
    const { r, out, job } = await withSlot(["x"], "video",
      { width: 1080, height: 1920 });
    expect(out.ok).toBe(true);
    expect(job.rightSize).toMatchObject({ width: 720, height: 1280 });
    expect(job.asked).toEqual(job.rightSize);
    expect(job.attempt).toBe(1);
    expect(job.stepId).toBe("render-draft-1");
    expect(job.sizing.requested).toEqual({ width: 1080, height: 1920 });
    expect(job.sizing.destinations).toEqual([{ platform: "x",
      kind: "video" }]);
    expect(job.sizing.uses[0]).toMatchObject({ use: "stated",
      source: "https://docs.x.com/x-api/media/quickstart/best-practices" });
    expect((r.media.log[0] as any).request.size)
      .toEqual({ width: 720, height: 1280 });
  });
  it("keeps the asked size where a destination states none", async () => {
    const { job } = await withSlot(["snapchat"], "video",
      { width: 1080, height: 1920 });
    expect(job.rightSize).toMatchObject({ width: 1080, height: 1920 });
    expect(job.sizing.uses).toHaveLength(1);
    expect(job.sizing.uses[0]).toMatchObject({ use: "none",
      note: "no stated ceiling",
      source: "https://help.snapchat.com/hc/en-us/articles/7012310003348" });
  });
  it("never makes it above the size asked", async () => {
    const { job } = await withSlot(["x"], "video",
      { width: 640, height: 360 });
    expect(job.rightSize).toMatchObject({ width: 640, height: 360 });
  });
  it("a piece with no calendar slot is made as asked", async () => {
    const r = await t9Rig();
    const { host } = await maker(r);
    await host.call("media_render", scene({ mode: "draft",
      times: undefined, size: { width: 1080, height: 1920 } }));
    const jobs: any = await r.ports.store.list(r.client, "media-job");
    expect(jobs.records[0].record.rightSize).toMatchObject(
      { width: 1080, height: 1920 });
    expect(jobs.records[0].record.sizing).toBeUndefined();
  });
});

describe("4k: each attempt is counted once, a third is refused", () => {
  const job = (n: number) => ({ id: uid(n), step: "generate",
    component: "shot-1", kind: "video", provider: "higgsfield",
    model: "model-a", requestSheet: "files/demo-bakery/request-1.md",
    asked: { format: "mp4" }, rightSize: { format: "mp4" },
    estimate: 900000, createdAt: "2026-12-06T09:30:00Z" });
  const start = (r: any, n: number) => r.host.ports.store.transaction(
    r.client, async (ops: any) => {
      const w: any = await r.meter.startAttemptIn(ops, { client: r.client,
        piece: uid(1), step: "shot-1-gen", job: job(n) });
      return w.ok ? { ok: true, attempt: w.attemptNumber } : w;
    });
  /** The call was made and charged: the job is settled as rejected. */
  async function charged(r: any, n: number) {
    const g: any = await r.host.ports.store.get(r.client, "media-job",
      uid(n));
    const w: any = await r.host.ports.store.replace(r.client, "media-job",
      { ...g.record, state: "rejected", actualCost: 900000,
        result: "files/demo-bakery/out.mp4" }, g.version);
    expect(w.ok).toBe(true);
  }

  it("numbers the attempts 1 and 2, and refuses the third", async () => {
    const r = await rig();
    await addPiece(r, 1);
    expect(await start(r, 10)).toMatchObject({ ok: true, attempt: 1 });
    await charged(r, 10);
    expect(await start(r, 11)).toMatchObject({ ok: true, attempt: 2 });
    await charged(r, 11);
    expect(await start(r, 12)).toMatchObject(
      { ok: false, code: "third-attempt" });
    const l: any = await r.host.ports.store.list(r.client, "media-job");
    expect(l.records.map((x: any) => x.record.attempt)).toEqual([1, 2]);
  });
  it("writes a job only through the meter's one write", async () => {
    const r = await rig();
    await addPiece(r, 1);
    const got: any = await r.meter.startAttempt({ client: r.client,
      piece: uid(1), step: "shot-1-gen", job: job(20) });
    expect(got).toMatchObject({ ok: true, attemptNumber: 1 });
    const l: any = await r.host.ports.store.list(r.client, "media-job");
    expect(l.records).toHaveLength(1);
  });
  it("refuses a render that states a size above its ceilings",
    async () => {
      const r = await rig();
      await addPiece(r, 1);
      const sizing = { destinations: [{ platform: "x", kind: "video" }],
        uses: [], requested: { width: 1080, height: 1920 } };
      const big = { format: "mp4", width: 1080, height: 1920 };
      const got: any = await r.meter.startAttempt({ client: r.client,
        piece: uid(1), step: "shot-1-gen", job: { ...job(30),
          asked: big, rightSize: big, sizing } });
      expect(got).toMatchObject({ ok: false, code: "too-large" });
      const ok = { format: "mp4", width: 720, height: 1280 };
      const fine: any = await r.meter.startAttempt({ client: r.client,
        piece: uid(1), step: "shot-1-gen", job: { ...job(31),
          asked: ok, rightSize: ok, sizing } });
      expect(fine).toMatchObject({ ok: true });
    });
});
