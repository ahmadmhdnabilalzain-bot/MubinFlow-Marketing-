// A journal written before LEDGER 5di may hold keys, values and whole
// kinds the types no longer have. None of them stops the folder opening;
// a fault that nothing removed explains still does.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { canonTop, sumTop } from "../src/canon";
import { openFileHost } from "../src";
import { tempDir } from "./kit";

const A = "demo-bakery";
const PROFILE = { client: A, names: { ar: "مخبز", en: "Demo Bakery" },
  sector: "food", languages: ["en"], links: [],
  regulated: { verdict: "unsure", source: "client-stated", sectors: [],
    decidedAt: "2026-12-01T09:00:00Z" } };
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
  it("opens with any old cameBy and does not read it back", async () => {
    const r = await open(await journalled({ cameBy: "proposal" }));
    if (!r.ok) throw new Error(r.message);
    const got = await r.host.ports.store.get(A, "profile", A);
    expect(got.ok && "cameBy" in got.record).toBe(false);
    await r.host.close();
  });
  it("opens with a platform that has left, and leaves it out", async () => {
    const r = await open(await journalled({ links: [{ platform:
      "pinterest-ads", url: "https://pinterest.com/demo" }] }));
    if (!r.ok) throw new Error(r.message);
    const got = await r.host.ports.store.get(A, "profile", A);
    expect(got.ok && got.record.links).toEqual([]);
    await r.host.close();
  });
  it("opens with removed work in it, which is not read", async () => {
    const dir = await journalled({});
    const path = join(dir, "store", `${A}.jsonl`);
    const line = JSON.parse((await readFile(path, "utf8")).trim());
    const { sum: _s, n: _n, ...body } = line;
    const at = (n: number, ...args: unknown[]) => {
      const o = { ...body, n, ops: [{ ...body.ops[0], args }] };
      return `${canonTop({ ...o, sum: sumTop(o) })}\n`;
    };
    await writeFile(path, at(1, "talent", { client: A, id: "t-1" })
      + at(2, "service-price", { client: A, service: "email",
        period: "2026-12-20-45d", priceForPeriod: "1500.00",
        tier: "growth", writtenAt: "2026-12-06T09:00:00Z" })
      + at(3, "profile", PROFILE));
    const r = await open(dir);
    if (!r.ok) throw new Error(r.message);
    const rows = await r.host.ports.store.list(A, "service-price" as never);
    // the price rows went with the tiers: the kind is not read at all
    expect(rows.ok).toBe(false);
    expect((await r.host.ports.store.get(A, "profile", A)).ok).toBe(true);
    await r.host.close();
  });
  it("refuses any other unknown key, naming where", async () => {
    const r = await open(await journalled({ talent: "yes" }));
    expect(r).toMatchObject({ ok: false, code: "damaged" });
    expect((r as any).message).toContain("fails its schema at");
  });
});
