// A calendar and a paid plan start once for each running order of their
// service; an event's matter is the client's own.
import { describe, expect, it } from "vitest";
import { marketingClientWide }
  from "../../../src/marketing/services/job-of";
import { CAL, closed, J, opened, rig, START, stepsOf }
  from "./order-starts-kit";
import { storeDoc } from "./m2a-kit";

describe("a calendar's start", () => {
  it("is one task for each running order, however often it ticks",
    async () => {
      const r = await rig(2);
      expect(await opened(r, 3)).toEqual([J(1), J(2)]);
    });

  it("waits with a row on a calendar that names neither", async () => {
    const r = await rig(2);
    await storeDoc(r, CAL, 1, "in-review");
    const got = await stepsOf(r, CAL, []);
    // neither takes it for its own: each starts one of its own
    expect(got.mine.map((s) => s.kind)).toEqual(["start", "start"]);
    const l = await r.ports.store.list(r.client, "alarm", (a) =>
      a.subject.startsWith("order unnamed "));
    expect(l.ok && l.records.length).toBe(1);
  });

  it("is not opened for a closed order", async () => {
    const r = await rig(2);
    await closed(r, 1);
    expect(await opened(r, 1)).toEqual([J(2)]);
  });

  it("is not opened where every order is closed", async () => {
    const r = await rig(1);
    await closed(r, 1);
    expect(await opened(r, 1)).toEqual([]);
  });

  it("carries the one order's job", async () => {
    const r = await rig(1);
    expect(await opened(r, 2)).toEqual([J(1)]);
  });

  it("waits with one row where no job names the order", async () => {
    const r = await rig(1, "organic-social", false);
    expect(await opened(r, 2)).toEqual([]);
    const l = await r.ports.store.list(r.client, "alarm", (a) =>
      a.subject.startsWith("order start "));
    expect(l.ok && l.records.length).toBe(1);
  });

  it("is not opened for an order of another service", async () => {
    const r = await rig(1, "website");
    expect(await opened(r, 1)).toEqual([]);
  });
});

describe("a paid plan's start", () => {
  it("is one for each running paid order, with its job", async () => {
    const r = await rig(2, "paid-social");
    const got = await stepsOf(r, "paid-media-plan",
      START("paid-media-plan"));
    expect(got.mine.filter((s) => s.kind === "start")
      .map((s) => s.order).sort()).toEqual([J(1), J(2)]);
  });
});

describe("an event's matter", () => {
  it("is the client's own, and no other kind is let through so", () => {
    const of = (artifact: string) => marketingClientWide(
      { artifact } as never);
    expect(of("escalation")).toEqual({ noOrder: true });
    expect(of("work-request")).toEqual({ noOrder: true });
    expect(of(CAL)).toEqual({});
    expect(of("paid-media-plan")).toEqual({});
  });
});
