// Building the guide of one provider (LEDGER 4mb): the web developer
// drafts it from the provider's own help pages; a second agent, the
// roster's reviewer of a build, checks every step against the page it
// cites; a failed check goes back to the drafter, for three rounds,
// then the task is held for the operator. Only a checked guide is
// kept, and it is then served by `marketingSetupGuide`.
import { MARKETING_TALK_ROUNDS } from "@payroll/contract";
import type {
  MarketingGuideCheck, MarketingGuideDraft, MarketingGuideTask,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, MARKETING_BUILD_MAKER,
  MARKETING_BUILD_REVIEWER, type MarketingAnswer, type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import { marketingGuideProblems, type GuidePage } from "./guide-check";

/** What the drafter is given and what it hands back: the guide and
 * the pages it read to write it. */
export type GuideDrafterInput = { provider: string; providerId: string;
  domain: string;
  round: number; findings: string[];
  previous?: MarketingGuideDraft | undefined };
export type GuideDrafter = (i: GuideDrafterInput) =>
  Promise<{ draft: unknown; read: GuidePage[] }>;
/** The checker reads the guide and the pages it cites, and says for
 * each step whether the cited page supports it. */
export type GuideChecker = (i: { guide: MarketingGuideDraft;
  pages: GuidePage[] }) =>
  Promise<{ steps: { id: string; ok: boolean; note: string }[] }>;
/** The Arabic gate (LEDGER 4me): `marketingArabicApproved`. */
export type GuideArabicGate = (en: string, ar: string) => Promise<boolean>;

export type BuildGuideDeps = { operator: string; drafter: GuideDrafter;
  checker: GuideChecker; arabic?: GuideArabicGate };
type Task = MarketingGuideTask;
type Out = { task: Task };
const cut = (s: string, n = 380) => s.replace(/\s+/g, " ").trim()
  .slice(0, n) || "no note";

async function checkRound(d: BuildGuideDeps, draft: MarketingGuideDraft,
  read: GuidePage[]) {
  const cited = draft.sources.map((s) => read.find((r) => r.url === s.url))
    .filter((p): p is GuidePage => p !== undefined);
  const v = await d.checker({ guide: draft, pages: cited });
  // a step with no verdict has not been checked: it fails
  return draft.steps.map((s) => {
    const x = v.steps.find((y) => y.id === s.id);
    return { id: s.id, ok: x?.ok === true,
      note: cut(x ? x.note : "the checker gave no verdict on this step") };
  });
}

async function arabicOk(d: BuildGuideDeps, g: MarketingGuideDraft) {
  if (!d.arabic) return false;
  for (const s of g.steps) {
    if (!(await d.arabic(s.text.en, s.text.ar))) return false;
  }
  return true;
}

/** Runs the task's rounds until a guide passes or the rounds are
 * used. The draft and each check are kept on the task as they come. */
export async function marketingBuildGuide(env: MarketingJobEnv,
  d: BuildGuideDeps, client: string, job: string, providerId: string):
  Promise<MarketingAnswer<Out, string>> {
  const key = `${job}/${providerId}`;
  const got = await env.store.get(client, "guide-task", key);
  if (!got.ok) return marketingRefuse("no-task", "no guide task for that");
  let task: Task = got.record, version = got.version;
  if (task.state !== "drafting") return marketingRefuse("not-open",
    `the task is ${task.state}`);
  const keep = async (t: Task) => {
    const w = await env.store.replace(client, "guide-task", t, version);
    if (w.ok) { task = t; version = w.version; }
    return w;
  };
  let findings = task.checks.at(-1)?.steps.filter((s) => !s.ok)
    .map((s) => `${s.id}: ${s.note}`) ?? [];
  while (task.rounds < MARKETING_TALK_ROUNDS) {
    const round = task.rounds + 1;
    const made = await d.drafter({ provider: task.provider,
      providerId, domain: task.domain, round, findings, previous: task.draft })
      .catch((e: unknown) => e instanceof Error ? e
        : new Error(String(e)));
    const bad = made instanceof Error ? [`the drafter failed: ${
      made.message}`] : marketingGuideProblems(made.draft, providerId,
      made.read);
    let steps: MarketingGuideCheck["steps"];
    let draft = task.draft;
    if (made instanceof Error || bad.length > 0) {
      steps = bad.slice(0, 40).map((b) => ({ id: "draft", ok: false,
        note: cut(b) }));
    } else {
      draft = made.draft as MarketingGuideDraft;
      steps = await checkRound(d, draft, made.read).catch((e: unknown) =>
        [{ id: "check", ok: false, note: cut(`the checker failed: ${
          e instanceof Error ? e.message : String(e)}`) }]);
    }
    const passed = steps.length > 0 && steps.every((s) => s.ok)
      && bad.length === 0;
    const check: MarketingGuideCheck = { round, by: MARKETING_BUILD_REVIEWER,
      passed, steps, at: env.now() };
    const w = await keep({ ...task, rounds: round,
      ...(draft ? { draft } : {}), checks: [...task.checks, check] });
    if (!w.ok) return w;
    if (passed && draft) return finish(env, d, client, task, draft, keep);
    findings = steps.filter((s) => !s.ok).map((s) => `${s.id}: ${s.note}`);
  }
  const held = await keep({ ...task, state: "held", closedAt: env.now(),
    heldBecause: cut(findings.join("; "), 590) });
  return held.ok ? marketingOk({ task }) : held;
}

async function finish(env: MarketingJobEnv, d: BuildGuideDeps, client: string,
  task: Task, draft: MarketingGuideDraft,
  keep: (t: Task) => Promise<MarketingAnswer<{ version: number }, string>>):
  Promise<MarketingAnswer<Out, string>> {
  const guide: MarketingGuideDraft = { ...draft, checked: true,
    built: true, arabicApproved: await arabicOk(d, draft) };
  const kept = await env.store.create(d.operator, "provider-guide", guide);
  if (!kept.ok && kept.code !== "exists") return kept;
  const w = await keep({ ...task, state: "checked", draft: guide,
    closedAt: env.now() });
  return w.ok ? marketingOk({ task: { ...task, state: "checked" } }) : w;
}

/** Who drafts and who checks, by the roster. */
export const MARKETING_GUIDE_ROLES = { drafter: MARKETING_BUILD_MAKER,
  checker: MARKETING_BUILD_REVIEWER } as const;
