// The gate before a scheduled post is sent for a client (LEDGER 4rw,
// 4ry): the piece is approved (the client signed in, or 48 hours of
// silence for a piece that may be approved so), the file is the one
// shown, the account is the client's own and never the agency's, the
// time is ahead, and no other post sits on the same account that
// close. Pure: it reads, it never sends.
import type { MarketingPlatform } from "@payroll/contract";
import { MARKETING_LABEL_RULES } from "./prepublish-rules";

export type ScheduleApproval = { how: "client-signed-in" | "silence";
  at: string; fingerprint: string };

export type SchedulePiece = { id: string; platform: MarketingPlatform;
  accountId: string; publishAt: string; fingerprint: string;
  shownAt: string; approval: ScheduleApproval | undefined;
  /** A regulated client's piece is never approved by silence. */
  regulated: boolean; aiMade: boolean; aiLabelSet: boolean };

export type ScheduleContext = { now: string; profileId: string;
  linked: { accountId: string; platform: string; profileId: string }[];
  agencyAccountIds: string[]; silenceHours: number;
  /** Posts already sent or queued, by account. */
  taken: { accountId: string; at: string }[]; clashMinutes: number };

export type ScheduleFinding = { code: "not-approved" | "silence-early"
  | "silence-refused" | "file-changed" | "account-agency"
  | "account-not-linked" | "account-other-client" | "past" | "clash"
  | "label"; message: string };
export type ScheduleResult = { piece: string; clear: boolean;
  findings: ScheduleFinding[] };

const HOUR = 3_600_000;
const at = (s: string) => Date.parse(s);

function approvalFindings(p: SchedulePiece, c: ScheduleContext) {
  const a = p.approval;
  const out: ScheduleFinding[] = [];
  if (!a) return [{ code: "not-approved" as const,
    message: `${p.id} has no approval` }];
  if (a.fingerprint !== p.fingerprint) out.push({ code: "file-changed",
    message: `${p.id} changed after it was approved` });
  if (a.how === "silence") {
    if (p.regulated) out.push({ code: "silence-refused", message:
      `${p.id}: a regulated client's piece is never approved by silence` });
    else if (at(a.at) - at(p.shownAt) < c.silenceHours * HOUR) {
      out.push({ code: "silence-early", message: `${p.id}: silence `
        + `approved it before ${c.silenceHours} hours` });
    }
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
  if (at(p.publishAt) <= at(c.now)) out.push({ code: "past", message:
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
  const rule = MARKETING_LABEL_RULES[p.platform];
  return p.aiMade && rule.asks !== false && !p.aiLabelSet
    && rule.how === "field" ? [{ code: "label", message:
      `${p.id}: the AI label (${rule.field}) is not set` }] : [];
}

/** One result per piece. A piece in the same batch counts as taken for
 * the others, so two posts on one account cannot land together. */
export function marketingSchedulePrepublish(pieces: SchedulePiece[],
  c: ScheduleContext): ScheduleResult[] {
  return pieces.map((p) => {
    const findings = [...approvalFindings(p, c), ...accountFindings(p, c),
      ...timeFindings(p, c, pieces), ...labelFindings(p)];
    return { piece: p.id, clear: findings.length === 0, findings };
  });
}
