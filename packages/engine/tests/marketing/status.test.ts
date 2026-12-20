import { describe, expect, it } from "vitest";
import { marketingApplyMove } from "../../src/marketing/status";
import type { MarketingMove } from "../../src/marketing/status";
import {
  agent, approvalOf, approver, clientOwned, DAY0, entries, envelope, facts,
  coveringKind, noSigner, otherThan, plain, reviewed, signer, unlessStanding,
  releaserOf, withApprover,
} from "./helpers";
import type { Entry } from "./helpers";
import { recordOf } from "./outward-kit";

const D1 = "2026-12-02";
const D2 = "2026-12-03";
const rel = (o: object = {}): MarketingMove => ({
  kind: "release", by: "Layla", date: D2, level: 1, ...o,
} as MarketingMove);
const sub = (e: Entry): MarketingMove =>
  ({ kind: "submit", by: agent(e.producer) });
const sign = (e: Entry, date = D1): MarketingMove =>
  ({ kind: "sign-off", by: signer(e), date });
/** A release by the default person goes to the document's own
 * releaser (4qp): the seat of an agent row, else the person. */
const own = (e: Entry, m: unknown) => {
  const k = m as { kind?: string; by?: string };
  return k.kind === "release" && k.by === "Layla"
    ? { ...k, by: releaserOf(e) } : m;
};
const run = (e: Entry, status: string, move: MarketingMove, f = {},
  patch: object = {}) => marketingApplyMove(
  envelope(e, { status, ...patch }), own(e, move) as MarketingMove,
  facts(e, f));
const code = (r: ReturnType<typeof run>) => (r.ok ? "ok" : r.code);
const standingRec = (over: object = {}) => recordOf(
  coveringKind(unlessStanding()), { id: "calendar-1", client: "test-client",
    ...over }) as never;
const signed = { signOff: { by: "x", date: D1 } };
const sOff = (e: Entry) => ({ signOff: { by: signer(e), date: D1 } });

describe("submit", () => {
  it("passes from draft and from changes-requested", () => {
    const e = plain();
    for (const s of ["draft", "changes-requested"]) {
      const r = run(e, s, sub(e));
      expect(r.ok && r.envelope.status).toBe("in-review");
    }
  });
  it("clears the reviews recorded before a return", () => {
    const e = reviewed();
    const rv = [{ by: e.reviewers[0], verdict: "agree", date: D1 }];
    const r = run(e, "changes-requested", sub(e), {}, { reviews: rv });
    expect(r.ok && r.envelope.reviews).toEqual([]);
  });
  it("refuses another agent, a wrong status, no signer", () => {
    const e = plain();
    const who = otherThan(e.producer);
    expect(code(run(e, "draft", { kind: "submit", by: who })))
      .toBe("wrong-actor");
    expect(code(run(e, "in-review", sub(e)))).toBe("wrong-status");
    const n = noSigner();
    expect(code(run(n, "draft", sub(n)))).toBe("no-signer");
  });
});

describe("review", () => {
  const e = reviewed();
  const move = (by: string = e.reviewers[0]!): MarketingMove =>
    ({ kind: "review", by: agent(by), verdict: "agree", date: D1 });
  it("records a review by a catalogue reviewer", () => {
    const r = run(e, "in-review", move());
    expect(r.ok && r.envelope.reviews).toHaveLength(1);
  });
  it("keeps the optional note", () => {
    const noted = { ...move(), note: "Fine" } as MarketingMove;
    const r = run(e, "in-review", noted);
    expect(r.ok && r.envelope.reviews[0]?.note).toBe("Fine");
  });
  it("refuses a stranger, a second review, a wrong status", () => {
    const who = otherThan(...e.reviewers);
    expect(code(run(e, "in-review", move(who)))).toBe("not-reviewer");
    const again = run(e, "in-review", move(), {},
      { reviews: [{ by: e.reviewers[0], verdict: "agree", date: D1 }] });
    expect(code(again)).toBe("already-reviewed");
    expect(code(run(e, "draft", move()))).toBe("wrong-status");
  });
});

describe("sign-off and return", () => {
  const e = reviewed();
  const rv = e.reviewers.map((by) => ({ by, verdict: "agree", date: D1 }));
  it("signs off when every required reviewer has reviewed", () => {
    const r = run(e, "in-review", sign(e), {}, { reviews: rv });
    expect(r.ok && r.envelope.status).toBe("signed-off");
    expect(r.ok && r.envelope.signOff?.by).toBe(signer(e));
  });
  it("refuses a missing review, a stranger, a wrong status", () => {
    expect(code(run(e, "in-review", sign(e)))).toBe("reviews-missing");
    const who = otherThan(signer(e));
    expect(code(run(e, "in-review", { kind: "sign-off", by: who, date: D1 },
      {}, { reviews: rv }))).toBe("wrong-actor");
    expect(code(run(e, "draft", sign(e)))).toBe("wrong-status");
  });
  it("returns the work to changes-requested", () => {
    const r = run(e, "in-review", { kind: "return", by: signer(e),
      date: D1 });
    expect(r.ok && r.envelope.status).toBe("changes-requested");
  });
  it("refuses a return by a stranger or from another status", () => {
    const who = otherThan(signer(e));
    expect(code(run(e, "in-review",
      { kind: "return", by: who, date: D1 }))).toBe("wrong-actor");
    expect(code(run(e, "draft",
      { kind: "return", by: signer(e), date: D1 }))).toBe("wrong-status");
  });
});

describe("approve", () => {
  const e = withApprover();
  const move = (by = approver(e)): MarketingMove =>
    ({ kind: "approve", by, date: D2 });
  const f = { major: true };
  it("records the approval of a major document", () => {
    const r = run(e, "signed-off", move(), f, sOff(e));
    expect(r.ok && r.envelope.approval?.by).toBe(approver(e));
  });
  it("refuses a stranger, a minor document, twice, a wrong status", () => {
    const w = otherThan(approver(e));
    expect(code(run(e, "signed-off", move(w), f, sOff(e))))
      .toBe("wrong-actor");
    expect(code(run(e, "signed-off", move(), {}, sOff(e))))
      .toBe("not-major");
    const twice = { ...sOff(e), approval: { by: approver(e), date: D1 } };
    expect(code(run(e, "signed-off", move(), f, twice)))
      .toBe("already-approved");
    expect(code(run(e, "in-review", move(), f))).toBe("wrong-status");
  });
  it("refuses an artifact with no approver", () => {
    const p = plain();
    expect(code(run(p, "signed-off", { kind: "approve", by: signer(p),
      date: D2 }, { major: true }, sOff(p)))).toBe("no-approver");
  });
});

describe("client-approve", () => {
  const e = clientOwned();
  const move: MarketingMove = { kind: "client-approve", name: "Faisal",
    role: "Owner", date: D2, proof: "Email" };
  it("records the client approval on a signed-off document", () => {
    const r = run(e, "signed-off", move, {}, sOff(e));
    expect(r.ok && r.envelope.clientApproval?.name).toBe("Faisal");
  });
  it("refuses a wrong status and a document with none", () => {
    expect(code(run(e, "in-review", move))).toBe("wrong-status");
    const p = plain();
    expect(code(run(p, "signed-off", move, {}, sOff(p))))
      .toBe("no-client-approval");
  });
  it("needs the approval first when the strategy is major", () => {
    const m = withApprover();
    const f = { major: true };
    expect(code(run(m, "signed-off", move, f, sOff(m))))
      .toBe("approval-missing");
    const have = { ...sOff(m), approval: { by: approver(m), date: D1 } };
    expect(code(run(m, "signed-off", move, f, have))).toBe("ok");
  });
  it("refuses a second client approval", () => {
    const have = { ...sOff(e), clientApproval: { name: "F", role: "R",
      date: D1, proof: "P" } };
    expect(code(run(e, "signed-off", move, {}, have)))
      .toBe("already-client-approved");
  });
});

describe("release", () => {
  it("releases a signed-off document that needs nothing more", () => {
    const e = plain();
    const r = run(e, "signed-off", rel(), {}, sOff(e));
    expect(r.ok && r.envelope.status).toBe("released");
    expect(r.ok && r.envelope.release?.level).toBe(1);
  });
  it("releases a document with no signer from draft", () => {
    const n = entries.find((x) => x.signOff === null && x.id === "proposal"
      && approvalOf(x.id) === "always")!;
    const own = { name: "F", role: "R", date: DAY0, proof: "P" };
    expect(code(run(n, "draft", rel({ clientApproval: own })))).toBe("ok");
  });
  it("refuses a draft that has a signer, and a released one", () => {
    const e = plain();
    expect(code(run(e, "draft", rel()))).toBe("wrong-status");
    expect(code(run(e, "released", rel()))).toBe("wrong-status");
  });
  it("needs the approval of a major document", () => {
    const e = withApprover();
    expect(code(run(e, "signed-off", rel(), { major: true }, sOff(e))))
      .toBe("approval-missing");
    expect(code(run(e, "signed-off", rel(), {}, sOff(e)))).not
      .toBe("approval-missing");
  });
  it("needs the client approval when the lifecycle says always", () => {
    const e = clientOwned();
    expect(code(run(e, "signed-off", rel(), {}, sOff(e))))
      .toBe("client-approval-missing");
    const have = { ...sOff(e), clientApproval: { name: "F", role: "R",
      date: D1, proof: "P" } };
    expect(code(run(e, "signed-off", rel(), {}, have))).toBe("ok");
  });
  it("unless-standing: a standing release name stands in", () => {
    const e = unlessStanding();
    expect(code(run(e, "signed-off", rel(), {}, sOff(e))))
      .toBe("client-approval-missing");
    const f = { standingRelease: standingRec(),
      waivedBy: [coveringKind(e)] };
    const r = run(e, "signed-off",
      rel({ standingRelease: "calendar-1", level: 2 }), f, sOff(e));
    expect(r.ok && r.envelope.release?.standingRelease).toBe("calendar-1");
  });
  it("a level-0 release names no standing release", () => {
    const e = plain();
    const f = { standingRelease: standingRec() };
    expect(code(run(e, "signed-off",
      rel({ level: 0, standingRelease: "calendar-1" }), f, sOff(e))))
      .toBe("standing-at-level-0");
    expect(code(run(e, "signed-off", rel({ level: 0 }), {}, sOff(e))))
      .toBe("ok");
  });
});

describe("release of a document with no signer the client approves", () => {
  const e = entries.find((x) => x.signOff === null
    && approvalOf(x.id) === "always")!;
  const ca = { name: "Faisal", role: "Owner", date: D1, proof: "Email" };
  it("carries the client approval and ends released with both", () => {
    const r = run(e, "draft", rel({ clientApproval: ca }));
    expect(r.ok && r.envelope.status).toBe("released");
    expect(r.ok && r.envelope.clientApproval).toEqual(ca);
    expect(r.ok && r.envelope.release?.by).toBe("Layla");
  });
  it("is refused without the client's name, role, date and proof", () => {
    expect(code(run(e, "draft", rel()))).toBe("client-approval-not-given");
  });
  it("dates the carried approval like any other step", () => {
    const early = { ...ca, date: "2026-11-30" };
    const late = { ...ca, date: "2027-01-01" };
    expect(code(run(e, "draft", rel({ clientApproval: early }))))
      .toBe("date-too-early");
    expect(code(run(e, "draft", rel({ clientApproval: late }))))
      .toBe("date-in-future");
  });
  it("is refused for a document that takes none", () => {
    const p = plain();
    expect(code(run(p, "signed-off", rel({ clientApproval: ca }), {},
      sOff(p)))).toBe("client-approval-unexpected");
    const n = noSigner();
    expect(code(run(n, "draft", rel({ clientApproval: ca }))))
      .toBe("released-by-show");
  });
  it("client-approve stays allowed from signed-off only", () => {
    const move: MarketingMove = { kind: "client-approve", ...ca };
    expect(code(run(e, "draft", move))).toBe("wrong-status");
  });
});

describe("supersede", () => {
  const e = plain();
  it("passes from any status but superseded when a newer is signed", () => {
    for (const s of ["draft", "in-review", "signed-off", "released"]) {
      const r = run(e, s, { kind: "supersede" });
      expect(r.ok && r.envelope.status).toBe("superseded");
    }
  });
  it("refuses a superseded one and a missing newer version", () => {
    expect(code(run(e, "superseded", { kind: "supersede" })))
      .toBe("already-superseded");
    expect(code(run(e, "draft", { kind: "supersede" },
      { newerSignedOff: false }))).toBe("no-newer-version");
  });
});

describe("dates", () => {
  const e = plain();
  it("refuses a date before the envelope", () => {
    const r = run(e, "signed-off", rel({ date: "2026-11-30" }), {},
      sOff(e));
    expect(code(r)).toBe("date-too-early");
  });
  it("refuses a date before an earlier step", () => {
    const have = { signOff: { by: signer(e), date: D2 } };
    expect(code(run(e, "signed-off", rel({ date: D1 }), {}, have)))
      .toBe("date-too-early");
    expect(code(run(e, "signed-off", rel({ date: D2 }), {}, have)))
      .toBe("ok");
  });
  it("refuses a date after today", () => {
    expect(code(run(e, "signed-off", rel({ date: "2027-01-01" }), {},
      sOff(e)))).toBe("date-in-future");
  });
  it("accepts the envelope's own date", () => {
    expect(code(run(e, "in-review", sign(e, DAY0)))).toBe("ok");
  });
});

describe("no other move", () => {
  it("refuses a move that sets a status", () => {
    const e = plain();
    const bad = { kind: "set-status", status: "released" };
    expect(code(run(e, "draft", bad as unknown as MarketingMove)))
      .toBe("unknown-move");
  });
  it("does not change the envelope it was given", () => {
    const e = plain();
    const env = envelope(e, { status: "in-review", ...signed });
    const before = JSON.stringify(env);
    marketingApplyMove(env, sign(e), facts(e));
    expect(JSON.stringify(env)).toBe(before);
  });
});
