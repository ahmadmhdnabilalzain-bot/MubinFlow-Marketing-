import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chooseMotion, motionCard, motionOffered } from
  "../src/server/data/mine-motion";
import { CLIENT, jobWorld } from "./job-world";

// WL-6, WL-7: the client chooses the motion on the job page; the choice
// is written to the order file through the flow's own `motion` move.
// Static never waits for a motion maker; motion is offered only when a
// motion maker is joined.
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld(); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

// A joined maker is what the runner is given at `seams.website`: the
// host's makers hold it in place of the named gap.
// The host below can render: `findBpy` stands in for the Blender found.
const JOINED = { "website-motion": async () => ({ ok: true }),
  findBpy: () => "/stand-in/python" };
const JOBS = { MF_JOBS_ROOT: os.tmpdir() };

function ordersDir(job: string, picked = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "motion-orders-"));
  fs.mkdirSync(path.join(dir, CLIENT));
  fs.writeFileSync(path.join(dir, CLIENT, "order.json"), JSON.stringify({
    client: CLIENT, job: "client", jobNumber: job, signed: [],
    picks: picked ? [{ pick: "c3", by: { role: "client" } }] : [],
    records: [], sent: [], payments: [] }));
  return { dir, file: path.join(dir, CLIENT, "order.json") };
}
const read = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));

describe("the client's choice of motion", () => {
  it("offers static alone while no motion maker is joined", async () => {
    const o = ordersDir(w.job);
    const env = { MARKETING_ORDERS_DIR: o.dir };
    expect(await motionOffered(env)).toBe(false);
    const c = await motionCard(w.owner, CLIENT, w.job, env);
    expect(c).toMatchObject({ ok: true, value: { open: true,
      offered: ["live-3d"], motionOffered: false } });
    const no = await chooseMotion(w.owner, CLIENT, w.job, "film", env);
    expect(no).toMatchObject({ ok: false, code: "not-offered" });
    expect(read(o.file).motion).toBeUndefined();
  });
  it("writes a static choice to the order file, once", async () => {
    const o = ordersDir(w.job);
    const env = { MARKETING_ORDERS_DIR: o.dir };
    const r = await chooseMotion(w.owner, CLIENT, w.job, "live-3d", env);
    expect(r).toMatchObject({ ok: true, value: { motion: "live-3d" } });
    const f = read(o.file);
    expect(f.motion.motion).toBe("live-3d");
    expect(f.motion.by.role).toBe("client");
    expect(f.signed).toContain("website-motion-choice");
    expect(await chooseMotion(w.owner, CLIENT, w.job, "live-3d", env))
      .toMatchObject({ ok: false, code: "chosen" });
    const c = await motionCard(w.owner, CLIENT, w.job, env);
    expect(c).toMatchObject({ ok: true, value: { open: false,
      chosen: "live-3d" } });
  });
  it("files it as the owner's on our own site (4xu)", async () => {
    const o = ordersDir(w.job);
    const own = { ...read(o.file), job: "agency-only", ownSite: true };
    fs.writeFileSync(o.file, JSON.stringify(own));
    const env = { MARKETING_ORDERS_DIR: o.dir };
    expect(await chooseMotion(w.owner, CLIENT, w.job, "live-3d", env))
      .toMatchObject({ ok: true });
    expect(read(o.file).motion.by).toEqual({ role: "owner",
      name: w.owner.signer.name });
  });
  it("offers 3D and animated when a motion maker is joined", async () => {
    const o = ordersDir(w.job);
    const env = { MARKETING_ORDERS_DIR: o.dir, ...JOBS,
      MARKETING_MOTION_MAKER: "on" };
    const c = await motionCard(w.owner, CLIENT, w.job, env, JOINED);
    expect(c).toMatchObject({ ok: true, value: {
      offered: ["live-3d", "film", "made-3d"], motionOffered: true } });
    expect(await chooseMotion(w.owner, CLIENT, w.job, "film", env,
      JOINED)).toMatchObject({ ok: true });
    expect(read(o.file).motion.motion).toBe("film");
  });
  it("never offers motion with no maker joined: it would stall", async () => {
    const o = ordersDir(w.job);
    const env = { MARKETING_ORDERS_DIR: o.dir, ...JOBS,
      MARKETING_MOTION_MAKER: "on" };
    // the switch alone, then a host whose makers hold the named gap
    expect(await motionOffered({ MARKETING_ORDERS_DIR: o.dir,
      MARKETING_MOTION_MAKER: "on" })).toBe(false);
    const none = { motionLive: false };
    expect(await motionOffered(env, none)).toBe(false);
    const c = await motionCard(w.owner, CLIENT, w.job, env, none);
    expect(c).toMatchObject({ ok: true, value: { offered: ["live-3d"],
      motionOffered: false } });
    expect(await chooseMotion(w.owner, CLIENT, w.job, "made-3d", env, none))
      .toMatchObject({ ok: false, code: "not-offered" });
    expect(read(o.file).motion).toBeUndefined();
  });
  it("offers motion on a host that runs the repository's maker", async () => {
    expect(await motionOffered({ ...JOBS, MARKETING_MOTION_MAKER: "on" }))
      .toBe(true);
  });
  it("never shows made 3D on a host that cannot render it", async () => {
    const o = ordersDir(w.job);
    const env = { MARKETING_ORDERS_DIR: o.dir, ...JOBS,
      MARKETING_MOTION_MAKER: "on" };
    const blind = { ...JOINED, findBpy: () => undefined };
    const c = await motionCard(w.owner, CLIENT, w.job, env, blind);
    expect(c).toMatchObject({ ok: true, value: {
      offered: ["live-3d", "film"], motionOffered: true } });
    expect(await chooseMotion(w.owner, CLIENT, w.job, "made-3d", env,
      blind)).toMatchObject({ ok: false, code: "not-offered" });
    expect(read(o.file).motion).toBeUndefined();
  });
  it("never offers a joined maker the owner has switched off", async () => {
    expect(await motionOffered({ ...JOBS }, JOINED)).toBe(false);
  });
  it("tells a member the card is open but not theirs to choose", async () => {
    const o = ordersDir(w.job);
    const env = { MARKETING_ORDERS_DIR: o.dir };
    expect(await motionCard(w.member, CLIENT, w.job, env)).toMatchObject({
      ok: true, value: { open: true, canChoose: false } });
    expect(await motionCard(w.owner, CLIENT, w.job, env)).toMatchObject({
      ok: true, value: { canChoose: true } });
    expect(await chooseMotion(w.member, CLIENT, w.job, "live-3d", env))
      .toMatchObject({ ok: false });
    expect(read(o.file).motion).toBeUndefined();
  });
  it("takes the choice with no pick yet: asked before payment",
    async () => {
      const o = ordersDir(w.job, false);
      const env = { MARKETING_ORDERS_DIR: o.dir };
      expect(await motionCard(w.owner, CLIENT, w.job, env))
        .toMatchObject({ ok: true, value: { open: true } });
      expect(await chooseMotion(w.owner, CLIENT, w.job, "live-3d", env))
        .toMatchObject({ ok: true });
      expect(read(o.file).motion.motion).toBe("live-3d");
    });
  it("refuses for another job's file", async () => {
    const o = ordersDir(w.job, false);
    const env = { MARKETING_ORDERS_DIR: o.dir };
    expect(await chooseMotion(w.owner, CLIENT, "C-9999-J009", "live-3d",
      env)).toMatchObject({ ok: false, code: "no-order" });
  });
});
