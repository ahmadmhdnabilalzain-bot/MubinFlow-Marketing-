import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { serve } from "../src/server";

describe("the fixture server", () => {
  it("answers not found to an address it cannot decode", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tv-"));
    writeFileSync(path.join(dir, "index.html"), "x");
    const s = await serve(dir);
    const r = await fetch(`${s.url}%E0%A4%A`, {
      signal: AbortSignal.timeout(3000) });
    expect(r.status).toBe(404);
    await s.close();
  });
});
