// LEDGER 5dw: no button starts work before payment. The app puts work on
// the queue in these places only, each held for payment. A new place
// fails here until it is shown to wait for payment too.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.join(import.meta.dirname, "..", "src");
const STARTS = /\benqueue\(\{|\.startOrder\(|useStartOrder/;

const KNOWN: Record<string, string> = {
  // the payment event's own unit
  "server/signup-world.ts": "onPaid",
  // the unit a payment puts: the order starter refuses with no event
  "server/data/mine-concepts.ts": "startAtPick",
  // queued for a paid order only (social-form.test)
  "server/data/social-form-write.ts": "startStudy",
};

const startsWork = (text: string) => STARTS.test(text);

describe("the app's doors that start work", () => {
  it("are these and no other", () => {
    const found = readdirSync(SRC, { recursive: true }).map(String)
      .filter((f) => /\.tsx?$/.test(f)
        && startsWork(readFileSync(path.join(SRC, f), "utf8")));
    expect(found.sort()).toEqual(Object.keys(KNOWN).sort());
    for (const [f, name] of Object.entries(KNOWN)) {
      expect(readFileSync(path.join(SRC, f), "utf8"), f).toContain(name);
    }
  });
  it("planted: a new button that queues work is seen", () => {
    expect(startsWork("await k.prod.queue.enqueue({ client })")).toBe(true);
  });
});
