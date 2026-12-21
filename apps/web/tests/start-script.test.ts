// The start script keeps the NODE_OPTIONS the host gives it (the heap
// cap) and adds the loader; it must not replace them.
import { execFileSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, writeFileSync }
  from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, test } from "vitest";

const pkg = JSON.parse(readFileSync(
  path.join(__dirname, "..", "package.json"), "utf8"));

/** Runs the start script with a stand-in `next` that prints what it
 * would have been started with. */
function seen(nodeOptions?: string): string {
  const dir = mkdtempSync(path.join(tmpdir(), "start-"));
  const bin = path.join(dir, "next");
  writeFileSync(bin, "#!/bin/sh\necho \"$NODE_OPTIONS\"\n");
  chmodSync(bin, 0o755);
  const env: NodeJS.ProcessEnv = { ...process.env,
    PATH: `${dir}:${process.env.PATH}` };
  delete env.NODE_OPTIONS;
  if (nodeOptions !== undefined) env.NODE_OPTIONS = nodeOptions;
  return execFileSync("sh", ["-c", pkg.scripts.start],
    { env, encoding: "utf8" }).trim();
}

test("start keeps the host's NODE_OPTIONS and adds the loader", () => {
  expect(seen("--max-old-space-size=768"))
    .toBe("--max-old-space-size=768 --import=tsx");
});

test("start adds the loader when NODE_OPTIONS is unset", () => {
  expect(seen()).toBe("--import=tsx");
});
