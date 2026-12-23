// The client's timeline (LEDGER 4yn): every record kind makes one entry,
// internal fields never leave the records, newest first, an empty state,
// and no English in an Arabic slot.
import {
  marketingClientArabicLines, marketingClientLine,
} from "@payroll/contract";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import held from "../../../org/client-arabic/held.json";
import { OrderTimeline } from "../src/components/client/order-timeline";
import {
  forPayments, orderTimeline, TIMELINE_STEPS, type TimelineDoc,
  type TimelineRecords,
} from "../src/lib/order-timeline";

const at = (d: number, h = 9) => `2026-12-${String(d).padStart(2, "0")}`
  + `T${String(h).padStart(2, "0")}:00:00.000Z`;
const SECRET = { what: "SECRET-note USD 4.20", costUsd: 4.2,
  by: { kind: "agent", id: "SECRET-agent" }, model: "SECRET-model",
  verdict: "SECRET-refusal", findings: ["SECRET-review"] };
const doc = (artifact: string, version: number, body: unknown = {},
  extra = {}): TimelineDoc => ({ envelope: { artifact, version,
  status: "signed-off", date: "2026-12-20", ...extra },
body: { ...SECRET, ...body as object } });
const saved = (step: string, version: number, when: string,
  kind = "version-saved") => ({ ...SECRET, at: when, kind, step,
  ref: `${step}-v${version}` });
// the contract's own passing QA report, as the job page reads it
const QA = loadFixture("qa-report")["body"];
const BUILD = loadFixture("website-build")["body"];

/** One record of every kind the timeline reads. */
const ALL: TimelineRecords = {
  order: { ...SECRET, createdAt: at(1), paidAt: at(2) },
  documents: [
    doc("client-brief", 1, {}, { clientApproval: { date: "2026-12-03" } }),
    doc("concept-preview", 1, { previews: [{ outcome: "passed" }] }),
    doc("website-visuals", 1), doc("website-build", 1, BUILD),
    doc("qa-report", 1, QA),
    doc("concept-cards", 1, { status: "ready", kept: [{ id: "card-a-1",
      filled: { id: "card-a-1", headline: "Harbour light" } }] })],
  history: [saved("client-brief", 1, at(3), "client-approval"),
    { ...SECRET, at: at(4), kind: "order-file", ref: "amendment-1" },
    { ...SECRET, at: at(4, 12), kind: "order-file", ref: "spend-rule" },
    saved("concept-cards", 1, at(4, 18)),
    saved("concept-preview", 1, at(5)), saved("website-visuals", 1, at(8)),
    saved("website-build", 1, at(10)),
    saved("qa-report", 1, at(11), "sign-off")],
  starts: [{ artifact: "website-design", at: at(9) },
    { artifact: "client-brief", at: at(1) }],
  more: { ...SECRET, at: at(6) }, pick: { ...SECRET, firstAt: at(7) },
  changes: [{ ...SECRET, askedAt: at(12) }],
  approvals: [{ ...SECRET, at: at(13) }],
  deliveries: [{ ...SECRET, at: at(14) }],
  liveChecks: [{ at: at(15), passed: false },
    { at: at(16), passed: true }, { at: at(17), passed: true }],
  extra: [{ step: "documents-ready", at: at(3, 1) },
    { step: "documents-changed", at: at(3, 2) },
    { step: "documents-approved", at: at(3, 3) }],
};

const html = (r: TimelineRecords, locale: "en" | "ar" = "en") =>
  renderToStaticMarkup(<OrderTimeline locale={locale} website pay
    entries={orderTimeline(r, "C-0001-J001")} />);

describe("the order timeline", () => {
  const out = orderTimeline(ALL, "C-0001-J001");

  it("makes one entry for each record kind", () => {
    expect(out.map((e) => e.step).sort())
      .toEqual(Object.keys(TIMELINE_STEPS)
        .filter((s) => !/^(social|logo|ads)-/.test(s)).sort());
  });
  it("is newest first", () => {
    const times = out.map((e) => e.at);
    expect(times).toEqual([...times].sort().reverse());
    expect(out[0]).toMatchObject({ step: "site-live", at: at(16) });
  });
  it("carries nothing of a record but its step, time and link", () => {
    for (const e of out) {
      expect(Object.keys(e).filter((k) => k !== "name").sort())
        .toEqual(["at", "href", "step"]);
    }
    expect(JSON.stringify(out) + html(ALL)).not.toMatch(/SECRET|USD/);
  });
  it("links to the item where there is one", () => {
    const href = (s: string) => out.find((e) => e.step === s)?.href;
    expect(href("brief-signed")).toBe("/client/brief");
    expect(href("documents-ready")).toBe("/client/documents");
    expect(href("concept-picked")).toBe("/client/job/C-0001-J001/concepts");
    expect(href("build-finished")).toBe("/client/job/C-0001-J001");
    expect(orderTimeline(ALL, null).find((e) =>
      e.step === "build-finished")?.href).toBeNull();
  });
  it("links nothing to a step no page shows", () => {
    for (const s of ["order-placed", "pictures-made", "build-started",
      "concepts-written"]) {
      expect(out.find((e) => e.step === s)?.href, s).toBeNull();
    }
  });
  it("shows no concept of an unpaid order (4re)", () => {
    const r = { ...ALL, order: { createdAt: at(1) } };
    expect(orderTimeline(r, "J").map((e) => e.step)
      .filter((s) => s.startsWith("concept"))).toEqual([]);
  });
  it("places a day-only time after that day's earlier steps", () => {
    const r: TimelineRecords = { order: { createdAt: at(20, 8),
      paidAt: at(20, 10) }, documents: [doc("website-visuals", 1)] };
    expect(orderTimeline(r, "J").map((e) => e.step))
      .toEqual(["pictures-made", "paid", "order-placed"]);
  });
  it("takes the job's opening as the order with no order record", () => {
    expect(orderTimeline({ openedAt: at(1) }, "J"))
      .toEqual([{ step: "order-placed", at: at(1), href: null }]);
  });
  it("says nothing of payment with payments off (4qq)", () => {
    expect(forPayments(out, true)).toEqual(out);
    expect(forPayments(out, false).map((e) => e.step))
      .not.toContain("paid");
  });
  it("shows the empty state with no records", () => {
    expect(orderTimeline({}, null)).toEqual([]);
    const h = html({});
    expect(h).toContain(marketingClientLine("timeline.empty").en);
    expect(h).not.toContain("timeline-entry");
  });
});

describe("the timeline's words", () => {
  const ids = ["title", "empty", "open", ...Object.keys(TIMELINE_STEPS)];
  const site = (i: string) => !/^(social|logo|ads)-/.test(i);

  it("has a client line for every step", () => {
    for (const id of ids) {
      expect(marketingClientLine(`timeline.${id}`).en).not.toBe("");
    }
  });
  it("keeps no English in an Arabic slot", () => {
    for (const l of marketingClientArabicLines("timeline")) {
      expect(l.ar).toMatch(/[\u0621-\u064A]/u);
    }
    expect(JSON.stringify(held.lines.timeline))
      .not.toMatch(/[\u0600-\u06FF]/u);
  });
  it("marks a line with no Arabic yet as English for an Arabic reader",
    () => {
      const h = html(ALL, "ar");
      for (const id of ids.filter((i) => i !== "empty"
        && i !== "concept-picked" && site(i))) {
        const l = marketingClientLine(`timeline.${id}`);
        if (l.ar === l.en) {
          expect(h).toContain(`lang="en" dir="ltr" class="inline-block `
            + `first-letter:uppercase">${l.en}`);
        }
      }
    });
});
