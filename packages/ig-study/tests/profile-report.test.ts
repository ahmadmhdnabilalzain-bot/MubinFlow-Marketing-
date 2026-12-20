import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildProfileReport, profileReportMarkdown, RAISE, type StudyEntry,
} from "../src/profile-report";
import type { Account } from "../src/report";

type P = { id: string; kind: "reel" | "picture"; likes: number | null;
  hook?: boolean; shots?: number; caption?: string; day?: number };

/** A made-up account: only the fields the report reads. */
function account(handle: string, role: "client" | "rival", ps: P[],
  perWeek: number): Account {
  const pieces = ps.map((p) => ({
    post: { id: p.id, takenAt: `2026-12-${String(p.day ?? 1).padStart(2,
      "0")}T09:00:00Z`, caption: p.caption ?? "", likes: p.likes },
    measures: { kind: p.kind, shots: p.shots ?? 1,
      hookChangeBy2s: p.hook ?? false } }));
  const rhythm = { perWeek, posts: ps.length,
    spanDays: ps.length > 1 ? 14 : 0 };
  const a = { handle, role, pieces, findings: { rhythm } };
  return a as unknown as Account;
}

const client = account("clientpage", "client", [
  { id: "c1", kind: "reel", likes: 40, hook: true, shots: 4, day: 3,
    caption: "Fresh   dates\nfrom the farm" },
  { id: "c2", kind: "picture", likes: 20, day: 2 },
  { id: "c3", kind: "picture", likes: 30, day: 1 }], 3);
const rivalA = account("rivala", "rival", [
  { id: "a1", kind: "reel", likes: 90, hook: true, shots: 8 },
  { id: "a2", kind: "reel", likes: 70, hook: false, shots: 6 }], 5);
const rivalB = account("rivalb", "rival", [
  { id: "b1", kind: "picture", likes: 10 }], 2);
const entries = (...e: StudyEntry[]) => e;
const mk = (a: Account): StudyEntry => ({ handle: a.handle, role: a.role,
  account: a });

describe("the profile report", () => {
  it("names what the client made", () => {
    const r = buildProfileReport(entries(mk(client), mk(rivalA)));
    expect(r.made).toMatchObject({ handle: "clientpage", total: 3,
      perWeek: 3, byKind: { reel: 1, picture: 2 } });
    expect(r.made!.recent[0]).toEqual({ id: "c1", kind: "reel",
      lead: "Fresh dates from the farm" });
    expect(profileReportMarkdown(r)).toContain("3 pieces read (1 reel, "
      + "2 pictures)");
  });

  it("sets a bar above the client's page and every competitor's", () => {
    const r = buildProfileReport(entries(mk(client), mk(rivalA),
      mk(rivalB)));
    const line = (m: string) => r.bars.find((b) => b.metric === m)!;
    const week = line("perWeek");
    expect(week).toMatchObject({ client: 3, rivalBest: 5 });
    expect(week.bar).toBeCloseTo(5 * (1 + RAISE));
    expect(line("medianLikes").bar).toBeGreaterThan(90 - 1);
    expect(line("medianShots").bar).toBeGreaterThan(7);
    for (const b of r.bars) {
      const top = Math.max(b.client ?? 0, b.rivalBest ?? 0);
      if (b.atCeiling) expect(b.bar).toBe(top);
      else expect(b.bar).toBeGreaterThan(top);
    }
  });

  it("holds a share at the top of its scale rather than past it", () => {
    const solo = account("rivalc", "rival", [
      { id: "z1", kind: "reel", likes: 5, hook: true, shots: 3 }], 1);
    const r = buildProfileReport(entries(mk(client), mk(solo)));
    const hook = r.bars.find((b) => b.metric === "hookShare")!;
    expect(hook).toMatchObject({ bar: 1, atCeiling: true });
    expect(profileReportMarkdown(r)).toContain("hold it");
  });

  it("gives no rate from a single post", () => {
    const one = account("one", "client", [{ id: "o1", kind: "reel",
      likes: 3 }], 0);
    const r = buildProfileReport(entries(mk(one)));
    expect(r.made!.perWeek).toBeNull();
    expect(r.bars.find((b) => b.metric === "perWeek")).toBeUndefined();
    expect(profileReportMarkdown(r)).toContain("posting rate not read");
  });

  it("opens posts and reels and counts each", () => {
    const r = buildProfileReport(entries(mk(client), mk(rivalA)));
    expect(r.opened).toEqual([
      { handle: "clientpage", role: "client", posts: 2, reels: 1,
        ids: ["c1", "c2", "c3"] },
      { handle: "rivala", role: "rival", posts: 0, reels: 2,
        ids: ["a1", "a2"] }]);
    expect(profileReportMarkdown(r)).toContain("2 posts and 1 reels "
      + "opened");
  });

  it("says a profile that cannot be read is not read, not guessed", () => {
    const r = buildProfileReport(entries(
      { handle: "clientpage", role: "client",
        unreadable: "the page returned no posts for a logged-out reader" },
      mk(rivalA), { handle: "empty", role: "rival",
        account: account("empty", "rival", [], 0) }));
    expect(r.made).toBeNull();
    expect(r.unreadable).toEqual([
      { handle: "clientpage", role: "client",
        reason: "the page returned no posts for a logged-out reader" },
      { handle: "empty", role: "rival",
        reason: "no posts could be read from this page" }]);
    const md = profileReportMarkdown(r);
    expect(md).toContain("could not be read, so nothing is said");
    expect(md).toContain("above the competitors alone");
    expect(md).toContain("## Not readable");
    expect(r.opened.map((o) => o.handle)).toEqual(["rivala"]);
  });

  it("sets no bar when no page could be read", () => {
    const r = buildProfileReport(entries({ handle: "x", role: "client",
      unreadable: "walled" }));
    expect(r.bars).toEqual([]);
    expect(profileReportMarkdown(r)).toContain("no bar is set");
  });

  it("never calls ScrapeCreators (4uo): no code names it", () => {
    const files = ["../src/profile-report.ts",
      "../../host-prod/src/study-order.ts"].map((f) =>
      path.join(__dirname, f));
    for (const f of files) {
      const code = readFileSync(f, "utf8").split("\n")
        .filter((l) => !l.trim().startsWith("//")).join("\n");
      expect(code.toLowerCase(), f).not.toContain("scrapecreators");
    }
  });
});
