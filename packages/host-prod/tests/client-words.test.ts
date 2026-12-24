// An answer given while two questions stand open goes to the one it
// answers by meaning, else the client is asked which (LEDGER 4er). The
// reader is a stand-in.
import { memoryRecords } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { matched, type Match } from "../src/client-words";

const COLOUR = "Which colour do you want?";
const HOURS = "What are your opening hours?";

async function rig() {
  const records = memoryRecords(), which: string[][] = [];
  for (const [i, en] of [COLOUR, HOURS].entries()) {
    await records.put("client-message", `cafe/ask/${i}`, { client: "cafe",
      key: `ask/${i}`, kind: "question", at: `2026-12-24T0${i}:00:00Z`,
      en, ar: en, queued: true });
  }
  const read = (match: Match) => matched(records, "cafe", [{ id: "e1",
    at: "2026-12-24T05:00:00Z", message: "nine to five" }], match,
  async (_e, q) => void which.push(q));
  return { read, which };
}

describe("an answer is matched to its question", () => {
  it("by meaning, not to the first", async () => {
    const r = await rig();
    expect((await r.read(async () => 1))[0]!.about).toBe(HOURS);
    expect(r.which).toEqual([]);
  });
  it("asks which when unclear, once", async () => {
    const r = await rig();
    expect((await r.read(async () => null))[0]!.about).toBe("");
    await r.read(async () => null);
    expect(r.which).toEqual([[COLOUR, HOURS]]);
  });
});
