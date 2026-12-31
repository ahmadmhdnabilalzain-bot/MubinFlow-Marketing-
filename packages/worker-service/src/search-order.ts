// The search and AI-visibility order (LEDGER 5di, 4re, 4rr, 4qp): brief
// and read-back, payment first, the audit of the client's site (technical,
// on-page, local search in the UAE, and visibility in AI answer engines),
// a change set written by us in the client's languages (5bf), the senior seat's
// approval, a hand-over pack with a guide (we guide, we do not host:
// 4rz), and a monthly report when it was sold. Every step is the
// client's or an agent seat's; none waits on a person of ours. The
// machine is pure over its ports, so a test plants every fault.
import type { Nudge } from "./silence-nudge";
import type { MarketingStore } from "@payroll/marketing/marketing";
import type { MarketingLang } from "@payroll/contract";
import type { MarketingSeen } from "@payroll/engine/marketing";
import type { MarketingTalk } from "@payroll/engine/marketing";
import { languagesOf } from "../../../tools/lib/social-languages.mjs";
import {
  deliveryZip, searchLine, searchPreviewLink, show, watchSilence,
} from "./search-client";
import {
  ANSWER_CHECKS_PER_MONTH, figuresText, noFacts, type ReportFacts,
  type SearchPlan,
} from "./search-report";
import { themeFiles } from "./search-theme-files";
import { themeProblems, themesOf, type ThemeSet } from "./search-themes";
import { fixApplies, fixRun, type FixDoors, type FixState }
  from "./search-fix-step";
import { startWeekly, type WeeklyPorts, type WeeklyState }
  from "./search-weekly";
import {
  placementFiles, placementsStep, type PageRead, type PlacementList,
} from "./search-placements";
import { geoFilesOf, type GeoRead } from "./search-geo";
import { holdOldReturn, seniorApproval } from "./search-talk";
import { unconfirmed, type TalkReceipt } from "./talk-run";
import {
  changeSetOf, inLanguages, packFiles, setProblems, unwritten,
  type Approval, type ChangeSet, type FindingIn,
} from "./search-set";
import { quietDue, quieted, refused, heldDraft, talkOwed, unanswered,
  type Quiet }
  from "./search-quiet";

export type Who = "client" | "agent";
export type Step = { id: string; who: Who; seat?: string };

/** The steps in the order they run. `seat` is the agent seat that does
 * the step; the approval seat is the matter's senior seat (4rd). */
export const SEARCH_STEPS: readonly Step[] = [
  { id: "brief", who: "client" }, { id: "readback", who: "client" },
  { id: "payment", who: "client" },
  { id: "audit-technical", who: "agent", seat: "seo-specialist" },
  { id: "audit-onpage", who: "agent", seat: "seo-specialist" },
  { id: "audit-local", who: "agent", seat: "seo-specialist" },
  { id: "audit-geo", who: "agent", seat: "seo-specialist" },
  { id: "themes", who: "agent", seat: "seo-specialist" },
  { id: "change-set", who: "agent", seat: "seo-specialist" },
  { id: "approval", who: "agent", seat: "performance-lead" },
  // 4sy: the same client steps as every other service
  { id: "preview", who: "agent", seat: "account-manager" },
  { id: "client-approval", who: "client" },
  { id: "handover", who: "agent", seat: "account-manager" },
  { id: "monthly-report", who: "agent", seat: "marketing-analyst" },
  // 4vy: the fixes the client's own WordPress can make, after their yes
  { id: "fix-proposal", who: "agent", seat: "seo-specialist" },
  { id: "fix-approval", who: "client" },
  { id: "fix-apply", who: "agent", seat: "seo-specialist" },
  { id: "fix-rollback", who: "agent", seat: "seo-specialist" },
];

const AFTER_PAYMENT = SEARCH_STEPS.filter((s) => s.who === "agent")
  .map((s) => s.id);

/** What the client's search form said: sector, UAE areas, goals. */
export type SearchBrief = { sector: string; areas: string[];
  goals: string[]; positioning?: string[] };

export type SearchOrder = {
  id: string; client: string; site: string; monthly: boolean;
  brief?: SearchBrief;
  /** The client's language answer (5bf); absent: nothing is written. */
  languages?: MarketingLang[];
  done: string[]; paid: boolean; findings: FindingIn[];
  /** Keyword themes and content briefs, made after the audits. */
  themes?: ThemeSet;
  set?: ChangeSet; pack?: Record<string, string>;
  /** The talks between the seats about this order: while one is not
   * confirmed nothing after it is shown or delivered. */
  talks?: MarketingTalk[];
  /** A first approval still unanswered. */
  asking?: MarketingTalk | undefined;
  /** The AI-visibility files made from the pages the geo audit read. */
  geo?: Record<string, string>;
  stuck?: string;
  /** A seat that has not answered: asked again by the clock. */
  quiet?: Quiet;
  /** When it stopped, and how often it has tried again since it last
   * got further. */
  stuckAt?: string;
  stops?: number;
  /** What stood when it stopped (stops.ts). */
  mark?: string;
  /** What one month of this order includes (the AI-answer checks). */
  plan?: SearchPlan;
  /** What the month report was made from: read, never made up. */
  facts?: ReportFacts;
  /** The client's steps (4ry): when the preview began to wait, whether
   * its one reminder went, which preview this is, the revision rounds used,
   * and who approved it. */
  shownAt?: string; reminded: boolean; stage: "first" | "final";
  revised: number; request?: string; approvedBy?: "client" | "silence";
  zip?: { name: string; paths: string[]; ref?: string };
  /** The fixes of the client's own WordPress, and where they stand. */
  fix?: FixState;
  /** When the pack was handed over: the report's month runs from it. */
  handedAt?: string;
  /** The month's report as filed; `told` once the client was. */
  report?: { text: string; madeAt: string; told?: string };
  /** The four weekly notes of a monthly order (S18). */
  weekly?: WeeklyState;
  /** Places that may write about the client, with pitches left unsent. */
  placements?: PlacementList;
  /** Closed by the scheduler after 30 silent days (4rg). */
  closed?: boolean; attempts: Record<string, number>; log: string[];
};

export const newOrder = (id: string, client: string, site: string,
  monthly: boolean, brief?: SearchBrief,
  languages?: MarketingLang[]): SearchOrder => ({ id, client, site, monthly,
  ...(brief ? { brief } : {}), ...(languages ? { languages } : {}),
  plan: { answerChecks: ANSWER_CHECKS_PER_MONTH }, done: [], paid: false,
  findings: [], attempts: {}, log: [], reminded: false,
  stage: "first", revised: 0 });

/** The rules the approval follows, from org/approvals.json. */
export type Rules = { seat: string;
  /** A regulated client's change set is never approved by silence. */
  regulated?: boolean };

/** A seat's answer about a change set: its words, and the ids of the
 * changes and pages it takes out. */
export type Reply = { words: string; drop: string[] };

/** What the machine calls. Each audit gives its findings. */
export interface SearchPorts {
  /** What the client called public and filed as private: a change to
   * their site passes the same door as any output (5dq). */
  publicOf?(client: string): Promise<string[] & { known?: readonly string[] }>;
  audit(step: string, site: string): Promise<FindingIn[]>;
  /** The pages the AI reading saw; the geo files come only from them. */
  geoRead?(site: string): Promise<GeoRead>;
  /** The senior seat's verdict; `said` is its talk with the maker, so
   * this verdict also settles what it raised. */
  approve(set: ChangeSet, seat: string, said?: MarketingTalk,
    client?: string): Promise<Approval>;
  /** The maker answers the senior's notes, saying which changes it
   * takes out. Absent: a returned set stays held. */
  answer?(set: ChangeSet, open: string, client?: string): Promise<Reply>;
  /** The ruling after three returns, and each side having it. */
  rule?(set: ChangeSet, talk: MarketingTalk, seen: MarketingSeen,
    client?: string): Promise<Reply & { stands: boolean }>;
  /** Where a first approval that is not answered is told and released;
   * the service passes its own. */
  talkStore?: MarketingStore | undefined;
  /** What the ruler is shown of the client's job besides the talk. */
  seen(order: SearchOrder, work: string): Promise<MarketingSeen>;
  have?(who: string, talk: MarketingTalk): Promise<TalkReceipt>;
  /** The manager's raw reply to the take-back question. */
  takeBack?(set: ChangeSet, talk: MarketingTalk, question: string,
    seen: MarketingSeen, client?: string): Promise<unknown>;
  store(order: SearchOrder, files: Record<string, string>): Promise<void>;
  /** Keeps the delivery zip and its set-up guide where the client can
   * download it, and answers its reference. */
  storeZip(order: SearchOrder, name: string, bytes: Uint8Array):
  Promise<string>;
  /** Queues one message to the client, once per key (the outbox). */
  tell?(order: SearchOrder, key: string, kind: string,
    line: { en: string; ar: string }, at: string, link?: string):
  Promise<void>;
  /** Whether the client was really told by the message `key`, and the
   * window to judge their silence by; absent or null: silence approves
   * nothing. */
  heard?(order: SearchOrder, key: string, shownAt: string, now: string):
  Promise<{ window: number; since: string } | null>;
  /** The reminder silence stands on (silence-nudge.ts); absent: silence
   * approves nothing. */
  nudge?: {
    reminded(order: SearchOrder, base: string, end: number, now: string):
    Promise<boolean>;
    sent(order: SearchOrder, base: string, n: Nudge): Promise<unknown>;
  };
  /** Writes the set again from the client's own request; absent: the set
   * is made again from the findings. */
  revise?(set: ChangeSet, notes: string[]): Promise<ChangeSet>;
  report?(order: SearchOrder): Promise<string>;
  /** Keeps the order as it stands, in the middle of a step. */
  save?(order: SearchOrder): Promise<void>;
  /** Why no work may be delivered now (a talk not confirmed), or null.
   * The order job always gives it. */
  held?(client: string): Promise<string | null>;
  /** Client memory: the hand-over joins the client's record. */
  handedOver?(order: SearchOrder, at: string): Promise<void>;
  /** Client memory: the line that states the bar to beat, added to the
   * month's report (empty when there is no earlier figure). */
  barLine?(order: SearchOrder, at: string): Promise<string>;
  /** Reads Search Console for one week's days (the weekly note). */
  week?: WeeklyPorts["week"];
  /** Reads the month's figures for the report: Search Console when the
   * client has connected it, and the AI-answer check, capped by the
   * plan. Absent: the report shows no figure and says so. */
  facts?(order: SearchOrder): Promise<ReportFacts>;
  /** The client's connected WordPress, or null when there is none. */
  fixes?: FixDoors;
  /** Reads public pages that may list the client (read only). Absent:
   * the pack holds no placement file. */
  placementPages?(site: string): Promise<PageRead[]>;
}

/** The step that runs next, or null when the order is whole. */
export function nextStep(o: SearchOrder, at?: string): Step | null {
  return SEARCH_STEPS.find((s) => !o.done.includes(s.id)
    && (s.id !== "monthly-report" || o.monthly
      && (at === undefined || reportDue(o, at)))
    && fixApplies(o, s.id)) ?? null;
}

/** Whether the first month after the hand-over is over: the report is
 * of a month that has passed, so it is not made before. */
export function reportDue(o: SearchOrder, at: string): boolean {
  const from = o.handedAt ?? o.weekly?.from;
  if (!from) return true;
  const end = new Date(from);
  end.setUTCMonth(end.getUTCMonth() + 1);
  return Date.parse(at) >= end.getTime();
}

/** The client takes a step of theirs. Payment comes only from the
 * payment event; the read-back needs the client's own confirmation. */
export function clientStep(o: SearchOrder, id: string, proof?: string) {
  const s = SEARCH_STEPS.find((x) => x.id === id);
  if (!s || s.who !== "client") return { ok: false as const,
    why: `${id} is not a step of the client` };
  if (id === "client-approval") return { ok: false as const,
    why: "the client approves or comments on the preview" };
  if (id === "fix-approval") return { ok: false as const,
    why: "the client answers the fixes in the app" };
  const i = SEARCH_STEPS.indexOf(s);
  const before = SEARCH_STEPS.slice(0, i).find((x) => !o.done.includes(
    x.id));
  if (before) return { ok: false as const, why: `${before.id} comes first` };
  if (id === "readback" && !proof) return { ok: false as const,
    why: "the read-back needs the client's confirmation" };
  if (id === "payment" && !proof) return { ok: false as const,
    why: "payment is recorded from the payment event only" };
  o.done.push(id);
  if (id === "payment") o.paid = true;
  return { ok: true as const };
}

const need = (o: SearchOrder, id: string): string | null => {
  if (AFTER_PAYMENT.includes(id) && !o.paid) return "pay first (4rr)";
  if (id === "handover" && o.set?.approval?.verdict !== "approved") {
    return "no hand-over before the change set is approved";
  }
  if (id.startsWith("fix-") && !o.done.includes("handover")) {
    return "no fixes before the hand-over";
  }
  const held = unconfirmed(o.talks);
  if (held && (["preview", "handover", "monthly-report"].includes(id)
    || id.startsWith("fix-"))) {
    return `talk ${held.id} is not confirmed`;
  }
  if (id === "handover" && !o.approvedBy) {
    return "no hand-over before the client approves (or silence does)";
  }
  return null;
};

const delivers = (id: string) => id === "handover"
  || id === "monthly-report" || id.startsWith("fix-");

async function run(o: SearchOrder, s: Step, p: SearchPorts, at: string,
  r: Rules) {
  const why = need(o, s.id);
  if (why) throw new Error(why);
  if (s.id.startsWith("fix-")) return fixRun(o, p, s.id, at);
  if (s.id.startsWith("audit-")) {
    // everything is read before the order is changed: a retried step
    // after a failed page read never adds its findings twice
    const got = await p.audit(s.id, o.site);
    const geo = s.id === "audit-geo" && p.geoRead
      ? geoFilesOf(await p.geoRead(o.site), o.brief, at,
        o.languages) : {};
    o.findings.push(...got);
    if (Object.keys(geo).length > 0) o.geo = geo;
  } else if (s.id === "themes") {
    o.themes = themesOf({ site: o.site, at, findings: o.findings,
      ...(o.brief ? { brief: o.brief } : {}) });
    const bad = themeProblems(o.themes);
    if (bad.length > 0) throw new Error(bad.join("; "));
  } else if (s.id === "change-set") {
    const lost = unwritten(o.findings);
    if (lost.length > 0) throw new Error(`no words for ${lost.join(", ")}`);
    const asked = o.request && o.set ? o.set : null;
    o.set = asked && p.revise ? await p.revise(asked, [o.request!])
      : changeSetOf(o.site, at, o.findings, o.brief, o.languages);
    delete o.request;
    const bad = setProblems(o.set);
    if (bad.length > 0) throw new Error(bad.join("; "));
  } else if (s.id === "approval") {
    await seniorApproval(o, p, at, r);
  } else if (s.id === "preview") {
    await show(o, p, at);
  } else if (s.id === "handover") {
    const places = await placementsStep(o, p, at);
    if (places) o.placements = places;
    const langs = languagesOf(o);
    o.pack = inLanguages({ ...packFiles(o.set as ChangeSet, o.geo),
      ...placementFiles(places), ...themeFiles(o.themes, langs) }, langs);
    await p.store(o, o.pack);
    const z = await deliveryZip(o.pack, langs);
    const ref = await p.storeZip(o, z.name, z.bytes);
    o.zip = { name: z.name, paths: z.paths, ref };
    o.handedAt = at;
    startWeekly(o, at);
    await p.tell?.(o, `search/${o.id}/delivery`, "stage",
      searchLine("delivery"), at, searchPreviewLink(o));
    await p.handedOver?.(o, at);
  } else if (s.id === "monthly-report") {
    if (!o.monthly || !p.report) throw new Error("no report sold");
    await monthly(o, p, at);
  }
  return true;
}

/** The month's report, made once and filed before anything is said of
 * it: a retried step never asks the model again (the cap). */
async function monthly(o: SearchOrder, p: SearchPorts, at: string) {
  if (o.report) return;
  o.facts ??= p.facts ? await p.facts(o) : noFacts();
  const text = await p.report!(o);
  const langs = languagesOf(o);
  // the bar line has English words only until its Arabic is gated
  const bar = langs.includes("en") ? await p.barLine?.(o, at) : "";
  const parts = [bar ? `${text}\n\n${bar}` : text,
    figuresText(o.facts, langs)];
  o.report = { text: parts.join("\n\n"), madeAt: at };
  o.log.push(...parts);
  await p.save?.(o);
}

/** Lifts a stop for one more try: the failed step once. */
export function release(o: SearchOrder): void {
  const step = o.stuck?.split(":")[0] ?? "";
  if (o.attempts[step] !== undefined) o.attempts[step] = 2;
  o.stops = (o.stops ?? 0) + 1;
  delete o.stuck;
  delete o.stuckAt;
}

/** One tick: runs agent steps until the order needs the client, is
 * whole, or a step fails (retried next tick; stuck after three). A seat
 * that gave no answer is asked when the clock is due, or at once where
 * `woken`. */
export async function tick(o: SearchOrder, p: SearchPorts, at: string,
  r: Rules, woken = false): Promise<{ ran: string[]; waitingFor: string | null;
    held?: string }> {
  const ran: string[] = [];
  holdOldReturn(o, r, at);
  await watchSilence(o, p, at, r.regulated ?? false);
  for (let n = 0; n < 20 && !o.stuck && !o.closed; n += 1) {
    const s = nextStep(o, at);
    if (!s) return { ran, waitingFor: null };
    if (s.who === "client") return { ran, waitingFor: s.id };
    const held = delivers(s.id) ? await p.held?.(o.client) : null;
    if (held) return { ran, waitingFor: null, held };
    // a talk's seat has its own due time: the order's rest never holds it
    if (o.quiet?.step === s.id && !quietDue(o.quiet, at, woken)
      && ![o.asking, ...o.talks ?? []].some((t) => t && talkOwed(t, at))) {
      break;
    }
    try {
      await run(o, s, p, at, r);
      o.done.push(s.id);
      ran.push(s.id);
      delete o.quiet;
    } catch (e) {
      if (unanswered(e)) {
        o.quiet = quieted(o.quiet, s.id, at);
        if (heldDraft(e)) o.quiet.held = true;
        o.log.push(`${s.id}: no answer: ${(e as Error).message}`);
        break;
      }
      delete o.quiet;
      if (refused(e)) {
        o.stuck = `${s.id}: ${(e as Error).message}`;
        break;
      }
      o.attempts[s.id] = (o.attempts[s.id] ?? 0) + 1;
      o.log.push(`${s.id}: ${(e as Error).message}`);
      if (o.attempts[s.id]! >= 3) o.stuck = `${s.id}: ${(e as Error).message}`;
      break;
    }
  }
  return { ran, waitingFor: null };
}
