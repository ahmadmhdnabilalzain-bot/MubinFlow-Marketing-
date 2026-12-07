import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { fileRecords, memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS, serviceSettings } from "../src/settings";

describe("the service's records", () => {
  for (const [name, make] of [["memory", memoryRecords], ["files", () =>
    fileRecords(mkdtempSync(path.join(tmpdir(), "svc-")))]] as const) {
    it(`keep, replace and list in key order (${name})`, async () => {
      const r = make();
      expect(await r.get("a", "x")).toBeUndefined();
      await r.put("a", "b/2", { n: 2 });
      await r.put("a", "b/1", { n: 1 });
      await r.put("a", "b/1", { n: 3 });
      expect(await r.get("a", "b/1")).toEqual({ n: 3 });
      expect((await r.list<{ n: number }>("a")).map((x) => x.key))
        .toEqual(["b/1", "b/2"]);
      expect(await r.list("none")).toEqual([]);
    });
  }
});

describe("the settings", () => {
  it("are the briefed defaults, and keep only whole numbers", () => {
    expect(SERVICE_DEFAULTS).toMatchObject({ perClient: 6, inAll: 12 });
    expect(serviceSettings({ perClient: 0, inAll: 3.5, runsPerDay: 7 }))
      .toMatchObject({ perClient: 6, inAll: 12, runsPerDay: 7 });
    expect(serviceSettings({ inAll: 4 }).perClient).toBe(4);
    expect(serviceSettings({ retryMinutes: [] }).retryMinutes)
      .toEqual([15, 60, 240]);
  });
});
