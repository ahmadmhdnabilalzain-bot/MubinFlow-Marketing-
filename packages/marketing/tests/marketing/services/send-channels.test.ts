// Every sender drops a repeated id: a run that dies between sending and
// filing sends again. A new sender fails here until it is listed with
// the test that shows it.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingFolderChannel, marketingMemoryChannel }
  from "../../../src/marketing";

const ROOT = path.resolve(__dirname, "../../../../..");
/** Sender: the file that shows it sends one id once. */
const SENDERS: Record<string, string> = {
  "packages/marketing/src/marketing/services/client-send.ts":
    "packages/marketing/tests/marketing/services/send-channels.test.ts",
  "packages/host-prod/src/runner-outbox.ts":
    "packages/host-prod/tests/send-once.test.ts",
  "packages/notify/src/hooks.ts":
    "packages/host-prod/tests/send-once.test.ts",
  // the web's own only wraps the push channel around the given one
  "apps/web/src/server/notify-run.ts":
    "packages/host-prod/tests/send-once.test.ts" };

const m = { id: "m-1", client: "c1", to: "a@example.com",
  subject: "s", en: "e", ar: "ا" };

describe("senders", () => {
  it("are all listed", () => {
    const made = /\)\s*(:\s*MarketingSendChannel|=>\s*pushChannel\()/;
    const files = execFileSync("git", ["ls-files", "-co",
      "--exclude-standard", "packages/*/src/*.ts", "apps/*.ts"],
    { cwd: ROOT, encoding: "utf8", maxBuffer: 2 ** 26 }).trim()
      .split("\n");
    const senders = (all: string[], read: (f: string) => string) => all
      .filter((f) => !f.includes(".test.") && made.test(read(f)));
    expect(senders(["new.ts"], () => "f(): MarketingSendChannel {"))
      .toEqual(["new.ts"]);
    const found = senders(files,
      (f) => readFileSync(path.join(ROOT, f), "utf8"));
    expect(found.length).toBeGreaterThanOrEqual(3);
    expect(found.filter((f) => !(f in SENDERS))).toEqual([]);
  });
  it("the test double keeps an id once", async () => {
    const c = marketingMemoryChannel();
    await c.send(m);
    await c.send(m);
    expect(c.sent).toHaveLength(1);
  });
  it("the folder channel writes an id once", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "send-"));
    const c = marketingFolderChannel(dir);
    await c.send(m);
    await c.send(m);
    expect(readdirSync(dir)).toHaveLength(1);
    expect(readFileSync(path.join(dir, readdirSync(dir)[0]!), "utf8"))
      .toContain("a@example.com");
  });
});
