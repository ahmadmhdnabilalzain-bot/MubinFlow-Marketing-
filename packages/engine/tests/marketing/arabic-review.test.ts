import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { MARKETING_ARABIC_REVIEWER } from "@payroll/contract";
import { marketingApplyMove } from "../../src/marketing/status";
import type { MarketingMove } from "../../src/marketing/status";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import { DAY0, TODAY, entries, envelope, facts, signer } from "./helpers";
import type { Entry } from "./helpers";
import { docOf, facts as nextFacts } from "./e4-kit";

const ED = MARKETING_ARABIC_REVIEWER;
const without = entries.filter((e) => e.inProduct && e.signOff !== null
  && !(e.reviewers as readonly string[]).includes(ED)
  && e.producer !== ED);
const authoredByEditor = entries.find((e) => e.producer === ED
  && e.signOff !== null)!;
const move = (m: object) => m as MarketingMove;
const inReview = (e: Entry, reviews: string[] = []) => envelope(e, {
  status: "in-review", reviews: reviews.map((by) => ({ by,
    verdict: "agree", date: DAY0 })) });
const run = (e: Entry, env: ReturnType<typeof envelope>, m: object,
  over: object = {}) => marketingApplyMove(env, move(m),
  { ...facts(e), ...over });
const code = (r: { ok: boolean; code?: string }) => r.ok ? "ok" : r.code;
const review = (by: string) => ({ kind: "review", by, verdict: "agree",
  date: TODAY });
const signOff = (e: Entry) => ({ kind: "sign-off", by: signer(e),
  date: TODAY });

describe("the Arabic editor is a required reviewer of a document with Arabic",
  () => {
    it("there are documents whose row does not list the editor", () => {
      expect(without.length).toBeGreaterThan(10);
    });
    it.each(without.map((e) => [e.id]))("%s", (id) => {
      const e = entries.find((x) => x.id === id)!;
      const rows = [...e.reviewers] as string[];
      // without Arabic: the editor does not review, and is not asked
      expect(code(run(e, inReview(e), review(ED)))).toBe("not-reviewer");
      expect(code(run(e, inReview(e, rows), signOff(e)))).toBe("ok");
      // with Arabic: the editor's review is accepted, and is asked for
      const asked = { carriesArabic: true };
      expect(code(run(e, inReview(e), review(ED), asked))).toBe("ok");
      expect(code(run(e, inReview(e, rows), signOff(e), asked)))
        .toBe("reviews-missing");
      expect(code(run(e, inReview(e, [...rows, ED]), signOff(e), asked)))
        .toBe("ok");
    });
    it("with Arabic, a row reviewer still has to review too", () => {
      const e = without.find((x) => x.reviewers.length > 0)!;
      expect(code(run(e, inReview(e, [ED]), signOff(e),
        { carriesArabic: true }))).toBe("reviews-missing");
    });
    it("the editor cannot review twice", () => {
      const e = without[0]!;
      expect(code(run(e, inReview(e, [ED]), review(ED),
        { carriesArabic: true }))).toBe("already-reviewed");
    });
    it("a document whose row lists the editor is unchanged", () => {
      const e = entries.find((x) => (x.reviewers as readonly string[])
        .includes(ED) && x.signOff !== null && x.producer !== ED);
      if (!e) return;
      expect(code(run(e, inReview(e), review(ED)))).toBe("ok");
    });
  });

describe("what the editor wrote needs no review of its Arabic by it", () => {
  const e = authoredByEditor;
  const rows = [...e.reviewers].filter((r) => r !== ED) as string[];
  it("there is a document the editor writes", () => {
    expect(e).toBeDefined();
  });
  it("with Arabic, it is submitted and signed off without the editor",
    () => {
      const asked = { carriesArabic: true };
      expect(code(run(e, envelope(e), { kind: "submit", by: ED }, asked)))
        .toBe("ok");
      expect(code(run(e, inReview(e, rows), signOff(e), asked)))
        .toBe("ok");
    });
  it("the editor still does not review it", () => {
    expect(code(run(e, inReview(e), review(ED), { carriesArabic: true })))
      .toBe("arabic-editor-is-author");
  });
  it("its next steps never ask the editor, and reach the signer", () => {
    const d = { artifact: e.id, version: 1, status: "in-review" as const,
      clientApproved: false, carriesArabic: true, reviewedBy: rows };
    const r = marketingNextSteps([d as never], nextFacts());
    const own = r.ok ? r.steps.filter((s) => s.artifact === e.id) : [];
    expect(own.some((s) => s.kind === "review" && s.by === ED)).toBe(false);
    expect(own.map((s) => s.kind)).toContain("sign-off");
  });
  it("without Arabic, nothing changes", () => {
    expect(code(run(e, envelope(e), { kind: "submit", by: ED }))).toBe("ok");
  });
});

describe("the facts say per document", () => {
  const e = without[0]!;
  it("carriesArabic must be a boolean", () => {
    expect(code(run(e, inReview(e), review(ED), { carriesArabic: "yes" })))
      .toBe("invalid-move");
  });
  it("requiredReviewers still names only the row's own reviewers", () => {
    expect(code(run(e, inReview(e), signOff(e),
      { requiredReviewers: [ED] }))).toBe("invalid-move");
  });
});

describe("a document with Arabic never reaches signed-off unreviewed", () => {
  it("property over random sequences of moves", () => {
    const pool = without.slice(0, 12);
    const movesFor = (e: Entry) => [
      { kind: "submit", by: e.producer }, ...e.reviewers.map((by) =>
        review(by)), review(ED), signOff(e),
      { kind: "return", by: signer(e), date: TODAY }];
    fc.assert(fc.property(fc.constantFrom(...pool), fc.array(fc.nat(),
      { maxLength: 30 }), (e, picks) => {
      let env = envelope(e);
      const ms = movesFor(e);
      for (const p of picks) {
        const r = run(e, env, ms[p % ms.length]!, { carriesArabic: true });
        if (!r.ok) continue;
        env = r.envelope;
        if (env.status === "signed-off") {
          expect(env.reviews.map((x) => x.by)).toContain(ED);
        }
      }
    }), { numRuns: 600 });
  });
});

describe("the list asks for the editor's review", () => {
  const e = without.find((x) => x.reviewers.length > 0)!;
  const ask = (doc: object, over: object = {}) => marketingNextSteps([doc as
    never], nextFacts(over as never));
  const kinds = (r: ReturnType<typeof ask>) => r.ok ? r.steps.filter((s) =>
    s.artifact === e.id).map((s) => `${s.kind}:${s.by}`) : [];
  const rows = [...e.reviewers] as never[];
  it("without Arabic, only the row's reviewers", () => {
    expect(kinds(ask(docOf(e.id, { status: "in-review" }))))
      .toEqual(rows.map((r) => `review:${r}`));
  });
  it("with Arabic, the editor too, and sign-off waits for them", () => {
    const doc = docOf(e.id, { status: "in-review", carriesArabic: true });
    expect(kinds(ask(doc))).toEqual([...rows.map((r) => `review:${r}`),
      `review:${ED}`]);
    const done = { ...doc, reviewedBy: rows };
    expect(kinds(ask(done))).toEqual([`review:${ED}`]);
    expect(kinds(ask({ ...doc, reviewedBy: [...rows, ED] })))
      .toEqual([`sign-off:${signer(e)}`]);
  });
  it("the facts' list is per document", () => {
    const one = [e.reviewers[0]] as never[];
    const doc = docOf(e.id, { status: "in-review", requiredReviewers: one });
    expect(kinds(ask(doc))).toEqual([`review:${one[0]}`]);
    const other = docOf(e.id, { status: "in-review" });
    expect(kinds(ask(other, { requiredReviewers: one })))
      .toEqual([`review:${one[0]}`]);
    expect(kinds(ask(doc, { requiredReviewers: [] })))
      .toEqual([`review:${one[0]}`]);
  });
  it("a document the editor wrote is not blocked, and not reviewed",
    () => {
      for (const status of ["draft", "in-review", "changes-requested"]) {
        const r = ask(docOf(authoredByEditor.id, { status: status as never,
          carriesArabic: true }));
        const own = r.ok ? r.steps.filter((s) => s.artifact
          === authoredByEditor.id) : [];
        expect(own.length).toBeGreaterThan(0);
        expect(own.some((s) => s.kind === "review" && s.by === ED))
          .toBe(false);
      }
    });
  it("the same document without Arabic moves as before", () => {
    const r = ask(docOf(authoredByEditor.id, { status: "draft" }));
    expect(r.ok && r.steps.some((s) => s.artifact === authoredByEditor.id))
      .toBe(true);
  });
});
