// The locked browser is the headless shell where one stands beside the
// full build: the full build calls its maker's hosts on its own.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { quietBuild } from "../src/chromium";

function tree(shell: boolean) {
  const root = mkdtempSync(join(tmpdir(), "browsers-"));
  const put = (dir: string, name: string) => {
    mkdirSync(join(root, dir), { recursive: true });
    writeFileSync(join(root, dir, name), "");
    return join(root, dir, name);
  };
  const full = put("chromium-9/chrome-linux64", "chrome");
  const small = shell ? put(
    "chromium_headless_shell-9/chrome-headless-shell-linux64",
    "chrome-headless-shell") : "";
  return { full, small };
}

describe("the browser the locked look starts", () => {
  it("is the headless shell of the same revision", () => {
    const { full, small } = tree(true);
    expect(quietBuild(full)).toBe(small);
  });

  it("is the named one where no shell stands beside it", () => {
    const { full } = tree(false);
    expect(quietBuild(full)).toBe(full);
    expect(quietBuild("/usr/bin/chromium")).toBe("/usr/bin/chromium");
  });
});
