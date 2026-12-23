// The website timeline: a change is with us, a step is done when its
// result is filed, and motion only when the client's choice says so.
import { describe, expect, it } from "vitest";
import { orderTimeline, type TimelineDoc } from
  "../src/lib/order-timeline";
import { siteView } from "../src/lib/service-timeline";
import { stepsToCome } from "../src/lib/order-timeline-view";

const at = (d: number) => `2026-12-${String(d).padStart(2, "0")}`
  + "T09:00:00.000Z";
const doc = (artifact: string, version = 1, body: unknown = {}):
TimelineDoc => ({ body, envelope: { artifact, version,
  status: "signed-off", date: "2026-12-05" } });
const ids = (documents: TimelineDoc[], extra = {}) => {
  const r = { documents, starts: [{ artifact: "website-design",
    at: at(3) }], ...extra };
  const v = siteView(r);
  return stepsToCome(orderTimeline(r, "J"), { website: true, pay: true,
    passed: v.passed, withUs: v.withUs }).map((s) => s.id);
};

describe("a step is done when its result is filed", () => {
  it("keeps design current while work has only started", () => {
    expect(ids([])[0]).not.toBe("website-build");
    expect(ids([])).toContain("website-design");
    expect(ids([doc("website-design")])[0])
      .toBe("website-motion-choice");
  });
});

describe("after a change is asked", () => {
  const build = [doc("website-design"), doc("website-build")];
  const history = [{ at: at(4), kind: "version-saved",
    step: "website-build", ref: "website-build-v1" }];
  const changes = [{ askedAt: at(6) }];

  it("says the work is with us", () => {
    expect(ids(build, { history, changes })[0]).toBe("with-us");
  });
  it("asks for approval again once a new build is filed", () => {
    const h = [...history, { at: at(7), kind: "version-saved",
      step: "website-build", ref: "website-build-v2" }];
    expect(ids([...build, doc("website-build", 2)],
      { history: h, changes })[0]).toBe("approve");
  });
  it("does not count an approval older than the change", () => {
    const h = [...history, { at: at(7), kind: "version-saved",
      step: "website-build", ref: "website-build-v2" }];
    expect(ids([...build, doc("website-build", 2)], { history: h,
      changes, approvals: [{ at: at(5) }] })[0]).toBe("approve");
  });
});

describe("motion steps", () => {
  const choice = (motion: string) =>
    doc("website-motion-choice", 1, { choice: { motion } });
  it("are not listed with no record of the choice", () => {
    expect(ids([doc("website-design")])).not.toContain("website-motion");
  });
  it("are not listed for a still page", () => {
    expect(ids([doc("website-design"), choice("static")]))
      .not.toContain("website-motion");
  });
  it("are listed when the choice moves", () => {
    expect(ids([doc("website-design"), choice("animated")])[0])
      .toBe("website-motion");
  });
});
