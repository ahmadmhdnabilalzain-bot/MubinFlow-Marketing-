// A website job ready to deliver (LEDGER 4qt): the build, the floor,
// the client's approval and the site bar, for the zip tests.
import { expect } from "vitest";
import { inflateRawSync } from "node:zlib";
import { REQUIRED_CHECKS } from "@payroll/marketing-site-check/bar";
import {
  marketingFileSiteBar, marketingFinalApproval, marketingMemoryStore,
  marketingOpenJob, marketingStartJobStep, type MarketingJobEnv,
  type MarketingStore,
} from "../../src/marketing";
import { passFloor } from "./floor-kit";
import { loadFixture } from "../../../contract/tests/marketing-fixture";

export const OP = "operator-own", C = "rimal-cafe", V = 10;
export const agent = { kind: "agent", id: "operations-manager" } as const;
export const client = { kind: "client", id: "owner" } as const;
export const SITE = [
  { path: "index.html", bytes: Buffer.from("<h1>Rimal Cafe</h1>") },
  { path: "assets/app.css", bytes: Buffer.from("h1{color:#c60}") },
  { path: "assets/logo.svg", bytes: Buffer.from("<svg/>") }];

/** The licence lines and reports a delivery needs (rival rows WU-6),
 * for the tests that deliver; the real ones come from the host. */
export const REPORT_TEXT = "# Report\n\nNo findings to act on in this "
  + "fixture. Written by the test kit so that a delivery has both "
  + "reports; the real tools make the real ones.\n";
export const reportsFor = (files: readonly { path: string }[]) => ({
  licences: files.filter((f) => /\.(svg|png|jpe?g|webp|woff2?)$/i
    .test(f.path)).map((f) => ({ path: f.path, licence: "Made for this "
    + "client; commercial use on the client's site",
  holder: "the client" })),
  scan: REPORT_TEXT, audit: REPORT_TEXT });

export async function world(day = 16) {
  const store: MarketingStore = marketingMemoryStore();
  let t = 0;
  const base = Date.UTC(2026, 11, day, 9, 0, 0);
  let skew = 0;
  const now = () => new Date(base + skew + 1000 * t++).toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(OP, "client-number", { client: OP, n: 42, owner: C,
    at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0042",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: agent });
  const job = j.ok ? j.job.number : "";
  await marketingStartJobStep(env, { client: C, job,
    artifact: "website-launch", kind: "sign-off" as const,
    role: "operations-manager", round: 1 }, agent, "sonnet", 1);
  return { env, store, job, now, jump: (ms: number) => { skew += ms; } };
}
export type W = Awaited<ReturnType<typeof world>>;

/** The build, the approval and the site bar: ready but for delivery. */
export async function ready(w: W, between?: () => Promise<unknown>) {
  const b = loadFixture("website-build");
  await w.store.create(C, "document", { client: C, jobNumber: w.job,
    envelope: { ...b["envelope"], client: C, version: V },
    body: b["body"] } as never);
  await between?.();
  await passFloor(w.env, C, w.job, V);
  const a = await marketingFinalApproval(w.env, client, { client: C,
    jobNumber: w.job, version: V, at: w.now(),
    approvedBy: { name: "Layla", role: "founder" },
    proof: "chat message of the client, 16 Dec" });
  expect(a.ok ? "" : a.message).toBe("");
  const win = Array.from({ length: 21 }, (_, i) => [String(i + 1),
    ["win", "tie", "win"]]);
  const bar = await marketingFileSiteBar(w.env, agent, { client: C,
    jobNumber: w.job, version: V, at: w.now(),
    results: REQUIRED_CHECKS.map((id) => ({ id, status: "PASS",
      evidence: "measured" })),
    cold: { sites: ["a", "b", "c"], scores: Object.fromEntries(win) },
  } as never);
  expect(bar.ok ? "" : bar.message).toBe("");
}

/** The entries of a zip, read back. */
export function readZip(buf: Buffer): Map<string, string> {
  let end = buf.length - 22;
  while (end >= 0 && buf.readUInt32LE(end) !== 0x06054b50) end--;
  const out = new Map<string, string>();
  let at = buf.readUInt32LE(end + 16);
  for (let i = 0; i < buf.readUInt16LE(end + 10); i++) {
    const method = buf.readUInt16LE(at + 10), size = buf.readUInt32LE(at + 20);
    const n = buf.readUInt16LE(at + 28), local = buf.readUInt32LE(at + 42);
    const name = buf.toString("utf8", at + 46, at + 46 + n);
    const start = local + 30 + buf.readUInt16LE(local + 26)
      + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(start, start + size);
    out.set(name, (method === 0 ? raw : inflateRawSync(raw)).toString());
    at += 46 + n + buf.readUInt16LE(at + 30) + buf.readUInt16LE(at + 32);
  }
  return out;
}
