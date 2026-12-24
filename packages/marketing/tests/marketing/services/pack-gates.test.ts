// 5bc: the pack check scripts run on what an agent hands over. A scripted
// agent (no model) plays artifact_check and artifact_submit on the real
// tool host: a bad piece is refused with the finding, a good one goes on.
// With PACK_GATES_PROOF=<file> the answers are also written there.
import { writeFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { m2aRig, runFor, submission } from "./m2a-kit";

type Body = any;
const shown: string[] = [];
afterAll(() => {
  const to = process.env.PACK_GATES_PROOF;
  const fold = (l: string) => l.match(/.{1,76}(\s|$)|.{1,76}/g)
    ?.map((x) => x.trimEnd()).join("\n  ") ?? l;
  if (to) writeFileSync(to, `${shown.map(fold).join("\n")}\n`);
});

/** One run of the step: check, then submit, as the agent would. */
async function handOver(artifact: string, agent: string,
  edit: (b: Body) => void) {
  // A piece with no signer of its own is filed, not sent for sign-off.
  const as = artifact === "website-copy" ? "for-review" : "draft";
  const doc = submission(artifact, 1, as, undefined, true);
  edit(doc.document.body);
  const calls = [{ tool: "artifact_check" as const, input: doc },
    { tool: "artifact_submit" as const, input: doc }];
  const r = await m2aRig({ script: () => ({ calls }) });
  const { host, task } = await runFor(r, agent, "start", artifact, 1,
    artifact === "website-copy" ? {} : { key: "k1" });
  const answers: any[] = [];
  const ran = await r.ports.runner.run(r.client, { task,
    tools: { call: async (name, input) => {
      const a = await host.call(name, input);
      answers.push(a);
      return a;
    } } });
  if (!ran.ok) throw new Error(ran.message);
  return { check: answers[0], submit: answers[1], run: ran.run };
}

const asset = (b: Body, i: number) => b.assets[i];
const word = (words: string) => ({ words, count: words.length,
  limit: 200 });
const same = () => {};
/** Makes the first asset one of another kind than a search ad. */
const remake = (b: Body, name: string) => {
  asset(b, 0).heading = name;
  asset(b, 0).placement = name;
};

const CASES: { kind: string; artifact: string; agent: string;
  good?: (b: Body) => void; bad: (b: Body) => void; says: RegExp }[] = [
  { kind: "Arabic text", artifact: "copy-deliverable", agent: "copywriter",
    bad: (b) => { asset(b, 1).body[0] = { ...asset(b, 1).body[0],
      words: "احجز الفني اليوم, قبل المساء" }; },
    says: /Latin/i },
  { kind: "caption", artifact: "copy-deliverable", agent: "copywriter",
    good: (b) => { remake(b, "Instagram caption");
      asset(b, 0).body = [word("Cool rooms again today. #AbuDhabi")]; },
    bad: (b) => { remake(b, "Instagram caption");
      asset(b, 0).body = [word("Cool rooms #a #b #c #d #e #f")]; },
    says: /too many hashtags/ },
  { kind: "headline", artifact: "copy-deliverable", agent: "copywriter",
    good: (b) => { remake(b, "static post picture");
      asset(b, 0).headline = [word("Cool again by tonight")]; },
    bad: (b) => { remake(b, "static post picture");
      asset(b, 0).headline = [word("We will come to your villa and "
        + "cool every room tonight")]; },
    says: /7 words at most/ },
  { kind: "search ad", artifact: "copy-deliverable", agent: "copywriter",
    bad: (b) => { asset(b, 0).headline[0] = word("A headline that runs "
      + "far past the thirty characters"); },
    says: /search ad:/ },
  { kind: "page", artifact: "website-copy", agent: "copywriter",
    bad: (b) => { b.pages[0].path = "/#page=2"; },
    says: /fragment changes content/ },
  { kind: "sound mix", artifact: "sound-pass", agent: "sound-designer",
    bad: (b) => { b.mix.truePeakDbtp = -0.2; },
    says: /true peak to -1 dBTP/ },
];

describe("5bc: the pack gates at the hand-over", () => {
  for (const c of CASES) {
    it(`${c.kind}: a bad piece is refused, a good one is filed`,
      async () => {
        const bad = await handOver(c.artifact, c.agent, c.bad);
        const good = await handOver(c.artifact, c.agent, c.good ?? same);
        shown.push(`== ${c.kind} (${c.artifact})`,
          `bad check: ${JSON.stringify(bad.check.output ?? bad.check)}`,
          `bad submit: ${bad.submit.message}`,
          `good check: ${JSON.stringify(good.check.output ?? good.check)}`,
          `good submit: ${JSON.stringify(good.submit.output
            ?? good.submit)}`);
        expect(bad.check.output.faults.join(" ")).toMatch(c.says);
        expect(bad.submit.ok).toBe(false);
        expect(bad.submit.message).toMatch(c.says);
        expect(good.check.output.faults).toEqual([]);
        expect(good.submit.ok).toBe(true);
      });
  }

  it("a check with no input in the step says it did not run", async () => {
    const r = await handOver("sound-pass", "sound-designer", same);
    expect(r.check.output.notChecked.join(" "))
      .toMatch(/probe-report not run: needs/);
  });
});
