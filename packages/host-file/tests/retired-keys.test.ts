// A journal written before LEDGER 5di may hold keys and values the types
// no longer have. The retired key is read at its one harmless value; all
// else stops the folder opening, and the message says why.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { canonTop, sumTop } from "../src/canon";
import { openFileHost } from "../src";
import { tempDir } from "./kit";

const A = "demo-bakery";
const PROFILE = { client: A, names: { ar: "مخبز", en: "Demo Bakery" },
 
  sector: "food", regulated: { verdict: "unsure", source: "client-stated", sectors: [],
    decidedAt: "2026-12-01T09:00:00Z" }, languages: ["en"], links: [] };
const open = (dir: string) =>
  openFileHost(dir, { allowInsideRepository: true });

/** A folder holding one profile, its journal line then rewritten. */
async function journalled(extra: object): Promise<string> {
  const dir = await tempDir();
  const one = await open(dir);
  if (!one.ok) throw new Error(one.message);
  const made = await one.host.ports.store.create(A, "profile", PROFILE);
  if (!made.ok) throw new Error(made.message);
  await one.host.close();
  const path = join(dir, "store", `${A}.jsonl`);
  const o = JSON.parse((await readFile(path, "utf8")).trim());
  delete o.sum;
  Object.assign(o.ops[0].args[1], extra);
  await writeFile(path, `${canonTop({ ...o, sum: sumTop(o) })}\n`);
  return dir;
}

describe("a journal holding what 5di removed", () => {
  it("opens with cameBy self-serve and does not read it back", async () => {
    const r = await open(await journalled({ cameBy: "self-serve" }));
    if (!r.ok) throw new Error(r.message);
    const got = await r.host.ports.store.get(A, "profile", A);
    expect(got.ok && "cameBy" in got.record).toBe(false);
    await r.host.close();
  });
  it("refuses any other cameBy by name", async () => {
    const r = await open(await journalled({ cameBy: "proposal" }));
    expect(r).toMatchObject({ ok: false, code: "damaged" });
    expect((r as any).message).toContain('retired key "cameBy"');
  });
  it("refuses any other unknown key, naming where", async () => {
    const r = await open(await journalled({ talent: "yes" }));
    expect(r).toMatchObject({ ok: false, code: "damaged" });
    expect((r as any).message).toContain("fails its schema at");
  });
});
