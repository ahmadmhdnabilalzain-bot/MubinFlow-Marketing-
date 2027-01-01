// "Same order?" is answered once: yes, no, or unknown. Unknown waits
// with one row, and no export is lost or taken from another order.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "../../../src/marketing";
import { marketingSameOrder }
  from "../../../src/marketing/services/order-of";
import { exported, J1, J2, make, posts, put, rigged, rows, S, signedWork,
  type R } from "./two-orders-kit";

const answer = async (r: R, words: string) => {
  for (const a of await rows(r, "order export ")) {
    await marketingAnswerAlarm(S(r), r.client, a.kind, a.subject,
      "2026-12-07T09:00:00.000Z", "account-manager",
      { kind: "action", words });
  }
};

describe("same order", () => {
  it("compares two jobs; with one missing it needs a single order", () => {
    const two = [{ jobNumber: J1 }, { jobNumber: J2 }];
    expect(marketingSameOrder(two[0]!, two[0]!, two)).toBe("yes");
    expect(marketingSameOrder(two[0]!, two[1]!, two)).toBe("no");
    expect(marketingSameOrder({}, two[1]!, [two[1]!])).toBe("yes");
    expect(marketingSameOrder({ period: "2026-12" }, two[1]!, two))
      .toBe("unknown");
  });
});

describe("an export made by a task with no job, or for a calendar with "
  + "none", () => {
  it("goes out where only one order names the slot", async () => {
    const r = await rigged();
    await put(r, "content-calendar", J1);
    await signedWork(r, J1);
    await exported(r, { work: "2027-02-01-28d" }, "a1.jpg");
    await make(r);
    expect(await posts(r)).toEqual([[J1, "a1.jpg"]]);
  });

  it("goes out where the calendar has no job and the task had", async () => {
    const r = await rigged();
    await put(r, "content-calendar");
    await signedWork(r);
    await exported(r, { work: J1 }, "a1.jpg");
    await make(r);
    expect(await posts(r)).toEqual([["-", "a1.jpg"]]);
  });
});

describe("an export main filed under the plain piece, second order", () => {
  const inFlight = async (docVersion: number) => {
    const r = await rigged();
    await put(r, "content-calendar", J1, "2027-01-01-31d");
    await put(r, "content-calendar", J2);
    await signedWork(r, J2);
    await exported(r, { docVersion }, "b2.jpg");
    return r;
  };

  it("goes out once, found by the version it was made from", async () => {
    const r = await inFlight(1);
    await make(r);
    await make(r);
    expect(await posts(r)).toEqual([[J2, "b2.jpg"]]);
    expect(await rows(r, "order export ")).toEqual([]);
  });

  it("waits with one row where it cannot be told, and the answer settles"
    + " it", async () => {
    const r = await inFlight(1);
    await signedWork(r, J1);
    await make(r);
    await make(r);
    expect((await posts(r)).filter((p: string[]) => p[0] === J2))
      .toEqual([]);
    const asked = await rows(r, "order export ");
    expect(asked.length).toBe(1);
    expect(asked[0].figures).toContain(J1);
    expect(asked[0].figures).toContain(J2);
    await answer(r, J2);
    await make(r);
    expect((await posts(r)).filter((p: string[]) => p[0] === J2))
      .toEqual([[J2, "b2.jpg"]]);
  });
});

describe("a signed piece with no file exported", () => {
  it("has one row, whatever the cause", async () => {
    const r = await rigged();
    await put(r, "content-calendar", J1);
    await signedWork(r, J1);
    await make(r);
    await make(r);
    expect((await rows(r, "export ")).length).toBe(1);
  });
});
