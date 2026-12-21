// Independent review (memory scope): a month with no results, or another
// service's step, must not put a client's good lessons up for retirement.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryLessonStore, marketingResultLessons, MARKETING_RESULT_SCOPES,
  type ResultPost,
} from "../../../src/marketing";

const A = "fixture-client-a";
const AT = "2026-12-20T10:00:00.000Z";
const base = { client: A, sector: "dates", period: "2026-11", at: AT };
let n = 0;
const posts = (count: number, value: number, traits: object,
  channel = "instagram"): ResultPost[] =>
  Array.from({ length: count }, () => ({ id: `p${++n}`, channel,
    date: "2026-10-08", impressions: 5000, value,
    traits: traits as Record<string, string> }));
const mix = (channel = "instagram") => [
  ...posts(6, 0.024, { format: "reel-15s" }, channel),
  ...posts(6, 0.012, { format: "carousel-5" }, channel)];

function approvedSocial() {
  const s = marketingMemoryLessonStore();
  marketingResultLessons(s, { ...base, posts: mix() });
  for (const l of s.list(A)) {
    s.replace({ ...l, status: "approved", decidedBy: "account-manager",
      decidedAt: AT, reason: "holds" });
  }
  return s;
}

describe("a step that has nothing to judge retires nothing", () => {
  it("a month with no results leaves approved lessons alone", () => {
    const s = approvedSocial();
    const run = marketingResultLessons(s, { ...base, period: "2027-01",
      posts: [] });
    expect(run.retire).toEqual([]);
  });
  it("the ads step never puts a social lesson up for retirement", () => {
    const s = approvedSocial();
    const run = marketingResultLessons(s, { ...base, period: "2027-01",
      scope: MARKETING_RESULT_SCOPES.ads, posts: mix("meta") });
    expect(run.retire).toEqual([]);
  });
  it("a social lesson whose trait stopped holding is still retired", () => {
    const s = approvedSocial();
    const flat = [...posts(6, 0.018, { format: "reel-15s" }),
      ...posts(6, 0.018, { format: "carousel-5" })];
    const run = marketingResultLessons(s, { ...base, period: "2027-01",
      posts: flat });
    expect(run.retire).toHaveLength(2);
  });
});
