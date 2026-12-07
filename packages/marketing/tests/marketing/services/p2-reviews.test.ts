// Phase 2 proof: reviews that converge, scripted. Six department heads
// review one recommendation; points are data; a reviewer answers for
// its own earlier points; the maker answers every blocking point; the
// signer decides after two returns; reviewers who agreed and whose part
// is untouched are not asked again.
import { describe, expect, it } from "vitest";
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import { marketingReadView } from "../../../src/marketing";
import {
  marketingStepsOf,
} from "../../../src/marketing/services/orchestrator-steps";
import {
  CLIENT, PERIOD, getDoc, m2aRig, runFor, said, storeDoc, submission,
} from "./m2a-kit";

const ART = "agency-recommendation";
const WHO = ["marketing-strategist", "marketing-analyst", "project-manager",
  "creative-director", "performance-lead", "operations-manager"];
const OF = ["summary", "ask", "openQuestions", "summary", "ask",
  "openQuestions"];
const ASK = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
type Rig = Awaited<ReturnType<typeof m2aRig>>;
const ref = (v: number) => ({ artifact: ART, version: v });

const point = (id: string, kind: "blocking" | "note", section: string,
  ground?: string) => ({ id, kind, section,
  text: `${id}: what the reviewer found`, rule: "its checklist line",
  ...(ground === undefined ? {} : { ground }) });

async function review(r: Rig, agent: string, v: number, input: object) {
  const x = await runFor(r, agent, "review", ART, v);
  return ASK(await x.host.call("review_record", { client: CLIENT,
    ref: ref(v), note: `Position of ${agent}.`, ...input }));
}
async function decide(r: Rig, v: number, decision: string,
  openItems: unknown[] = []) {
  const x = await runFor(r, "managing-director", "sign-off", ART, v);
  return ASK(await x.host.call("signoff_decide", { client: CLIENT,
    ref: ref(v), kind: "sign-off", decision, openItems }));
}
/** The maker's next version: the sections named are changed. */
async function revise(r: Rig, v: number, change: string[],
  answers: string[]) {
  const x = await runFor(r, "account-manager", "submit", ART, v);
  const s = submission(ART, v + 1, "for-review", CLIENT, false,
    answers.map((point) => ({ point, done: "Done as asked." })));
  const b = s.document.body as Record<string, any>;
  for (const k of change) {
    if (typeof b[k] === "string") b[k] = `${b[k]} (revised ${v + 1})`;
    else b[k] = [...b[k], `${k} revised in version ${v + 1}`];
  }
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
  const s = marketingStepsOf(v.view, []);
  if (!s.ok) throw new Error(s.message);
  return s.steps.filter((x) => x.artifact === ART)
    .map((x) => `${x.kind} ${x.by} v${x.version}`).sort();
}
const rig = async () => {
  const r = await m2aRig();
  const saw = (submission(ART, 1, "draft").document.body as
    { whatWeSaw: { discipline: string }[] }).whatWeSaw;
  for (const w of saw) {
    const id = `assessment-${w.discipline}`;
    const by = MARKETING_ARTIFACTS.find((a) => a.id === id)?.signOff;
    await storeDoc(r, id, 1, "signed-off",
      { signOff: { by, date: "2026-12-06" } });
  }
  await storeDoc(r, ART, 1, "in-review", { reviews: [] });
  return r;
};

describe("six reviewers, one blocking point and two notes each", () => {
  it("is signed after the second version, notes kept as open items",
    async () => {
      const r = await rig();
      for (const [i, w] of WHO.entries()) {
        const a = await review(r, w, 1, { touches: [OF[i]],
          points: [point(`p${i}-b`, "blocking", OF[i]!, "fact"),
            point(`p${i}-n1`, "note", OF[i]!),
            point(`p${i}-n2`, "note", "programme")] });
        expect(said(a)).toBe("");
      }
      const one = await env(r, 1);
      expect(one.reviews.every((x) => x.verdict === "change")).toBe(true);
      expect(said(await decide(r, 1, "pass"))).toMatch(/asks for a change/);
      expect((await decide(r, 1, "return",
        [{ item: "Answer the six points", owner: "account-manager" }])).ok)
        .toBe(true);
      const bare = await revise(r, 1, ["summary"], []).catch((e) => e);
      expect(String(bare.message)).toMatch(/^unanswered-points|answer every/);
      await revise(r, 1, ["summary", "ask", "openQuestions"],
        [...WHO.keys()].map((i) => `p${i}-b`).concat("s1-1"));
      expect(await stepsOf(r)).toEqual(WHO.map((w) =>
        `review ${w} v2`).sort());
      for (const [i, w] of WHO.entries()) {
        expect((await review(r, w, 2, { touches: [OF[i]],
          closes: [{ point: `p${i}-b`, how: "fixed" }],
          points: [point(`p${i}-n3`, "note", "summary")] })).ok).toBe(true);
      }
      const two = await env(r, 2);
      expect(two.reviews.every((x) => x.verdict === "agree")).toBe(true);
      const open = (two.ledger ?? []).filter((p) => p.state === "open"
        && p.by !== "managing-director");
      expect(open.length).toBe(18);
      expect(said(await decide(r, 2, "pass"))).toMatch(/Record each open/);
      const items = open.map((p) => ({ item: p.text, owner:
        "account-manager", due: "2026-12-20", point: p.id }));
      expect((await decide(r, 2, "pass", items)).ok).toBe(true);
      const done = await env(r, 2);
      expect(done.status).toBe("signed-off");
      expect(done.openItems.length).toBe(18);
      expect((done.ledger ?? []).filter((p) => p.state === "recorded")
        .length).toBe(18);
      expect((done.ledger ?? []).filter((p) => p.state === "fixed"
        && p.kind === "blocking").length).toBe(7);
    }, 120_000);

  it("does not ask a reviewer who agreed about an untouched part",
    async () => {
      const r = await rig();
      for (const [i, w] of WHO.entries()) {
        const blocks = i < 3;
        expect((await review(r, w, 1, { touches: blocks ? ["summary"]
          : i === 5 ? undefined : ["programme", "tiers"],
        points: blocks ? [point(`q${i}`, "blocking", "summary", "rule")]
          : [] })).ok).toBe(true);
      }
      await decide(r, 1, "return",
        [{ item: "Fix the summary", owner: "account-manager" }]);
      await revise(r, 1, ["summary"], ["q0", "q1", "q2", "s1-1"]);
      const two = await env(r, 2);
      expect(two.reviews.map((x) => `${x.by} from v${x.carried}`).sort())
        .toEqual(["creative-director from v1", "performance-lead from v1"]);
      expect(two.changed).toEqual(["summary"]);
      // The reviewer who named no part is in doubt, and is asked again.
      expect(await stepsOf(r)).toEqual(["review marketing-analyst v2",
        "review marketing-strategist v2", "review operations-manager v2",
        "review project-manager v2"]);
    }, 120_000);
});

describe("a point kept not fixed twice", () => {
  it("gives the step to the signer, and a third return escalates",
    async () => {
      const r = await rig();
      for (const [i, w] of WHO.entries()) {
        await review(r, w, 1, { touches: ["summary"], points: i === 0
          ? [point("k1", "blocking", "summary", "figure")] : [] });
      }
      await decide(r, 1, "return",
        [{ item: "Give the figure its basis", owner: "account-manager" }]);
      await revise(r, 1, ["summary"], ["k1", "s1-1"]);
      for (const w of WHO) {
        const own = w === WHO[0];
        expect((await review(r, w, 2, { touches: ["summary"],
          ...(own ? { closes: [{ point: "k1", how: "not-fixed" }] }
            : {}) })).ok).toBe(true);
      }
      expect((await env(r, 2)).reviews[0]!.verdict).toBe("change");
      await decide(r, 2, "return",
        [{ item: "The figure still has no basis", owner: "account-manager" }]);
      await revise(r, 2, ["summary"], ["k1", "s2-1"]);
      const three = await env(r, 3);
      expect(three.returns).toBe(2);
      expect(await stepsOf(r)).toEqual(["sign-off managing-director v3"]);
      expect((await decide(r, 3, "return", [{ item: "Fix k1 first",
        owner: "account-manager" }])).ok).toBe(true);
      const l = await r.ports.notify.list(CLIENT, { kind: "operator" });
      expect(l.ok && l.items.length).toBeGreaterThan(0);
      expect((await env(r, 3)).returns).toBe(3);
    }, 120_000);
});

describe("a new blocking point with no ground", () => {
  const later = async () => {
    const r = await rig();
    for (const w of WHO) {
      await review(r, w, 1, { touches: ["summary"], points: w === WHO[0]
        ? [point("g1", "blocking", "summary", "fact")] : [] });
    }
    await decide(r, 1, "return",
      [{ item: "Fix it", owner: "account-manager" }]);
    await revise(r, 1, ["summary"], ["g1", "s1-1"]);
    return r;
  };
  const closes = [{ point: "g1", how: "fixed" }];
  it("is refused with the reason, and a note is allowed", async () => {
    const r = await later();
    const w = WHO[0]!;
    for (const ground of ["figure", "harm", "delivery"]) {
      expect(said(await review(r, w, 2, { closes,
        points: [point("g2", "blocking", "summary", ground)] })))
        .toMatch(/ground-refused|in a later round/);
    }
    expect(said(await review(r, w, 2, { closes,
      points: [point("g2", "blocking", "ask", "revision")] })))
      .toMatch(/names no section this version changed/);
    expect(said(await review(r, w, 2, { closes,
      points: [point("g2", "blocking", "summary", "revision")] })))
      .toBe("");
    const e = await env(r, 2);
    expect(e.reviews.map((x) => x.by)).toEqual([w]);
  }, 120_000);
  it("needs the earlier points closed first", async () => {
    const r = await later();
    expect(said(await review(r, WHO[0]!, 2, { points: [
      point("g3", "note", "summary")] }))).toMatch(/closes each earlier/);
  }, 120_000);
});
