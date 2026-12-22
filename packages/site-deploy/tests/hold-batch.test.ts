// One retry run stays within the host's request limit, and a request
// that keeps failing does not hold back the ones behind it.
import { expect, test } from "vitest";
import type { D1 } from "../src/d1-count";
import { d1Held } from "../src/hold";
import type { Keys } from "../src/seal";

const seen: [string, unknown[]][] = [];
const db = { prepare: (sql: string) => ({ bind: (...v: unknown[]) => ({
  run: async () => { seen.push([sql, v]); },
  all: async () => { seen.push([sql, v]); return { results: [] }; },
}) }) } as unknown as D1;
const store = d1Held(db, {} as Keys);

test("a run takes a few, the least tried first", async () => {
  await store.list();
  expect(seen.at(-1)![0]).toContain("ORDER BY tries, at LIMIT ?");
  expect(seen.at(-1)![1]).toEqual([8]);
});

test("marking them told is one statement", async () => {
  seen.length = 0;
  await store.warned(["a", "b", "c"]);
  expect(seen).toHaveLength(1);
  expect(seen[0]![1]).toEqual(["a", "b", "c"]);
});
