// Runs before every test file: spend goes to a temporary folder, so
// no test appends to the repository's spend/<day>.jsonl.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll } from "vitest";

const dir = mkdtempSync(path.join(tmpdir(), "mf-runner-spend-"));
process.env["MF_SPEND_ROOT"] = dir;
afterAll(() => { rmSync(dir, { recursive: true, force: true }); });
