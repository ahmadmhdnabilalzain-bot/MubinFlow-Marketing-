// A launch that waits after three failures is let go by one of our team.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { marketingClientLine } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { launchCopy } from "../src/server/host-backup-node";
import { askRetry, launchHeld } from "../src/server/team-launch-node";

function orders(siteLaunch: object) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "retry-"));
  fs.mkdirSync(path.join(dir, "demo"));
  const file = path.join(dir, "demo", "order.json");
  fs.writeFileSync(file, JSON.stringify({ jobNumber: "J-1", siteLaunch }));
  return { env: { MARKETING_ORDERS_DIR: dir },
    read: () => JSON.parse(fs.readFileSync(file, "utf8")).siteLaunch };
}

describe("trying a held launch again", () => {
  it("is for the job's own order only, and once", () => {
    const w = orders({ failed: { n: 3 }, staging: {} });
    expect(launchHeld("demo", "J-2", w.env)).toBe(false);
    expect(askRetry("../demo", "J-1", w.env)).toBe(false);
    expect(askRetry("demo", "J-1", w.env)).toBe(true);
    expect(w.read()).toEqual({ staging: {} });
    expect(askRetry("demo", "J-1", w.env)).toBe(false);
  });
  it("is not offered before the third failure", () => {
    const w = orders({ failed: { n: 2 } });
    expect(launchHeld("demo", "J-1", w.env)).toBe(false);
  });
});

// A new client sentence is shown in English until its Arabic is reviewed.
describe("the new words on the client's card", () => {
  it("read as English in Arabic too", () => {
    for (const k of ["waits-nothing", "waits-held", "waits-not-restored",
      "copy-part", "copy-none", "waits-another-release",
      "waits-theirs-live", "waits-domains-not-assigned",
      "waits-locked", "waits-too-far", "pushes-paused"]) {
      const line = marketingClientLine(`host-access.${k}`, {});
      expect(line.ar, k).toBe(line.en);
    }
  });
});

describe("the copy of their old site", () => {
  it("is spoken of only where it is not whole", () => {
    const of = (copy?: object) => {
      const w = orders(copy ? { copy } : {});
      return launchCopy("demo", "J-1", w.env);
    };
    expect(of()).toBeNull();
    expect(of({ taken: true, limits: ["a database is not reached"] }))
      .toBeNull();
    expect(of({ taken: true, limits: ["2 pictures cannot be copied"] }))
      .toBe("part");
    expect(of({ taken: false, limits: ["too large"] })).toBe("none");
  });
});
