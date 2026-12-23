// A restore that cannot finish is closed by one of our team.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { askClose, restoreOpen } from "../src/server/team-launch-node";

function orders(siteLaunch: object) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "close-"));
  fs.mkdirSync(path.join(dir, "demo"));
  const file = path.join(dir, "demo", "order.json");
  fs.writeFileSync(file, JSON.stringify({ jobNumber: "J-1", siteLaunch }));
  return { env: { MARKETING_ORDERS_DIR: dir },
    read: () => JSON.parse(fs.readFileSync(file, "utf8")).siteLaunch };
}

describe("closing a restore", () => {
  it("is asked once, on the job's own order only", () => {
    const w = orders({ restore: { pending: true } });
    expect(restoreOpen("demo", "J-2", w.env)).toBe(false);
    expect(askClose("../demo", "J-1", 5, w.env)).toBe(false);
    expect(restoreOpen("demo", "J-1", w.env)).toBe(true);
    expect(askClose("demo", "J-1", 5, w.env)).toBe(true);
    expect(w.read()).toEqual({ restore: { pending: true },
      closeRestore: 5 });
    expect(askClose("demo", "J-1", 6, w.env)).toBe(false);
  });
  it("is not offered where no restore waits", () => {
    const w = orders({});
    expect(askClose("demo", "J-1", 5, w.env)).toBe(false);
  });
});
