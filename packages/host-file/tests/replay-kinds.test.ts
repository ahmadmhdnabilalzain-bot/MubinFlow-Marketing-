// What the store wrote it must read back: the journal writes object
// keys sorted, so no record may be refused on replay for the order of
// its keys or of the falls worked out from them.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryHost, marketingTestClock,
} from "@payroll/marketing/marketing";
import { visualVerdictOf, evidenceOf } from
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

describe("a verdict with several aspect falls", () => {
  it("is read back after the store is opened again", async () => {
    const v = page();
    expect(v.aspectFalls.length).toBeGreaterThan(1);
    const dir = await tempDir();
    const one = await opened(dir);
    const made = await one.port.create(A, "job-visual-floor", v);
    expect(made).toMatchObject({ ok: true });
    await one.close();
    const two = await opened(dir);
    const got = await two.port.list(A, "job-visual-floor");
    expect(got.ok && got.records.map((r) => r.record)).toEqual([v]);
    await two.close();
  });
});
