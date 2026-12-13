// The client's face of the agency's recommendation: a short proposal
// that sells, the table of every platform the product can publish to,
// and the checks the host holds them to (words, platforms, variety,
// targets shown). The full study is an appendix the host builds from the
// signed assessments; nothing here rewrites it.
import { z } from "zod";
import { IsoDate, text } from "./primitives";
import { marketingProse, marketingTable } from "./marketing-fields";
import { marketingNoPromise } from "./marketing-assessment";
import { MARKETING_RHYTHM } from "./marketing-rhythm";

/** The most words of a proposal before its options, and of one option. */
export const MARKETING_PROPOSAL_WORDS = 450;
export const MARKETING_OPTION_WORDS = 90;

/** Every platform the product can publish to. */
export const MARKETING_PUBLISH_PLATFORMS = [
  "instagram", "facebook", "tiktok", "youtube", "linkedin", "snapchat",
  "x", "google-business-profile",
] as const;

/** The kinds a person enjoys following: films, carousels, pictures and
 * stories. */
export const MARKETING_VARIETY_KINDS = [
  "short-video", "carousel", "image", "story",
] as const;

/** The fewest platforms of the smallest, middle and largest option. */
export const MARKETING_OPTION_PLATFORMS = [2, 3, 4] as const;

const Cost = z.strictObject({
  problem: marketingNoPromise(300),
  worth: marketingNoPromise(200),
});

const Option = z.strictObject({
  tier: z.enum(["lean", "standard", "ambitious"]),
  pitch: marketingNoPromise(700),
});

/** The proposal: what the client reads first. */
export const MarketingClientProposal = z.strictObject({
  opportunity: marketingNoPromise(1200),
  costingYou: marketingTable(Cost, { min: 3, max: 3 }),
  firstDays: z.strictObject({
    days30: marketingNoPromise(300),
    days60: marketingNoPromise(300),
    days90: marketingNoPromise(300),
  }),
  options: marketingTable(Option, { min: 3, max: 3 }),
  needFromYou: marketingProse(300),
  nextStep: z.strictObject({
    step: marketingNoPromise(300),
    date: IsoDate,
  }),
});
export type MarketingClientProposal = z.infer<typeof MarketingClientProposal>;

/** One platform, in or out for this client, with one line of reason. */
export const MarketingPlatformRow = z.strictObject({
  platform: z.enum(MARKETING_PUBLISH_PLATFORMS),
  verdict: z.enum(["in", "out"]),
  reason: marketingNoPromise(200),
});

/** A kind a tier's platforms offer and its plan leaves out, and why. */
export const MarketingLeftOut = z.strictObject({
  kind: z.enum(MARKETING_VARIETY_KINDS),
  why: text(1, 200),
});

type Piece = { platform: string; kind: string; perWeek: number };
type Tier = { tier: string; plan: Piece[]; holds?: string[];
  targets: unknown[]; noBasisYet: unknown[];
  leftOut: { kind: string }[] };
export type ProposalBody = {
  proposal: MarketingClientProposal;
  platforms: { platform: string; verdict: string }[];
  fewerPlatforms?: string | undefined;
  tiers: Tier[];
};
type Bad = (path: (string | number)[], message: string) => void;

/** Words of a text, as the host counts them. */
export const marketingWords = (s: string): number =>
  s.split(/\s+/).filter((w) => w.length > 0).length;

function checkWords(p: MarketingClientProposal, bad: Bad) {
  const before = marketingWords([p.opportunity,
    ...p.costingYou.flatMap((c) => [c.problem, c.worth]),
    p.firstDays.days30, p.firstDays.days60, p.firstDays.days90,
    p.needFromYou, p.nextStep.step, p.nextStep.date].join(" "));
  if (before > MARKETING_PROPOSAL_WORDS) {
    bad(["proposal"], `the proposal is ${before} words before its `
      + `options: at most ${MARKETING_PROPOSAL_WORDS}`);
  }
  p.options.forEach((o, i) => {
    const n = marketingWords(o.pitch);
    if (n > MARKETING_OPTION_WORDS) {
      bad(["proposal", "options", i, "pitch"], `an option is ${n} words:`
        + ` at most ${MARKETING_OPTION_WORDS}`);
    }
  });
  const order = p.options.map((o) => o.tier).join();
  if (order !== "lean,standard,ambitious") {
    bad(["proposal", "options"], "the options are lean, standard and "
      + "ambitious, in order");
  }
}

const kindsOf = (plan: readonly Piece[]) => {
  const by = new Map<string, number>();
  for (const p of plan) by.set(p.kind, (by.get(p.kind) ?? 0) + p.perWeek);
  return by;
};

/** The kinds of the four a platform offers, from the rhythm table. */
const offered = (platform: string) => MARKETING_RHYTHM
  .filter((r) => r.platform === platform
    && (MARKETING_VARIETY_KINDS as readonly string[]).includes(r.kind))
  .map((r) => r.kind);

function checkPlatforms(b: ProposalBody, bad: Bad) {
  const seen = new Set(b.platforms.map((x) => x.platform));
  for (const id of MARKETING_PUBLISH_PLATFORMS) {
    if (!seen.has(id)) bad(["platforms"], `${id} is weighed: say in or out`);
  }
  if (seen.size !== b.platforms.length) {
    bad(["platforms"], "a platform is weighed once");
  }
  const inn = new Set(b.platforms.filter((x) => x.verdict === "in")
    .map((x) => x.platform));
  if (inn.size < MARKETING_OPTION_PLATFORMS[2] && !b.fewerPlatforms) {
    bad(["fewerPlatforms"], `only ${inn.size} platforms are in: say in `
      + "one line why fewer are right");
  }
  b.tiers.forEach((t, i) => {
    if (t.plan.length === 0) return;
    const used = new Set(t.plan.map((p) => p.platform));
    for (const u of used) {
      if (!inn.has(u)) {
        bad(["tiers", i, "plan"], `${u} is out in the platform table`);
      }
    }
    const need = Math.min(MARKETING_OPTION_PLATFORMS[i] ?? 4, inn.size);
    if (used.size < need) {
      bad(["tiers", i, "plan"], `the ${t.tier} option uses ${used.size} `
        + `platforms and the table holds ${inn.size} in: at least `
        + `${need}`);
    }
  });
}

function checkVariety(b: ProposalBody, bad: Bad) {
  const total = (t: Tier) => [...kindsOf(t.plan).values()]
    .reduce((a, n) => a + n, 0);
  b.tiers.forEach((t, i) => {
    if (t.plan.length === 0) return;
    const have = kindsOf(t.plan);
    if (have.size < 2) {
      bad(["tiers", i, "plan"], "an option is a mix, never one kind "
        + "repeated");
    }
    const left = new Set(t.leftOut.map((x) => x.kind));
    const offers = new Set(t.plan.flatMap((p) => offered(p.platform)));
    for (const k of offers) {
      if (!have.has(k) && !left.has(k)) {
        bad(["tiers", i, "leftOut"], `the ${t.tier} option leaves out `
          + `${k}, which its platforms offer: add it or say why not`);
      }
    }
    for (const k of left) {
      if (have.has(k)) {
        bad(["tiers", i, "leftOut"], `${k} is in the plan: not left out`);
      }
    }
    const prev = b.tiers[i - 1];
    if (!prev || prev.plan.length === 0) return;
    const before = kindsOf(prev.plan);
    for (const [k, n] of before) {
      if (n > (have.get(k) ?? 0)) {
        bad(["tiers", i, "plan"], `a larger option never holds fewer ${k}`
          + " than the one before");
      }
    }
    if (total(t) <= total(prev)) {
      bad(["tiers", i, "plan"], "a larger option holds more pieces");
    }
  });
}

function checkTargets(b: ProposalBody, bad: Bad) {
  b.tiers.forEach((t, i) => {
    if (t.targets.length + t.noBasisYet.length === 0) {
      bad(["tiers", i, "targets"], "an option shows its target rows: "
        + "none is an empty table");
    }
  });
}

/** Every refusal the proposal, the platform table, the variety and the
 * targets of a recommendation's body carry. */
export function marketingProposalCheck(b: ProposalBody, bad: Bad) {
  checkWords(b.proposal, bad);
  checkPlatforms(b, bad);
  checkVariety(b, bad);
  checkTargets(b, bad);
}
