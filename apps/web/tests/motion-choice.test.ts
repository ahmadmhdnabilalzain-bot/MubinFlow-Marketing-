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
    expect(motionOffered(env)).toBe(false);
    const c = await motionCard(w.owner, CLIENT, w.job, env);
    expect(c).toMatchObject({ ok: true, value: { open: true,
      offered: ["static"], motionOffered: false } });
    const no = await chooseMotion(w.owner, CLIENT, w.job, "animated", env);
    expect(no).toMatchObject({ ok: false, code: "not-offered" });
    expect(read(o.file).motion).toBeUndefined();
  });
  it("writes a static choice to the order file, once", async () => {
    const o = ordersDir(w.job);
    const env = { MARKETING_ORDERS_DIR: o.dir };
    const r = await chooseMotion(w.owner, CLIENT, w.job, "static", env);
    expect(r).toMatchObject({ ok: true, value: { motion: "static" } });
    const f = read(o.file);
    expect(f.motion.motion).toBe("static");
    expect(f.motion.by.role).toBe("client");
    expect(f.signed).toContain("website-motion-choice");
    expect(await chooseMotion(w.owner, CLIENT, w.job, "static", env))
      .toMatchObject({ ok: false, code: "chosen" });
    const c = await motionCard(w.owner, CLIENT, w.job, env);
    expect(c).toMatchObject({ ok: true, value: { open: false,
      chosen: "static" } });
  });
  it("offers 3D and animated when a motion maker is joined", async () => {
    const o = ordersDir(w.job);
    const env = { MARKETING_ORDERS_DIR: o.dir,
      MARKETING_MOTION_MAKER: "on" };
    const c = await motionCard(w.owner, CLIENT, w.job, env);
    expect(c).toMatchObject({ ok: true, value: {
      offered: ["static", "3d", "animated"], motionOffered: true } });
    expect(await chooseMotion(w.owner, CLIENT, w.job, "animated", env))
      .toMatchObject({ ok: true });
    expect(read(o.file).motion.motion).toBe("animated");
  });
  it("refuses before the pick and for another job's file", async () => {
    const o = ordersDir(w.job, false);
    const env = { MARKETING_ORDERS_DIR: o.dir };
    expect(await chooseMotion(w.owner, CLIENT, w.job, "static", env))
      .toMatchObject({ ok: false, code: "refused" });
    expect(await chooseMotion(w.owner, CLIENT, "C-9999-J009", "static",
      env)).toMatchObject({ ok: false, code: "no-order" });
  });
});
