// A test run must never write to the repository's own spend ledger
// (spend/<day>.jsonl): every test file gets a temporary MF_SPEND_ROOT.
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { spendRoot } from "../../../tools/lib/spend.mjs";
import { ROOT } from "./kit";

describe("spend isolation", () => {
  it("every test file writes spend to a temporary folder", () => {
    const root = process.env["MF_SPEND_ROOT"] ?? "";
    expect(root).not.toBe("");
    expect(path.resolve(root).startsWith(path.resolve(tmpdir()))).toBe(true);
    expect(path.resolve(root)).not.toBe(path.join(ROOT, "spend"));
    expect(spendRoot()).toBe(root);
  });
  it("a vitest run without MF_SPEND_ROOT still avoids spend/", () => {
    const got = spendRoot({ VITEST: "true" });
    expect(path.resolve(got)).not.toBe(path.join(ROOT, "spend"));
  });
});
