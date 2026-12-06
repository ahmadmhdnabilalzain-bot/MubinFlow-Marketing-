import { describe, expect, it } from "vitest";
import {
  MARKETING_ACTION_CLASSES,
  MARKETING_ARTIFACTS,
} from "@payroll/contract";
import { marketingStandingCovers } from "../../src/marketing/standing-cover";
import { marketingLifecycleRow } from "../../src/marketing/common";
import { CLIENT, recordOf, TODAY } from "./outward-kit";

const docs = MARKETING_ARTIFACTS.filter((a) =>
  marketingLifecycleRow(a.id)?.clientApproval === "unless-standing");
const other = MARKETING_ARTIFACTS.find((a) =>
  marketingLifecycleRow(a.id)?.clientApproval !== "unless-standing")!;
const doc = docs[0]!;
const kindAt = (producer: string, level: 1 | 2) => MARKETING_ACTION_CLASSES
  .find((c) => c.owner === producer && c.standing !== null
    && (level === 1 ? c.level1 : c.level2) === "standing")?.standing;
const rec = (kind: string, over: object = {}) => recordOf(kind,
  { id: "r-1", ...over });
const covers = (kind: string | null | undefined, over: object = {},
  level: 0 | 1 | 2 = 2, d = doc) => marketingStandingCovers({
  artifact: d.id, client: CLIENT, level, today: TODAY,
  records: kind ? [rec(kind, over)] : [],
  ...(kind ? { waivedBy: [kind] } : {}) });

describe("standing releases cover documents", () => {
  const kind = kindAt(doc.producer, 2)!;
  it("there is such a kind for the document", () => {
    expect(docs.length).toBeGreaterThan(0);
    expect(kind).toBeDefined();
  });
  it("covers with an active, in-date record of a fitting kind", () => {
    expect(covers(kind)).toEqual({ ok: true, record: "r-1" });
  });
  it("covers on the first and the last day", () => {
    expect(covers(kind, { start: TODAY }).ok).toBe(true);
    expect(covers(kind, { end: TODAY }).ok).toBe(true);
  });
  it.each([
    ["an ended record", { status: "ended" }],
    ["a revoked record", { status: "revoked" }],
    ["a record not started", { start: "2026-12-21", end: "2027-01-01" }],
    ["a record that has ended", { start: "2026-01-01", end: "2026-12-19" }],
    ["another client's record", { client: "other-client" }],
  ])("does not cover with %s", (_n, over) => {
    expect(covers(kind, over)).toMatchObject({ ok: false,
      code: "no-covering-record" });
  });
  it("does not cover when the row lists no waivedBy, or another kind", () => {
    const r = [rec(kind)];
    const ask = (waivedBy?: string[]) => marketingStandingCovers({
      artifact: doc.id, client: CLIENT, level: 2, today: TODAY, records: r,
      ...(waivedBy ? { waivedBy } : {}) });
    expect(ask().ok).toBe(false);
    expect(ask([]).ok).toBe(false);
    expect(ask(["reply-rules"]).ok).toBe(false);
    expect(ask([kind]).ok).toBe(true);
  });
  it("judges the dates on the local day given, not UTC", () => {
    const r = [rec(kind, { end: "2026-12-20" })];
    const on = (today: string) => marketingStandingCovers({
      artifact: doc.id, client: CLIENT, level: 2, today, records: r,
      waivedBy: [kind] }).ok;
    expect(on("2026-12-20")).toBe(true);
    expect(on("2026-12-21")).toBe(false);
  });
  it("does not cover with no record", () => {
    expect(covers(null).ok).toBe(false);
  });
  it("does not cover with a record above the client's level", () => {
    expect(covers(kind, { level: 2 }, 1).ok).toBe(false);
  });
  it("does not cover where the producer's cell is not standing", () => {
    const k1 = kindAt(doc.producer, 1);
    expect(k1).toBeUndefined();
    expect(covers(kind, { level: 1 }, 1).ok).toBe(false);
    expect(covers(kind, { level: 1 }, 0).ok).toBe(false);
  });
  it("does not cover with a kind the producer's classes do not name", () => {
    const named = MARKETING_ACTION_CLASSES.filter((c) =>
      c.owner === doc.producer).map((c) => c.standing);
    const foreign = MARKETING_ACTION_CLASSES.find((c) => c.standing !== null
      && !named.includes(c.standing))!.standing!;
    expect(covers(foreign).ok).toBe(false);
  });
  it("waives nothing for a document that is not unless-standing", () => {
    expect(covers(kind, {}, 2, other as never)).toMatchObject({ ok: false,
      code: "not-unless-standing" });
  });
  it("every unless-standing document is answered, never thrown", () => {
    for (const d of docs) {
      for (const level of [0, 1, 2] as const) {
        const k = kindAt(d.producer, 2) ?? "reply-rules";
        const r = covers(k, {}, level, d);
        expect(r.ok).toBe(level === 2 && kindAt(d.producer, 2) !== undefined);
      }
    }
  });
});
