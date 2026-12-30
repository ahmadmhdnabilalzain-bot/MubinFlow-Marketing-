// These tests are of other things and use stand-in providers, so they do
// not hang on which maker guides are read, or how long ago (LEDGER 5aw).
// review-guide-door.test.ts turns the real records back on.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeEach } from "vitest";
import { standInRecords } from "../../../tools/lib/guide-gate.mjs";

standInRecords(true);

// each test keeps its paid records in a folder of its own
beforeEach(() => {
  process.env.MARKETING_PAID_JOBS = fs.mkdtempSync(path.join(os.tmpdir(),
    "mg-paid-"));
});
