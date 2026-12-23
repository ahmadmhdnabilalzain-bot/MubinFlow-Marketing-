// The live runs seed a demo folder with two scripts in a row; the
// second must accept what the first already filed (W-ACCEPT-REOPEN:
// live-security stopped at "recommendation: the key is taken").
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { openFileKit } from "../src/server/host-file";
import { CLIENT } from "../../../packages/pilot/tests/kit";

const WEB = path.resolve(__dirname, "..");

describe("seeding a demo run", () => {
  it("adds the plan chat on top of the demo run", { timeout: 120_000 },
    async () => {
      const folder = mkdtempSync(path.join(tmpdir(), "seed-"));
      const run = (args: string[], env: Record<string, string> = {}) =>
        spawnSync("npx", ["tsx", ...args], { cwd: WEB, encoding: "utf8",
          env: { ...process.env, ...env } });
      const made = run(["scripts/make-demo-run.ts", folder]);
      expect(made.status, made.stderr).toBe(0);
      const added = run(["scripts/add-plan-chat.ts"],
        { MARKETING_RUN_FOLDER: folder });
      expect(added.status, added.stderr).toBe(0);
      // an exit of 0 is not enough: the chat must be there, with turns
      const kit = await openFileKit(folder);
      if ("error" in kit) throw new Error(kit.error);
      const chat = await kit.ports.store.get(CLIENT, "intake-chat", CLIENT);
      expect(chat.ok && chat.record.turns.length).toBeGreaterThan(3);
      await kit.close();
      rmSync(folder, { recursive: true, force: true });
    });
});
