// The resolution asked for goes into a file name, so it is held to the
// shape the asset id is.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fetchPolyHavenHdri } from "../src/fetch";

describe("an asset's resolution", () => {
  it("is refused before anything is asked for", async () => {
    let asked = 0;
    const fetcher = async () => {
      asked++;
      return Response.json({ hdri: { "../../x": { hdr: {
        url: "https://example.invalid/x" } } } });
    };
    await expect(fetchPolyHavenHdri("sky", "../../x", { fetcher,
      cache: mkdtempSync(join(tmpdir(), "res-")) })).rejects
      .toThrow(/unsafe/);
    expect(asked).toBe(0);
  });
});
