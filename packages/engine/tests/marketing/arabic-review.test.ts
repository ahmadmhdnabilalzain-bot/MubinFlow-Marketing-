import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { MARKETING_ARABIC_REVIEWER } from "@payroll/contract";
import { marketingApplyMove } from "../../src/marketing/status";
import type { MarketingMove } from "../../src/marketing/status";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import { DAY0, TODAY, entries, envelope, facts, signer } from "./helpers";
import type { Entry } from "./helpers";
import { docOf, facts as nextFacts } from "./e4-kit";
import { marks } from "./marks";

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
  date: TODAY, scores: marks(e.id) });

describe("Arabic in a document whose row omits the editor asks nothing",
  () => {
    it("there are documents whose row does not list the editor", () => {
      expect(without.length).toBeGreaterThan(10);
    });
    it.each(without.map((e) => [e.id]))("%s", (id) => {
      const e = entries.find((x) => x.id === id)!;
      const rows = [...e.reviewers] as string[];
      const arabic = { carriesArabic: true };
      for (const over of [{}, arabic]) {
        expect(code(run(e, inReview(e), review(ED), over)))
          .toBe("not-reviewer");
        expect(code(run(e, inReview(e, rows), signOff(e), over)))
          .toBe("ok");
      }
    });
    it("a client brief with Arabic: submit, row reviews, sign-off", () => {
      const e = entries.find((x) => x.id === "client-brief")!;
      const arabic = { carriesArabic: true };
      const rows = [...e.reviewers] as string[];
      let env = envelope(e);
      const go = (m: object) => {
        const r = run(e, env, m, arabic);
        expect(code(r)).toBe("ok");
        if (r.ok) env = r.envelope;
      };
      go({ kind: "submit", by: e.producer });
      for (const by of rows) go(review(by));
      go(signOff(e));
      expect(env.status).toBe("signed-off");
      expect(env.reviews.map((x) => x.by)).not.toContain(ED);
    });
  });

describe("a document whose row lists the editor, with and without Arabic",
  () => {
    const e = entries.find((x) => x.id === "copy-deliverable")!;
    const rows = [...e.reviewers].filter((r) => r !== ED) as string[];
    const arabic = { carriesArabic: true };
    it("the row lists the editor", () => {
      expect(e.reviewers as readonly string[]).toContain(ED);
      expect(e.producer).not.toBe(ED);
    });
    it("with Arabic it still needs the editor to sign off", () => {
      expect(code(run(e, inReview(e, rows), signOff(e), arabic)))
        .toBe("reviews-missing");
      expect(code(run(e, inReview(e, [...rows, ED]), signOff(e), arabic)))
        .toBe("ok");
    });
    it("without Arabic it asks nothing of the editor", () => {
      expect(code(run(e, inReview(e, rows), signOff(e)))).toBe("ok");
      const d = docOf(e.id, { status: "in-review", reviewedBy: rows as never });
      const r = marketingNextSteps([d], nextFacts());
      const own = r.ok ? r.steps.filter((s) => s.artifact === e.id) : [];
      expect(own.some((s) => s.kind === "review")).toBe(false);
      expect(own.map((s) => s.kind)).toContain("sign-off");
    });
    it("a document of any row never asks the editor without Arabic", () => {
      for (const x of entries.filter((y) => y.inProduct
        && y.signOff !== null && y.producer !== ED)) {
        const rs = [...x.reviewers].filter((r) => r !== ED) as string[];
        expect(code(run(x, inReview(x, rs), signOff(x)))).toBe("ok");
      }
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

describe("a listed document with Arabic never signs off unreviewed", () => {
  it("property over random sequences of moves", () => {
    const pool = entries.filter((x) => x.inProduct && x.signOff !== null
      && x.producer !== ED
      && (x.reviewers as readonly string[]).includes(ED)).slice(0, 12);
    const movesFor = (e: Entry) => [
      { kind: "submit", by: e.producer }, ...e.reviewers.map((by) =>
        review(by)), review(ED), signOff(e),
      { kind: "return", by: signer(e), date: TODAY }];
    let signed = 0;
    fc.assert(fc.property(fc.constantFrom(...pool), fc.array(fc.nat(),
      { maxLength: 30 }), (e, picks) => {
      let env = envelope(e);
      const ms = movesFor(e);
      for (const p of picks) {
        const r = run(e, env, ms[p % ms.length]!, { carriesArabic: true });
        if (!r.ok) continue;
        env = r.envelope;
        if (env.status === "signed-off") {
          signed += 1;
          expect(env.reviews.map((x) => x.by)).toContain(ED);
        }
      }
    }), { numRuns: 600 });
    expect(signed).toBeGreaterThan(0);
  });
});

describe("the list asks for the editor's review", () => {
  const e = entries.find((x) => x.inProduct && x.signOff !== null
    && x.producer !== ED
    && (x.reviewers as readonly string[]).includes(ED)
    && x.reviewers.length > 1)!;
  const ask = (doc: object, over: object = {}) => marketingNextSteps([doc as
    never], nextFacts(over as never));
  const kinds = (r: ReturnType<typeof ask>) => r.ok ? r.steps.filter((s) =>
    s.artifact === e.id).map((s) => `${s.kind}:${s.by}`) : [];
  const rows = [...e.reviewers].filter((r) => r !== ED) as never[];
  it("without Arabic, only the row's other reviewers", () => {
    expect(kinds(ask(docOf(e.id, { status: "in-review" }))))
      .toEqual(rows.map((r) => `review:${r}`));
  });
  it("with Arabic, the editor too, and sign-off waits for them", () => {
    const doc = docOf(e.id, { status: "in-review", carriesArabic: true });
    expect(kinds(ask(doc))).toEqual(e.reviewers.map((r) => `review:${r}`));
    const done = { ...doc, reviewedBy: rows };
    expect(kinds(ask(done))).toEqual([`review:${ED}`]);
    expect(kinds(ask({ ...doc, reviewedBy: [...rows, ED] })))
      .toEqual([`sign-off:${signer(e)}`]);
  });
  it("the facts' list is per document", () => {
    const one = [rows[0]] as never[];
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
