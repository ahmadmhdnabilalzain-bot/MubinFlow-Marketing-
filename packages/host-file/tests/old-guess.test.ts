// A journal written when a guess could be stored: the folder opens, the
// guessed field alone is read as not given, every other record and client
// goes on, and the journal keeps what it held.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { marketingDocumentStorageKey } from "@payroll/contract";
import { loadFixture } from "../../contract/tests/marketing-fixture";
import { canonTop, sumTop } from "../src/canon";
import { openFileHost } from "../src";
import { tempDir } from "./kit";

const A = "demo-bakery";
const B = "demo-clinic";
const f = loadFixture("client-brief");
const brief = (client: string) => ({ client, jobNumber: "C-0001-J001",
  envelope: { ...f.envelope, client }, body: f.body });
const KEY = marketingDocumentStorageKey(brief(A) as never);
const GUESS = { assumed: "5000.00", basis: "A benchmark",
  source: "a pack", date: "2026-12-01" };
const open = (dir: string) =>
  openFileHost(dir, { allowInsideRepository: true });

describe("a folder holding a guessed brief", () => {
  it("opens, and only that field of that brief is refused", async () => {
    const dir = await tempDir();
    const one = await open(dir);
    if (!one.ok) throw new Error(one.message);
    for (const c of [A, B]) {
      const job = await one.host.ports.store.create(c, "job", { client: c,
        number: "C-0001-J001", n: 1, kind: "website", title: "Site",
        openedBy: { kind: "agent", id: "account-manager" },
        openedAt: "2026-12-22T09:00:00.000Z" } as never);
      if (!job.ok) throw new Error(job.message);
      const made = await one.host.ports.store.create(c, "document",
        brief(c) as never);
      if (!made.ok) throw new Error(made.message);
    }
    await one.host.close();
    const path = join(dir, "store", `${A}.jsonl`);
    const [job, line] = (await readFile(path, "utf8")).trim().split("\n");
    const o = JSON.parse(line!);
    delete o.sum;
    o.ops[0].args[1].body.budget.mediaMonthly = GUESS;
    const old = `${job}\n${canonTop({ ...o, sum: sumTop(o) })}\n`;
    await writeFile(path, old);

    const two = await open(dir);
    if (!two.ok) throw new Error(two.message);
    const store = two.host.ports.store;
    const got = await store.get(A, "document", KEY);
    const at = got.ok && (got.record.body as any).budget.mediaMonthly;
    expect(at.notKnown).toContain("client demo-bakery, order C-0001-J001");
    expect(at.notKnown).toContain("budget.mediaMonthly");
    const list = await store.list(A, "document");
    expect(list.ok && list.records.length).toBe(1);
    const other = await store.get(B, "document", KEY);
    expect(other.ok && (other.record.body as any).budget)
      .toEqual(f.body.budget);
    expect(await readFile(path, "utf8")).toBe(old);
    await two.host.close();
  });
});
