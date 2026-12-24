// LEDGER 4kv on concept pictures: marked, until the client's own
// approval of the job and the payment are on record; then only the idea
// they picked goes clean. Every other idea stays marked.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { conceptImage, pickConcept } from
  "../src/server/data/mine-concepts";
import { readMark } from "../../../tools/lib/watermark.mjs";
import { CLIENT, jobWorld } from "./job-world";
import { payOrder, seedPreviews } from "./concept-seed";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => {
  w = await jobWorld();
  await seedPreviews(w.kit, w.job);
  await payOrder(w.kit, w.orderId);
  const p = await pickConcept(w.owner, CLIENT, w.orderId,
    { concept: "idea-3", comments: "" });
  if (!p.ok) throw new Error(p.message);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

const mark = async (concept: string) => readMark(Buffer.from(
  (await conceptImage(w.owner, CLIENT, w.job, concept))!));

describe("a concept picture under the release rule", () => {
  it("is marked before the client has approved", async () => {
    expect(await mark("idea-3")).not.toBeNull();
  });
  it("goes clean once approved, for the picked idea only", async () => {
    await w.kit.ports.store.create(CLIENT, "job-approval", {
      client: CLIENT, jobNumber: w.job, version: 1,
      at: new Date().toISOString(),
      approvedBy: { name: "Noor Owner", role: "client-owner" },
      proof: "the approve button on the job page" });
    expect(await mark("idea-3")).toBeNull();
    expect(await mark("idea-2")).not.toBeNull();
  });
});
