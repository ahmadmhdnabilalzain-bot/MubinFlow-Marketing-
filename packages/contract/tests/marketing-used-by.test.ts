// LEDGER 5dq: a reader the lists name must be a living step, or the
// client's answer reaches nobody.
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import { MARKETING_ARTIFACTS } from "../src";

// the host's own steps, which are no artifact; answers-lines.test.ts
// proves each is given the answers
const HOST_STEPS = ["ads-order", "logo-kit", "search-set", "site-build"];
const DIR = path.join(__dirname, "../../../org/intake");

test("every usedBy is a living step", () => {
  const living = new Set<string>(
    [...MARKETING_ARTIFACTS.map((a) => a.id), ...HOST_STEPS]);
  let seen = 0;
  const dead = fs.readdirSync(DIR).flatMap((file) => {
    const set = JSON.parse(fs.readFileSync(path.join(DIR, file),
      "utf8")) as { stages?: { questions:
      { id: string; usedBy?: string[] }[] }[] };
    return (set.stages ?? []).flatMap((s) => s.questions)
      .flatMap((q) => (q.usedBy ?? []).map((u) => [q.id, u] as const))
      .filter(([, u]) => { seen += 1;
        return !living.has(u.split("/")[1]!); })
      .map(([id, u]) => `${file} ${id}: ${u}`);
  });
  expect(seen).toBeGreaterThan(100);
  expect(dead).toEqual([]);
});
