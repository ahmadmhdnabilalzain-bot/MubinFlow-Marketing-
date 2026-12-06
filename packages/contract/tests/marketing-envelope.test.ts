import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  MarketingEnvelope,
  marketingArtifact,
} from "../src/marketing-envelope";

const Body = z.object({ x: z.string() });
const Strategy = marketingArtifact("marketing-strategy", Body);
const Proposal = marketingArtifact("proposal", Body);

const base = {
  artifact: "marketing-strategy",
  client: "Test Clinic",
  version: 1,
  date: "2026-12-06",
  author: "marketing-strategist",
  status: "draft",
  builtFrom: [{ artifact: "client-brief", version: 1 }],
  reviews: [],
  openItems: [],
  handOff: [{ to: "creative-director", next: "Review" }],
};
const doc = (env: object = {}, body: object = { x: "y" }) => ({
  envelope: { ...base, ...env },
  body,
});
const signOff = { by: "account-manager", date: "2026-12-07" };
const release = { by: "Layla", date: "2026-12-08", level: 1 };

function issues(schema: z.ZodType, value: unknown) {
  const r = schema.safeParse(value);
  return r.success ? [] : r.error.issues;
}

describe("MarketingEnvelope shape", () => {
  it("accepts a minimal draft", () => {
    expect(MarketingEnvelope.safeParse(base).success).toBe(true);
  });
  it("accepts every optional block", () => {
    const full = {
      ...base,
      status: "released",
      reviews: [{ by: "creative-director", verdict: "agree",
        date: "2026-12-07", note: "Fine" }],
      signOff,
      approval: { by: "managing-director", date: "2026-12-07" },
      clientApproval: { name: "Faisal", role: "Operations manager",
        date: "2026-12-08", proof: "Email thread" },
      release: { ...release, standingRelease: "Calendar 2027" },
      openItems: [{ item: "Permit", owner: "Faisal", due: "2026-12-11" }],
      handOff: [{ to: "marketing-analyst", next: "Plan", by: "2026-12-14" }],
    };
    expect(MarketingEnvelope.safeParse(full).success).toBe(true);
  });
  it.each([
    ["version 0", { version: 0 }],
    ["fractional version", { version: 1.5 }],
    ["bad date", { date: "6 Dec 2026" }],
    ["unknown author", { author: "ghost" }],
    ["unknown status", { status: "in review" }],
    ["unknown artifact", { artifact: "nope" }],
    ["review verdict", { reviews: [{ by: "creative-director",
      verdict: "maybe", date: "2026-12-07" }] }],
    ["release level 3", { release: { ...release, level: 3 } }],
    ["extra key", { surprise: true }],
    ["control character", { client: "A\u0000B" }],
  ])("rejects %s", (_n, over) => {
    expect(MarketingEnvelope.safeParse({ ...base, ...over }).success)
      .toBe(false);
  });
});

describe("marketingArtifact: the catalogue rules", () => {
  it("accepts a draft by the producer", () => {
    expect(Strategy.safeParse(doc()).success).toBe(true);
  });
  it("rejects another artifact id, at the path", () => {
    const i = issues(Strategy, doc({ artifact: "client-brief" }));
    expect(i.map((x) => x.path.join("."))).toContain("envelope.artifact");
  });
  it("rejects an author who is not the producer", () => {
    const i = issues(Strategy, doc({ author: "copywriter" }));
    const hit = i.find((x) => x.path.join(".") === "envelope.author");
    expect(hit?.message).toMatch(/marketing-strategist/);
  });
  it("rejects a sign-off by the wrong agent", () => {
    const i = issues(Strategy, doc({
      status: "signed-off",
      signOff: { by: "creative-director", date: "2026-12-07" },
    }));
    expect(i.map((x) => x.path.join("."))).toContain("envelope.signOff.by");
  });
  it("rejects a sign-off when the catalogue has no signer", () => {
    const i = issues(Proposal, doc({
      artifact: "proposal", author: "managing-director", signOff,
    }));
    expect(i.map((x) => x.path.join("."))).toContain("envelope.signOff");
  });
  it("accepts a proposal with no sign-off even when released", () => {
    const r = Proposal.safeParse(doc({
      artifact: "proposal", author: "managing-director",
      status: "released", release,
    }));
    expect(r.success).toBe(true);
  });
  it("rejects a review by an agent who is not a reviewer", () => {
    const i = issues(Strategy, doc({ reviews: [{ by: "copywriter",
      verdict: "agree", date: "2026-12-07" }] }));
    expect(i.map((x) => x.path.join("."))).toContain(
      "envelope.reviews.0.by");
  });
  it("accepts a review by a catalogue reviewer", () => {
    const ok = issues(Strategy, doc({ reviews: [{ by: "performance-lead",
      verdict: "change", date: "2026-12-07", note: "Budget" }] }));
    expect(ok).toEqual([]);
  });
  it("rejects any review when the catalogue lists no reviewer", () => {
    const i = issues(Proposal, doc({ artifact: "proposal",
      author: "managing-director", reviews: [{ by: "account-manager",
        verdict: "agree", date: "2026-12-07" }] }));
    expect(i.length).toBeGreaterThan(0);
  });
  it("requires the sign-off from status signed-off on", () => {
    for (const status of ["signed-off", "released"]) {
      const i = issues(Strategy, doc({ status, release }));
      expect(i.map((x) => x.path.join("."))).toContain("envelope.signOff");
    }
    expect(issues(Strategy, doc({ status: "signed-off", signOff })))
      .toEqual([]);
  });
  it("needs no sign-off from the artifact that has no signer", () => {
    expect(issues(Proposal, doc({ artifact: "proposal",
      author: "managing-director", status: "signed-off" }))).toEqual([]);
  });
  it("requires the release when status is released", () => {
    const i = issues(Strategy, doc({ status: "released", signOff }));
    expect(i.map((x) => x.path.join("."))).toContain("envelope.release");
    expect(issues(Strategy, doc({ status: "released", signOff, release })))
      .toEqual([]);
  });
  it("rejects an approval by someone other than the catalogue's", () => {
    const i = issues(Strategy, doc({ approval: { by: "account-manager",
      date: "2026-12-07" } }));
    expect(i.map((x) => x.path.join("."))).toContain("envelope.approval");
  });
  it("accepts the managing director's approval", () => {
    expect(issues(Strategy, doc({ approval: { by: "managing-director",
      date: "2026-12-07" } }))).toEqual([]);
  });
  it("still validates the body", () => {
    expect(Strategy.safeParse(doc({}, { x: 1 })).success).toBe(false);
  });
  it("gives every issue a plain message", () => {
    const i = issues(Strategy, doc({ author: "copywriter",
      status: "released" }));
    for (const x of i) expect(x.message.length).toBeGreaterThan(8);
  });
});
