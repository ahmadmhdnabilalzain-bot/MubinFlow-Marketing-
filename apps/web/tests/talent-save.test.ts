// The talent record is saved with the IBAN sealed, never in the
// clear, and only its last four characters are kept beside it.
import { describe, expect, it, vi } from "vitest";
import { marketingMemoryHost } from "@payroll/marketing/marketing";

const host = marketingMemoryHost();
vi.mock("../src/server/host", () => ({
  kit: async () => ({ ports: host.ports }) }));

const IBAN = "AE070331234567890123456";
const draft = { name: "Noor Example", age: 27, nationality: "Jordanian",
  languages: ["English"], availability: "weekdays",
  address: { line: "Flat 4", city: "Dubai", emirate: "Dubai" },
  accounts: [{ platform: "Instagram", handle: "noor", followers: 10,
    engagement: 2 }],
  prices: [{ option: "story-only", aed: "100.00" }], iban: IBAN,
  permit: { name: "p.pdf",
    bytes: new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 1]) },
  samples: [] };

describe("saving a talent sign-up", () => {
  it("seals the IBAN and keeps the permit and record private", async () => {
    const { saveTalent } = await import("../src/server/talent");
    const r = await saveTalent("creator", "noor@example.test", draft);
    expect(r.ok).toBe(true);
    const all = await host.ports.store.list("operator-own", "talent");
    expect(all.ok && all.records).toHaveLength(1);
    const rec = all.ok ? all.records[0]!.record : null;
    expect(JSON.stringify(rec)).not.toContain(IBAN);
    expect(rec).toMatchObject({ kind: "creator", role: "talent",
      ibanLast4: "3456", statedNotChecked: true });
    expect(rec?.permit).toBeTruthy();
    expect(rec?.prices).toEqual([{ option: "story-only",
      aed: "100.00" }]);
  });
});
