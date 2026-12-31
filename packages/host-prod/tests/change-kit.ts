// A built website waiting on its client, over the real host and the real
// order port: the client asks for a change by the app's own function and
// only the runner's ticks move it.
import { createCited }
  from "../../marketing/tests/marketing/services/inputs-kit";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll } from "vitest";
import { marketingAdjustmentAsked } from "@payroll/marketing/marketing";
import { loadTools, runnerSteps, runnerTick, type OrderDeps }
  from "../src";
import { chatOnFile, CLIENT, freshDb, hand, host } from "./kit";

export const JOB = "C-0012-J001";
export const CHANGE_CLIENT = CLIENT;
const was = process.env["MF_JOBS_ROOT"];
const jobs = fs.mkdtempSync(path.join(os.tmpdir(), "cj-"));
process.env["MF_JOBS_ROOT"] = jobs;
afterAll(() => {
  if (was === undefined) delete process.env["MF_JOBS_ROOT"];
  else process.env["MF_JOBS_ROOT"] = was;
});

const BUILD = { artifact: "website-build", kind: "make", by: "web-developer",
  round: 1, buildDir: "site", finished: "2026-12-07T08:00:00Z" };

function orderFile(paid: boolean) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "co-"));
  const file = path.join(dir, "order.json");
  fs.mkdirSync(path.join(dir, "site"));
  fs.writeFileSync(path.join(dir, "site", "index.html"),
    "<h1>Demo Bakery</h1><p>Fresh bread.</p>");
  // the judge scores only by the signed concept and the client's words
  const concept = path.join(dir, "concept.json");
  fs.writeFileSync(concept, JSON.stringify({ body: { landingConcepts:
    [{ id: "a", layout: "bread first" }] } }));
  const intake = path.join(dir, "intake.json");
  fs.writeFileSync(intake, JSON.stringify({ brief: "Fresh bread daily." }));
  fs.writeFileSync(file, JSON.stringify({ client: CLIENT, orderId: "o-1",
    jobNumber: JOB, records: [{ artifact: "website-concept",
      files: [concept] }, BUILD], signed: ["website-build"],
    intake: { file: intake },
    payments: paid ? [{ order: "o-1", paid: true }] : [] }));
  return file;
}

export async function changeWorld(makers: object = {}, flow?: unknown,
  paid = true, order0?: string) {
  const clock = hand();
  const h = await host(await freshDb(), { now: clock });
  const s = h.ports.store, at = h.time.iso();
  await s.create("operator-own", "client-number", { client: "operator-own",
    n: 12, owner: CLIENT, at });
  await s.create(CLIENT, "client-file", { client: CLIENT, number: "C-0012",
    strict: false, createdAt: at });
  await s.create(CLIENT, "job", { client: CLIENT, number: JOB, n: 1,
    kind: "website", title: "Site", order: "o-1", revisionRounds: 2,
    openedAt: at, openedBy: { kind: "agent", id: "account-manager" } });
  const { loadFixture } = await import(
    "../../contract/tests/marketing-fixture");
  const f = loadFixture("website-build");
  const put = await createCited(s, CLIENT, { client: CLIENT,
    jobNumber: JOB, envelope: { ...f["envelope"] as object, client: CLIENT,
      version: 1, builtFrom: [{ artifact: "client-brief", version: 1 }] },
    body: f["body"] } as never);
  if (!put.ok) throw new Error(put.message);
  await chatOnFile(h, "o-1");
  const file = order0 ?? orderFile(paid);
  const tools = (await loadTools())!;
  const order: OrderDeps = { tools, jobsRoot: jobs, makers, flow,
    files: (c) => (c === CLIENT ? { [JOB]: file } : {}) };
  const steps = () => runnerSteps(h, { order, env: {} }, "w")
    .filter((x) => x.id === "jobs");
  const tick = async () => {
    clock.add(10 * 60_000);
    return runnerTick(h, steps(), "w");
  };
  const day = async () => {
    clock.add(24 * 3_600_000);
    return runnerTick(h, steps(), "w");
  };
  const ask = async (words: string) => marketingAdjustmentAsked({ store: s,
    now: h.time.iso }, CLIENT, JOB, { kind: "client", id: "noor" }, words,
    undefined, undefined, [`say-${words}`]);
  const held = () => (JSON.parse(fs.readFileSync(file, "utf8")).approvals
    ?? []).filter((r: { kind?: string }) => r.kind === "held") as
    { matter: string; to: string; why: string }[];
  const rounds = async () => {
    const r = await s.list(CLIENT, "job-adjustment");
    return r.ok ? r.records.map((x) => x.record) : [];
  };
  const readOrder = () => JSON.parse(fs.readFileSync(file, "utf8"));
  return { h, s, file, tick, day, clock, ask, held, rounds, order: readOrder };
}
