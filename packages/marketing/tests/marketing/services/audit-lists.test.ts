// Audit of the lists of the scope: a task with no dated item is due on
// the last day of its own period, and a client's corrected file of the
// same name is recorded beside the first.
import { describe, expect, it } from "vitest";
import {
  marketingRecordAsset, marketingRecordUpload,
} from "../../../src/marketing";
import { sha256Of } from "../../../src/marketing/services/asset-derived";
import { marketingTaskDue } from "../../../src/marketing/services/hot-list";
import { C, world } from "../zip-kit";

describe("hot list due date", () => {
  it("is the last day of the period, not the month's end", () => {
    const task = (period: string) => ({ artifact: "content-calendar",
      version: 1, period }) as never;
    expect(marketingTaskDue(task("2026-12-20-30d"), [])).toBe("2027-01-18");
    expect(marketingTaskDue(task("2026-12-01-7d"), [])).toBe("2026-12-07");
  });
});

describe("a corrected upload under the same name", () => {
  it("is taken as the client's file", async () => {
    const w = await world();
    const at = "2026-12-16T09:00:00.000Z";
    const up = (bytes: Buffer) => marketingRecordUpload(w.store,
      { client: C, jobNumber: w.job, name: "logo.svg", bytes, at });
    const second = Buffer.from("<svg>corrected</svg>");
    await up(Buffer.from("<svg/>"));
    await up(second);
    expect(await marketingRecordAsset(w.store, { client: C,
      jobNumber: w.job, at, path: "assets/logo.svg",
      origin: "client-supplied", upload: "uploads/logo.svg", by: C,
      sha256: sha256Of(second) })).toMatchObject({ ok: true });
  });
});
