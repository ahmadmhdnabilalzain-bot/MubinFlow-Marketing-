// Review of W-GATES-REACH: a page check that fails must stop the piece,
// a file nobody read must not read as a pass, and another search
// network is not held to Google's rules.
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  marketingPackGateCheck, marketingRunPackGates, marketingRunSiteGates,
} from "../../../src/marketing/services/toolhost-pack-gates";
import { readBuilt } from "../../../../site-workspace/src/built-files";

type Check = typeof marketingPackGateCheck;
// Only the fields the check reads are stood in for, hence the casts.
const env = (files: { path: string; content: string }[]) => ({
  run: { client: "c", task: { id: "t" } },
  opts: { workspace: { builtFiles: async () => files } },
}) as unknown as Parameters<Check>[0];
const submit = { document: { envelope: { artifact: "landing-page-build" },
  body: {} } } as unknown as Parameters<Check>[2];
const tx = {} as Parameters<Check>[1];

describe("review: the page checks hold at submit", () => {
  it("refuses a build whose pages fail", async () => {
    const no = await marketingPackGateCheck(env([{ path: "index.html",
      content: "<html><body></body></html>" }]), tx, submit);
    expect(JSON.stringify(no)).toMatch(/Content-Security-Policy/);
  });
  it("refuses a page where nothing is built", async () => {
    const none = { run: { client: "c", task: { id: "t" } },
      opts: {} } as unknown as Parameters<Check>[0];
    for (const e of [env([]), none]) {
      expect(JSON.stringify(await marketingPackGateCheck(e, tx, submit)))
        .toMatch(/nothing is built to check/);
    }
  });
});

describe("review: a file too big to read is not a pass", () => {
  it("is refused by name", async () => {
    const dist = mkdtempSync(path.join(os.tmpdir(), "dist-"));
    writeFileSync(path.join(dist, "big.html"), "x".repeat(3 * 1024 * 1024));
    const r = await marketingRunSiteGates(readBuilt(dist));
    expect(r.faults.join()).toMatch(/big\.html: over 2 MB, not checked/);
  });
});

describe("review: Google's rules are for Google", () => {
  it("another search network is not refused by them", async () => {
    for (const platform of ["Apple Search Ads", "Microsoft Search Ads"]) {
      const r = await marketingRunPackGates("campaign-build", {
        account: { platform }, campaigns: { campaigns: [{ name: "c",
          bidStrategy: "Manual", dailyBudget: "300.00" }] },
        targeting: { keywords: [{ matchTypes: ["broad"] }], negatives: [] },
        ads: { ads: [] } });
      expect(r.faults, platform).toEqual([]);
    }
  });
});

describe("review: gates that cannot be found are not a pass", () => {
  it("refuses when the script is not under the named root", async () => {
    const empty = mkdtempSync(path.join(os.tmpdir(), "root-"));
    vi.stubEnv("MARKETING_REPO_ROOT", empty);
    try {
      await expect(marketingRunSiteGates([{ path: "index.html",
        content: "" }])).rejects
          .toThrow(/Cannot find module|Failed to load url/);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

// Without these marks the web app's bundler puts a stub that always
// throws in place of the import, and `next build` still succeeds.
const LEFT_ALONE =
  /import\(\s*\/\* turbopackIgnore: true \*\/\s*\/\* webpackIgnore/;
const loader = () => readFileSync(path.join(import.meta.dirname,
  "../../../src/marketing/services/toolhost-pack-gates.ts"), "utf8");

describe("review: the bundler leaves the script import alone", () => {
  it("marks the import for both bundlers", () => {
    const now = loader();
    const bare = now.replace(/\/\* (turbopack|webpack)Ignore: true \*\//g,
      "");
    expect([now, bare].map((t) => LEFT_ALONE.test(t)))
      .toEqual([true, false]);
  });
});
