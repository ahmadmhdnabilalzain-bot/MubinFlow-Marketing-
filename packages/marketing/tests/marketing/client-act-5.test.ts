// A client act followed by another while a seat cannot answer. Stand-ins.
import { expect, it } from "vitest";
import { marketingAdjustmentAsked, marketingFinalApproval }
  from "../../src/marketing";
import { loadFixture } from "../../../contract/tests/marketing-fixture";
import { passRound } from "./adjust-kit";
import { passFloor } from "./floor-kit";
import { fileCited } from "./services/inputs-kit";
import { C, client, V, world } from "./zip-kit";

async function asked() {
  const w = await world();
  const b = loadFixture("website-build");
  await fileCited(w.store, C, { ...b, jobNumber: w.job } as never);
  await w.store.create(C, "document", { client: C, jobNumber: w.job,
    envelope: { ...b["envelope"] as object, client: C, version: V },
    body: b["body"] } as never);
  await passFloor(w.env, C, w.job, V);
  const asked = await marketingAdjustmentAsked(w.env as never, C, w.job,
    client as never, "Remove the old phone number.");
  expect(asked.ok).toBe(true);
  return w;
}
type W = Awaited<ReturnType<typeof asked>>;
const approve = async (w: W) => {
  const ok = await marketingFinalApproval(w.env, client, { client: C,
    jobNumber: w.job, version: V, at: w.now(),
    approvedBy: { name: "Layla", role: "founder" }, proof: "the button" });
  return ok.ok ? "approved" : ok.message;
};

it("no final approval while a change round is open", async () => {
  expect(await approve(await asked())).toContain("round");
});

it("approval goes through once the change is made and passed", async () => {
  const w = await asked();
  const done = await passRound(w.env as never,
    { client: C, jobNumber: w.job, round: 1 }, "The number is gone.");
  expect(done.ok, done.ok ? "" : done.message).toBe(true);
  expect(await approve(w)).toBe("approved");
});
