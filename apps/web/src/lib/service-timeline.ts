// What the records of a social, logo or ads order say (LEDGER 4yn). A
// line is dated only where a record holds its date; a result recorded
// with no date counts as done and is not listed. Only step names and
// times leave this file.
import type { LogoEvent, AdsStep } from
  "@payroll/marketing-worker-service";
import {
  type TimelineFact, type TimelineRecords,
  type TimelineStep,
} from "./order-timeline";

/** Flow steps left out of each list of steps to come: internal checks,
 * or work that only follows a change (shown as "with us"). */
export const OMITTED = {
  // videos are made one by one from approved scripts
  social: ["video"],
  logo: ["intake", "naming", "routes-more", "adjust", "fix", "revise",
    "kit-gates", "approval"],
  ads: ["running"],
};

export type ServiceView = { facts: TimelineFact[]; passed: string[];
  withUs: boolean };

const fact = (step: TimelineStep, at: string | undefined):
  TimelineFact[] => at ? [{ step, at }] : [];
const when = (b: unknown, word: string) => b ? [word] : [];

export type SocialRaw = {
  facts?: { briefConfirmed?: boolean; paid?: boolean;
    payment?: { at: string } | undefined } | undefined;
  rec?: { made?: boolean; delivered?: boolean;
    pieces?: { status: string; shownAt?: string }[] } | undefined;
  acts: { kind: string; at: string }[];
  delivery?: { at: string } | undefined };

const ACT: Record<string, TimelineStep> = { approve: "social-approved",
  "script-approve": "social-approved", comment: "social-changed",
  "script-edit": "social-changed" };

export function socialView(r: SocialRaw): ServiceView {
  const pieces = r.rec?.pieces ?? [];
  const shown = pieces.flatMap((p) => p.shownAt ? [p.shownAt] : [])
    .sort()[0];
  const approved = pieces.length > 0
    && pieces.every((p) => p.status === "approved");
  return {
    facts: [...fact("paid", r.facts?.payment?.at),
      ...fact("social-shown", shown),
      ...r.acts.flatMap((a) => ACT[a.kind]
        ? fact(ACT[a.kind]!, a.at) : []),
      ...fact("social-delivered", r.delivery?.at)],
    passed: [...when(r.facts?.briefConfirmed, "social-brief"),
      ...when(r.facts?.paid, "paid"),
      ...when(r.rec?.made, "social-made"),
      ...when(approved, "social-all-approved"),
      ...when(r.rec?.delivered, "finished")],
    withUs: pieces.some((p) => p.status === "revising"),
  };
}

export type LogoRaw = { file?: { opened: string;
  payment?: { at: string } | undefined } | undefined;
  events: LogoEvent[] };

const LOGO_STEP: Partial<Record<LogoEvent["kind"], TimelineStep>> = {
  "more-asked": "logo-more", picked: "logo-picked",
  feedback: "logo-changed", "revision-asked": "logo-changed",
  adjusted: "logo-updated", "revision-made": "logo-updated",
  fixed: "logo-updated", accepted: "logo-accepted" };

const count = (e: LogoEvent[], ...k: string[]) =>
  e.filter((x) => k.includes(x.kind)).length;
const last = (e: LogoEvent[], ...k: string[]) =>
  e.reduce((n, x, i) => k.includes(x.kind) ? i : n, -1);

export function logoView(r: LogoRaw): ServiceView {
  const e = r.events;
  const facts = e.flatMap((x): TimelineFact[] => {
    if (x.kind === "routes") {
      return x.routes === 5 ? fact("logo-shown", x.at) : [];
    }
    const step = LOGO_STEP[x.kind];
    return step && "at" in x ? fact(step, x.at) : [];
  });
  const withUs = count(e, "feedback") > count(e, "adjusted")
    || count(e, "revision-asked") > count(e, "revision-made", "fixed");
  const kit = last(e, "kit");
  const changed = last(e, "revision-made", "fixed", "adjusted");
  const reopened = last(e, "feedback", "revision-asked",
    "revision-made", "fixed", "adjusted", "kit");
  // a second set was asked for and is not made yet
  const sets = e.filter((x) => x.kind === "routes" && x.routes === 5);
  const awaited = count(e, "more-asked") > 0 && sets.length < 2
    && !count(e, "picked");
  return {
    facts: [...fact("paid", r.file?.payment?.at), ...facts],
    passed: [...when(count(e, "brief-confirmed"), "logo-brief"),
      ...when(count(e, "paid"), "paid"),
      // a kit made before the last change is rebuilt
      ...when(kit >= 0 && kit > changed, "logo-kit"),
      // an acceptance older than a later change does not count
      ...when(reopened > last(e, "accepted"), "accept-stale"),
      ...when(awaited, "ideas-stale"),
      ...when(count(e, "delivered"), "finished")],
    withUs,
  };
}

export type AdsRaw = { config?: { paidAt: string } | undefined;
  state?: { step: AdsStep;
    creatives: Record<string, { shownAt?: string }>;
    money?: { at: string } | undefined;
    launched: Partial<Record<string, { at: string }>> } | undefined };

/** What each step of the ads machine has finished when it is passed. */
const ADS_DONE: [AdsStep, string][] = [["link", "ads-linked"],
  ["plan", "ads-planned"], ["creatives", "ads-creatives-done"],
  ["build", "ads-built"], ["money", "ads-money"],
  ["launch", "ads-live"]];

export function adsView(r: AdsRaw): ServiceView {
  const s = r.state;
  const first = (times: (string | undefined)[]) =>
    times.flatMap((t) => t ? [t] : []).sort()[0];
  const at = s?.step === "running" ? ADS_DONE.length
    : ADS_DONE.findIndex(([step]) => step === s?.step);
  return {
    facts: [...fact("paid", r.config?.paidAt),
      ...fact("ads-shown", first(Object.values(s?.creatives ?? {})
        .map((c) => c.shownAt))),
      ...fact("ads-money", s?.money?.at),
      ...fact("ads-live", first(Object.values(s?.launched ?? {})
        .map((l) => l?.at)))],
    passed: [...when(r.config, "paid"),
      ...ADS_DONE.slice(0, Math.max(at, 0)).map(([, done]) => done),
      ...when(s?.step === "running", "finished")],
    withUs: false,
  };
}

/** What a website order's records answer beyond its timeline lines:
 * results filed, the motion choice, and a change still being made. */
export function siteView(r: TimelineRecords): Omit<ServiceView, "facts"> {
  const docs = r.documents ?? [];
  // the latest version counts, unless it was sent back
  const filed = (a: string) => {
    const d = docs.filter((x) => x.envelope.artifact === a)
      .sort((x, y) => x.envelope.version - y.envelope.version).at(-1);
    return d && d.envelope.status !== "changes-requested";
  };
  const choice = docs.filter((d) =>
    d.envelope.artifact === "website-motion-choice")
    .sort((a, b) => a.envelope.version - b.envelope.version).at(-1);
  const motion = (choice?.body as { choice?: { motion?: string } }
    | undefined)?.choice?.motion;
  const latest = (times: string[]) => times.sort().at(-1) ?? "";
  const asked = latest((r.changes ?? []).map((c) => c.askedAt));
  const rebuilt = latest((r.history ?? []).filter((h) =>
    h.step === "website-build" && (h.kind === "version-saved"
      || h.kind === "sign-off")).map((h) => h.at));
  const approved = latest((r.approvals ?? []).map((a) => a.at));
  return {
    passed: [...when(filed("website-design"), "design-filed"),
      ...when(motion && motion !== "static", "motion-applies"),
      ...when(filed("website-motion"), "motion-filed"),
      ...when(asked && approved < asked, "approval-stale")],
    withUs: asked > "" && rebuilt <= asked && approved < asked,
  };
}
