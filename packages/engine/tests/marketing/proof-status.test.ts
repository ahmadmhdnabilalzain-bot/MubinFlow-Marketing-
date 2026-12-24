import {
  marketingDraftJudge, marketingScoredPass,
} from "../../src/marketing/draft-judge";
import { marketingLifecycleRow } from "../../src/marketing/common";
import { afterAll, describe, expect, it } from "vitest";
import fc from "fast-check";
import { z } from "zod";
import { MarketingAgentId, marketingArtifact } from "@payroll/contract";
import { marketingApplyMove } from "../../src/marketing/status";
import type {
  MarketingMove,
  MarketingMoveFacts,
} from "../../src/marketing/status";
import {
  approvalOf, DAY0, entries, envelope, releasable, releaserOf, TODAY,
} from "./helpers";
import type { Entry } from "./helpers";
import { judged, marks } from "./marks";

const AGENTS = MarketingAgentId.options;
const DATES = ["2026-11-30", DAY0, "2026-12-02", "2026-12-05", "2026-12-09"];
let reached = 0;

/** A move: usually by the right agent, sometimes by a random one. */
function moveArb(e: Entry): fc.Arbitrary<MarketingMove> {
  const anyone = fc.constantFrom(...AGENTS);
  const who = (right: fc.Arbitrary<MarketingAgentId> | null) =>
    right === null ? anyone : fc.oneof(
      { weight: 6, arbitrary: right }, { weight: 1, arbitrary: anyone });
  const exact = (id: string | null) =>
    id === null ? null : fc.constant(id as MarketingAgentId);
  const date = fc.constantFrom(...DATES);
  const judge = marketingDraftJudge(e.id, e.producer);
  const asked = [...e.reviewers, ...(judge === null ? [] : [judge])];
  const reviewer = asked.length > 0
    ? fc.constantFrom(...(asked as MarketingAgentId[])) : null;
  // Sometimes unscored: such a pass must be refused.
  const scores = fc.oneof({ weight: 6, arbitrary: fc.constant(marks(e.id)) },
    { weight: 1, arbitrary: fc.constant(undefined) });
  return fc.oneof(
    who(exact(e.producer)).map((by) =>
      ({ kind: "submit", by }) as MarketingMove),
    fc.record({ kind: fc.constant("review" as const),
      by: who(reviewer), date, scores,
      // Mostly agreement, so the walks still get as far as release.
      verdict: fc.oneof({ weight: 6, arbitrary: fc.constant("agree" as const) },
        { weight: 1, arbitrary: fc.constantFrom("change" as const,
          "object" as const) }) }),
    fc.record({ kind: fc.constant("sign-off" as const),
      by: who(exact(e.signOff)), date, scores }),
    fc.record({ kind: fc.constant("return" as const),
      by: who(exact(e.signOff)), date }),
    fc.record({ kind: fc.constant("return" as const),
      by: who(exact(e.approval?.by ?? null)), date }),
    fc.record({ kind: fc.constant("approve" as const),
      by: who(exact(e.approval?.by ?? null)), date }),
    fc.record({ kind: fc.constant("client-approve" as const),
      name: fc.constant("Faisal"), role: fc.constant("Owner"), date,
      proof: fc.constant("Email") }),
    fc.record({ kind: fc.constant("release" as const),
      by: fc.constant("Layla"), date,
      level: fc.constantFrom(0 as const, 1 as const, 2 as const),
      standingRelease: fc.option(fc.constant("Calendar"),
        { nil: undefined }),
      clientApproval: fc.option(fc.record({ name: fc.constant("F"),
        role: fc.constant("R"), date, proof: fc.constant("P") }),
      { nil: undefined }) }).map((m) => stripUndefined(m)),
    fc.constant({ kind: "supersede" } as MarketingMove),
    { weight: 3, arbitrary: junkArb() },
  );
}

/** Payloads that look like moves but may break any field's rule. */
function junkArb(): fc.Arbitrary<MarketingMove> {
  const word = fc.oneof(fc.constant(""), fc.string({ maxLength: 8 }),
    fc.constantFrom(...AGENTS), fc.constantFrom(...DATES),
    fc.constantFrom("yes", "agree", "2026-13-45", "Layla"),
    fc.integer({ min: -2, max: 6 }), fc.constant(null));
  return fc.record({
    kind: fc.constantFrom("submit", "review", "sign-off", "return",
      "approve", "client-approve", "release", "supersede", "set-status"),
    by: word, date: word, verdict: word, level: word, name: word,
    role: word, proof: word, note: word, standingRelease: word,
    clientApproval: fc.option(fc.record({ name: word, role: word,
      date: word, proof: word }), { nil: undefined }),
  }, { requiredKeys: ["kind"] }) as unknown as fc.Arbitrary<MarketingMove>;
}

function stripUndefined(m: Record<string, unknown>) {
  for (const k of Object.keys(m)) if (m[k] === undefined) delete m[k];
  return m as unknown as MarketingMove;
}

const factsArb = (e: Entry): fc.Arbitrary<MarketingMoveFacts> => fc.record({
  today: fc.constant(TODAY), major: fc.boolean(),
  requiredReviewers: fc.subarray([...e.reviewers]),
  newerSignedOff: fc.boolean(),
});

/** The moves of the proper path, in order, for one artifact. */
function proper(e: Entry): MarketingMove[] {
  const date = "2026-12-02";
  const by = (kind: string, who: string | null | undefined, o = {}) =>
    who ? [{ kind, by: who, date, ...o }] : [];
  return [{ kind: "submit", by: e.producer },
    ...e.reviewers.flatMap((r) => by("review", r, { verdict: "agree",
      scores: marks(e.id) })),
    ...by("sign-off", e.signOff, { scores: marks(e.id) }),
    ...by("approve", e.approval?.by),
    { kind: "client-approve", name: "Faisal", role: "Owner", date,
      proof: "Email" },
    { kind: "release", by: releaserOf(e), date, level: 1 },
    { kind: "release", by: releaserOf(e), date, level: 1, clientApproval:
      { name: "Faisal", role: "Owner", date, proof: "Email" } },
  ] as MarketingMove[];
}

describe.each(entries.map((e) => [e.id, e] as const))("%s", (_id, e) => {
  const schema = marketingArtifact(e.id, z.unknown());
  // random moves seldom reach release: the proper path, whole and with
  // one move left out, puts every gate to the test for every artifact
  it("releases on the proper path only with every gate held", () => {
    const facts: MarketingMoveFacts = { today: TODAY, major: true,
      requiredReviewers: [...e.reviewers], newerSignedOff: false };
    const moves = proper(e);
    let released = 0;
    for (let gone = -1; gone < moves.length; gone++) {
      let env = envelope(e);
      for (const m of moves.filter((_, i) => i !== gone)) {
        const r = marketingApplyMove(env, m, facts);
        if (r.ok) env = r.envelope;
      }
      if (env.status !== "released") continue;
      released += 1;
      gatesHold(e, facts, env);
    }
    // a document released by being shown takes no release move
    const byMove = releasable(e)
      && marketingLifecycleRow(e.id)?.releasedBy !== "show";
    expect(released > 0).toBe(byMove);
  });
  it("never reaches released without every gate, and stays valid", () => {
    // Half the walks start with the judge's pass, so release is in reach.
    const start = fc.boolean().map((scored) => envelope(e, scored
      ? { reviews: judged(e.id, e.producer) } : {}));
    fc.assert(fc.property(factsArb(e), fc.array(moveArb(e), { maxLength: 14 }),
      start, (facts, moves, first) => {
        let env = first;
        for (const m of moves) {
          const r = marketingApplyMove(env, m, facts);
          if (!r.ok) continue;
          env = r.envelope;
          const doc = { envelope: env, body: null };
          expect(schema.safeParse(doc).success).toBe(true);
          if (env.status === "released") reached += 1;
          if (env.status === "released") gatesHold(e, facts, env);
        }
      }), { numRuns: 300 });
  });
});

function gatesHold(e: Entry, f: MarketingMoveFacts,
  env: ReturnType<typeof envelope>) {
  if (e.signOff !== null) expect(env.signOff?.by).toBe(e.signOff);
  if (marketingDraftJudge(e.id, e.producer) !== null) {
    expect(marketingScoredPass(env)).toBe(true);
  }
  if (e.approval !== null && f.major) {
    expect(env.approval?.by).toBe(e.approval.by);
  }
  const word = approvalOf(e.id);
  if (word === "always") expect(env.clientApproval).toBeDefined();
  if (word === "unless-standing") {
    expect(env.clientApproval ?? env.release?.standingRelease)
      .toBeDefined();
  }
  expect(env.release).toBeDefined();
  expect(releasable(e)).toBe(true);
}

describe("the walk to release", () => {
  const D = "2026-12-05";
  function walk(e: Entry, major: boolean) {
    const f: MarketingMoveFacts = { today: TODAY, major,
      requiredReviewers: [...e.reviewers], newerSignedOff: true };
    const moves: MarketingMove[] = [];
    if (e.signOff !== null) {
      moves.push({ kind: "submit", by: e.producer });
      for (const by of e.reviewers) {
        moves.push({ kind: "review", by, verdict: "agree", date: D,
          scores: marks(e.id) });
      }
      moves.push({ kind: "sign-off", by: e.signOff, date: D,
          scores: marks(e.id) });
    }
    const scorer = marketingDraftJudge(e.id, e.producer);
    if (scorer !== null) {
      moves.push({ kind: "review", by: scorer, verdict: "agree", date: D,
        scores: marks(e.id) });
    }
    if (e.approval !== null && major) {
      moves.push({ kind: "approve", by: e.approval.by, date: D });
    }
    if (approvalOf(e.id) !== "none" && e.signOff !== null) {
      moves.push({ kind: "client-approve", name: "F", role: "R", date: D,
        proof: "P" });
    }
    const own = e.signOff === null && approvalOf(e.id) !== "none";
    moves.push({ kind: "release", by: releaserOf(e), date: D, level: 1,
      ...(own ? { clientApproval: { name: "F", role: "R", date: D,
        proof: "P" } } : {}) });
    let env = envelope(e);
    for (const m of moves) {
      const r = marketingApplyMove(env, m, f);
      if (!r.ok) return r.code;
      env = r.envelope;
    }
    return env.status;
  }
  it.each(entries.map((e) => [e.id, e] as const))("%s ends as its row says",
  (_id, e) => {
    const byShow = marketingLifecycleRow(e.id)?.releasedBy === "show";
    const end = byShow ? "released-by-show"
      : releasable(e) ? "released" : "not-releasable";
    expect(walk(e, true)).toBe(end);
    expect(walk(e, false)).toBe(end);
  });
  afterAll(() => {
    expect(reached).toBeGreaterThan(0);
  });
});
