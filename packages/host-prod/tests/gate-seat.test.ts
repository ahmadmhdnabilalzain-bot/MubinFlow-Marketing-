// A release gate judges finished work (LEDGER 4sk): a piece of an order
// is read in that order's job, under its services, order file and signed
// brief; only a piece of no job and no order is read in the intake job.
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { marketingFixture, marketingGateActions }
  from "@payroll/marketing/marketing";
import { doorSession } from "@payroll/marketing-runner";
import { loadFixture } from
  "../../contract/tests/marketing-fixture";
import { hostGate } from "../src/gate";
import { freshDb, host, CLIENT, START } from "./kit";

const POST = "6c0b5c58-0a1d-4c1e-8f3a-222222222222";
const ACT = "7d0b5c58-0a1d-4c1e-8f3a-333333333333";
const JOB = "C-0001-J001";
const ORDER = `${CLIENT}-order`;
const box = mkdtempSync(path.join(tmpdir(), "gate-seat-"));
// a fresh folder for each run: a refused answer is held in it
let jobs = "";
const kept = { ...process.env };

beforeAll(() => {
  for (const k of ["MF_USAGE_SERVICE", "MF_ORDER_FILE", "MF_USAGE_ORDER",
    "MF_USAGE_JOB"]) delete process.env[k];
  Object.assign(process.env, { MARKETING_ORDERS_DIR: path.join(box, "orders") });
  mkdirSync(path.join(box, "orders", CLIENT), { recursive: true });
  writeFileSync(path.join(box, "orders", CLIENT, "order.json"),
    JSON.stringify({ sector: "restaurant" }));
});
afterAll(() => {
  process.env = kept;
  rmSync(box, { recursive: true, force: true });
});

function signBrief() {
  const docs = path.join(jobs, ORDER, "docs");
  mkdirSync(docs, { recursive: true });
  writeFileSync(path.join(docs, "client-brief.json"), JSON.stringify({
    envelope: { status: "signed-off", version: 1,
      signOff: { by: "operations-manager", date: "2026-12-01" },
      clientApproval: { name: "Noor", date: "2026-12-01" } },
    body: {} }));
}

let ran = 0;
let refused = "";
const inner = { run: async () => {
  ran += 1;
  return { reason: "finished", turns: 1, costMicros: 1, usage: {} };
} };
const door = doorSession(inner as never, { estimateUsd: 0.1 });
const session = { run: (r: never) => door.run(r).catch((e: Error) => {
  refused = e.message;
  throw e;
}) };

async function gated(ofAnOrder: boolean, signed = false) {
  ran = 0; refused = "";
  jobs = mkdtempSync(path.join(box, "jobs-"));
  process.env["MF_JOBS_ROOT"] = jobs;
  if (signed) signBrief();
  const h = await host(await freshDb(), { session: session as never });
  const s = h.ports.store;
  const made = await s.create(CLIENT, "signup-order", { id: ORDER,
    client: CLIENT, tier: "standard", service: "website",
    period: { start: "2026-12-08", end: "2026-12-08", days: 1 },
    lines: [{ kind: "service", description: "Work", quantity: 1,
      unitFils: 1, netFils: 1 }],
    netFils: 1, grossFils: 1, creditFils: 0, state: "paid",
    session: "cs", notices: [], createdAt: h.time.iso() } as never);
  expect(made.ok ? "" : made.message).toBe("");
  await s.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0001", strict: false, createdAt: h.time.iso() } as never);
  const job = await s.create(CLIENT, "job", { client: CLIENT, number: JOB,
    n: 1, kind: "website", title: "Website", order: ORDER,
    openedBy: { kind: "client", id: "u1" }, openedAt: h.time.iso() } as never);
  expect(job.ok ? "" : job.message).toBe("");
  if (ofAnOrder) {
    const doc = loadFixture("website-build") as {
      envelope: object; body: unknown };
    const put = await s.create(CLIENT, "document", { client: CLIENT,
      jobNumber: JOB, envelope: { ...doc.envelope, client: CLIENT,
        version: 40 }, body: doc.body } as never);
    expect(put.ok ? "" : put.message).toBe("");
  }
  await s.create(CLIENT, "post", { id: POST, client: CLIENT, platform: "x",
    kind: "text", media: [], words: "مرحباً بكم", dueAt: START,
    builtFrom: [{ artifact: "website-build", version: 40 }],
    state: "ready", platformFields: {} } as never);
  await s.create(CLIENT, "action", { ...marketingFixture("action"),
    id: ACT, client: CLIENT, carriesArabic: true, platform: "x",
    payload: { type: "post", ref: POST, hash: "a".repeat(64) } } as never);
  await marketingGateActions(s, CLIENT, [ACT], hostGate({
    session: session as never, model: "claude-sonnet-5-6", store: s }),
  START);
  await h.close();
}

const usage = (dir: string): string => !existsSync(dir) ? ""
  : readdirSync(dir, { withFileTypes: true }).map((e) =>
    e.isDirectory() ? usage(path.join(dir, e.name))
      : e.name.startsWith("usage")
        ? readFileSync(path.join(dir, e.name), "utf8") : "").join("");

describe("the release gate's seats", () => {
  it("are refused on a paid order with no signed brief", async () => {
    await gated(true);
    expect(refused).toContain("brief");
    expect(ran).toBe(0);
  }, 60_000);
  it("read in the order's job once it is signed", async () => {
    await gated(true, true);
    expect(refused).toBe("");
    expect(ran).toBeGreaterThan(0);
    const lines = usage(path.join(jobs, "clients", "C-0001"));
    expect(lines).toContain(JOB);
    expect(lines).toContain('"website"');
  }, 60_000);
  it("read a piece of no job in the client's intake job", async () => {
    await gated(false);
    expect(refused).toBe("");
    expect(ran).toBeGreaterThan(0);
    expect(usage(path.join(jobs, "internal", `INT-intake-${CLIENT}`)))
      .toContain("release-gate");
  }, 60_000);
});
