// LEDGER 5bf: a website copy in the old shape is read from old records
// only; a new write in it is refused.
import { LIVE } from "../../../../tools/lib/website-order.mjs";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingCopyByLanguage } from "@payroll/contract";
import { marketingMemoryStore, marketingSaveVersion }
  from "../../src/marketing";

const file = new URL(`../../../../${LIVE}/docs/website-copy`
  + ".json", import.meta.url);
const filed = () => {
  const d = JSON.parse(readFileSync(file, "utf8"));
  return { client: d.envelope.client, jobNumber: "J-0001",
    envelope: d.envelope, body: d.body };
};
const env = () => ({ store: marketingMemoryStore(),
  now: () => "2026-12-24T07:00:00.000Z" });
const by = { kind: "agent", id: "copywriter" } as const;

describe("a new website copy", () => {
  it("is refused in the old shape", async () => {
    const r = await marketingSaveVersion(env(), by, filed());
    expect(r.ok ? "" : r.message).toMatch(/by language code/);
  });
  it("is not refused for its shape when held by language code", async () => {
    const d = filed();
    const r = await marketingSaveVersion(env(), by,
      { ...d, body: marketingCopyByLanguage(d.body) });
    expect(r.ok ? "" : r.message).not.toMatch(/by language code/);
  });
});
