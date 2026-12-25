// A website job ready to deliver (LEDGER 4qt): the build, the floor,
// the client's approval and the site bar, for the zip tests.
import { expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";
import { REQUIRED_CHECKS } from "@payroll/marketing-site-check/bar";
import {
  marketingFileSiteBar, marketingFinalApproval, marketingMemoryStore,
  marketingOpenJob, marketingRecordAsset, marketingStartJobStep,
  type AssetRightsContext, type MarketingJobEnv, type MarketingStore,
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

/** The two reports a delivery needs, as text (the real ones come from
 * the host's tools), the rights context a delivery reads licence lines
 * with, and the records of the assets of SITE. */
export const REPORT_TEXT = "# Report\n\nNo findings to act on in this "
  + "fixture. Written by the test kit so that a delivery has both "
  + "reports; the real tools make the real ones.\n";
export const reportsFor = (_files?: unknown) => ({ scan: REPORT_TEXT,
  audit: REPORT_TEXT });

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)),
  "..", "..", "..", "..");
const CONFIG = JSON.parse(readFileSync(path.join(ROOT,
  "org/asset-rights.json"), "utf8"));
export const RIGHTS: AssetRightsContext = { config: CONFIG,
  fontText: (font) => {
    for (const d of CONFIG.fontDirs as string[]) {
      const f = path.join(ROOT, d, `${font}-OFL.txt`);
      if (existsSync(f)) return readFileSync(f, "utf8");
    }
    return null;
  } };

/** Records the one asset of SITE (assets/logo.svg) as made by a model. */
export async function recordSite(w: W, job = w.job) {
  const at = w.now();
  return marketingRecordAsset(w.store, { client: C, jobNumber: job,
    path: "assets/logo.svg", origin: "made", model: "nano_banana_3",
    route: "fal", loop: "loop-0001", at });
}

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
export async function ready(w: W, between?: () => Promise<unknown>,
  assets = true) {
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
  if (assets) expect((await recordSite(w)).ok).toBe(true);
}

/** The entries of a zip as bytes (website.zip sits inside). */
export function readZipBytes(buf: Buffer): Map<string, Buffer> {
  let end = buf.length - 22;
  while (end >= 0 && buf.readUInt32LE(end) !== 0x06054b50) end--;
  const out = new Map<string, Buffer>();
  let at = buf.readUInt32LE(end + 16);
  for (let i = 0; i < buf.readUInt16LE(end + 10); i++) {
    const method = buf.readUInt16LE(at + 10), size = buf.readUInt32LE(at + 20);
    const n = buf.readUInt16LE(at + 28), local = buf.readUInt32LE(at + 42);
    const name = buf.toString("utf8", at + 46, at + 46 + n);
    const start = local + 30 + buf.readUInt16LE(local + 26)
      + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(start, start + size);
    out.set(name, method === 0 ? raw : inflateRawSync(raw));
    at += 46 + n + buf.readUInt16LE(at + 30) + buf.readUInt16LE(at + 32);
  }
  return out;
}

/** The entries of a zip, read back as text. */
export const readZip = (buf: Buffer): Map<string, string> => new Map(
  [...readZipBytes(buf)].map(([k, v]) => [k, v.toString()]));

/** The files of the website.zip inside a delivery. */
export const readSite = (buf: Buffer) =>
  readZip(readZipBytes(buf).get("website.zip") as Buffer);

/** What a delivery needs besides the site: the client's hosting PDF. */
export const PACK = { host: "cpanel" as const, pdfs: [{
  path: "hosting-en.pdf", bytes: Buffer.from("%PDF-1.7 test") }] };
