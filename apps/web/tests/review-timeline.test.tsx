// Review of the client's timeline (LEDGER 4yn): broken dates, UAE days,
// concept names, what is still to come, and nothing internal.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
// @ts-expect-error the flow tools carry no type declarations
import { SEQUENCE } from "../../../tools/lib/website-state.mjs";
import { OrderTimeline } from "../src/components/client/order-timeline";
import {
  orderTimeline,
  type TimelineDoc,
  type TimelineRecords,
} from "../src/lib/order-timeline";
import { FLOW, INTERNAL, RULES, stepsToCome }
  from "../src/lib/order-timeline-view";

const at = (d: number, h = 9) =>
  `2026-12-${String(d).padStart(2, "0")}` +
  `T${String(h).padStart(2, "0")}:00:00.000Z`;
const doc = (
  artifact: string,
  version: number,
  body: unknown,
  date = "2026-12-05",
): TimelineDoc => ({
  body,
  envelope: { artifact, version, status: "signed-off", date },
});
const render = (r: TimelineRecords) =>
  renderToStaticMarkup(
    <OrderTimeline
      locale="en"
      website
      pay
      entries={orderTimeline(r, "C-0001-J001")}
    />,
  );
const steps = (r: TimelineRecords) => orderTimeline(r, "J").map((e) => e.step);
const SITE = { website: true, pay: true };

describe("a missing or broken date", () => {
  const r = {
    order: { createdAt: at(1), paidAt: "not a date" },
    changes: [{ askedAt: "2026-99-99" }, {} as { askedAt: string }],
    approvals: [{ at: at(3) }],
  };
  it("drops that step and never breaks the page", () => {
    expect(steps(r)).toEqual(["approved", "order-placed"]);
    expect(() => render(r)).not.toThrow();
  });
});

describe("a day-only date is a UAE day", () => {
  it("comes before what happened after midnight in the UAE", () => {
    // 21:00 UTC on the 19th is 01:00 on the 20th in the UAE
    const r = { order: { createdAt: at(18), paidAt: at(19, 21) },
      documents: [doc("website-visuals", 1, {}, "2026-12-19")] };
    expect(steps(r)).toEqual(["paid", "pictures-made", "order-placed"]);
  });
});

describe("the chosen concept's name", () => {
  const preview = (v: number, headline: string, outcome = "passed") =>
    doc("concept-preview", v, {
      previews: [{ concept: "c-1", headline, outcome }],
    });
  const name = (documents: TimelineDoc[]) =>
    orderTimeline(
      {
        pick: { firstAt: at(6), pick: "c-1" },
        documents,
      },
      "J",
    ).find((e) => e.step === "concept-picked")?.name?.en;

  it("is the latest set's, not an older one's", () => {
    expect(name([preview(1, "Old line"), preview(2, "New line")])).toBe(
      "New line",
    );
  });
  it("is never taken from a concept that was held back", () => {
    expect(
      name([preview(1, "Shown line"), preview(2, "Held line", "held")]),
    ).toBe("Shown line");
  });
});

describe("the steps still to come", () => {
  const ids = (r: TimelineRecords, o = SITE, passed: string[] = []) =>
    stepsToCome(orderTimeline(r, "J"), { ...o, passed }).map((s) => s.id);

  it("fails when the flow gains a step in neither list", () => {
    expect([...Object.keys(RULES), ...INTERNAL].sort())
      .toEqual([...(SEQUENCE as string[])].sort());
  });
  it("are the flow's own, in its order, without the internal", () => {
    expect(FLOW.map((s) => s.id)).toEqual((SEQUENCE as string[])
      .filter((s) => !INTERNAL.includes(s)));
  });
  it("name no motion step on a static order", () => {
    const left = stepsToCome([], { ...SITE, skipped: ["website-motion"] });
    expect(left.map((s) => s.id)).not.toContain("website-motion");
  });
  it("keep the design in progress until it is filed", () => {
    const r = { documents: [doc("website-visuals", 1, {})],
      starts: [{ artifact: "website-design", at: at(9) }] };
    expect(ids(r)[0]).toBe("website-design");
    expect(ids(r, SITE, ["website-design"])[0])
      .toBe("website-motion-choice");
  });
  it("go back to the previews when new concepts are asked", () => {
    const shown = doc("concept-preview", 1, {
      previews: [{ outcome: "passed" }],
    });
    const r = { documents: [shown], more: { at: at(8) } };
    expect(ids(r)[0]).toBe("concept-preview");
  });
  it("move on once the new set is shown", () => {
    const shown = doc(
      "concept-preview",
      2,
      { previews: [{ outcome: "passed" }] },
      "2026-12-09",
    );
    const r = { documents: [shown], more: { at: at(8) } };
    expect(ids(r)[0]).toBe("website-concept-pictures");
  });
  it("drop the hosting question once it is answered", () => {
    const r = { approvals: [{ at: at(9) }] };
    expect(ids(r)).toEqual(["hosting", "launch"]);
    expect(ids(r, SITE, ["hosting"])).toEqual(["launch"]);
  });
});

describe("records of unknown kinds", () => {
  const secret = "SECRET USD 9 /srv/x/file.json rec-1 agent-7";
  const r = {
    history: [
      {
        at: at(2),
        kind: secret,
        step: secret,
        ref: secret,
        what: secret,
        by: secret,
      },
    ],
    documents: [doc(secret, 1, { costUsd: 9, note: secret })],
    starts: [{ artifact: secret, at: at(3) }],
    openedAt: at(1),
  };
  it("put nothing of theirs on the page", () => {
    expect(steps(r)).toEqual(["order-placed"]);
    expect(render(r)).not.toMatch(/SECRET|USD|agent-7|rec-1|srv/);
  });
});

describe("the two groups", () => {
  const r = { order: { createdAt: at(1), paidAt: at(2) } };
  it("never join the steps to come to the done ones", () => {
    const h = render(r);
    const lists = h.split("<ol").slice(1);
    expect(lists).toHaveLength(2);
    expect(lists[0]).toContain('data-testid="timeline-next"');
    expect(lists[0]).not.toContain('data-testid="timeline-entry"');
    expect(lists[1]).not.toContain('data-testid="timeline-next"');
    expect(h.match(/<h3 /g)).toHaveLength(2);
  });
});
