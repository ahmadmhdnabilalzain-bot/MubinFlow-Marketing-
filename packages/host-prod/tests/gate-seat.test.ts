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
import { hostGate } from "../src/gate";
import { freshDb, host, CLIENT, START } from "./kit";
import { paidOrder } from "./seat-order";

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
  process.env["MARKETING_ORDERS_DIR"] = path.join(box, "orders");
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
let seatSays: string | undefined;
let held = "";
const inner = { run: async () => {
  ran += 1;
  if (seatSays) throw new Error(seatSays);
  return { reason: "finished", turns: 1, costMicros: 1, usage: {} };
} };
const door = doorSession(inner as never, { estimateUsd: 0.1 });
const session = { run: (r: never) => door.run(r).catch((e: Error) => {
  refused = e.message;
  throw e;
}) };

type Set = { two?: boolean; says?: string; seat?: string };
let rows: { subject: string; closedAt?: string }[] = [];

async function gated(ofAnOrder: boolean, signed = false, set: Set = {}) {
  ran = 0; refused = "";
  jobs = mkdtempSync(path.join(box, "jobs-"));
  process.env["MF_JOBS_ROOT"] = jobs;
  if (signed) signBrief();
  seatSays = set.seat;
  const h = await host(await freshDb(), { session: session as never });
  const s = h.ports.store;
  await paidOrder(h, { client: CLIENT, order: ORDER, job: JOB,
    doc: ofAnOrder ? "website-build" : undefined });
  if (set.two) {
    await paidOrder(h, { client: CLIENT, order: `${ORDER}-2`,
      job: "C-0001-J002", doc: "website-build", second: true });
  }
  await s.create(CLIENT, "post", { id: POST, client: CLIENT, platform: "x",
    kind: "text", media: [], words: "مرحباً بكم", dueAt: START,
    builtFrom: [{ artifact: "website-build", version: 40 }],
    ...(set.says ? { jobNumber: set.says } : {}),
    state: "ready", platformFields: {} } as never);
  await s.create(CLIENT, "action", { ...marketingFixture("action"),
    id: ACT, client: CLIENT, carriesArabic: true, platform: "x",
    payload: { type: "post", ref: POST, hash: "a".repeat(64) } } as never);
  await marketingGateActions(s, CLIENT, [ACT], hostGate({
    session: session as never, model: "claude-sonnet-5-6", store: s }),
  START);
  const l = await s.list(CLIENT, "alarm", (a) => a.kind === "talk-held");
  rows = l.ok ? l.records.map((x) => x.record) : [];
  const kept = await s.get(CLIENT, "gate-result", ACT);
  held = kept.ok ? kept.record.held ?? "" : "nothing kept";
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
  it("read in the job the post names", async () => {
    await gated(true, true, { two: true, says: JOB });
    expect(refused).toBe("");
    expect(usage(path.join(jobs, "clients", "C-0001"))).toContain(JOB);
  }, 60_000);
  it("hold a piece two jobs could have made, with a row", async () => {
    await gated(true, true, { two: true });
    expect(ran).toBe(0);
    expect(held).toContain("job cannot be told");
    expect(rows.map((r) => r.subject)).toEqual([`gate ${ACT}`]);
  }, 60_000);
  it("hold a piece whose seat fails, with one row", async () => {
    await gated(true, true, { seat: "usage refused: a test" });
    expect(held).toContain("could not be run");
    expect(rows).toHaveLength(1);
  }, 60_000);
  it("read a piece of no job in the client's intake job", async () => {
    await gated(false);
    expect(refused).toBe("");
    expect(ran).toBeGreaterThan(0);
    expect(usage(path.join(jobs, "internal", `INT-intake-${CLIENT}`)))
      .toContain("release-gate");
  }, 60_000);
});
