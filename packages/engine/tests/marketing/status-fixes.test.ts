import { describe, expect, it } from "vitest";
import {
  marketingApplyMove,
  marketingFactsAgree,
} from "../../src/marketing/status";
import type { MarketingMove } from "../../src/marketing/status";
import {
  approvalOf, approver, asReleaser, clientReleased, clientOwned,
  ownApproval, coveringKind, entries, envelope, facts,
  noSigner,
  plain, reviewed, signer, unlessStanding, unreleasable, usedAsIs,
  withApprover,
} from "./helpers";
import { marks, judged } from "./marks";
import type { Entry } from "./helpers";
import { recordOf } from "./outward-kit";

const D0 = "2026-12-01";
const D1 = "2026-12-02";
const D2 = "2026-12-04";
const D3 = "2026-12-06";
const ca = { name: "Faisal", role: "Owner", date: D2, proof: "Email" };
const rel = (o: object = {}): MarketingMove => ({ kind: "release",
  by: "Layla", date: D3, level: 1, ...o }) as MarketingMove;
const run = (e: Entry, status: string, move: unknown, f: object = {},
  patch: object = {}) => marketingApplyMove(
  envelope(e, { status, ...patch }), asReleaser(e, move as MarketingMove),
  facts(e, f));
const code = (r: ReturnType<typeof run>) => (r.ok ? "ok" : r.code);
const sOff = (e: Entry, date = D1) => ({ signOff: { by: signer(e), date } });
const rec = (over: object = {}) => recordOf(
  coveringKind(unlessStanding()), { id: "calendar-1", client: "test-client",
    ...over }) as never;

describe("invalid moves", () => {
  const e = reviewed();
  const rv = e.reviewers[0]!;
  it.each([
    ["an empty client name", { kind: "client-approve", name: "",
      role: "R", date: D1, proof: "P" }],
    ["an empty role", { kind: "client-approve", name: "N", role: "",
      date: D1, proof: "P" }],
    ["an empty proof", { kind: "client-approve", name: "N", role: "R",
      date: D1, proof: "" }],
    ["a verdict that is none of the three", { kind: "review", by: rv,
      verdict: "yes", date: D1 }],
    ["an empty note", { kind: "review", by: rv, verdict: "agree",
      date: D1, note: "" }],
    ["level 5", { kind: "release", by: "L", date: D1, level: 5 }],
    ["an empty releasing person", { kind: "release", by: "", date: D1,
      level: 1 }],
    ["an unknown key", { kind: "submit", by: e.producer, extra: 1 }],
    ["no actor", { kind: "sign-off", date: D1 }],
    ["an actor that is not an agent", { kind: "sign-off", by: "nobody",
      date: D1 }],
    ["a date that is not a date", { kind: "sign-off", by: signer(e),
      date: "2026-13-45" }],
    ["a date in words", { kind: "return", by: signer(e),
      date: "6 Dec 2026" }],
    ["a carried approval with no proof", { kind: "release", by: "L",
      date: D1, level: 1, clientApproval: { name: "N", role: "R",
        date: D1 } }],
    ["a move that is not an object", "sign-off"],
    ["null", null],
  ])("refuses %s", (_n, move) => {
    expect(code(run(e, "in-review", move))).toBe("invalid-move");
  });
  it("a malformed date is invalid, not in the future", () => {
    const m = { kind: "sign-off", by: signer(e), date: "9999-99-99" };
    expect(code(run(e, "in-review", m))).toBe("invalid-move");
    expect(code(run(e, "in-review", { ...m, date: "2999-01-01" })))
      .toBe("date-in-future");
  });
  it("refuses facts with a malformed today", () => {
    const m = { kind: "submit", by: e.producer };
    expect(code(run(e, "draft", m, { today: "soon" })))
      .toBe("invalid-move");
  });
});

describe("dates against every earlier step", () => {
  const e = withApprover();
  const f = { major: true };
  const review = { by: e.reviewers[0], verdict: "agree", date: D2,
    scores: marks(e.id) };
  it("a sign-off is not before a review", () => {
    const m = { kind: "sign-off", by: signer(e), date: D1 };
    const keep = { requiredReviewers: [] };
    expect(code(run(e, "in-review", m, keep, { reviews: [review] })))
      .toBe("date-too-early");
    expect(code(run(e, "in-review", { ...m, date: D2 }, keep,
      { reviews: [review] }))).toBe("ok");
  });
  it("a review is not before another review", () => {
    // an artifact with two reviewers: with one the rule has no case
    const both = entries.find((x) => x.reviewers.length > 1)!;
    const [one, two] = both.reviewers;
    const first = { by: one!, verdict: "agree" as const, date: D2 };
    const m = { kind: "review", by: two!, verdict: "agree", date: D1,
      scores: marks(both.id) };
    expect(code(run(both, "in-review", m, {}, { reviews: [first] })))
      .toBe("date-too-early");
  });
  it("an approval is not before the sign-off", () => {
    const m = { kind: "approve", by: approver(e), date: D0 };
    expect(code(run(e, "signed-off", m, f, sOff(e)))).toBe("date-too-early");
  });
  it("a client approval is not before the approval or sign-off", () => {
    const m = { kind: "client-approve", ...ca, date: D1 };
    const have = { ...sOff(e, D0),
      approval: { by: approver(e), date: D2 } };
    expect(code(run(e, "signed-off", m, f, have))).toBe("date-too-early");
    const c = clientOwned();
    expect(code(run(c, "signed-off", { ...m, date: D0 }, {}, sOff(c))))
      .toBe("date-too-early");
  });
  it("a release is not before the approval, nor the client approval", () => {
    const c = clientOwned();
    const have = { ...sOff(c), clientApproval: { ...ca, date: D2 } };
    expect(code(run(c, "signed-off", rel({ date: D1 }), {}, have)))
      .toBe("date-too-early");
    const a = withApprover();
    const ap = { ...sOff(a, D0), approval: { by: approver(a), date: D2 } };
    expect(code(run(a, "signed-off", rel({ date: D1 }), f, ap)))
      .not.toBe("ok");
  });
  it("a release is not before the client approval it carries", () => {
    const n = entries.find((x) => x.signOff === null
      && approvalOf(x.id) === "always")!;
    const ok = { reviews: judged(n.id, n.producer) };
    expect(code(run(n, "draft", rel({ date: D1,
      clientApproval: { ...ca, date: D2 } }), {}, ok)))
      .toBe("date-too-early");
    expect(code(run(n, "draft", rel({ date: D2,
      clientApproval: { ...ca, date: D2 } }), {}, ok))).toBe("ok");
  });
});

describe("a client's release is made by a person", () => {
  it("refuses an agent id", () => {
    const e = clientReleased();
    const r = run(e, "signed-off", rel({ by: "account-manager" }), {},
      { ...sOff(e), clientApproval: ownApproval });
    expect(code(r)).toBe("not-a-person");
  });
  it("accepts a person's name", () => {
    const e = clientReleased();
    expect(code(run(e, "signed-off", rel(), {},
      { ...sOff(e), clientApproval: ownApproval }))).toBe("ok");
  });
  it("4qp: a human is refused where an agent seat releases", () => {
    const e = plain();
    expect(code(run(e, "signed-off", rel({ by: "Layla" }), {}, sOff(e))))
      .toBe("ok");
    expect(code(marketingApplyMove(envelope(e, { status: "signed-off",
      ...sOff(e) }), rel({ by: "Layla" }) as MarketingMove, facts(e))))
      .toBe("wrong-actor");
  });
});

describe("required reviewers", () => {
  const e = reviewed();
  const m = { kind: "sign-off", by: signer(e), date: D1 };
  it("every catalogue reviewer when the facts omit them", () => {
    const { requiredReviewers: _x, ...bare } = facts(e);
    const env = envelope(e, { status: "in-review" });
    const r = marketingApplyMove(env, m as MarketingMove, bare);
    expect(r.ok ? "ok" : r.code).toBe("reviews-missing");
  });
  it("a subset of the catalogue's when given", () => {
    const rv = [{ by: e.reviewers[0], verdict: "agree", date: D0 }];
    expect(code(run(e, "in-review", m,
      { requiredReviewers: [e.reviewers[0]] }, { reviews: rv })))
      .toBe("ok");
    expect(code(run(e, "in-review", m, { requiredReviewers: [] })))
      .toBe("ok");
  });
  it("a stranger in the list is invalid", () => {
    expect(code(run(e, "in-review", m,
      { requiredReviewers: ["web-developer", signer(e)] })))
      .toBe("invalid-move");
  });
});

describe("naming a standing release", () => {
  const e = unlessStanding();
  const go = (f: object, move = rel({ standingRelease: "calendar-1",
    level: 2 })) =>
    code(run(e, "signed-off", move,
      { waivedBy: [coveringKind(e)], ...f }, sOff(e)));
  it("drops the client approval only with a fitting record", () => {
    expect(go({ standingRelease: rec() })).toBe("ok");
  });
  it.each([
    ["no record", {}],
    ["another record", { standingRelease: rec({ id: "Other" }) }],
    ["another client's", { standingRelease: rec({ client: "X" }) }],
    ["an ended one", { standingRelease: rec({ status: "ended" }) }],
    ["a revoked one", { standingRelease: rec({ status: "revoked" }) }],
    ["one not started", { standingRelease: rec({ start: "2026-12-21",
      end: "2027-01-21" }) }],
    ["one that has ended", { standingRelease: rec({ start: "2026-01-01",
      end: "2026-12-19" }) }],
    ["one of a kind the producer does not hold",
      { standingRelease: rec({ kind: "reply-rules" }) }],
  ])("refuses %s", (_n, f) => {
    expect(go(f)).toBe("standing-release-invalid");
  });
  it("refuses a record above the release's level", () => {
    const m = rel({ standingRelease: "calendar-1", level: 1 });
    expect(go({ standingRelease: rec({ level: 2 }) }, m))
      .toBe("standing-release-invalid");
  });
  it("covers only where the producer's cell is standing", () => {
    const m = rel({ standingRelease: "calendar-1", level: 1 });
    expect(go({ standingRelease: rec({ level: 1 }) }, m))
      .toBe("standing-release-invalid");
  });
  it("a level-2 record is fine at a level-2 release", () => {
    expect(go({ standingRelease: rec({ level: 2 }) })).toBe("ok");
  });
  it("without a name the client approval is still needed", () => {
    expect(go({ standingRelease: rec() }, rel()))
      .toBe("client-approval-missing");
  });
});

describe("a kind of document that is never released", () => {
  it("is refused whatever its state", () => {
    const e = unreleasable();
    expect(code(run(e, "signed-off", rel(), {}, sOff(e))))
      .toBe("not-releasable");
    const u = usedAsIs();
    expect(code(run(u, "draft", rel()))).toBe("not-releasable");
  });
  it("a releasable one of the same shape is not refused", () => {
    const e = plain();
    expect(code(run(e, "signed-off", rel(), {}, sOff(e)))).toBe("ok");
  });
});

describe("a no-signer document is released once", () => {
  it.each(["released", "superseded"])("not again when %s", (status) => {
    expect(code(run(noSigner(), status, rel()))).toBe("wrong-status");
  });
});

describe("marketingFactsAgree", () => {
  it("is false for an approval with major false", () => {
    const e = withApprover();
    const env = envelope(e, { status: "signed-off", ...sOff(e),
      approval: { by: approver(e), date: D1 } });
    expect(marketingFactsAgree(env, { major: false })).toBe(false);
    expect(marketingFactsAgree(env, { major: true })).toBe(true);
    expect(marketingFactsAgree(envelope(e), { major: false })).toBe(true);
  });
});
