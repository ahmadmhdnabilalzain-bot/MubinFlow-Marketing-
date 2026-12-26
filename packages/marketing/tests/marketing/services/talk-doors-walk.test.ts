// Every place that puts something out asks the one talk question: a new
// one that does not is found here.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingTalkOpen } from "@payroll/engine/marketing";
import {
  marketingAboutNote, marketingMemoryStore, marketingTalkShut,
} from "../../../src/marketing";

const ROOT = path.resolve(__dirname, "../../../..");
/** A call that publishes, launches, sends, charges, replies or releases. */
const OUT = [/\.publish\(cap/, /\.createCampaign\(cap/, /channel\.send\(/,
  /payments\.charge\(/, /await runReplies\(/,
  /marketingApplyMove[\s\S]*kind: "release"/,
  /kind: "release"[\s\S]*marketingApplyMove\(/];
const ASKS = /marketingTalkShut\(/;
/** Reached only through a door that has asked. */
const BEHIND = { "marketing/src/marketing/services/worker-carry.ts":
  "marketing/src/marketing/services/worker-one.ts" };

const files = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
  const p = path.join(dir, n);
  return statSync(p).isDirectory() ? files(p)
    : p.endsWith(".ts") && !p.endsWith(".test.ts") ? [p] : [];
});
const doors = readdirSync(ROOT).flatMap((pkg) => {
  const src = path.join(ROOT, pkg, "src");
  try { return files(src); } catch { return []; }
}).filter((f) => OUT.some((o) => o.test(readFileSync(f, "utf8"))))
  .map((f) => path.relative(ROOT, f));

it("finds the doors", () => {
  expect(doors.length).toBeGreaterThanOrEqual(8);
});

it.each(doors)("%s asks about talks", (door) => {
  const by = (BEHIND as Record<string, string>)[door] ?? door;
  expect(readFileSync(path.join(ROOT, by), "utf8")).toMatch(ASKS);
});

/** Whether a note goes, with one open talk of the client. */
async function goes(about: object, note: { key: string; kind: string }) {
  const store = marketingMemoryStore();
  const t = { ...marketingTalkOpen({ id: "talk-1", client: "cafe", n: 1,
    channel: "consult", opener: "copywriter", to: "seo-specialist",
    question: "Is it right?" }, "2026-12-01T00:00:00Z"), ...about };
  const made = await store.create("cafe", "consult", t as never);
  expect(made.ok, JSON.stringify(made)).toBe(true);
  const of = await marketingAboutNote(store, "cafe", note);
  return of === null
    || await marketingTalkShut(store, "cafe", of) === null;
}
const piece = { key: "piece/design-deliverable/1/s1/preview",
  kind: "preview" };
const ready = { key: "social/o1/month-ready", kind: "stage" };
const design = { ref: { artifact: "design-deliverable", version: 1 } };
const other = { ref: { artifact: "seo-audit", version: 1 } };

describe("the messages a talk holds, and those it does not", () => {
  it("(a) a piece's mail waits on a talk of the same document",
    async () => expect(await goes(design, piece)).toBe(false));
  it("(b) a ready or approve message waits on a talk of the order",
    async () => {
      expect(await goes({ order: "o1" }, ready)).toBe(false);
      expect(await goes({ order: "o1" },
        { key: "ads/o1/money", kind: "approve-money" })).toBe(false);
    });
  it("(c) a delay notice about the very matter goes at once",
    async () => expect(await goes({ order: "o1" },
      { key: "delay/J1/s1", kind: "delay" })).toBe(true));
  it("(d) another order's talk: it goes", async () => {
    expect(await goes({ order: "o2" }, ready)).toBe(true);
    expect(await goes({ order: "o2", ...other }, ready)).toBe(true);
  });
  it("(e) a talk that names no order holds every delivery", async () => {
    expect(await goes(other, piece)).toBe(false);
    expect(await goes({}, piece)).toBe(false);
    expect(await goes({}, ready)).toBe(false);
  });
});
