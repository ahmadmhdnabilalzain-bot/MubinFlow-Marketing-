// A client act followed by another while a seat cannot answer. Stand-ins.
import { expect, it } from "vitest";
import { marketingAdjustmentAsked, marketingFinalApproval }
  from "../../src/marketing";
import { loadFixture } from "../../../contract/tests/marketing-fixture";
import { passFloor } from "./floor-kit";
import { C, client, V, world } from "./zip-kit";

it("no final approval while a change round is open", async () => {
  const w = await world();
  const b = loadFixture("website-build");
  await w.store.create(C, "document", { client: C, jobNumber: w.job,
    envelope: { ...b["envelope"] as object, client: C, version: V },
    body: b["body"] } as never);
  await passFloor(w.env, C, w.job, V);
  const asked = await marketingAdjustmentAsked(w.env as never, C, w.job,
    client as never, "Remove the old phone number.");
  expect(asked.ok).toBe(true);
  const ok = await marketingFinalApproval(w.env, client, { client: C,
    jobNumber: w.job, version: V, at: w.now(),
    approvedBy: { name: "Layla", role: "founder" }, proof: "the button" });
  expect(ok.ok ? "approved" : ok.message).toContain("round");
});
