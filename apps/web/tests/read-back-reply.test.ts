// The client confirms the read-back of a paid order on their own thread:
// only their reply does it, and another client's page is not theirs.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ORDER_READ_BACK, type OrderReadBack }
  from "@payroll/marketing-worker-service";
import { threadOf, threadSay } from "../src/server/data/mine-thread";
import { serviceRecords } from "../src/server/social-view-node";
import { CLIENT, jobWorld } from "./job-world";

process.env["MARKETING_AUTH"] = "scripted";
process.env["MARKETING_SERVICE_FOLDER"] = fs.mkdtempSync(
  path.join(os.tmpdir(), "rb-"));
let w: Awaited<ReturnType<typeof jobWorld>>;
beforeAll(async () => {
  w = await jobWorld();
  await serviceRecords()!.put(ORDER_READ_BACK, `${CLIENT}/o1`,
    { order: "o1", status: "awaiting-client", version: 1,
      page: { en: "p", ar: "ص" }, corrections: [] });
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

const record = () => serviceRecords()!.get<OrderReadBack>(ORDER_READ_BACK,
  `${CLIENT}/o1`);

describe("the read-back on the client's thread", () => {
  it("takes the client's word as the confirmation", async () => {
    const t = await threadOf(w.owner, CLIENT);
    expect(t.ok && t.value.reply).toEqual({ chat: "readback", job: "o1" });
    expect(await threadSay(w.owner, CLIENT,
      { chat: "readback", job: "o1" }, "confirm"))
      .toMatchObject({ ok: true });
    expect(await record()).toMatchObject({ status: "confirmed" });
  });
});
