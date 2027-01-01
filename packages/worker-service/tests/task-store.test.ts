// The file store is a door too: no team row of a stranger gets in.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { fileRecords } from "../src/records";

it("takes no team row of a stranger", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "doors-"));
  const r = fileRecords(dir);
  const bad = { seat: "ghost-agent", client: "c", status: "open" };
  await expect(r.put("senior-queue", "c/a", bad))
    .rejects.toThrow("not one of the agents");
  await expect(r.change!("senior-queue", "c/b", () => bad))
    .rejects.toThrow("not one of the agents");
  rmSync(dir, { recursive: true, force: true });
});
