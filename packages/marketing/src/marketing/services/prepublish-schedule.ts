// The gate before a scheduled post is sent for a client (LEDGER 5di,
// 4ry): the piece is approved (the client signed in, or 48 hours of
// silence for a piece that may be approved so), the file is the one
// shown, the account is the client's own and never the agency's, the
// time is ahead, and no other post sits on the same account that
// close. Pure: it reads, it never sends.
import type { MarketingPlatform } from "@payroll/contract";
import { marketingSilenceVerdict } from "@payroll/engine/marketing";
import {
  MARKETING_LABEL_RULES, marketingLabelRequired,
} from "./prepublish-rules";

export type ScheduleApproval = { how: "client-signed-in" | "silence";
  at: string; fingerprint: string };

export type SchedulePiece = { id: string; platform: MarketingPlatform;
  accountId: string; publishAt: string; fingerprint: string;
  shownAt: string; approval: ScheduleApproval | undefined;
  /** A regulated client's piece is never approved by silence. */
  regulated: boolean; aiMade: boolean; aiLabelSet: boolean;
  /** Why the files cannot go out (missing, wrong type, too big). */
  mediaFault?: string };

export type ScheduleContext = { now: string; profileId: string;
  linked: { accountId: string; platform: string; profileId: string }[];
  agencyAccountIds: string[]; silenceHours: number | "never";
  /** Posts already sent or queued, by account. */
  taken: { accountId: string; at: string }[]; clashMinutes: number };

export type ScheduleFinding = { code: "not-approved" | "silence-early"
  | "silence-refused" | "file-changed" | "account-agency"
  | "account-not-linked" | "account-other-client" | "past" | "clash"
  | "label" | "media"; message: string };
export type ScheduleResult = { piece: string; clear: boolean;
  findings: ScheduleFinding[] };

const at = (s: string) => Date.parse(s);

function approvalFindings(p: SchedulePiece, c: ScheduleContext) {
  const a = p.approval;
  const out: ScheduleFinding[] = [];
  if (!a) return [{ code: "not-approved" as const,
    message: `${p.id} has no approval` }];
  if (a.fingerprint !== p.fingerprint) out.push({ code: "file-changed",
    message: `${p.id} changed after it was approved` });
  if (a.how === "silence") {
    // one silence rule: the engine's (LEDGER 4ry, 4ft)
    const v = marketingSilenceVerdict({ artifact: "copy-deliverable",
      step: "client-approve", shownAt: p.shownAt, now: a.at,
      window: c.silenceHours, regulated: p.regulated });
    if (!v.approved) out.push({ code: v.why === "not-yet" ? "silence-early"
      : "silence-refused", message: `${p.id}: ${v.message}` });
  }
  return out;
}

function accountFindings(p: SchedulePiece, c: ScheduleContext) {
  if (c.agencyAccountIds.includes(p.accountId)) {
    return [{ code: "account-agency" as const, message:
      `${p.id}: ${p.accountId} is an account of the agency` }];
  }
  const own = c.linked.find((x) => x.accountId === p.accountId);
  if (!own) return [{ code: "account-not-linked" as const, message:
    `${p.id}: ${p.accountId} is not linked by the client` }];
  return own.profileId === c.profileId && own.platform === p.platform ? []
    : [{ code: "account-other-client" as const, message:
      `${p.id}: ${p.accountId} is not this client's ${p.platform}` }];
}

function timeFindings(p: SchedulePiece, c: ScheduleContext,
  others: SchedulePiece[]) {
  const out: ScheduleFinding[] = [];
  // a time that cannot be read is no time ahead
  if (!(at(p.publishAt) > at(c.now))) out.push({ code: "past", message:
    `${p.id} is set for a time that has gone` });
  const near = [...c.taken, ...others.filter((o) => o.id !== p.id)
    .map((o) => ({ accountId: o.accountId, at: o.publishAt }))]
    .some((t) => t.accountId === p.accountId && Math.abs(at(t.at)
      - at(p.publishAt)) < c.clashMinutes * 60_000);
  if (near) out.push({ code: "clash", message: `${p.id} is within `
    + `${c.clashMinutes} minutes of another post on the account` });
  return out;
}

function labelFindings(p: SchedulePiece): ScheduleFinding[] {
  if (!p.aiMade || p.aiLabelSet || !marketingLabelRequired(p.platform)) {
    return [];
  }
  const r = MARKETING_LABEL_RULES[p.platform];
  return [{ code: "label", message: `${p.id}: ${r.how === "field"
    ? `the AI label (${r.field}) is not set`
    : "no AI label is recorded: set it in the app and record it"}` }];
}

function mediaFindings(p: SchedulePiece): ScheduleFinding[] {
  return p.mediaFault ? [{ code: "media", message:
    `${p.id}: ${p.mediaFault}` }] : [];
}

/** One result per piece. A piece in the same batch counts as taken for
 * the others, so two posts on one account cannot land together. */
export function marketingSchedulePrepublish(pieces: SchedulePiece[],
  c: ScheduleContext): ScheduleResult[] {
  return pieces.map((p) => {
    const findings = [...approvalFindings(p, c), ...accountFindings(p, c),
      ...timeFindings(p, c, pieces), ...labelFindings(p),
      ...mediaFindings(p)];
    return { piece: p.id, clear: findings.length === 0, findings };
  });
}
