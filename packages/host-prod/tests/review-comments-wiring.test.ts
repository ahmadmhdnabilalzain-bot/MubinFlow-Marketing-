// A website's change request has a reader on a host with no social
// model: the website order's own job reads it (LEDGER 4zh).
import os from "node:os";
import { describe, expect, it } from "vitest";
import { wiringOf } from "../src";
import { freshDb, host } from "./kit";

describe("the comments of a host with websites only", () => {
  it("are read through the wiring's own port", async () => {
    const h = await host(await freshDb());
    const w = await wiringOf(h, { MARKETING_ORDERS_DIR: os.tmpdir(),
      MF_JOBS_ROOT: os.tmpdir() });
    expect(typeof w.jobs?.comments?.readAll).toBe("function");
    await expect(w.jobs!.comments!.readAll("demo")).resolves.toEqual([]);
  });
});
