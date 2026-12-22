// A journal kept in parts: rotation, restart, the split of a file that
// grew over the limit, a crash during it, and damage.
import { readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  marketingMemoryHost, marketingTestClock,
} from "@payroll/marketing/marketing";
import { fx } from "../../marketing/tests/marketing/kit";
import { openFileAudit } from "../src/audit";
import { journalFiles, partPath } from "../src/parts";
import { openFileStore } from "../src/store";
import { tempDir } from "./kit";

const A = "demo-bakery";
const LIMIT = 2_000;
const WRITES = 12;

async function open(dir: string, partBytes = LIMIT) {
  return openFileStore({ dir, partBytes, clock: marketingTestClock().port,
    caps: marketingMemoryHost().capabilities });
}

async function opened(dir: string, partBytes = LIMIT) {
  const r = await open(dir, partBytes);
  if (!r.ok) throw new Error(r.message);
  return r.store;
}

/** A folder with one switch replaced many times. */
async function written(partBytes: number) {
  const dir = await tempDir();
  const s = await opened(dir, partBytes);
  await s.port.create(A, "switch", fx("switch", A));
  for (let v = 1; v < WRITES; v += 1) {
    await s.port.replace(A, "switch", fx("switch", A), v);
  }
  await s.close();
  return dir;
}

const version = async (dir: string, partBytes = LIMIT) => {
  const s = await opened(dir, partBytes);
  const r = await s.port.get(A, "switch", A) as { version?: number };
  await s.close();
  return r.version;
};

const names = async (dir: string) => (await readdir(dir)).sort();
/** The parts of the client's journal, in their order. */
const joined = async (dir: string) => (await Promise.all(
  journalFiles(await names(dir)).get(A)!.map((n) =>
    readFile(partPath(dir, A)(n), "utf8")))).join("");
const second = `${A}.0002.jsonl`;

describe("a journal in parts", () => {
  it("opens the next part before the limit, and plays all", async () => {
    const dir = await written(LIMIT);
    const files = await names(dir);
    expect(files.length).toBeGreaterThan(2);
    expect(files).toContain(second);
    for (const f of files) {
      expect((await readFile(join(dir, f))).length).toBeLessThanOrEqual(LIMIT);
    }
    expect(await version(dir)).toBe(WRITES);
    const s = await opened(dir);
    await s.port.replace(A, "switch", fx("switch", A), WRITES);
    await s.close();
    expect(await version(dir)).toBe(WRITES + 1);
  });

  it("splits a file that is over the limit, bytes unchanged", async () => {
    const dir = await written(1_000_000);
    const before = await joined(dir);
    expect(await version(dir)).toBe(WRITES);
    expect((await names(dir)).length).toBeGreaterThan(2);
    expect(await joined(dir)).toBe(before);
  });

  it("splits again after a crash before the first part", async () => {
    const dir = await written(1_000_000);
    const whole = await joined(dir);
    const lines = whole.split(/(?<=\n)/);
    await writeFile(join(dir, second), lines.slice(5, 8).join(""));
    await writeFile(join(dir, `${A}.jsonl.1.abc.tmp`), "half");
    expect(await version(dir)).toBe(WRITES);
    await unlink(join(dir, `${A}.jsonl.1.abc.tmp`));
    expect(await joined(dir)).toBe(whole);
  });
});

describe("a damaged journal in parts", () => {
  it("refuses a missing middle part, naming it", async () => {
    const dir = await written(LIMIT);
    await unlink(join(dir, second));
    expect(await open(dir)).toMatchObject({ ok: false, code: "damaged",
      message: `${join(dir, second)}: the part is missing` });
  });

  it("cuts a torn line off the last part only", async () => {
    const dir = await written(LIMIT);
    const last = (await names(dir)).filter((f) => f !== `${A}.jsonl`).pop()!;
    const torn = async (f: string) => writeFile(join(dir, f),
      `${await readFile(join(dir, f), "utf8")}{"n":`);
    await torn(last);
    expect(await version(dir)).toBe(WRITES);
    await torn(`${A}.jsonl`);
    expect(await open(dir)).toMatchObject({ ok: false, code: "damaged" });
  });
});

describe("the audit trail in parts", () => {
  it("rotates and reads back as one chain", async () => {
    const dir = await tempDir();
    const one = await openFileAudit(dir, 700);
    if (!one.ok) throw new Error(one.message);
    for (let i = 1; i <= 8; i += 1) {
      await one.audit.port.append(A, { who: { kind: "agent",
        agent: "account-manager" }, at: "2026-12-06T09:00:00.000Z",
      kind: "move", refersTo: [`00000000-0000-4000-8000-00000000000${i}`] });
    }
    await one.audit.close();
    expect((await names(dir)).filter((f) => f.endsWith(".jsonl")).length)
      .toBeGreaterThan(2);
    const two = await openFileAudit(dir, 700);
    if (!two.ok) throw new Error(two.message);
    expect(await two.audit.port.verify(A)).toMatchObject({
      verdict: { intact: true, entries: 8 } });
    await two.audit.close();
  });
});
