// LEDGER 4rm, 4td: the owner sees the decision queue, the support form
// entries and the operations inbox, in both languages, read only.
import { describe, expect, it } from "vitest";
import { datasetFor } from "../src/owner/build";
import { emptyFacts, type Facts } from "../src/owner/facts";
import { decisionFact, entryFact } from "../src/owner/records";
import { show } from "../src/owner/model";

const facts = (): Facts => ({ ...emptyFacts("2026-12-20T10:00:00.000Z"),
  clients: [{ client: "kestrel", nameEn: "Kestrel Bakery",
    nameAr: "مخبز كستريل" } as never],
  entries: [
    entryFact("kestrel", { id: "sp-kestrel-0001", topic: "payment",
      at: "2026-12-20T08:00:00.000Z", seat: "managing-director",
      forward: "queued", message: "I want my money back" },
    [{ entry: "sp-kestrel-0001", outcome: "owner" }]),
    entryFact("kestrel", { id: "sp-kestrel-0002", topic: "delivery",
      at: "2026-12-20T09:00:00.000Z", seat: "operations-manager",
      forward: "no-address", message: "Zip will not open" }, []),
    entryFact("kestrel", { id: "sp-kestrel-0003", topic: "other",
      at: "2026-12-19T09:00:00.000Z", seat: "account-manager",
      forward: "queued", message: "Thanks" },
    [{ entry: "sp-kestrel-0003", outcome: "answered" }])],
  decisions: [decisionFact("kestrel", { id: "od-sp-kestrel-0001",
    topic: "payment", at: "2026-12-20T08:01:00.000Z", promisedDays: 2,
    message: "I want my money back", state: "open" })],
  inbox: [{ id: "i1", client: "kestrel", kind: "operator-advice",
    refersTo: "sp-kestrel-0002", at: "2026-12-20T09:05:00.000Z",
    read: false }] });

const tableOf = (id: string) => datasetFor(facts(), "support")!.tables
  .find((t) => t.id === id)!;

describe("the owner's support view", () => {
  it("counts what waits for the owner and what is unread", () => {
    const d = datasetFor(facts(), "support")!;
    const k = (id: string) => d.kpis.find((x) => x.id === id)?.value;
    expect(k("decisions")).toBe(1);
    expect(k("inbox")).toBe(1);
  });
  it("lists the decision queue with what the client was promised", () => {
    const t = tableOf("decisions");
    expect(t.rows).toHaveLength(1);
    const row = t.rows[0]!;
    expect(show("en", "text", row[2]!)).toBe("Payment");
    expect(show("ar", "text", row[2]!)).toBe("الدفع");
    expect(row[3]).toBe("I want my money back");
    expect(row[4]).toBe(2);
    expect(show("ar", "text", row[1]!)).toBe("مخبز كستريل");
  });
  it("shows a decision as decided once the owner's answer is filed", () => {
    const d = decisionFact("kestrel", { id: "od-1", topic: "payment",
      at: "2026-12-20T08:01:00.000Z", promisedDays: 2, message: "x" },
    [{ decision: "od-1", kind: "approve" }]);
    expect(d.state).toBe("decided");
    expect(decisionFact("kestrel", { id: "od-2" }, [{ decision: "od-1" }])
      .state).toBe("open");
  });
  it("shows where each entry stands: open, answered, with the owner",
    () => {
      const t = tableOf("support-entries");
      const stands = t.rows.map((r) => show("en", "text", r[5]!));
      expect(stands).toEqual(["Waiting for its seat", "With the owner",
        "Answered"]);
    });
  it("lists the operations inbox, newest first, with its read state",
    () => {
      const t = tableOf("inbox");
      expect(t.rows).toHaveLength(1);
      expect(show("en", "text", t.rows[0]![2]!)).toBe("Advice");
      expect(show("ar", "text", t.rows[0]![4]!)).toBe("غير مقروء");
    });
  it("filters by client like the rest of the view", () => {
    const d = datasetFor(facts(), "support", { client: "other" })!;
    expect(d.tables.find((t) => t.id === "decisions")!.rows).toEqual([]);
    expect(d.tables.find((t) => t.id === "inbox")!.rows).toEqual([]);
  });
});
