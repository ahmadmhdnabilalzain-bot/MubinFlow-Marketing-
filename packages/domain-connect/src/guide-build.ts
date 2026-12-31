// Building the guide of one provider (LEDGER 4mb): the web developer
// drafts it from the provider's own help pages; a second agent, the
// roster's reviewer of a build, checks every step against the page it
// cites, as a talk (guide-talk.ts): a failed check goes back to the
// drafter; after three rounds the manager above both rules and the team
// gets a row. No count ends it (5dg): building again goes on from the
// ruling. Only a checked guide is kept, and it is then served by
// `marketingSetupGuide`.
import { MARKETING_TALK_ROUNDS } from "@payroll/contract";
import type {
  MarketingGuideCheck, MarketingGuideDraft, MarketingGuideTask,
} from "@payroll/contract";
import type {
  MarketingTalk, MarketingTalkSeats,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, marketingClientRow, marketingHeldOver,
  MARKETING_BUILD_MAKER,
  MARKETING_BUILD_REVIEWER, type MarketingAnswer, type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import { marketingGuideProblems, type GuidePage } from "./guide-check";
import {
  GuideMute, guideFault, guideJudged, guideRuled, guideSaid, guideSeen,
} from "./guide-talk";

/** What the drafter is given and what it hands back: the guide, the
 * pages it read to write it and its own words on what it did. */
export type GuideDrafterInput = { provider: string; providerId: string;
  domain: string;
  round: number; findings: string[];
  previous?: MarketingGuideDraft | undefined };
export type GuideDrafter = (i: GuideDrafterInput) =>
  Promise<{ draft: unknown; read: GuidePage[]; said: string }>;
/** The checker reads the guide and the pages it cites, says for each
 * step whether the cited page supports it, and its verdict in words. */
export type GuideChecker = (i: { guide: MarketingGuideDraft;
  pages: GuidePage[] }) =>
  Promise<{ steps: { id: string; ok: boolean; note: string }[];
    said: string }>;
/** The Arabic gate (LEDGER 4me): `marketingArabicApproved`. */
export type GuideArabicGate = (en: string, ar: string) => Promise<boolean>;

export type BuildGuideDeps = { operator: string; drafter: GuideDrafter;
  checker: GuideChecker; seats: MarketingTalkSeats;
  arabic?: GuideArabicGate };
type Task = MarketingGuideTask;
type Out = { task: Task };
const note = (s: string) => s.trim() || "no note";

async function checkRound(d: BuildGuideDeps, draft: MarketingGuideDraft,
  read: GuidePage[]) {
  const cited = draft.sources.map((s) => read.find((r) => r.url === s.url))
    .filter((p): p is GuidePage => p !== undefined);
  const v = await guideSaid("quality reviewer",
    () => d.checker({ guide: draft, pages: cited }));
  if (v instanceof Error) throw v;
  // a step with no verdict has not been checked: it fails
  const steps = draft.steps.map((s) => {
    const x = v.steps.find((y) => y.id === s.id);
    return { id: s.id, ok: x?.ok === true,
      note: note(x ? x.note : "the checker gave no verdict on this step") };
  });
  return { steps, said: v.said };
}
const failed = (who: string, e: unknown) => note(`the ${who} failed: ${
  e instanceof Error ? e.message : String(e)}`);

async function arabicOk(d: BuildGuideDeps, g: MarketingGuideDraft) {
  if (!d.arabic) return false;
  for (const s of g.steps) {
    if (!(await d.arabic(s.text.en, s.text.ar))) return false;
  }
  return true;
}

const rowOf = (key: string) => `guide ${key}`;

/** Runs rounds until a guide passes or the manager has ruled. A held
 * task goes on from that ruling, with a talk of its own. The draft and
 * the last checks are kept on the task as they come. */
export async function marketingBuildGuide(env: MarketingJobEnv,
  d: BuildGuideDeps, client: string, job: string, providerId: string):
  Promise<MarketingAnswer<Out, string>> {
  const key = `${job}/${providerId}`;
  const got = await env.store.get(client, "guide-task", key);
  if (!got.ok) return marketingRefuse("no-task", "no guide task for that");
  let task: Task = got.record, version = got.version;
  if (task.state === "checked") return marketingRefuse("not-open",
    `the task is ${task.state}`);
  const keep = async (t: Task) => {
    const w = await env.store.replace(client, "guide-task", t, version);
    if (w.ok) { task = t; version = w.version; }
    return w;
  };
  let findings = task.checks.at(-1)?.steps.filter((s) => !s.ok)
    .map((s) => `${s.id}: ${s.note}`) ?? [];
  const id = { id: `guide:${client}:${key}`.slice(0, 120), client };
  let talk: MarketingTalk | undefined = task.talk;
  if (task.state === "held") {
    findings = [task.heldBecause ?? "", ...findings].filter(Boolean);
    talk = undefined;
    const { talk: _t, heldBecause: _h, closedAt: _c, ...open } = task;
    const w = await keep({ ...open, state: "drafting" });
    if (!w.ok) return w;
  }
  let pages: GuidePage[] = [];
  for (let n = 0; n < MARKETING_TALK_ROUNDS; n += 1) {
    const round = task.rounds + 1;
    const made = await guideSaid("web developer", () => d.drafter({
      provider: task.provider, providerId, domain: task.domain, round,
      findings, previous: task.draft }))
      .catch((e: unknown) => e instanceof Error ? e : new Error(String(e)));
    if (made instanceof GuideMute) {
      return marketingRefuse("no-words", made.message);
    }
    const bad = made instanceof Error ? [`the drafter failed: ${
      made.message}`] : marketingGuideProblems(made.draft, providerId,
      made.read);
    let steps: MarketingGuideCheck["steps"];
    let draft = task.draft;
    let said: string | undefined;
    if (made instanceof Error || bad.length > 0) {
      steps = bad.slice(0, 40).map((b) => ({ id: "draft", ok: false,
        note: note(b) }));
    } else {
      draft = made.draft as MarketingGuideDraft;
      pages = made.read;
      try {
        ({ steps, said } = await checkRound(d, draft, made.read));
      } catch (e) {
        if (e instanceof GuideMute) {
          return marketingRefuse("no-words", e.message);
        }
        steps = [{ id: "check", ok: false, note: failed("checker", e) }];
      }
    }
    const passed = steps.length > 0 && steps.every((s) => s.ok)
      && bad.length === 0;
    findings = steps.filter((s) => !s.ok).map((s) => `${s.id}: ${s.note}`);
    talk = said === undefined || made instanceof Error
      ? guideFault(talk, findings.join("; "), env.now())
      : guideJudged(talk, { ...id, at: env.now() }, { drafted: made.said,
        said, passed, found: findings.join("; ") });
    const check: MarketingGuideCheck = { round, by: MARKETING_BUILD_REVIEWER,
      passed, steps, at: env.now() };
    const w = await keep({ ...task, rounds: round, ...(talk ? { talk } : {}),
      ...(draft ? { draft } : {}),
      checks: [...task.checks, check].slice(-MARKETING_TALK_ROUNDS) });
    if (!w.ok) return w;
    if (talk?.state === "confirmed" && passed && draft) {
      return finish(env, d, client, task, draft, keep);
    }
  }
  if (talk) {
    const seats = { ...d.seats, seen: () => guideSeen(task, task.draft,
      pages, findings.join("; ")) };
    talk = await guideRuled(talk, seats, env.now, async (t) => {
      const w = await keep({ ...task, talk: t });
      if (!w.ok) throw new Error(`guide talk not kept: ${w.message}`);
    });
  }
  // ruled to stand: it is published, where the checker read this draft
  // and the code found nothing wrong with its shape
  const read = !task.checks.at(-1)?.steps.some((x) =>
    x.id === "draft" || x.id === "check");
  if (talk?.state === "confirmed" && talk.stands === true && read
    && task.draft) {
    return finish(env, d, client, task, task.draft, keep);
  }
  const ruling = talk?.turns.filter((t) => t.kind === "ruling").at(-1)?.text;
  const why = [...(ruling ? [ruling] : []), findings.join("; ")];
  const held = await keep({ ...task, state: "held", closedAt: env.now(),
    heldBecause: note(why.join(" | ")) });
  if (!held.ok) return held;
  if (!await marketingClientRow(env.store, client, rowOf(key),
    `The set-up guide of ${task.provider} did not pass after ${
      task.rounds} rounds. Build it again to go on from the ruling.`,
    env.now())) {
    return marketingRefuse("store-failed", "nobody was told");
  }
  return marketingOk({ task });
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
  if (!w.ok) return w;
  await marketingHeldOver(env.store, client,
    rowOf(`${task.jobNumber}/${task.providerId}`), "the guide passed",
    env.now());
  return marketingOk({ task: { ...task, state: "checked" } });
}

/** Who drafts and who checks, by the roster. */
export const MARKETING_GUIDE_ROLES = { drafter: MARKETING_BUILD_MAKER,
  checker: MARKETING_BUILD_REVIEWER } as const;
