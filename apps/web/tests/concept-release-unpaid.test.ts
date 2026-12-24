// The planted case for LEDGER 4kv: the client's approval is on record
// but no payment is. No concept picture goes out, clean or otherwise.
import { afterAll, beforeAll, expect, it } from "vitest";
import { conceptImage } from "../src/server/data/mine-concepts";
import { jobFacts } from "../src/server/release-facts";
import { CLIENT, jobWorld } from "./job-world";
import { seedPreviews } from "./concept-seed";

let w: Awaited<ReturnType<typeof jobWorld>>;
beforeAll(async () => {
  w = await jobWorld();
  await seedPreviews(w.kit, w.job);
  await w.kit.ports.store.create(CLIENT, "job-approval", {
    client: CLIENT, jobNumber: w.job, version: 1,
    at: new Date().toISOString(),
    approvedBy: { name: "Noor Owner", role: "client-owner" },
    proof: "the approve button on the job page" });
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

it("approved but not paid never goes out clean", async () => {
  expect(await jobFacts(w.kit.ports.store, CLIENT, w.job, w.orderId))
    .toEqual({ approved: true, paid: false });
  expect(await conceptImage(w.owner, CLIENT, w.job, "idea-3")).toBeNull();
});
