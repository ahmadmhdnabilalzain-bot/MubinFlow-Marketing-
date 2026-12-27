// The journal cut after every line a walk wrote: no run that the cut
// file still knows of, as a start or as a run, is ever bought again. The
// walks after the cut start an hour later, past the dead one's lease:
// with the lease held they would be skipped and prove nothing.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { tempDir } from "./kit";
import { CLIENT, seed, walker } from "./paid-cuts-kit";

const LATER = "2026-12-06T10:00:00.000Z";
const count = (l: string[], t: string) => l.filter((x) => x === t).length;

/** The runs on file and those bought by three walks over `body`. */
async function after(body: string) {
  const d = await tempDir();
  await writeFile(join(d, `${CLIENT}.jsonl`), body);
  const w = await walker(d, LATER);
  const runs = (await w.all("agent-run")).filter((r) => r.model !== "none");
  const open = (await w.all("run-start")).filter((s) =>
    !runs.some((r) => r.id === s.run?.id));
  let walked = 0;
  for (let n = 0; n < 3; n += 1) {
    const o: any = await w.walk();
    if (o.ok && !o.walk.skipped) walked += 1;
  }
  await w.close();
  return { walked, bought: w.bought,
    onFile: [...runs.map((r) => r.task), ...open.map((s) => s.id)] };
}

describe("a journal cut after any write of a paid walk", () => {
  it("never buys again a run it still knows of", async () => {
    const dir = await tempDir();
    const a = await walker(dir);
    await seed(a);
    const file = join(dir, `${CLIENT}.jsonl`);
    const lines = async () =>
      (await readFile(file, "utf8")).split("\n").slice(0, -1);
    const seeded = (await lines()).length;
    await a.walk();
    await a.close();
    const all = await lines();
    expect(a.bought.length).toBeGreaterThan(0);
    expect(a.unstarted).toEqual([]);
    const full = await after(`${all.join("\n")}\n`);
    const total = [...a.bought, ...full.bought];
    const twice: number[] = [];
    let knew = 0;
    for (let k = seeded + 1; k < all.length; k += 1) {
      const r = await after(`${all.slice(0, k).join("\n")}\n`);
      expect(r.walked, `cut ${k} walked nothing`).toBeGreaterThan(0);
      if (r.onFile.length > 0) knew += 1;
      if (r.onFile.some((t) =>
        count(r.onFile, t) + count(r.bought, t) > count(total, t))) {
        twice.push(k);
      }
    }
    // the sweep reached cuts where something paid for was on file
    expect(knew).toBeGreaterThan(20);
    expect(twice).toEqual([]);
  }, 900_000);
});
