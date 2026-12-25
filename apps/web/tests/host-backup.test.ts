import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  hostBackupGate, hostBackups, hostKey,
} from "@payroll/marketing-site-deploy";
import { memoryRecords } from "@payroll/marketing-worker-service";
import type { MarketingStore } from "@payroll/marketing/marketing";
import { backupWait, confirmBackup } from
  "../src/server/host-backup-node";

const host = { client: "cafe", ref: "r1", type: "cpanel" as const,
  facts: { host: "cp.example", docroot: "/public_html" } };
const names = (n: number) =>
  Array.from({ length: n }, (_, i) => `img/${i}.jpg`);
const stampsOf = (n: number, v = "1") =>
  Object.fromEntries(names(n).map((f) => [f, v]));
const gate = (n: number, v = "1") => ({ host, attempt: "a1",
  files: names(n).map((p) => ({ path: p, bytes: new Uint8Array(1) })),
  backup: { files: [], uncopied: names(n), notes: [], limits: [],
    stamps: stampsOf(n, v) } });

function store() {
  const all: unknown[] = [];
  return { create: async (_c: string, _n: string, record: unknown) => {
    all.push(record); return { ok: true };
  }, list: async (_c: string, _n: string, f: (r: never) => boolean) =>
    ({ ok: true, records: all.filter((r) => f(r as never))
      .map((record) => ({ record })) }) } as unknown as MarketingStore;
}

function orders(problem: object) {
  const dir = mkdtempSync(path.join(tmpdir(), "backup-"));
  mkdirSync(path.join(dir, "cafe"));
  writeFileSync(path.join(dir, "cafe", "order.json"), JSON.stringify({
    orderId: "o-1", jobNumber: "job-1", siteLaunch: { problem } }));
  return { MARKETING_ORDERS_DIR: dir };
}
/** The order as the launch leaves it: the gate's own refusal. */
function waits(n: number, v = "1") {
  const r = hostBackupGate(gate(n, v));
  const { ok: _, ...problem } = r as unknown as { ok: boolean };
  return orders(problem);
}
const by = async (s: MarketingStore, env: ReturnType<typeof orders>) => ({
  client: "cafe", job: "job-1", by: "owner-1", now: 0,
  seen: (await backupWait(s, "cafe", "job-1", env))?.seen ?? "" });

describe("the host's backup, confirmed", () => {
  it("waits only for this reason, on the job's own order", async () => {
    const s = store();
    expect(await backupWait(s, "cafe", "job-2", waits(2))).toBeNull();
    expect(await backupWait(s, "cafe", "job-1",
      orders({ code: "host-error" }))).toBeNull();
    expect(await backupWait(s, "cafe", "job-1", waits(7)))
      .toMatchObject({ confirmed: false, files: names(7) });
  });

  it("opens the publish gate and tells the team, once", async () => {
    const s = store(), records = memoryRecords(), env = waits(2);
    const d = { store: s, records, env };
    expect(await confirmBackup(d, await by(s, env))).toEqual({ ok: true });
    const kept = await hostBackups(s, host);
    expect(kept[0]!.host).toBe(hostKey(host));
    expect(hostBackupGate({ ...gate(2), hostBackups: kept }).ok)
      .toBe(true);
    await confirmBackup(d, await by(s, env));
    expect(await hostBackups(s, host)).toHaveLength(1);
    expect(await records.list("senior-queue")).toMatchObject([{ value: {
      kind: "host-backup-confirmed", order: "o-1" } }]);
    // the queue write that was lost is made again
    const fresh = memoryRecords();
    await confirmBackup({ ...d, records: fresh }, await by(s, env));
    expect(await fresh.list("senior-queue")).toHaveLength(1);
    // the same files, since changed at the host, are not covered
    expect(hostBackupGate({ ...gate(2, "2"), hostBackups: kept }).ok)
      .toBe(false);
  });

  it("refuses a list that changed since the page was read", async () => {
    const s = store(), records = memoryRecords();
    const old = await by(s, waits(2));
    expect(await confirmBackup({ store: s, records, env: waits(3) }, old))
      .toEqual({ ok: false, code: "changed" });
    expect(await hostBackups(s, host)).toEqual([]);
  });

  it("takes no file name from a message", async () => {
    const s = store();
    const env = orders({ code: "host-backup-needed", message: "2 files "
      + "on the host would be overwritten and cannot be copied (a, b)." });
    expect(await confirmBackup({ store: s, records: memoryRecords(), env },
      await by(s, env))).toEqual({ ok: false, code: "unknown" });
  });
});
