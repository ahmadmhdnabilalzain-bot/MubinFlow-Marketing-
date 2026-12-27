// A host keeps its runs' answers on the jobs volume however that volume
// is named: in the configuration, or by MF_JOBS_ROOT as deployed.
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { folderKeep } from "@payroll/marketing-queue";
import { afterAll, expect, test } from "vitest";
import { ENV, freshDb, host } from "./kit";

const dir = mkdtempSync(path.join(os.tmpdir(), "kept-wired-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const ways = [
  ["MF_JOBS_ROOT", { env: { ...ENV, MF_JOBS_ROOT: dir } }, {}],
  ["the configuration", {}, { jobs: { root: dir } }],
] as const;

for (const [name, deps, extra] of ways) {
  test(`named by ${name}: kept there and cleared at the end`, async () => {
    const h = await host(await freshDb(), deps, extra);
    const keep = h.vendors.metered.answers;
    await keep?.put("task-1", "words", "answer");
    expect(await folderKeep(dir).get("task-1", "words")).toBe("answer");
    await h.queue.handlers["agent-run"]!.ended!({ payload: {
      task: { id: "task-1" } } } as never);
    expect(await folderKeep(dir).get("task-1", "words")).toBeUndefined();
    await h.close();
  });
}
