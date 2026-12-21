// The timeline reads as progress (LEDGER 4yn): repeats as one row, the
// step in progress and the flow's steps to come, then five done rows and
// "Show all"; and the card path's records (4yg).
import { marketingClientLine } from "@payroll/contract";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AUTO_STEPS, CLIENT_STEPS } from
  "../../../packages/worker-service/src/order-steps";
import { OrderTimeline, SHOWN_DONE } from
  "../src/components/client/order-timeline";
import {
  orderTimeline, type TimelineDoc, type TimelineEntry,
  type TimelineRecords, type TimelineStep,
} from "../src/lib/order-timeline";
import { FLOW, groupTimeline, stepsToCome } from
  "../src/lib/order-timeline-view";

const at = (d: number) => `2026-12-${String(d).padStart(2, "0")}`
  + "T09:00:00.000Z";
const entry = (step: TimelineStep, d: number): TimelineEntry =>
  ({ step, at: at(d), href: null });
const TEN = Array.from({ length: 10 }, (_, i) =>
  entry("brief-amended", 20 - i));
const SITE = { website: true, pay: true };
const html = (entries: TimelineEntry[], o = SITE) =>
  renderToStaticMarkup(<OrderTimeline entries={entries} {...o}
    locale="en" />);
const ids = (h: string, mark: string) =>
  [...h.matchAll(new RegExp(`data-testid="${mark}" data-step="([^"]+)"`,
    "g"))].map((m) => m[1]);

describe("repeated steps", () => {
  it("are one row with their count and last date", () => {
    expect(groupTimeline(TEN)).toHaveLength(1);
    const h = html(TEN);
    expect(ids(h, "timeline-entry")).toEqual(["brief-amended"]);
    expect(h).toContain("10 changes, last on 20 Dec 2026");
    expect(h.match(/<li><time/g)).toHaveLength(10);
  });
  it("stay apart when another step lies between them", () => {
    const rows = groupTimeline([entry("brief-amended", 9),
      entry("concepts-asked", 8), entry("brief-amended", 7)]);
    expect(rows.map((r) => r.times.length)).toEqual([1, 1, 1]);
  });
});

describe("progress", () => {
  const paid = [entry("paid", 3), entry("brief-signed", 2),
    entry("order-placed", 1)];

  it("puts the step in progress on top, then the steps to come", () => {
    const h = html(paid);
    expect(ids(h, "timeline-next")).toEqual(["website-concept",
      "concept-preview", "website-concept-pictures", "pick",
      "website-visuals", "website-design", "website-motion-choice",
      "website-motion", "website-build", "approve", "hosting",
      "launch"]);
    expect(h.match(/aria-current="step"/g)).toHaveLength(1);
    expect(h.indexOf('data-step="website-concept"'))
      .toBeLessThan(h.indexOf('data-step="paid"'));
    expect(h).toContain(
      marketingClientLine("order.auto.website-concept").en);
  });
  it("gives the steps to come no date", () => {
    expect(html(paid).match(/<time /g)).toHaveLength(paid.length);
  });
  it("names no payment with payments off (4qq)", () => {
    const todo = stepsToCome([entry("brief-signed", 2)],
      { website: true, pay: false });
    expect(todo.map((s) => s.id)).not.toContain("payment");
  });
  it("has nothing to come for another service or a finished one", () => {
    expect(stepsToCome(paid, { website: false, pay: true })).toEqual([]);
    expect(stepsToCome([entry("site-live", 9)], SITE)).toEqual([]);
  });
  it("shows five done rows, the rest under Show all", () => {
    const many = (["approved", "ready-for-review", "build-finished",
      "build-started", "pictures-made", "concept-picked",
      "concepts-shown"] as const).map((s, i) => entry(s, 20 - i));
    const h = html(many);
    const before = h.slice(0, h.indexOf('data-testid="timeline-all"'));
    expect(ids(before, "timeline-entry")).toHaveLength(SHOWN_DONE);
    expect(ids(h, "timeline-entry")).toHaveLength(many.length);
    expect(html(many.slice(0, SHOWN_DONE))).not.toContain("timeline-all");
  });
  it("takes its steps from the flow's own list, in its order", () => {
    for (const s of FLOW) {
      expect(s.line === "auto" ? AUTO_STEPS : CLIENT_STEPS)
        .toHaveProperty([s.id]);
    }
    const auto = FLOW.filter((s) => s.line === "auto").map((s) => s.id);
    expect(Object.keys(AUTO_STEPS).filter((k) => auto.includes(k)))
      .toEqual(auto);
  });
});

// The record shapes of the card path's tools (concept cards, their
// pictures, the pick), as job documents.
const doc = (artifact: string, body: unknown): TimelineDoc => ({ body,
  envelope: { artifact, version: 1, status: "signed-off",
    date: "2026-12-05" } });
const CARDS: TimelineRecords = {
  order: { createdAt: at(1), paidAt: at(2) },
  documents: [
    doc("concept-cards", { status: "ready", costUsd: 9, kept: [{
      id: "card-a-1", filled: { id: "card-a-1",
        headline: "Harbour light" } }] }),
    doc("card-preview", { total: 1, cards: [{ card: "card-a-1",
      headline: "Harbour light", outcome: "passed", costUsd: 9 }] })],
  pick: { firstAt: at(6), pick: "card-a-1" },
};

describe("the card path (4yg)", () => {
  it("shows ideas written, concepts ready and the one chosen", () => {
    const out = orderTimeline(CARDS, "J");
    expect(out.map((e) => e.step)).toEqual(["concept-picked",
      "concepts-shown", "concepts-written", "paid", "order-placed"]);
    const h = html(out);
    expect(h).toContain("Your concepts are ready");
    expect(h).toContain("You chose <bdi>Harbour light</bdi>");
    expect(h).not.toContain("costUsd");
  });
  it("says only that one was picked when no record names it", () => {
    const h = html(orderTimeline({ ...CARDS, documents: [] }, "J"));
    expect(h).toContain(
      marketingClientLine("timeline.concept-picked").en);
  });
  it("shows no card of a held set or an unpaid order", () => {
    const held = orderTimeline({ documents:
      [doc("concept-cards", { status: "held", kept: [] })] }, "J");
    expect(held).toEqual([]);
    const unpaid = { ...CARDS, order: { createdAt: at(1) } };
    expect(orderTimeline(unpaid, "J").map((e) => e.step))
      .toEqual(["order-placed"]);
  });
});
