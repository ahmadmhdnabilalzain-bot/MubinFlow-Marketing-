import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  MarketingEnvelope,
  marketingArtifact,
} from "../src/marketing-envelope";
import { MARKETING_ARTIFACTS } from "../src/marketing-org";
import { MARKETING_ARABIC_REVIEWER }
  from "../src/marketing-product-review";

const Body = z.object({ x: z.string() });
const Strategy = marketingArtifact("marketing-strategy", Body);
const Proposal = marketingArtifact("proposal", Body);
// The status report keeps no sign-off seat in the catalogue.
const Unsigned = marketingArtifact("status-report", Body);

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
      openItems: [{ item: "Permit", owner: { person: "Faisal" },
        due: "2026-12-11" }],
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
  it("asks a released proposal for its sign-off", () => {
    const base = { artifact: "proposal", author: "managing-director",
      status: "released", release };
    expect(issues(Proposal, doc(base)).map((x) => x.path.join(".")))
      .toContain("envelope.signOff");
    const signed = Proposal.safeParse(doc({ ...base,
      signOff: { by: "account-manager", date: "2026-12-07" } }));
    expect(signed.success).toBe(true);
  });
  it("rejects a review by an agent who is not a reviewer", () => {
    const i = issues(Strategy, doc({ reviews: [{ by: "copywriter",
      verdict: "agree", date: "2026-12-07" }] }));
    expect(i.map((x) => x.path.join("."))).toContain(
      "envelope.reviews.0.by");
  });
  it("accepts the Arabic editor as reviewer of a row that lacks it", () => {
    const row = (MARKETING_ARTIFACTS as readonly any[]).find(
      (a) => a.id === "marketing-strategy");
    expect(row.reviewers).not.toContain(MARKETING_ARABIC_REVIEWER);
    expect(issues(Strategy, doc({ reviews: [{ by: MARKETING_ARABIC_REVIEWER,
      verdict: "agree", date: "2026-12-07" }] }))).toEqual([]);
  });
  it("still refuses another unlisted reviewer beside the editor", () => {
    const i = issues(Strategy, doc({ reviews: [
      { by: MARKETING_ARABIC_REVIEWER, verdict: "agree",
        date: "2026-12-07" },
      { by: "copywriter", verdict: "agree", date: "2026-12-07" }] }));
    expect(i.map((x) => x.path.join("."))).toEqual([
      "envelope.reviews.1.by"]);
  });
  it("refuses the editor as both author and reviewer", () => {
    const i = issues(Strategy, doc({ author: MARKETING_ARABIC_REVIEWER,
      reviews: [{ by: MARKETING_ARABIC_REVIEWER, verdict: "agree",
        date: "2026-12-07" }] }));
    expect(i.map((x) => x.path.join("."))).toContain(
      "envelope.reviews.0.by");
  });
  it("accepts a review by a catalogue reviewer", () => {
    const ok = issues(Strategy, doc({ reviews: [{ by: "creative-director",
      verdict: "change", date: "2026-12-07", note: "Budget" }] }));
    expect(ok).toEqual([]);
  });
  it("keeps points, a ledger, answers, returns and changed sections",
    () => {
      const point = { id: "pl-1", text: "Budget", rule: "a figure has a "
        + "basis", kind: "blocking", ground: "figure", section: "budget" };
      const ok = issues(Strategy, doc({ returns: 1, changed: ["budget"],
        answers: [{ point: "pl-1", done: "Basis added." }],
        reviews: [{ by: "creative-director", verdict: "change",
          date: "2026-12-07", points: [point], touches: ["budget"],
          closes: [{ point: "pl-0", how: "fixed" }] }],
        ledger: [{ ...point, by: "performance-lead", version: 1,
          state: "open" }],
        openItems: [{ item: "Budget", owner: "marketing-strategist",
          due: "2026-12-20", point: "pl-1" }] }));
      expect(ok).toEqual([]);
    });
  it("refuses a point of a bad kind, and an unknown key on a review",
    () => {
      const bad = issues(Strategy, doc({ reviews: [{ by:
        "performance-lead", verdict: "change", date: "2026-12-07",
      points: [{ id: "x", text: "t", rule: "r", kind: "maybe" }],
      extra: 1 }] }));
      expect(bad.length).toBeGreaterThan(0);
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
    expect(issues(Unsigned, doc({ artifact: "status-report",
      author: "project-manager", status: "signed-off" }))).toEqual([]);
  });
  it("requires the release when status is released", () => {
    const i = issues(Strategy, doc({ status: "released", signOff }));
    expect(i.map((x) => x.path.join("."))).toContain("envelope.release");
    expect(issues(Strategy, doc({ status: "released", signOff, release })))
      .toEqual([]);
  });
  it("rejects an approval by someone other than the catalogue's", () => {
    const i = issues(Strategy, doc({ status: "signed-off", signOff,
      approval: { by: "account-manager", date: "2026-12-07" } }));
    expect(i.map((x) => x.path.join("."))).toEqual(["envelope.approval"]);
  });
  it("accepts the managing director's approval", () => {
    expect(issues(Strategy, doc({ status: "signed-off", signOff,
      approval: { by: "managing-director", date: "2026-12-07" } })))
      .toEqual([]);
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

const paths = (schema: z.ZodType, value: unknown) =>
  issues(schema, value).map((x) => x.path.join("."));
const signed = { status: "signed-off", signOff };
const clientApproval = { name: "Faisal", role: "Operations manager",
  date: "2026-12-08", proof: "Email" };

describe("marketingArtifact: coherence of the frame", () => {
  it.each(["draft", "in-review", "changes-requested"])(
    "%s carries no sign-off, approval, client approval or release",
    (status) => {
      for (const [key, val] of Object.entries({
        signOff, release, clientApproval,
        approval: { by: "managing-director", date: "2026-12-07" },
      })) {
        expect(paths(Strategy, doc({ status, [key]: val })),
          `${status} ${key}`).toContain(`envelope.${key}`);
      }
    });
  it("the same blocks are fine once signed off", () => {
    expect(issues(Strategy, doc({ ...signed, clientApproval, release,
      approval: { by: "managing-director", date: "2026-12-07" } })))
      .toEqual([]);
  });
  it("a client approval or release needs the sign-off", () => {
    for (const key of ["clientApproval", "release"]) {
      const val = key === "release" ? release : clientApproval;
      const p = paths(Strategy, doc({ status: "superseded", [key]: val }));
      expect(p, key).toEqual([`envelope.${key}`]);
    }
  });
  it("needs no sign-off for them when the catalogue has no signer", () => {
    expect(issues(Unsigned, doc({ artifact: "status-report",
      author: "project-manager", status: "superseded", release })))
      .toEqual([]);
  });
  it("level 0 carries no standing release", () => {
    const r = { ...release, level: 0, standingRelease: "Calendar" };
    expect(paths(Strategy, doc({ ...signed, release: r,
      status: "released" }))).toEqual(["envelope.release.standingRelease"]);
    expect(issues(Strategy, doc({ ...signed, status: "released",
      release: { ...release, level: 0 } }))).toEqual([]);
  });
  it("builtFrom has no duplicate", () => {
    const ref = { artifact: "client-brief", version: 1 };
    expect(paths(Strategy, doc({ builtFrom: [ref, ref] })))
      .toEqual(["envelope.builtFrom.1"]);
    expect(issues(Strategy, doc({ builtFrom: [ref,
      { artifact: "client-brief", version: 2 }] }))).toEqual([]);
  });
  it("builtFrom names its own artifact only at a lower version", () => {
    const own = (version: number) =>
      ({ version: 3, builtFrom: [{ artifact: "marketing-strategy",
        version }] });
    expect(issues(Strategy, doc(own(2)))).toEqual([]);
    for (const v of [3, 4]) {
      expect(paths(Strategy, doc(own(v))), `v${v}`)
        .toEqual(["envelope.builtFrom.0.version"]);
    }
  });
  it("at most one review per reviewer", () => {
    const r = { by: "creative-director", verdict: "agree",
      date: "2026-12-07" };
    expect(paths(Strategy, doc({ reviews: [r, { ...r, verdict: "change" }] })))
      .toEqual(["envelope.reviews.1.by"]);
    expect(issues(Strategy, doc({ reviews: [r,
      { ...r, by: MARKETING_ARABIC_REVIEWER }] }))).toEqual([]);
  });
  it.each([
    ["a review", { reviews: [{ by: "creative-director", verdict: "agree",
      date: "2026-12-05" }] }, "envelope.reviews.0.date"],
    ["the sign-off", { ...signed, signOff: { ...signOff,
      date: "2026-12-05" } }, "envelope.signOff.date"],
    ["the approval", { ...signed, approval: { by: "managing-director",
      date: "2026-12-05" } }, "envelope.approval.date"],
    ["the client approval", { ...signed, clientApproval: { ...clientApproval,
      date: "2026-12-05" } }, "envelope.clientApproval.date"],
    ["the release", { ...signed, status: "released", release: { ...release,
      date: "2026-12-05" } }, "envelope.release.date"],
  ])("%s is not dated before the document", (_n, over, path) => {
    expect(paths(Strategy, doc(over))).toContain(path);
  });
  it("the release is not before the sign-off", () => {
    const over = { status: "released", signOff: { ...signOff,
      date: "2026-12-09" }, release: { ...release, date: "2026-12-08" } };
    expect(paths(Strategy, doc(over))).toEqual(["envelope.release.date"]);
  });
  it("a hand-off is not to the author", () => {
    expect(paths(Strategy, doc({ handOff: [
      { to: "creative-director", next: "Review" },
      { to: "marketing-strategist", next: "Self" }] })))
      .toEqual(["envelope.handOff.1.to"]);
  });
  it("an open item owner is a MarketingOwner", () => {
    const item = (owner: unknown) => ({ item: "x", owner });
    for (const owner of ["client", "copywriter", { person: "Khalid" }]) {
      expect(issues(Strategy, doc({ openItems: [item(owner)] })))
        .toEqual([]);
    }
    expect(paths(Strategy, doc({ openItems: [item("Khalid")] })))
      .toContain("envelope.openItems.0.owner");
  });
});

describe("handOff.to all", () => {
  const Plan = marketingArtifact("project-plan", Body);
  const plan = (handOff: object[]) => doc({ artifact: "project-plan",
    author: "project-manager", handOff }, { x: "y" });
  it("is allowed when the catalogue's consumers are all", () => {
    expect(issues(Plan, plan([{ to: "all", next: "Read the plan" }])))
      .toEqual([]);
  });
  it("is refused when the catalogue lists named consumers", () => {
    expect(paths(Strategy, doc({ handOff: [
      { to: "all", next: "Read it" }] })))
      .toEqual(["envelope.handOff.0.to"]);
  });
  it("other agents are still fine beside it, and the author is not", () => {
    expect(issues(Plan, plan([{ to: "all", next: "Read" },
      { to: "account-manager", next: "Sign" }]))).toEqual([]);
    expect(paths(Plan, plan([{ to: "project-manager", next: "Self" }])))
      .toEqual(["envelope.handOff.0.to"]);
  });
  it("a name that is neither an agent nor all is refused", () => {
    expect(paths(Plan, plan([{ to: "everyone", next: "x" }])))
      .toContain("envelope.handOff.0.to");
  });
});

describe("a provisional document", () => {
  const rest = [{ field: "budget.mediaMonthly",
    basis: "Benchmark of the pack, dated 2026-12-01" }];
  it("carries the assumptions it rests on", () => {
    expect(issues(Strategy, doc({ provisional: rest }))).toEqual([]);
    expect(issues(Strategy, doc({ provisional: [{ field: "x" }] })))
      .not.toEqual([]);
    expect(issues(Strategy, doc({ provisional: [] }))).not.toEqual([]);
  });
  it("may be signed off inside the agency", () => {
    expect(issues(Strategy, doc({ provisional: rest, status: "signed-off",
      signOff }))).toEqual([]);
  });
  it("is never client-approved or released as final", () => {
    const signed = { provisional: rest, status: "signed-off", signOff };
    expect(paths(Strategy, doc({ ...signed, release })))
      .toEqual(["envelope.release"]);
    expect(paths(Strategy, doc({ ...signed, clientApproval: {
      name: "Faisal", role: "Owner", date: "2026-12-08", proof: "Email" } })))
      .toEqual(["envelope.clientApproval"]);
    expect(paths(Strategy, doc({ ...signed, status: "released",
      release }))).toContain("envelope.release");
  });
});


describe("conditions found true", () => {
  const one = ["the client sells one service alone"];
  it("is optional, and a document without it stays valid", () => {
    expect(issues(Strategy, doc())).toEqual([]);
    expect(issues(Strategy, doc({ conditions: one }))).toEqual([]);
  });
  it.each([
    ["an empty list", []],
    ["an empty string", [""]],
    ["a row that is not text", [{ condition: "a" }]],
  ])("rejects %s", (_n, conditions) => {
    expect(issues(Strategy, doc({ conditions }))).not.toEqual([]);
  });
  it("takes 30 strings of 400 characters (rule 4za)", () => {
    const conditions = Array.from({ length: 30 }, () => "x".repeat(400));
    expect(issues(Strategy, doc({ conditions }))).toEqual([]);
  });
});
