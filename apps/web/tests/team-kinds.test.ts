import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import held from "../../../org/client-arabic/held.json";
import { KINDS } from "../src/lib/team-words";

// Every matter a job puts on the team's queue is said in words on the
// team's screen, in both languages: never as the job's own code.
const ROOT = path.resolve(import.meta.dirname, "../../..");
// a put, a put-if-absent and a filed matter all reach the queue
const PUT = new RegExp('(?:(?:put|putIfAbsent)\\(\\s*(?:"senior-queue"'
  + '|QUEUE|TEAM_QUEUE)|fileMatter\\(e,)'
  + '[\\s\\S]{0,400}?\\bkind:\\s*"([a-z-]+)"', "g");

const sources = (): string[] => [
  ...readdirSync(path.join(ROOT, "packages")).map((p) =>
    path.join(ROOT, "packages", p, "src")),
  path.join(ROOT, "apps/web/src")].flatMap((d) => {
  try {
    return readdirSync(d, { recursive: true, encoding: "utf8" })
      .filter((f) => f.endsWith(".ts")).map((f) => path.join(d, f));
  } catch { return []; }
});

const HELD = new Set(Object.values(held.lines).flatMap((g) =>
  Object.values(g as Record<string, string[]>).map((v) => v.join(""))));

describe("the team's queue", () => {
  it("has words for every kind of matter a job files", () => {
    const filed = new Set(sources().flatMap((f) =>
      [...readFileSync(f, "utf8").matchAll(PUT)].map((m) => m[1]!)));
    expect(filed.size).toBeGreaterThan(3);
    expect([...filed].filter((k) => !KINDS[k])).toEqual([]);
    for (const [k, w] of Object.entries(KINDS)) {
      expect(w.en, k).toBeTruthy();
      // a line held until its Arabic passes the paid gate (LEDGER 4wa)
      // is English in both languages; every other line has Arabic
      if (HELD.has(w.en)) expect(w.ar, k).toBe(w.en);
      else expect(w.ar, k).toMatch(/[\u0600-\u06FF]/);
    }
  });
});
