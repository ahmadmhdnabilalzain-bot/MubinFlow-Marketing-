// Third review of the timeline (LEDGER 4yn): the steps to come say what
// is still owed, never less.
import { describe, expect, it } from "vitest";
import { orderTimeline, type TimelineDoc } from
  "../src/lib/order-timeline";
import { stepsToCome } from "../src/lib/order-timeline-view";
import type { Service } from "../src/lib/order-flows";
import {
  adsView, siteView, type AdsRaw, type ServiceView,
} from "../src/lib/service-timeline";

const AT = "2026-12-05T09:00:00.000Z";
const next = (v: ServiceView, service: Service, passed: string[] = []) =>
  stepsToCome(orderTimeline({ extra: v.facts }, null),
    { website: false, pay: true, service,
      passed: [...v.passed, ...passed] }).map((s) => s.id);
const doc = (artifact: string, status: string): TimelineDoc =>
  ({ envelope: { artifact, version: 1, status } });
const site = (...documents: TimelineDoc[]): ServiceView =>
  ({ ...siteView({ documents }), facts: [] });

describe("a website order", () => {
  it("does not count a draft or a document in review", () => {
    for (const status of ["draft", "in-review"]) {
      expect(site(doc("website-design", status)).passed).toEqual([]);
    }
  });
  it("lists the motion choice before it is made", () => {
    const built = ["design-filed"];
    expect(next(site(), "website", built)[0])
      .toBe("website-motion-choice");
    expect(next(site(), "website", [...built, "motion-chosen"])[0])
      .toBe("website-build");
  });
});

describe("an ads order", () => {
  const raw = (step: "launch" | "running"): AdsRaw => ({ state: { step,
    creatives: {}, launched: { meta: { at: AT } } } });
  it("is not launched while a platform still waits", () => {
    expect(next(adsView(raw("launch")), "ads")).toEqual(["ads-launch"]);
    expect(next(adsView(raw("running")), "ads")).toEqual([]);
  });
});
