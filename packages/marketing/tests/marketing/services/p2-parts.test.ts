// A document longer than one answer is read through its parts: the
// outline, then the points, the answers and the sections they name, each
// paged; no answer is longer than the bound; a decision on a document
// the seat has not read is refused.
import { change, changed } from "../change-parts";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { MARKETING_ANSWER_CHARS } from "@payroll/contract";
import { marketingPages } from "../../../src/marketing/services/toolhost-pages";
import { marketingReadAnswer }
  from "../../../src/marketing/services/toolhost-reading";
import {
  marketingBounded, marketingNewReads, marketingPageAnswer,
} from "../../../src/marketing/services/toolhost";
import {
  CLIENT, PERIOD, m2aRig, runFor, said, storeDoc,
} from "./m2a-kit";

const ART = "website-concept";
const WHO = ["marketing-strategist"];
const POINTS = 299;
const REF = { artifact: ART, version: 1 };
type Out = { ok: boolean; message?: string; output?: any };
const ASK = (a: unknown) => a as Out;
const size = (a: unknown) => JSON.stringify(a).length;

const words = (n: number, k: string) => `${k} `.repeat(n).slice(0, 280);
const point = (by: string, i: number, section: string) => ({
  id: `${by.slice(0, 3)}-${i}`, by, version: 1, kind: "blocking" as const,
  ground: "fact" as const, section, ...change(words(60, `p${i}`)),
  rule: "a checklist line", state: "open" as const });

/** A concept in review: one review of 30 points (the most a
 * review holds) and a ledger of 299 points (its cap less the signer's),
 * enough to pass 120,000 characters with one reviewer. */
async function bigDoc() {
  const r = await m2aRig();
  const ledger = WHO.flatMap((w) => Array.from({ length: POINTS },
    (_, i) => point(w, i, i % 2 === 0 ? "theIdea" : "business")));
  const reviews = WHO.map((by) => ({ by, verdict: "change", date: "2026-12-06",
    note: `Position of ${by}.`, touches: ["theIdea"],
    points: ledger.filter((p) => p.by === by).slice(0, 30)
      .map(({ by: _b, version: _v,
      state: _s, ...p }) => p) }));
  await storeDoc(r, ART, 1, "in-review", { reviews, ledger });
  return r;
}
const read = async (r: Awaited<ReturnType<typeof bigDoc>>, input: object) =>
  ASK(await (await runFor(r, "managing-director", "sign-off", ART, 1))
    .host.call("artifact_read", { client: CLIENT, artifact: ART, ...input }));

describe("a long document is read in parts", () => {
  it("is over 120,000 characters, and is read whole by a signer",
    async () => {
      const r = await bigDoc();
      const { host } = await runFor(r, "managing-director", "sign-off",
        ART, 1);
      const call = async (input: object) => {
        const a = ASK(await host.call("artifact_read",
          { client: CLIENT, artifact: ART, ...input }));
        expect(size(a)).toBeLessThanOrEqual(MARKETING_ANSWER_CHARS);
        return a;
      };
      const decide = async () => ASK(await host.call("signoff_decide", {
        client: CLIENT, ref: REF, kind: "sign-off", decision: "return",
        openItems: changed([{ item: "Answer the points",
          owner: "creative-director" }])
      }));
      expect(said(await decide())).toMatch(/^not-read: .*outline/);
      const top = await call({});
      expect(top.output.whole).toBe(false);
      expect(top.output.facts.openBlocking).toBe(POINTS);
      expect(top.output.facts.reviews).toHaveLength(WHO.length);
      expect(top.output.outline.sections.length).toBeGreaterThan(5);
      let total = 0;
      for (const part of [{ kind: "reviews" }, { kind: "ledger" }]) {
        let page = 1;
        for (;;) {
          const a = await call({ part, cursor: page });
          expect(a.ok).toBe(true);
          total += a.output.text.length;
          if (a.output.remaining === 0) break;
          page += 1;
        }
      }
      expect(total).toBeGreaterThan(120_000);
      expect(said(await decide()))
        .toMatch(/section `theIdea`|section `business`/);
      const sec = await call({ part: { kind: "sections",
        names: ["theIdea", "business"] } });
      expect(sec.output.remaining).toBe(0);
      expect(said(await decide())).toBe("");
    }, 120_000);

  it("pages the ledger with open points first, and says how many remain",
    async () => {
      const r = await bigDoc();
      const a = await read(r, { part: { kind: "ledger" } });
      expect(a.output.pages).toBeGreaterThan(2);
      expect(a.output.remaining).toBe(a.output.pages - 1);
      expect(a.output.text.startsWith("[{")).toBe(true);
      const past = await read(r, { part: { kind: "ledger" },
        cursor: a.output.pages + 1 });
      expect(said(past)).toMatch(/not more/);
    }, 60_000);

  it("refuses a reviewer who names a section it has not read",
    async () => {
      const r = await bigDoc();
      const x = await runFor(r, "marketing-strategist", "review", ART, 1);
      const a = ASK(await x.host.call("review_record", { client: CLIENT,
        ref: REF, closes: [] }));
      expect(said(a)).toMatch(/^not-read/);
    }, 60_000);

  it("gives a short document whole, and asks nothing more of a seat",
    async () => {
      const r = await m2aRig();
      await storeDoc(r, ART, 1, "in-review", { reviews: [] });
      const a = await read(r, {});
      expect(a.output.whole).toBe(true);
      expect(a.output.body).toBeDefined();
    }, 60_000);
});

describe("nothing over the bound is ever returned", () => {
  it("pages any text into pages that fit, and lose nothing", () => {
    fc.assert(fc.property(fc.string({ unit: "binary", maxLength: 6000 }),
      fc.integer({ min: 900, max: 3000 }), (t, bound) => {
        const pages = marketingPages(t, bound);
        expect(pages.join("")).toBe(t);
        for (const p of pages) {
          expect(JSON.stringify({ text: p }).length).toBeLessThan(bound);
        }
      }), { numRuns: 200 });
  });
  it("answers any generated document within the bound, every part",
    () => {
      const word = fc.string({ unit: "binary", maxLength: 400 });
      const doc = fc.record({ a: word, b: fc.array(word, { maxLength: 30 }),
        c: word }).chain((body) => fc.record({
        n: fc.integer({ min: 0, max: 40 }) }).map((x) => ({ body, ...x })));
      fc.assert(fc.property(doc, fc.integer({ min: 900, max: 3000 }),
        ({ body, n }, bound) => {
          const ledger = Array.from({ length: n }, (_, i) => point(
            "operations-manager", i, "a"));
          const d = { client: CLIENT, body, envelope: { artifact: ART,
            version: 1, status: "in-review", author: "account-manager",
            date: "2026-12-06", reviews: [], openItems: [], handOff: [],
            builtFrom: [], ledger } } as never;
          const env = { opts: { answerChars: bound },
            reads: marketingNewReads() } as never;
          const parts = [{ kind: "ledger" }, { kind: "reviews" },
            { kind: "handOff" }, { kind: "answers" }, { kind: "openItems" },
            { kind: "sections", names: ["a", "b", "c"] }];
          for (const part of [undefined, ...parts]) {
            let page = 1;
            for (;;) {
              const a = marketingReadAnswer(env, d, { client: CLIENT,
                artifact: ART, ...(part ? { part, cursor: page } : {}) } as
                never) as Out;
              expect(a.ok).toBe(true);
              expect(size(a.output)).toBeLessThanOrEqual(bound);
              if (!a.output.remaining) break;
              page += 1;
            }
          }
        }), { numRuns: 60 });
    });
});

describe("any other tool's long answer is paged too", () => {
  it("keeps the rest for the run and gives it by cursor", () => {
    const reads = marketingNewReads();
    const env = { opts: { answerChars: 1200 }, reads } as never;
    const long = { ok: true, output: { rows: Array.from({ length: 200 },
      (_, i) => `row ${i} of a long answer`) } } as never;
    const a = marketingBounded(env, long, "intake_read|{}", undefined) as
      Out;
    expect(size(a)).toBeLessThanOrEqual(1200);
    expect(a.output.pages).toBeGreaterThan(2);
    const again = marketingPageAnswer(env, reads.cache.get(
      "intake_read|{}") as string, 2) as Out;
    expect(again.output.page).toBe(2);
    const refused = marketingBounded(env, { ok: false, code: "refused",
      message: "x".repeat(5000) } as never, "k", undefined) as Out;
    expect(size(refused)).toBeLessThanOrEqual(1200);
  });
});
