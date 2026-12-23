import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  hostBackupGate, hostBackups,
} from "@payroll/marketing-site-deploy";
import { memoryRecords } from "@payroll/marketing-worker-service";
import type { MarketingStore } from "@payroll/marketing/marketing";
import {
  backupWait, confirmBackup, filesNamed,
} from "../src/server/host-backup-node";

const host = { client: "cafe", ref: "r1", type: "cpanel" as const,
  facts: { host: "r1" } };
const sent = (n: number) => Array.from({ length: n }, (_, i) =>
  ({ path: `img/${i}.jpg`, bytes: new Uint8Array(1) }));
const gate = (n: number) => ({ host, files: sent(n), backup: { files: [],
  uncopied: sent(n).map((f) => f.path), notes: [], limits: [] } });
const message = (n: number) => {
  const r = hostBackupGate(gate(n));
  return r.ok ? "" : r.message;
};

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
    orderId: "o-1", jobNumber: "job-1", hosting: { host: "cpanel" },
    hostAccess: { ref: "r1" }, siteLaunch: { problem } }));
  return { MARKETING_ORDERS_DIR: dir };
}
const waits = (n: number, more: object = {}) => orders({
  code: "host-backup-needed", message: message(n), ...more });
const by = { client: "cafe", job: "job-1", by: "owner-1", now: 0 };

describe("the host's backup, confirmed", () => {
  it("reads the files only when every one is named", () => {
    expect(filesNamed(message(2))).toEqual(["img/0.jpg", "img/1.jpg"]);
    expect(filesNamed(message(7))).toBeNull();
    expect(filesNamed("the site did not answer")).toBeNull();
  });

  it("waits only for this reason, on the job's own order", async () => {
    const s = store();
    expect(await backupWait(s, "cafe", "job-2", waits(2))).toBeNull();
    expect(await backupWait(s, "cafe", "job-1",
      orders({ code: "host-error", message: "x" }))).toBeNull();
    expect(await backupWait(s, "cafe", "job-1", waits(2)))
      .toMatchObject({ confirmed: false, files: expect.any(Array) });
  });

  it("opens the publish gate and tells the team", async () => {
    const s = store(), records = memoryRecords(), env = waits(2);
    expect(await confirmBackup({ store: s, records, env }, by))
      .toEqual({ ok: true });
    const kept = await hostBackups(s, host);
    expect(hostBackupGate({ ...gate(2), hostBackups: kept }).ok)
      .toBe(true);
    expect(await backupWait(s, "cafe", "job-1", env))
      .toMatchObject({ confirmed: true });
    expect(await records.list("senior-queue")).toMatchObject([{ value: {
      kind: "host-backup-confirmed", order: "o-1" } }]);
    await confirmBackup({ store: s, records, env }, by);
    expect(await hostBackups(s, host)).toHaveLength(1);
  });

  it("takes the whole list the order carries", async () => {
    const env = waits(7, { files: sent(7).map((f) => f.path) });
    const s = store();
    await confirmBackup({ store: s, records: memoryRecords(), env }, by);
    expect((await hostBackups(s, host))[0]!.files).toHaveLength(7);
  });

  it("keeps nothing when the list is not whole", async () => {
    const s = store();
    expect(await confirmBackup({ store: s, records: memoryRecords(),
      env: waits(7) }, by)).toEqual({ ok: false, code: "unknown" });
    expect(await hostBackups(s, host)).toEqual([]);
  });
});
