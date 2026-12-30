// A store the code of commit aa772a2778 wrote (before services, seats and
// platforms left): one record of each kind of document it could file,
// made-up data. It opens today. Removed values are not read, and a rule
// on who signs or checks that changed since does not undo a write.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { openFileHost } from "../src";
import { tempDir } from "./kit";

const C = "demo-bakery";
const open = (dir: string) =>
  openFileHost(dir, { allowInsideRepository: true });

describe("a store written by the old code", () => {
  it("opens, and every kind still sold is read", async () => {
    const dir = await tempDir();
    const one = await open(dir);
    if (!one.ok) throw new Error(one.message);
    await one.host.close();
    const gz = await readFile(join(__dirname, "old-store.jsonl.gz"));
    const journal = gunzipSync(gz).toString("utf8");
    const written = journal.split("\n").filter(Boolean)
      .flatMap((l) => JSON.parse(l).ops)
      .filter((o) => o.args[0] === "document")
      .map((o) => o.args[1].envelope.artifact as string);
    expect(written.length).toBe(99);
    await mkdir(join(dir, "store"), { recursive: true });
    await writeFile(join(dir, "store", `${C}.jsonl`), journal);
    const two = await open(dir);
    expect(two).toMatchObject({ ok: true });
    if (!two.ok) return;
    const l = await two.host.ports.store.list(C, "document");
    await two.host.close();
    if (!l.ok) throw new Error(l.message);
    const read = new Map(l.records.map((r) =>
      [r.record.envelope.artifact as string, r.record]));
    expect(read.get("website-concept")?.envelope.signOff?.by)
      .toBe("creative-director");
    for (const kind of ["client-brief", "marketing-strategy",
      "website-design", "website-motion", "budget-allocation"]) {
      expect(read.has(kind), kind).toBe(true);
    }
    // the kinds not read are removed work
    expect(written.filter((k) => !read.has(k)).sort())
      .toMatchSnapshot();
  });
});
