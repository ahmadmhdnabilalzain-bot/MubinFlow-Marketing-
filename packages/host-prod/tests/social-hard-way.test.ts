// A paid social order from payment to delivery where the reader is silent
// once and says no until the caption is mended, and each ruling is refused
// once: it is delivered, nothing is bought twice, and every wait is the
// clock's own.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { recordSocialAct } from "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import { runnerSteps } from "../src/runner-steps";
import { jobPorts } from "../src/job-ports";
import { serviceHost } from "../src/service-host";
import { delayFollow } from "../../worker-service/src/delay-lines";
import { orderNet } from "../../worker-service/src/order-net";
import { socialActRecords } from "../src/social-ports";
import { CLIENT } from "./kit";
import { hardWorld } from "./social-hard-way-world";

type World = Awaited<ReturnType<typeof hardWorld>>;
const STEP = 600_000;
const was = { ...process.env }, cwd = process.cwd();
beforeAll(() => {
  // the tools read the repository's own files by relative paths
  process.chdir(path.resolve(__dirname, "..", "..", ".."));
});
afterAll(() => {
  vi.useRealTimers();
  process.chdir(cwd);
  process.env = was;
});

async function round(x: World, steps: any[]) {
  for (const step of steps) await step.run();
  const env = { host: serviceHost(x.h), ports: jobPorts(x.h, x.w),
    records: pgRecords(x.h.db, x.h.time.iso), settings: {},
    owner: "runner" } as never;
  await orderNet(env, CLIENT, x.h.time.iso());
  await delayFollow(env, CLIENT, x.h.time.iso());
  x.clock.add(STEP);
  vi.setSystemTime(new Date(x.h.time.iso()));
}

const orderOf = async (x: World) => await pgRecords(x.h.db, x.h.time.iso)
  .get<any>("social-order", `${CLIENT}/${x.id}`);

async function approve(x: World) {
  for (const p of (await orderOf(x))?.pieces ?? []) {
    if (p.status !== "waiting") continue;
    await recordSocialAct(socialActRecords(x.h), CLIENT, x.id,
      { id: `ok-${p.id}`, piece: p.id, kind: "approve" } as never,
      x.h.time.iso());
  }
}

it("delivers after silences and noes, buying nothing twice", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "hard-way-"));
  Object.assign(process.env, { ORDER_DIR: root, MARKETING_PAYMENTS: "1",
    MF_JOBS_ROOT: path.join(root, "jobs"), TALK_CLOCK: "1",
    MARKETING_PAID_JOBS: path.join(root, "paid") });
  const x = await hardWorld(root);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(x.h.time.iso()));
  const steps = runnerSteps(x.h, x.w, "runner");
  let rec: any;
  for (let n = 0; n < 24 && rec?.step !== "done"; n++) {
    await round(x, steps);
    await approve(x);
    rec = await orderOf(x);
  }
  const said = x.calls.map((c) => c.what);
  expect(rec?.step, said.join("\n")).toBe("done");
  expect(rec.pieces.map((p: any) => p.status))
    .toEqual(["approved", "approved"]);
  expect([...x.bought.values()]).toEqual([1, 1]);
  // each asker was silent once, and asked again ten minutes on
  for (const piece of ["bread", "cake"]) {
    const of = x.calls.filter((c) => c.what.endsWith(piece));
    expect(of[0]!.what).toBe(`reader silent ${piece}`);
    expect(Date.parse(of[1]!.at) - Date.parse(of[0]!.at)).toBe(STEP);
    expect(of[1]!.what).toBe(`reader no ${piece}`);
  }
  // a no ends nothing: each talk goes on to a ruling, that ruling is
  // refused, the manager rules again and the made work is checked
  const times = (what: string) => said.filter((w) => w === what).length;
  expect(times("ruling: change it")).toBe(4);
  expect(times("receipt no")).toBe(4);
  expect(times("receipt yes")).toBeGreaterThanOrEqual(4);
  expect(times("asker checks the work")).toBe(2);
  // every answer comes in the pass it is due: ten minutes after the
  // silence, and the side that refused twice an hour after the start
  const at = [...new Set(x.calls.slice(2).map((c) => c.at.slice(11, 16)))];
  expect(at).toEqual(["08:10", "09:00"]);
}, 600_000);
