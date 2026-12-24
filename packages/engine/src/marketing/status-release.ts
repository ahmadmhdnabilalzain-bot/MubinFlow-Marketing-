import {
  marketingDraftJudge, marketingScoredPass,
} from "./draft-judge";
import { marketingShowerOf } from "./shower";
import {
  MARKETING_ACTION_CLASSES,
  MARKETING_LIFECYCLE,
} from "@payroll/contract";
import { marketingApprovalRequired, marketingIsAgentName } from "./common";
import { marketingStandingCovers } from "./standing-cover";
import { badDate, done, no, wrongStatus } from "./status-core";
import type { MarketingMoveContext as Ctx, Out } from "./status-core";
import type { MarketingMove } from "./status-moves";

type Release = Extract<MarketingMove, { kind: "release" }>;
type ClientMove = Extract<MarketingMove, { kind: "client-approve" }>;

const asRefusal = (): Out => no("invalid-move", "The move is not valid.");

/** True when the context and the move are objects of the right kind. */
function readable(c: unknown, m: unknown): boolean {
  try { return looksReadable(c, m); } catch { return false; }
}

function looksReadable(c: unknown, m: unknown): boolean {
  const k = c as Partial<Ctx> | null;
  return typeof k === "object" && k !== null && typeof k.env === "object"
    && k.env !== null && typeof k.row === "object" && k.row !== null
    && typeof k.entry === "object" && k.entry !== null
    && typeof k.facts === "object" && k.facts !== null
    && typeof m === "object" && m !== null;
}

/** Records the client's approval of a signed-off document. */
export function marketingClientApprove(c: Ctx, m: ClientMove): Out {
  if (!readable(c, m)) return asRefusal();
  try { return approve(c, m); } catch { return asRefusal(); }
}

function approve(c: Ctx, m: ClientMove): Out {
  if (c.env.status !== "signed-off") return wrongStatus(c, "be approved");
  if (c.row.clientApproval === "none") {
    return no("no-client-approval", "The client approves nothing here.");
  }
  if (marketingApprovalRequired(c.entry, c.facts.major) && !c.env.approval) {
    return no("approval-missing", "The approval comes first.");
  }
  if (c.env.clientApproval) {
    return no("already-client-approved", "The client already approved.");
  }
  const bad = badDate(c, m.date);
  const { kind: _kind, ...rest } = m;
  return bad ?? done(c.env, { clientApproval: rest });
}

type Back = Extract<MarketingMove, { kind: "client-return" }>;

/** The client sends a signed-off document back to its maker: it goes
 * to changes-requested, its sign-off and approvals are dropped, and
 * its maker puts it right and submits it again. */
export function marketingClientReturn(c: Ctx, m: Back): Out {
  if (!readable(c, m)) return asRefusal();
  try { return clientBack(c, m); } catch { return asRefusal(); }
}

function clientBack(c: Ctx, m: Back): Out {
  if (c.env.status !== "signed-off") return wrongStatus(c, "be returned");
  if (c.row.clientApproval === "none") {
    return no("no-client-approval", "The client approves nothing here.");
  }
  if (c.env.clientApproval) {
    return no("already-client-approved", "The client already approved.");
  }
  const bad = badDate(c, m.date);
  if (bad) return bad;
  const { signOff: _s, clientApproval: _a, approval: _p, ...rest } = c.env;
  return { ok: true, envelope: { ...rest, status: "changes-requested" } };
}

function needsClient(c: Ctx, m: Release): boolean {
  const word = c.row.clientApproval;
  return word === "always"
    || (word === "unless-standing" && m.standingRelease === undefined);
}

type Ours = Extract<MarketingMove, { kind: "source-corrected" }>;

/** Our own act, never the client's: what the document was built from
 * was corrected before the client approved it, so it is built again. */
export function marketingSourceCorrected(c: Ctx, m: Ours): Out {
  if (!readable(c, m)) return asRefusal();
  try { return reopen(c, m); } catch { return asRefusal(); }
}

/** The same bars as a client's return: signed off, client approves it,
 * not approved yet. */
function reopen(c: Ctx, m: Ours): Out {
  return clientBack(c, { kind: "client-return", name: m.by, role: m.by,
    date: m.date });
}

/** A document with no signer carries its client approval in the release. */
function carried(c: Ctx, m: Release): Out | null {
  const own = c.entry.signOff === null && needsClient(c, m);
  if (!own) {
    return m.clientApproval === undefined ? null : no(
      "client-approval-unexpected", "This release takes no client approval.");
  }
  if (m.clientApproval === undefined) {
    return no("client-approval-not-given", "The release must carry the "
      + "client's name, role, date and proof.");
  }
  const bad = badDate(c, m.clientApproval.date);
  if (bad) return bad;
  return m.date < m.clientApproval.date ? no("date-too-early",
    "The release is dated before the client approval it carries.") : null;
}

/** The standing kinds that waive this document: the data's own list
 * from the lifecycle row, narrowed (never widened) by the facts. */
function waived(c: Ctx): readonly string[] {
  const rows = MARKETING_LIFECYCLE as unknown as Record<string,
    { waivedBy?: readonly string[] }>;
  const own = rows[c.env.artifact]?.waivedBy ?? [];
  const narrow = c.facts.waivedBy;
  return narrow === undefined ? own : own.filter((k) => narrow.includes(k));
}

/** The standing release a release names must be a live one of the client. */
function standing(c: Ctx, m: Release): Out | null {
  if (m.standingRelease === undefined) return null;
  const rec = c.facts.standingRelease;
  const bad = (why: string) => no("standing-release-invalid", why);
  if (!rec) return bad("The standing release named is not given.");
  if (rec.id !== m.standingRelease) return bad("Another record is named.");
  const covers = marketingStandingCovers({ artifact: c.env.artifact,
    client: c.env.client, level: m.level, today: c.facts.today,
    records: [rec], waivedBy: waived(c) });
  return covers.ok ? null : bad(covers.message);
}

/** Who may release (LEDGER 4qp): the client's own release for `client`,
 * the named seat for `agent`; a row of ours (`person`, `operator`) is
 * refused, as no step of an order waits on a person of ours. */
function releaser(c: Ctx, m: Release): Out | null {
  const how: string | undefined = c.row.releasedBy;
  if (how === "client") {
    return marketingIsAgentName(m.by)
      ? no("not-a-person", "The client releases this, not an agent.")
      : null;
  }
  if (how === "agent") {
    return m.by === c.row.releaseSeat ? null
      : no("wrong-actor", `Only the ${c.row.releaseSeat} seat releases `
        + "this document.");
  }
  return no("released-by-unknown", "This document names no releaser the "
    + "product accepts (client, agent or show).");
}

/** A signer-less client document leaves draft only on a scored pass. */
function unpassed(c: Ctx): Out | null {
  const judge = marketingDraftJudge(c.env.artifact, c.env.author);
  if (judge === null) return null;
  if (!marketingScoredPass(c.env)) {
    return no("rubric-scores", `${c.env.artifact} waits for a scored pass by `
      + `${judge}.`);
  }
  const left = c.required.filter((r) => r !== c.env.author
    && !c.env.reviews.some((v) => v.by === r && v.verdict === "agree"));
  return left.length === 0 ? null : no("reviews-missing",
    `${c.env.artifact} waits for a review by ${left.join(" and ")}.`);
}

function gate(c: Ctx, m: Release): Out | null {
  if (!c.row.release) {
    return no("not-releasable", "This kind of document is never released.");
  }
  const fromDraft = c.env.status === "draft" && c.entry.signOff === null;
  if (c.env.status !== "signed-off" && !fromDraft) {
    return wrongStatus(c, "be released");
  }
  if (c.row.releasedBy === "show") {
    return no("released-by-show", "This document is released by being "
      + "shown, not by a person.");
  }
  const waits = fromDraft ? unpassed(c) : null;
  if (waits) return waits;
  const by = releaser(c, m);
  if (by) return by;
  if (m.level === 0 && m.standingRelease !== undefined) {
    return no("standing-at-level-0", "Level 0 has no standing release.");
  }
  return standing(c, m);
}

function checks(c: Ctx, m: Release): Out | null {
  if (marketingApprovalRequired(c.entry, c.facts.major) && !c.env.approval) {
    return no("approval-missing", "The approval is not there.");
  }
  const bad = carried(c, m);
  if (bad) return bad;
  if (m.clientApproval === undefined && needsClient(c, m)
    && !c.env.clientApproval) {
    return no("client-approval-missing", "The client has not approved.");
  }
  return badDate(c, m.date);
}

/** Releases a document: a person's act, with every gate in place. */
export function marketingRelease(c: Ctx, m: Release): Out {
  if (!readable(c, m)) return asRefusal();
  try { return release(c, m); } catch { return asRefusal(); }
}

function release(c: Ctx, m: Release): Out {
  const bad = gate(c, m) ?? checks(c, m);
  if (bad) return bad;
  const { kind: _kind, standingRelease, clientApproval, ...rest } = m;
  const r = standingRelease === undefined ? rest : { ...rest, standingRelease };
  const patch: Parameters<typeof done>[1] = { status: "released",
    release: r };
  if (clientApproval !== undefined) patch.clientApproval = clientApproval;
  return done(c.env, patch);
}

type Show = Extract<MarketingMove, { kind: "show" }>;

/** Who may show: the document's shower; the producer alone is told
 * apart so that a producer with no shown class is named. */
function showerOf(c: Ctx, by: string): "ok" | "wrong-actor" | "no-class" {
  const shower = marketingShowerOf(c.entry);
  if (shower === by) return "ok";
  return by === c.entry.producer ? "no-class" : "wrong-actor";
}

/** Shows a document to the client, which releases it: the producer's
 * act, for a document whose row says `releasedBy: "show"`, and only by
 * an agent that owns a shown-to-client class in the product. */
export function marketingShow(c: Ctx, m: Show): Out {
  if (!readable(c, m)) return asRefusal();
  try { return show(c, m); } catch { return asRefusal(); }
}

function show(c: Ctx, m: Show): Out {
  if (c.row.releasedBy !== "show" || !c.row.release) {
    return no("not-shown", "This document is not released by being shown.");
  }
  const who = showerOf(c, m.by);
  if (who === "wrong-actor") {
    return no("wrong-actor", "Only the producer, or the account manager "
      + "for a maker's document, shows the document.");
  }
  if (who === "no-class") {
    return no("no-showing-class", "No class in the product lets this agent "
      + "show a document to the client.");
  }
  const fromDraft = c.env.status === "draft" && c.entry.signOff === null;
  if (c.env.status !== "signed-off" && !fromDraft) {
    return wrongStatus(c, "be shown");
  }
  const waits = fromDraft ? unpassed(c) : null;
  if (waits) return waits;
  if (marketingApprovalRequired(c.entry, c.facts.major) && !c.env.approval) {
    return no("approval-missing", "The approval is not there.");
  }
  return badDate(c, m.date) ?? done(c.env, { status: "released",
    release: { by: m.by, date: m.date, level: m.level } });
}
