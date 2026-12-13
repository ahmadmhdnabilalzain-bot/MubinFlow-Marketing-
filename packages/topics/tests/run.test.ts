// End to end: runs the real job with the offline hashing embedder.
// Needs the Python packages in py/requirements.txt; set TOPICS_PYTHON
// to that interpreter. Without them these tests skip.
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import {
  ClusterInput, DupeInput, TopicsError, clusterKeywords, commentTopics,
  findDuplicates, pythonPath,
} from "../src";

const py = pythonPath();
const ready = spawnSync(py, ["-c", "import bertopic, datasketch"])
  .status === 0;
const live = ready ? it : it.skip;
const fx = (n: string) => JSON.parse(readFileSync(
  new URL(`./fixtures/${n}`, import.meta.url), "utf8"));
function dupes() {
  const d = fx("dupes.json");
  for (const p of d.pages) p.text = p.lines.join(" ");
  return d;
}
const hash = { embedder: "hash" as const };

describe("input checks (no Python)", () => {
  it("rejects a bad date and a loose threshold", () => {
    expect(() => ClusterInput.parse({ items: [{ text: "" }] })).toThrow();
    expect(() => DupeInput.parse({ pages: [], threshold: 0.1 })).toThrow();
  });
});

describe("the job", () => {
  live("clusters English keywords into three groups", async () => {
    const r = await clusterKeywords(fx("keywords-en.json"), hash);
    expect(r.topics.map((t) => t.size)).toEqual([8, 8, 8]);
    expect(r.topics[0]?.volume).toBeGreaterThan(0);
  });

  live("clusters Arabic keywords", async () => {
    const r = await clusterKeywords(fx("keywords-ar.json"), hash);
    expect(r.topics).toHaveLength(2);
  });

  live("refuses a handful of items in plain words", async () => {
    const items = Array.from({ length: 4 }, () => ({ text: "x y" }));
    await expect(clusterKeywords({ items }, hash))
      .rejects.toThrow(TopicsError);
  });

  live("counts comment topics by month", async () => {
    const r = await commentTopics(fx("comments-en.json"), hash);
    expect(r.months).toHaveLength(3);
    expect(r.months[0]?.total).toBe(6);
  });

  live("finds a duplicate pair and a cannibalised keyword", async () => {
    const r = await findDuplicates(dupes());
    expect(r.near_duplicates).toHaveLength(1);
    expect(r.cannibalised[0]?.pages).toHaveLength(2);
  });
});
