import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingOk } from "@payroll/marketing/marketing";
import { ensureJobFolder, withJobCap } from "../src/job-usage";

const JOB = "C-0001-J001";
const store = (orders: object[]) => ({
  get: async (_c: string, coll: string) => marketingOk({ record:
    coll === "client-file" ? { number: "C-0001" }
      : { number: JOB, kind: "website" } }),
  list: async (_c: string, coll: string) => marketingOk({ records:
    (coll === "service-order" ? orders : []).map((record) =>
      ({ record })) }),
}) as never;
const ask = (jobNumber?: string) => ({ task: { client: "c",
  ...(jobNumber ? { jobNumber } : {}) }, tools: {} }) as never;

describe("the cap of a job reaches its folder before a step runs", () => {
  it("writes capUsd of the order record to order-file/cap.json",
    async () => {
      const root = mkdtempSync(path.join(tmpdir(), "jobs-"));
      let ran = 0;
      const runner = { run: async () => { ran++; return marketingOk(
        { run: {} }) as never; } };
      const r = await withJobCap(runner as never, store([{ id: "o1",
        jobNumber: JOB, capUsd: 0.05 }]), root).run("c", ask(JOB));
      expect(r.ok).toBe(true);
      expect(ran).toBe(1);
      const f = path.join(root, "clients/C-0001/jobs", `${JOB}-website`,
        "order-file/cap.json");
      expect(JSON.parse(readFileSync(f, "utf8"))).toEqual({ capUsd: 0.05 });
    });
  it("runs an internal job with no client folder to read", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "jobs-"));
    let ran = 0;
    const runner = { run: async () => { ran++; return marketingOk(
      { run: {} }) as never; } };
    const r = await withJobCap(runner as never, store([]), root)
      .run("c", ask("INT-knowledge-access"));
    expect(r.ok).toBe(true);
    expect(ran).toBe(1);
    expect(existsSync(path.join(root, "clients"))).toBe(false);
  });
  it("writes nothing when the order holds no cap", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "jobs-"));
    const runner = { run: async () => marketingOk({ run: {} }) as never };
    await withJobCap(runner as never, store([{ id: "o1" }]), root)
      .run("c", ask(JOB));
    expect(existsSync(path.join(root, "clients"))).toBe(false);
  });
});

describe("a job has its folder before a card step runs", () => {
  it("makes the folder even when the order holds no cap", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "jobs-"));
    const r = await ensureJobFolder(store([{ id: "o1" }]), root, "c", JOB);
    expect(r.ok).toBe(true);
    const at = path.join(root, "clients/C-0001/jobs", `${JOB}-website`);
    expect(existsSync(path.join(at, "order-file"))).toBe(true);
    expect(existsSync(path.join(at, "order-file/cap.json"))).toBe(false);
  });
});
