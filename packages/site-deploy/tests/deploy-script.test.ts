// The deploy script's dry run bundles the whole Worker, not a stub.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, test } from "vitest";

const script = path.resolve(import.meta.dirname, "../scripts/deploy-form.mjs");

test("the dry run builds a Worker of real size", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "form-"));
  const file = path.join(dir, "x.server.json");
  fs.writeFileSync(file, JSON.stringify(
    { form: { id: "contact" }, events: {}, values: {} }));
  const out = execFileSync(process.execPath, ["--import", "tsx", script, file,
    "--account", "a", "--script", "s", "--database", "d", "--keys", "k",
    "--inbox", "i@demo.example", "--from", "f@demo.example"],
  { encoding: "utf8" });
  expect(out).toContain("DRY RUN");
  expect(Number(/script size (\d+)/.exec(out)?.[1])).toBeGreaterThan(100_000);
}, 60_000);
