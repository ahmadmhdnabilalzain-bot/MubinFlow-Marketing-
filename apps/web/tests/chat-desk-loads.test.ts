// The chat desk loads in a server started by any command (LEDGER 5bz):
// plain Node, no loader given, as a bare `next start` runs it. Where it
// does not load, no talk moves and a held reply never leaves.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const APP = path.resolve(import.meta.dirname, "..");
// what the desk loads first, by file address, as the server does
const LOAD = "const { loadServer } = await import('./src/server/load.ts');"
  + "const m = await loadServer('social-view-node.ts');"
  + "process.stdout.write(typeof m.serviceRecords);";
const SETUP = "const { ensureTsLoader } = "
  + "await import('./src/server/ts-loader.ts'); await ensureTsLoader();";

const plain = (code: string) => {
  const { NODE_OPTIONS: _, ...env } = process.env;
  return execFileSync(process.execPath,
    ["--input-type=module", "-e", code],
    { cwd: APP, env, encoding: "utf8", stdio: "pipe" });
};

describe("a server started with no loader", () => {
  it("loads the chat desk once it has set its own up", () => {
    expect(plain(SETUP + LOAD)).toBe("function");
  }, 60_000);

  it("sets it up as it starts, before the desk does", () => {
    const start = readFileSync(path.join(APP, "src/instrumentation.ts"),
      "utf8");
    const inOrder = (text: string) => {
      const loader = text.indexOf("await ensureTsLoader()");
      return loader > -1 && loader < text.indexOf("startChatDesk()");
    };
    expect(inOrder("startChatDesk(); await ensureTsLoader();")).toBe(false);
    expect(inOrder("startChatDesk();")).toBe(false);
    expect(inOrder(start)).toBe(true);
  });
});
