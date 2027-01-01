// Phase 2 proof: reviews that converge, scripted. The department heads
// of a paper with several reviewers (the business kit) review one
// document; points are data; a
// reviewer answers for its own earlier points; the maker answers every
// point and note; the signer decides after three returns; reviewers who
// agreed and whose part is untouched are not asked again.
import { change, changed } from "../change-parts";
import { describe, expect, it } from "vitest";
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import { marketingReadView } from "../../../src/marketing";
import {
  marketingStepsOf,
} from "../../../src/marketing/services/orchestrator-steps";
import {
  CLIENT, PERIOD, getDoc, m2aRig, runFor, said, storeDoc, submission,
} from "./m2a-kit";
import { moveOf } from "./talk-kit";
import { talks } from "./talk-share-b-kit";

const ART = "business-kit";
const WHO: string[] = [...MARKETING_ARTIFACTS.find((a) => a.id === ART)!
  .reviewers];
const OF = ["idea", "items", "proofs", "idea"];
const SUM = "idea";
const MAKER = MARKETING_ARTIFACTS.find((a) => a.id === ART)!.producer;
const ASK = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
type Rig = Awaited<ReturnType<typeof m2aRig>>;
const SIGNER = MARKETING_ARTIFACTS.find((a) => a.id === ART)!
  .signOff!;
const ref = (v: number) => ({ artifact: ART, version: v });

const point = (id: string, kind: "blocking" | "note", section: string,
  ground?: string) => ({ id, kind, section,
  ...change(`${id}: what the reviewer found`), rule: "its checklist line",
  ...(ground === undefined ? {} : { ground }) });

async function review(r: Rig, agent: string, v: number, input: object) {
  const x = await runFor(r, agent, "review", ART, v);
  return ASK(await x.host.call("review_record", { client: CLIENT,
    ref: ref(v), note: `Position of ${agent}.`, ...input }));
}
async function decide(r: Rig, v: number, decision: string,
  openItems: unknown[] = [], settled: string[] = []) {
  const x = await runFor(r, SIGNER, "sign-off", ART, v);
  return ASK(await x.host.call("signoff_decide", { client: CLIENT,
    ref: ref(v), kind: "sign-off", decision, openItems: decision === "return"
      ? changed(openItems as { item: string }[]) : openItems,
    ...(settled.length === 0 ? {} : { closes: settled.map((point) =>
      ({ point, how: "fixed", words: "Seen in this version." })) }) }));
}
/** Rewords the first text of a row, so the section reads as changed. */
function retext(row: Record<string, unknown>, v: number) {
  const k = ["what", "leader", "reading", "item"].find(
    (x) => typeof row[x] === "string")!;
  row[k] = `${row[k]} (revised ${v})`;
}
/** The maker's next version: the sections named are changed. */
async function revise(r: Rig, v: number, change: string[],
  answers: string[]) {
  const x = await runFor(r, MAKER, "submit", ART, v);
  const s = submission(ART, v + 1, "for-review", CLIENT, false,
    answers.map((point) => ({ point, done: "Done as asked." })));
  const b = s.document.body as Record<string, any>;
  for (const k of change) {
    if (typeof b[k] === "string") b[k] = `${b[k]} (revised ${v + 1})`;
    else retext(b[k][0], v + 1);
  }
  // Arabic in it, so the Arabic editor is asked of this version too
  b.idea = `${b.idea} دفتر`;
  const a = ASK(await x.host.call("artifact_submit", s));
  if (!a.ok) throw new Error(a.message);
}
const env = async (r: Rig, v: number) => {
  const g = await getDoc(r, ART, v);
  if (!g.ok) throw new Error(g.message);
  return g.record.envelope;
};
async function stepsOf(r: Rig) {
  const v = await marketingReadView(r.ports, r.ports.store, CLIENT, PERIOD);
  if (!v.ok) throw new Error(v.message);
  // the kit is the logo service's, which the rig's client did not buy
  const s = marketingStepsOf({ ...v.view,
    scope: [...v.view.scope, "logo-identity"] }, []);
  if (!s.ok) throw new Error(s.message);
  return s.steps.filter((x) => x.artifact === ART)
    .map((x) => `${x.kind} ${x.by} v${x.version}`).sort();
}
const rig = async () => {
  const r = await m2aRig();
  const from = (submission(ART, 1, "draft").document.envelope as
    { builtFrom: { artifact: string }[] }).builtFrom;
  for (const b of from) {
    if ((await getDoc(r, b.artifact, 1)).ok) continue;
    const by = MARKETING_ARTIFACTS.find((a) => a.id === b.artifact)
      ?.signOff;
    await storeDoc(r, b.artifact, 1, "signed-off",
      { signOff: { by, date: "2026-12-06" } });
  }
  await storeDoc(r, ART, 1, "in-review", { reviews: [] });
  return r;
};

describe("three reviewers, one blocking point and two notes each", () => {
  it("is signed after the second version, notes kept as open items",
    async () => {
      const r = await rig();
      for (const [i, w] of WHO.entries()) {
        const a = await review(r, w, 1, { touches: [OF[i]],
          points: [point(`p${i}-b`, "blocking", OF[i]!, "fact"),
            point(`p${i}-n1`, "note", OF[i]!),
            point(`p${i}-n2`, "note", "proofs")] });
        expect(said(a)).toBe("");
      }
      const one = await env(r, 1);
      expect(one.reviews.every((x) => x.verdict === "change")).toBe(true);
      expect(said(await decide(r, 1, "pass"))).toMatch(/asks for a change/);
      expect((await decide(r, 1, "return",
        [{ item: "Answer the three points", owner: MAKER }])).ok)
        .toBe(true);
      const bare = await revise(r, 1, [SUM], []).catch((e) => e);
      expect(String(bare.message)).toMatch(/^unanswered-points|answer every/);
      // every point and note is answered, taken or not
      await revise(r, 1, [SUM, "items", "proofs"], [...WHO.keys()]
        .flatMap((i) => [`p${i}-b`, `p${i}-n1`, `p${i}-n2`])
        .concat("s1-1"));
      expect(await stepsOf(r)).toEqual(WHO.map((w) =>
        `review ${w} v2`).sort());
      for (const [i, w] of WHO.entries()) {
        expect((await review(r, w, 2, { touches: [OF[i]],
          closes: [{ point: `p${i}-b`, how: "fixed",
            words: "Seen in this version." },
            { point: `p${i}-n1`, how: "not-fixed",
              words: "Seen in this version." },
            { point: `p${i}-n2`, how: "not-fixed",
              words: "Seen in this version." }],
          points: [point(`p${i}-n3`, "note", SUM)] })).ok).toBe(true);
      }
      const two = await env(r, 2);
      expect(two.reviews.every((x) => x.verdict === "agree")).toBe(true);
      const open = (two.ledger ?? []).filter((p) => p.state === "open"
        && p.by !== SIGNER);
      expect(open.length).toBe(9);
      expect(said(await decide(r, 2, "pass"))).toMatch(/Record each open/);
      const items = open.map((p) => ({ item: p.wrong!, owner:
        MAKER, due: "2026-12-20", point: p.id }));
      // the signer's own reason of version 1 is closed in its words
      const got = await decide(r, 2, "pass", items, ["s1-1"]);
      expect(got.ok, JSON.stringify(got)).toBe(true);
      const done = await env(r, 2);
      expect(done.status).toBe("signed-off");
      expect(done.openItems.length).toBe(9);
      expect((done.ledger ?? []).filter((p) => p.state === "recorded")
        .length).toBe(9);
      expect((done.ledger ?? []).filter((p) => p.state === "fixed"
        && p.kind === "blocking").length).toBe(4);
    }, 120_000);

  it("does not ask a reviewer who agreed about an untouched part",
    async () => {
      const r = await rig();
      for (const [i, w] of WHO.entries()) {
        const blocks = i < 1;
        expect((await review(r, w, 1, { touches: blocks ? [SUM]
          : i === 2 ? undefined : ["items", "proofs"],
        points: blocks ? [point(`q${i}`, "blocking", SUM, "rule")]
          : [] })).ok).toBe(true);
      }
      await decide(r, 1, "return",
        [{ item: "Fix the summary", owner: MAKER }]);
      await revise(r, 1, [SUM], ["q0", "s1-1"]);
      const two = await env(r, 2);
      expect(two.reviews.map((x) => `${x.by} from v${x.carried}`).sort())
        .toEqual([`${WHO[1]} from v1`]);
      expect(two.changed).toEqual([SUM]);
      // The reviewer who named no part is in doubt, and is asked again.
      expect(await stepsOf(r)).toEqual([WHO[0], WHO[2]]
        .map((w) => `review ${w} v2`).sort());
    }, 120_000);
});

const ok = (a: { ok: boolean; message?: string }) =>
  expect(a.ok, a.message).toBe(true);

/** The talk on a point of the third return: the manager rules on it, and
 * the other side confirms the ruling. Who opened the talk and decided it
 * confirms nothing of their own. */
async function ruled(r: Rig, point: string) {
  const find = async () => (await talks(r, "return")).find(
    (t) => t.question.startsWith(`${point}:`))!;
  const t = await find();
  expect(t.ruler).toBe("managing-director");
  ok(await (await moveOf(r, t.id, t.ruler!)).host.call("consult_answer",
    { client: CLIENT, consult: t.id, stands: true,
      answer: "Give the basis, it stands." }));
  expect((await find()).state).not.toBe("confirmed");
  for (const who of [t.asker, t.to]) {
    const a = await (await moveOf(r, t.id, who)).host.call("talk_close",
      { client: CLIENT, talk: t.id, settled: true,
        words: "I have the ruling." });
    const own = who === t.asker && who === t.ruler;
    expect(a.ok, a.ok ? "" : a.message).toBe(!own);
  }
  expect((await find()).state).toBe("confirmed");
}

describe("a point kept not fixed twice", () => {
  it("gives the step to the signer; a third return is ruled on",
    async () => {
      const r = await rig();
      for (const [i, w] of WHO.entries()) {
        await review(r, w, 1, { touches: [SUM], points: i === 0
          ? [point("k1", "blocking", SUM, "figure")] : [] });
      }
      await decide(r, 1, "return",
        [{ item: "Give the figure its basis", owner: MAKER }]);
      await revise(r, 1, [SUM], ["k1", "s1-1"]);
      for (const w of WHO) {
        const own = w === WHO[0];
        expect((await review(r, w, 2, { touches: [SUM],
          ...(own ? { closes: [{ point: "k1", how: "not-fixed",
            words: "Seen in this version." }] }
            : {}) })).ok).toBe(true);
      }
      expect((await env(r, 2)).reviews[0]!.verdict).toBe("change");
      await decide(r, 2, "return",
        [{ item: "The figure still has no basis", owner: MAKER }],
        ["s1-1"]);
      await revise(r, 2, [SUM], ["k1", "s2-1"]);
      // Two returns: the reviewers are still asked, a third round.
      for (const w of WHO) {
        const own = w === WHO[0];
        expect((await review(r, w, 3, { touches: [SUM],
          ...(own ? { closes: [{ point: "k1", how: "not-fixed",
            words: "Still no basis." }] } : {}) })).ok).toBe(true);
      }
      expect((await decide(r, 3, "return", [{ item: "Fix k1 first",
        owner: MAKER }], ["s2-1"])).ok).toBe(true);
      const l = await r.ports.notify.list(CLIENT, { kind: "operator" });
      // the signer has a lead, so no person is asked for yet
      expect(l.ok && l.items.length).toBe(0);
      await revise(r, 3, [SUM], ["k1", "s3-1"]);
      expect((await env(r, 4)).returns).toBe(3);
      // the Arabic editor alone is asked of every version with Arabic
      expect(await stepsOf(r)).toEqual(["review arabic-editor v4"]);
      ok(await review(r, "arabic-editor", 4, { touches: [SUM],
        closes: [{ point: "k1", how: "fixed", words: "Seen." }] }));
      expect(await stepsOf(r)).toEqual([`sign-off ${SIGNER} v4`]);
      await ruled(r, "s3-1");
    }, 120_000);
});

describe("a new blocking point with no ground", () => {
  const later = async () => {
    const r = await rig();
    for (const w of WHO) {
      await review(r, w, 1, { touches: [SUM], points: w === WHO[0]
        ? [point("g1", "blocking", SUM, "fact")] : [] });
    }
    await decide(r, 1, "return",
      [{ item: "Restate the summary figure", owner: MAKER }]);
    await revise(r, 1, [SUM], ["g1", "s1-1"]);
    return r;
  };
  const closes = [{ point: "g1", how: "fixed",
    words: "Seen in this version." }];
  it("is refused with the reason, and a note is allowed", async () => {
    const r = await later();
    const w = WHO[0]!;
    for (const ground of ["figure", "harm", "delivery"]) {
      expect(said(await review(r, w, 2, { closes,
        points: [point("g2", "blocking", SUM, ground)] })))
        .toMatch(/ground-refused|in a later round/);
    }
    expect(said(await review(r, w, 2, { closes,
      points: [point("g2", "blocking", "better", "revision")] })))
      .toMatch(/names no section this version changed/);
    expect(said(await review(r, w, 2, { closes,
      points: [point("g2", "blocking", SUM, "revision")] })))
      .toBe("");
    const e = await env(r, 2);
    expect(e.reviews.map((x) => x.by)).toEqual([w]);
  }, 120_000);
  it("needs the earlier points closed first", async () => {
    const r = await later();
    expect(said(await review(r, WHO[0]!, 2, { points: [
      point("g3", "note", SUM)] }))).toMatch(/closes each earlier/);
  }, 120_000);
});
