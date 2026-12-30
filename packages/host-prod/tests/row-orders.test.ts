// Every row of an order writes its order, or names its talk, so that an
// answer on it wakes that order. A raiser that does neither is on the list
// below with its reason; a new one is red until it writes it or joins.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/** Rows of a client, of no one order: file name and why. */
const CLIENT_LEVEL: Record<string, string> = {
  "which-order.ts": "a question over several orders",
  "talks-read.ts": "the client's records cannot be read",
  "talks-take-up.ts": "a talk under an old name, closed by the code",
  "standing-row.ts": "a verdict that found no talk",
  "record-apart.ts": "a record that cannot be read, of no one order",
  "consent-row.ts": "a client's words and pictures, for every order",
  "worker-finish.ts": "a post's send: its action names no order",
  "talk-seen.ts": "no words of the client on record",
  "plan-held.ts": "the client is not priced, for every order",
  "orchestrator-unheard.ts":
    "one row for all the client's tasks; the clock asks each again",
  "support-asked.ts": "our key, for every message; the clock asks again",
  "setup-row.ts": "a client's set-up or records, for every order",
  "orchestrator-unheard.ts": "a silent task seat: one row a client",
  "support-asked.ts": "a refused key asking support, of no one order",
};

const ROOT = path.resolve(import.meta.dirname, "../..");
const CALL = /(?<!function )\bmarketing(HeldAlarm|StandingRow)\(/g;

/** The text of the call that opens at `from`, to its closing bracket. */
function callAt(text: string, from: number) {
  let depth = 0;
  for (let i = text.indexOf("(", from); i < text.length; i += 1) {
    if (text[i] === "(") depth += 1;
    if (text[i] === ")" && --depth === 0) return text.slice(from, i + 1);
  }
  return text.slice(from);
}

const calls = fs.readdirSync(ROOT).flatMap((p) => {
  const src = path.join(ROOT, p, "src");
  if (!fs.existsSync(src)) return [];
  return fs.readdirSync(src, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".ts")).flatMap((f) => {
      const text = fs.readFileSync(path.join(src, f), "utf8");
      return [...text.matchAll(CALL)].map((m) =>
        ({ file: path.basename(f), call: callAt(text, m.index) }));
    });
});

const named = (call: string) =>
  /\border\b|\bjobNumber\b|\btalk: /.test(call);

describe("the raisers of rows", () => {
  it("each write the order or the talk, or say why not", () => {
    expect(calls.length).toBeGreaterThan(10);
    expect(calls.filter((c) => !named(c.call) && !CLIENT_LEVEL[c.file])
      .map((c) => `${c.file}: ${c.call.slice(0, 90)}`)).toEqual([]);
  });
});
