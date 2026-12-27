// What the store wrote it must read back: the journal writes object
// keys sorted, so no record may be refused on replay for the order of
// its keys or of the falls worked out from them.
import { describe, expect, it } from "vitest";
import { marketingTalkOpen } from
  "../../engine/src/marketing";
import {
  marketingMemoryHost, marketingTestClock,
} from "@payroll/marketing/marketing";
import { evidenceOf, verdictOf, visualVerdictOf } from
  "../../marketing/tests/marketing/floor-kit";
import { openFileStore } from "../src/store";
import { tempDir } from "./kit";

const A = "demo-bakery";

async function opened(dir: string) {
  const r = await openFileStore({ dir, clock: marketingTestClock().port,
    caps: marketingMemoryHost().capabilities });
  if (!r.ok) throw new Error(r.message);
  return r.store;
}

/** A failed page verdict whose aspects were filed in the kind's own
 * order, which is not the sorted one. */
const page = () => visualVerdictOf({ client: A, kind: "page",
  subject: "home", version: "v1", ours: 5,
  evidence: evidenceOf("page") });

/** A judge's talk that keeps every key of a weighed "stands". */
const talk = () => ({ ...marketingTalkOpen({ id: "talk-9", client: A,
  n: 1, channel: "floor-judge", opener: "creative-director",
  to: "marketing-strategist", askerTask: "a1", consultTask: "c1",
  question: "Does it stand?" }, "2026-12-18T09:00:00Z"),
lifting: { print: "p1", own: { rows: [{ n: 1, faults: [{
  fault: "crowded", kind: "layout" }] }] }, second: { since: 1,
  asked: 1 } }, lifted: false, notLifted: "a fault stands",
liftedBy: ["marketing-strategist" as const], liftedWhat: ["the page"],
refused: ["b1", "a0"] });

const KINDS = [["job-visual-floor", page],
  ["job-visual-floor", () => ({ ...page(), talk: talk() })],
  ["job-floor", () => ({ client: A, ...verdictOf({ job: "C-0001-J001",
    subject: "v1", ours: 3 }), talk: talk() })]] as const;

describe("a verdict with its talk and several falls", () => {
  it.each(KINDS)("%s is read back after a restart", async (kind, make) => {
    const v = make();
    const dir = await tempDir();
    const one = await opened(dir);
    // a filed floor verdict names a job the client holds
    await one.port.create(A, "job", { client: A, number: "C-0001-J001",
      n: 1, kind: "website", title: "Order",
      openedBy: { kind: "system", id: "test" },
      openedAt: "2026-12-01T00:00:00Z" });
    const made = await one.port.create(A, kind, v as never);
    expect((made as { message?: string }).message).toBeUndefined();
    await one.close();
    const two = await opened(dir);
    const got = await two.port.list(A, kind);
    expect(got.ok && got.records.map((r) => r.record)).toEqual([v]);
    await two.close();
  });
});
