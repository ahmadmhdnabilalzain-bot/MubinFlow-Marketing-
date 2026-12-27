// A website job's folder is named by the client's number: its held row is
// raised under that client. A folder of no known number keeps its own row
// and stops no other.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { jobRowsStep } from "../src/job-rows-step";
import { CLIENT, freshDb, host } from "./kit";

const AT = "2026-12-07T09:00:00.000Z";

describe("a held row in a website job folder", () => {
  it("is raised under the client of that number", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "jobs-"));
    const h = await host(await freshDb());
    await h.ports.store.create("operator-own", "client-number", {
      client: "operator-own", n: 7, owner: CLIENT, at: AT });
    await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
      number: "C-0007", strict: false, createdAt: AT } as never);
    for (const number of ["C-0009", "C-0007", "Not_A_Client"]) {
      const job = `${number}-J001`;
      const dir = path.join(root, "clients", number, "jobs",
        `${job}-website`);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, "held.json"), JSON.stringify([
        { kind: "held", order: job, matter: "page/hero", seat: "designer",
          to: "account-manager", why: "the maker is silent", at: AT }]));
    }
    await jobRowsStep(h, { MF_JOBS_ROOT: root }).run();
    const rows = async (client: string) => {
      const got = await h.ports.store.list(client, "alarm",
        (a) => a.kind === "talk-held");
      return got.ok ? got.records.map((r) => r.record.figures) : [];
    };
    expect(await rows(CLIENT)).toEqual([
      expect.stringContaining("the maker is silent")]);
    const lost = await rows("us");
    expect(lost).toHaveLength(2);
    for (const words of lost) expect(words).toContain("owner not found (");
  }, 60_000);
});
