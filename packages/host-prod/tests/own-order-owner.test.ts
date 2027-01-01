// Our own order has no sign-up: its rows are still its client's, found from
// the judged-run list every own order must be on (4re). The order here is
// opened by the real opener.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { fileRecords } from "../../worker-service/src/records";
// @ts-expect-error: a tool with no types of its own
import { OWN, openOwnOrder } from "../../../tools/lib/social-own-order.mjs";
import { ownOrderClient } from "../../worker-service/src/own-order";
import { jobRowsStep } from "../src/job-rows-step";
import { freshDb, host } from "./kit";

// a made-up order of our own site, in place of the removed one (5dm)
process.env["MF_OWN_SITE"] = "tools/fixtures/own-site";

describe("a held row of our own social order", () => {
  it("has a client on the list, the one the opener uses", () => {
    expect(ownOrderClient(`INT-social-${OWN.order}`)).toBe(OWN.client);
  });

  it("is raised under the client the opener gave the order", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "own-order-"));
    const records = fileRecords(path.join(dir, "records"));
    await openOwnOrder(records, ["en", "ar"]);
    const facts = await records.get<{ brief?: unknown }>("social-facts",
      `${OWN.client}/${OWN.order}`);
    expect(facts).toBeDefined();
    const job = `INT-social-${OWN.order}`;
    const folder = path.join(dir, "jobs", job, "people");
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, "held.json"), JSON.stringify([
      { kind: "held", order: job, matter: "talk-1", seat: "designer",
        to: "account-manager", why: "the talk is silent",
        at: "2026-12-07T09:00:00.000Z" }]));
    const h = await host(await freshDb());
    await jobRowsStep(h, { MF_JOBS_ROOT: path.join(dir, "jobs") }).run();
    const got = await h.ports.store.list(OWN.client, "alarm",
      (a) => a.kind === "talk-held");
    expect(got.ok && got.records.map((r) => r.record.figures))
      .toEqual([expect.not.stringContaining("owner not found")]);
    // the server does not run it: the row says how it is run again
    expect(got.ok && got.records[0]!.record.figures)
      .toContain("tools/social-order-run.mjs next --spend");
    fs.rmSync(dir, { recursive: true, force: true });
  }, 60_000);
});
