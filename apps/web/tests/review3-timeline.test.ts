// Second review of the timeline (LEDGER 4yn): no step is shown done
// that did not happen, and none that happened once is listed twice.
import { describe, expect, it } from "vitest";
import { orderTimeline, type TimelineDoc } from
  "../src/lib/order-timeline";
import { stepsToCome } from "../src/lib/order-timeline-view";
import type { Service } from "../src/lib/order-flows";
import {
  logoView, siteView, socialView, type LogoRaw, type ServiceView,
} from "../src/lib/service-timeline";

const at = (d: number) => `2026-12-${String(d).padStart(2, "0")}`
  + "T09:00:00.000Z";
const next = (v: ServiceView, service: Service) => stepsToCome(
  orderTimeline({ extra: v.facts }, null),
  { website: false, pay: true, service, passed: v.passed,
    withUs: v.withUs }).map((s) => s.id);
const logo = (...kinds: string[]) => logoView({ events: kinds.map(
  (kind, i) => ({ kind, at: at(i + 1), routes: 5 })) as
  LogoRaw["events"] });
const START = ["brief-confirmed", "paid", "routes"];

describe("a logo order", () => {
  it("waits for the second set, not for a pick", () => {
    expect(next(logo(...START, "more-asked"), "logo")[0])
      .toBe("logo-ideas");
    expect(next(logo(...START, "more-asked", "routes"), "logo")[0])
      .toBe("logo-pick");
  });
  it("asks for acceptance again after a later change", () => {
    const done = [...START, "picked", "kit", "accepted"];
    expect(next(logo(...done), "logo")).toEqual(["logo-deliver"]);
    const again = [...done, "revision-asked", "revision-made", "kit"];
    expect(next(logo(...again), "logo")[0]).toBe("logo-accept");
  });
});

describe("a social order", () => {
  const view = (made: boolean) => socialView({ acts: [],
    facts: { briefConfirmed: true, paid: true },
    rec: { made, pieces: [{ status: "waiting", shownAt: at(2) }] } });
  it("is still being made while only some pieces are shown", () => {
    expect(next(view(false), "social")[0]).toBe("social-make");
    expect(next(view(true), "social")[0]).toBe("social-approve");
  });
});

describe("a payment", () => {
  it("is listed once when two records hold it", () => {
    const out = orderTimeline({ order: { createdAt: at(1),
      paidAt: at(2) }, extra: [{ step: "paid", at: at(2) }] }, null);
    expect(out.filter((e) => e.step === "paid")).toHaveLength(1);
  });
});

describe("a filed result", () => {
  const design = (version: number, status: string): TimelineDoc => ({
    envelope: { artifact: "website-design", version, status } });
  it("does not count when it was sent back", () => {
    const passed = (documents: TimelineDoc[]) =>
      siteView({ documents }).passed;
    expect(passed([design(1, "changes-requested")])).toEqual([]);
    expect(passed([design(1, "changes-requested"),
      design(2, "signed-off")])).toEqual(["design-filed"]);
  });
});
