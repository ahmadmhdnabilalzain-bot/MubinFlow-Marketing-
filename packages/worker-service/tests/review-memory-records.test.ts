// Independent review (memory scope): one client's record key must never
// read another client's file.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fileRecords } from "../src/records";

describe("file records keep clients apart", () => {
  it("client 'a' order 'b_2Fc' is not client 'a_2Fb' order 'c'", async () => {
    const r = fileRecords(mkdtempSync(join(tmpdir(), "rev-rec-")));
    await r.put("social-order", "a_2Fb/c", { owner: "a_2Fb" });
    expect(await r.get("social-order", "a/b_2Fc")).toBeUndefined();
    await r.put("social-order", "a/b_2Fc", { owner: "a" });
    expect(await r.get("social-order", "a_2Fb/c"))
      .toEqual({ owner: "a_2Fb" });
  });
});
