import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  marketingClientFolder, marketingMemoryStore,
} from "@payroll/marketing/marketing";
import {
  jobScenario,
} from "../../marketing/tests/marketing/contracts/jobs";
import { openFileHost, writeClientFolder } from "../src";
import { tempDir } from "./kit";

describe("folders on the file host", () => {
  it("writes the tree the memory Store gives, and again the same",
    async () => {
      const want = await jobScenario(marketingMemoryStore());
      const dir = await tempDir();
      const r = await openFileHost(join(dir, "host"));
      if (!r.ok) throw new Error(r.message);
      const got = await jobScenario(r.host.ports.store);
      expect(got.files).toEqual(want.files);
      const root = join(dir, "out");
      const a = await writeClientFolder(r.host.ports.store, root, got.client);
      const b = await writeClientFolder(r.host.ports.store, root, got.client);
      expect(b).toEqual(a);
      const base = join(root, "clients/C-0042/jobs",
        `${got.job}-website`);
      expect((await readdir(base)).sort()).toEqual(["costs.json",
        "history.jsonl", "job.json", "media", "order-file", "reviews",
        "steps", "tests"]);
      const hist = (await readFile(join(base, "history.jsonl"), "utf8"))
        .trim().split("\n").map((l) => JSON.parse(l).kind);
      expect(hist).toEqual(["opened", "order-file", "step-started",
        "point-raised",
        "point-answered", "point-closed", "step-closed", "version-saved",
        "cost"]);
      await r.host.close();
      const back = await openFileHost(join(dir, "host"));
      if (!back.ok) throw new Error(back.message);
      const again = await marketingClientFolder(back.host.ports.store,
        got.client);
      expect(again.ok && again.files).toEqual(want.files);
      await back.host.close();
    });
  it("refuses a path that leaves its root", async () => {
    const { writeFolderTree } = await import("../src");
    await expect(writeFolderTree(await tempDir(),
      [{ path: "../out.json", content: "x" }])).rejects.toThrow(/leaves/);
  });
});
