// The reader panel and the study's page read: no answer, a refused key or
// a held call is thrown on as it was, never made into a verdict or a page.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { accountFault, noAnswer }
  from "../../../tools/lib/seat-silence.mjs";
import { panelReadOver } from "../src/ads-maker";
import { FORM_COLLECTION } from "../src/social-form";
import { studyOrder } from "../src/study-order";

const FAULTS = [["silence", noAnswer("none")],
  ["a refused key", accountFault("refused")],
  ["a held call", Object.assign(new Error("held"), { held: true })]] as
  const;
const fail = (e: Error) => async () => { throw e; };

describe.each(FAULTS)("%s", (_n, fault) => {
  it("is no reading of an ad", async () => {
    await expect(panelReadOver(fail(fault))(
      { role: "r", question: "q", material: "m" })).rejects.toBe(fault);
  });

  it("is no unreadable page of a study", async () => {
    const r = memoryRecords();
    await r.put(FORM_COLLECTION, "acme/o1", { goal: "more-bookings",
      package: 1, answers: {},
      platforms: [{ platform: "instagram", handle: "acme" }] });
    await expect(studyOrder(r, "acme", "o1",
      { read: fail(fault), report: (x) => x })).rejects.toBe(fault);
  });
});

it("an unreadable answer is still a failed reading", async () => {
  const got = await panelReadOver(fail(new Error("odd")))(
    { role: "r", question: "q", material: "m" });
  expect(got.verdict).toBe("failed");
});
