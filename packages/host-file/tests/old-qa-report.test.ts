// A journal holding a quality report filed with a period and a key,
// before the cadence became "once" (LEDGER 5di): the folder does not
// open, and the message says which field.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadFixture } from "../../contract/tests/marketing-fixture";
import { createCited }
  from "../../marketing/tests/marketing/services/inputs-kit";
import { canonTop, sumTop } from "../src/canon";
import { openFileHost } from "../src";
import { tempDir } from "./kit";

const C = "demo-bakery";
const open = (dir: string) =>
  openFileHost(dir, { allowInsideRepository: true });

describe("a journal holding an old quality report", () => {
  it("is refused aloud, naming the period", async () => {
    const dir = await tempDir();
    const one = await open(dir);
    if (!one.ok) throw new Error(one.message);
    const f = loadFixture("qa-report");
    const { release: _r, ...envelope } = f["envelope"] as
      { release?: unknown };
    // what it cites is filed first: nothing builds on an unfiled document
    const made = await createCited(one.host.ports.store, C, {
      client: C, envelope: { ...envelope,
        client: C }, body: f["body"] } as never);
    if (!made.ok) throw new Error(made.message);
    await one.host.close();
    const path = join(dir, "store", `${C}.jsonl`);
    const lines = (await readFile(path, "utf8")).trim().split("\n");
    // the report's own line, the cited documents stay as they are
    const mine = lines.findLastIndex((l) =>
      JSON.parse(l).ops[0].args[1].envelope?.artifact === "qa-report");
    const o = JSON.parse(lines[mine]!);
    delete o.sum;
    Object.assign(o.ops[0].args[1],
      { key: "launch", period: "2026-12-21-1d" });
    lines[mine] = canonTop({ ...o, sum: sumTop(o) });
    await writeFile(path, `${lines.join("\n")}\n`);
    const r = await open(dir);
    expect(r).toMatchObject({ ok: false, code: "damaged" });
    expect((r as { message: string }).message).toContain("period");
  });
});
