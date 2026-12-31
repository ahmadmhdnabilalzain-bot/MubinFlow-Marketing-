// The size of a month is the client's package, 12 or 24 (LEDGER 5di,
// 5dj): the form's, else the order's own. With neither on file no count
// is given, nothing is made and one row tells the team.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  JOBS, socialOrderJobs, type SocialSeams,
} from "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import { jobsEnv } from "../src/runner-steps";
import { socialBookPorts } from "../src/social-ports";
import { CLIENT } from "./kit";
import { world } from "./social-world";

process.env["MARKETING_SERVICE_FOLDER"] =
  fs.mkdtempSync(path.join(os.tmpdir(), "sp-"));
type World = Awaited<ReturnType<typeof world>>;

/** The order's own package, set or taken off. */
async function onOrder(w: World, pkg: 1 | 2 | undefined) {
  const got = await w.h.ports.store.get(CLIENT, "signup-order", w.order);
  if (!got.ok) throw new Error(got.message);
  const { package: _was, ...rest } = got.record;
  const put = await w.h.ports.store.replace(CLIENT, "signup-order",
    { ...rest, ...(pkg ? { package: pkg } : {}) }, got.version);
  if (!put.ok) throw new Error(put.message);
}
const onForm = (w: World, pkg: 1 | 2) => pgRecords(w.h.db, w.h.time.iso)
  .put("social-form", `${CLIENT}/${w.order}`, { platforms: [{
    platform: "instagram", handle: "demo" }], goal: "orders",
  package: pkg, answers: { music: "calm", voiceover: { voice: "female",
    language: "ar", dialect: "Lebanese" } } });
const count = async (w: World) =>
  (await socialBookPorts(w.h).facts(CLIENT, w.order)).count;

describe("the pieces of a month", () => {
  it("are 12 or 24, the form's before the order's, else none", async () => {
    const w = await world({ pay: true });
    const seen: unknown[] = [];
    for (const pkg of [undefined, 1, 2] as const) {
      await onOrder(w, pkg);
      seen.push(await count(w));
    }
    await onOrder(w, 1);
    await onForm(w, 2);
    seen.push(await count(w));
    await onOrder(w, undefined);
    await onForm(w, 1);
    seen.push(await count(w));
    expect(seen).toEqual([undefined, 12, 24, 24, 12]);
    await w.h.close();
  }, 60_000);

  it("none on file: nothing is made, one row asks the team, and the "
    + "row closes once a package is named", async () => {
    const w = await world({ pay: true });
    await onOrder(w, undefined);
    const made: number[] = [];
    const none = async () => ({ ok: false as const, message: "not made" });
    const social = { makeSet: async (_c: string, _o: string, n: number) => {
      made.push(n); return none(); }, deliver: none,
    senior: async () => ({ ok: true, reasons: [] }),
    repair: async (_c: string, _o: string, p: never) => p,
    revise: async (_c: string, _o: string, p: never) => p
    } as unknown as SocialSeams;
    const env = jobsEnv(w.h, { env: {}, social } as never, "live");
    const job = JOBS.find((j) => j.id === "social-order")!;
    const tick = () => socialOrderJobs(env as never, job, CLIENT,
      new Date().toISOString(), "Asia/Dubai");
    const open = async () => {
      const l = await w.h.ports.store.list(CLIENT, "alarm", () => true);
      return (l.ok ? l.records.map((x) => x.record) : []).filter((a) =>
        !a.closedAt && a.matter?.startsWith("no-package/"));
    };
    await tick(); await tick();
    expect(made).toEqual([]);
    expect(JSON.stringify(await open()))
      .toContain("no package is on file");
    expect(await open()).toHaveLength(1);
    await onOrder(w, 1);
    await tick();
    expect(made).toEqual([12]);
    expect(await open()).toHaveLength(0);
    await w.h.close();
  }, 60_000);
});
