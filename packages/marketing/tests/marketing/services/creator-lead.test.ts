import { describe, expect, it } from "vitest";
import {
  marketingMakeLead, marketingMakeLeadBatch,
  marketingMemoryCreatorStore, marketingScoreCreator,
} from "../../../src/marketing/services/index";

const creator = (o: Record<string, unknown> = {}) => ({
  id: "c1", client: "k1", name: "Sample Creator", handle: "sample",
  platform: "instagram", language: ["en", "ar"], niches: ["food"],
  followers: 50000, audienceUae: 0.8, engagement: 0.03,
  results: [{ campaign: "a", spend: 1000, reach: 20000,
    conversions: 50, at: "2026-01-01" }], permit: "permit-1", ...o });
const brief = { niches: ["food"], language: ["en"] };
const valid = () => "valid" as const;

describe("creator scoring", () => {
  it("scores fit, audience and results, with a valid permit", () => {
    const s = marketingScoreCreator(creator() as never, brief, valid);
    expect(s.fit).toBe(100);
    expect(s.audience).toBe(68);
    expect(s.usable).toBe(true);
    expect(s.total).toBe(64.2);
  });
  it("a missing or expired permit makes it unusable", () => {
    const noPermit = marketingScoreCreator(
      creator({ permit: undefined }) as never, brief, valid);
    expect(noPermit.usable).toBe(false);
    expect(noPermit.why).toContain("permit missing");
    const old = marketingScoreCreator(creator() as never, brief,
      () => "expired");
    expect(old.usable).toBe(false);
  });
  it("no history scores zero results", () => {
    const s = marketingScoreCreator(creator({ results: [] }) as never,
      brief, valid);
    expect(s.results).toBe(0);
    expect(s.why).toContain("no past results");
  });
  it("a target cost per conversion scales the results part", () => {
    const s = marketingScoreCreator(creator() as never,
      { ...brief, targetCpa: 10 }, valid);
    expect(s.results).toBe(50);
  });
});

describe("creator store", () => {
  it("refuses a bad record and keeps a good one", () => {
    const st = marketingMemoryCreatorStore();
    expect(st.put({ id: "x" }).ok).toBe(false);
    expect(st.put(creator()).ok).toBe(true);
    expect(st.get("k1", "c1")?.name).toBe("Sample Creator");
    expect(st.get("k2", "c1")).toBeNull();
  });
  it("adds a result once per campaign", () => {
    const st = marketingMemoryCreatorStore(); st.put(creator());
    const r = { campaign: "b", spend: 10, reach: 100, conversions: 1,
      at: "2026-02-01" };
    expect(st.addResult("k1", "c1", r).ok).toBe(true);
    expect(st.addResult("k1", "c1", r).ok).toBe(false);
  });
  it("shortlists only permitted creators, best first", () => {
    const st = marketingMemoryCreatorStore();
    st.put(creator());
    st.put(creator({ id: "c2", audienceUae: 0.2 }));
    st.put(creator({ id: "c3", permit: undefined }));
    const r: any = st.shortlist("k1", brief, valid);
    expect(r.ranked.map((x: any) => x.creator.id)).toEqual(["c1", "c2"]);
  });
});

const base = { client: "k1", channel: "instagram" as const,
  kind: "message" as const, ref: "m1", at: "2026-03-01T10:00:00Z" };

describe("lead record", () => {
  it("makes a lead with source, consent and a stable key", () => {
    const i = { ...base, basis: "contact-request" as const,
      text: "Hi, call me on +971 50 123 4567 or mail a@b.ae" };
    const a: any = marketingMakeLead(i); const b: any = marketingMakeLead(i);
    expect(a.ok).toBe(true);
    expect(a.lead.email).toBe("a@b.ae");
    expect(a.lead.phone).toContain("971");
    expect(a.lead.source.kind).toBe("message");
    expect(a.lead.key).toBe(b.lead.key);
  });
  it("refuses with no way to reach the person", () => {
    const r: any = marketingMakeLead({ ...base, text: "nice",
      basis: "consent-given" });
    expect(r.code).toBe("no-contact");
  });
  it("refuses with no consent basis", () => {
    const r: any = marketingMakeLead({ ...base, text: "a@b.ae" });
    expect(r.code).toBe("no-consent-basis");
  });
  it("a comment with a handle only is not consent", () => {
    const r: any = marketingMakeLead({ ...base, kind: "comment", handle: "x",
      text: "price?", basis: "consent-given" });
    expect(r.code).toBe("no-consent-basis");
  });
  it("a batch drops repeats and lists refusals", () => {
    const ok = { ...base, basis: "contact-request" as const,
      text: "a@b.ae" };
    const r = marketingMakeLeadBatch([ok, ok,
      { ...base, ref: "m2", text: "hi" }]);
    expect(r.leads).toHaveLength(1);
    expect(r.repeats).toBe(1);
    expect(r.refused[0]?.ref).toBe("m2");
  });
});
