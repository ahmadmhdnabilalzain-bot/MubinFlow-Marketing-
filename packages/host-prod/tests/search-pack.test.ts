// The host keeps the search order's pack where the client's download
// reads it, and the order records that reference at handover.
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { newSearchOrder } from "@payroll/marketing-worker-service";
import { searchDoors } from "../src/search-doors";

const dir = mkdtempSync(path.join(tmpdir(), "host-zips-"));
process.env["MARKETING_ZIPS_DIR"] = dir;

describe("the search pack on the host", () => {
  it("is stored under its client by its hash", async () => {
    const doors = searchDoors({ ask: async () => "", out: dir });
    const o = newSearchOrder("S1", "c1", "https://client.example/", false);
    const bytes = Buffer.from("PK-pack");
    const h = createHash("sha256").update(bytes).digest("hex");
    expect(await doors.storeZip!(o, "pack.zip", bytes))
      .toBe(`zips/c1/${h}.zip`);
    expect(readFileSync(path.join(dir, "c1", `${h}.zip`))).toEqual(bytes);
  });
});
