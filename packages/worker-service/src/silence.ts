// Silence approves a piece. The engine judges (`marketingSilenceVerdict`);
// this finds what waits, keeps the time each piece began to wait, makes
// the move on the document and tells the client. It never approves a
// plan, a budget, a recommendation, a regulated client's piece, or
// anything a person must release; the engine says so, not this file.
import { reminded } from "./silence-nudge";
import { MARKETING_SILENCE_DOCUMENTS } from "@payroll/contract";
import {
  marketingApplyMove, marketingIsPieceDocument,
  marketingIsSilenceProof, marketingSilenceProof,
  marketingSilenceVerdict, type MarketingMove, type MarketingStep,
} from "@payroll/engine/marketing";
import {
  chosenHours, later, noteUnread, toldAt, watchUnsent,
} from "./answer-window";
import {
  marketingAboutDocument, marketingKeyedId, marketingOk, marketingPieceIdOf,
  marketingAskOrder, marketingJudged, marketingRefuse, marketingTalkShut,
} from "@payroll/marketing/marketing";
import { clientTold } from "./client-told";
import { mailPiece } from "./piece-mail";
import type { ServiceRecords } from "./records";
import { talkHoldRow } from "./talk-holds";
import { CLIENT_RULES_DEFAULT, type ClientRules } from "./settings";
import type { ServicePorts } from "./types";
import type { ClientWork } from "./work";

/** The name and role the move carries: never a person's. */
export const SILENCE_NAME = "Silence rule";
export const SILENCE_ROLE = "approved by silence";

/** One piece approved by silence. */
export type SilenceDone = { artifact: string; version: number;
  key: string; hours: number; window: number; kind: string };

type Seen = { at: string };
type Stage = "first" | "final";
const PIECE_STEPS = ["client-approve", "release"];

/** The client's rules; `unread` when they could not be read. */
export type ReadRules = ClientRules & { unread?: true };

/** The client's rules, as the application keeps them. When they cannot
 * be read nothing is approved by silence: the answer is "never". */
export async function rulesOf(records: ServiceRecords, client: string,
  ports?: ServicePorts): Promise<ReadRules> {
  const unread = (timeZone: string): ReadRules =>
    ({ silenceHours: "never", timeZone, unread: true });
  let rules: ClientRules | undefined;
  try {
    rules = await rulesFromRecords(records, client);
    const st = ports ? await ports.store.get(client, "settings", client)
      : undefined;
    if (st && !st.ok && st.code && st.code !== "not-found") {
      return unread(rules.timeZone);
    }
    const rec = st?.ok ? st.record as unknown as Record<string, unknown>
      : undefined;
    // the client's own setting, once the contract holds it: whole hours
    // from 1 to 720, null for never, absent for the default
    if (rec && Object.hasOwn(rec, "silenceApprovesAfterHours")) {
      const v = rec["silenceApprovesAfterHours"];
      if (v === null) return { ...rules, silenceHours: "never" };
      if (typeof v === "number") return { ...rules, silenceHours: v };
    }
    return rules;
  } catch {
    return unread(rules?.timeZone ?? CLIENT_RULES_DEFAULT.timeZone);
  }
}

async function rulesFromRecords(records: ServiceRecords, client: string):
  Promise<ClientRules> {
  const own = await records.get<Partial<ClientRules>>("client-rules",
    client);
  const w = own?.silenceHours;
  return { silenceHours: w === "never" || typeof w === "number" ? w
    : CLIENT_RULES_DEFAULT.silenceHours,
  timeZone: typeof own?.timeZone === "string" ? own.timeZone
    : CLIENT_RULES_DEFAULT.timeZone };
}

const idOf = (c: string, s: MarketingStep) =>
  `${c}/${s.artifact}/${s.version}/${s.key ?? "-"}`;

/** When a piece began to wait for the client: the instant the service
 * first saw it wait, unless the application has said when it showed it
 * (`shown` records), whichever is later. */
async function shownAt(records: ServiceRecords, id: string, now: string):
  Promise<string> {
  const told = await records.get<Seen>("shown", id);
  const first = await records.get<Seen>("waiting-since", id);
  if (first === undefined && told === undefined) {
    await records.put("waiting-since", id, { at: now });
    return now;
  }
  const times = [first?.at, told?.at].filter((x): x is string =>
    x !== undefined).sort();
  return times[times.length - 1]!;
}

export async function ownerOf(ports: ServicePorts, client: string) {
  const sw = await ports.store.get(client, "switch", client);
  return sw.ok ? sw.record.changedBy.userId : undefined;
}

export async function move(ports: ServicePorts, w: ClientWork,
  s: MarketingStep, proof: string, today: string): Promise<boolean> {
  const m: MarketingMove = s.kind === "release"
    ? { kind: "release", by: SILENCE_NAME, date: today,
      level: w.view.level }
    : { kind: "client-approve", name: SILENCE_NAME, role: SILENCE_ROLE,
      date: today, proof };
  // filed after: a refused move undoes what it wrote
  let untold: { subject: string; orders: string[] } | undefined;
  const tx = await ports.store.transaction(w.client, async (t) => {
    const l = await t.list(w.client, "document", (d) =>
      d.envelope.artifact === s.artifact && d.envelope.version === s.version
      && d.key === s.key
      && (!s.period || !d.period || d.period === s.period));
    if (!l.ok) return marketingRefuse("not-found", "the piece is gone");
    const able = l.records.flatMap((x) => {
      const r = marketingApplyMove(x.record.envelope, m, { today,
        major: w.view.major, newerSignedOff: false });
      return r.ok ? [{ ...x, envelope: r.envelope }] : [];
    });
    // one document left waiting under its own job is its own; else it is
    // asked, and each answer serves the one it names
    const rows = able.map((x) => x.record);
    const own = rows.length === 1 && rows[0]!.jobNumber;
    const subject = `order silence ${s.artifact} ${s.key ?? s.version} ${
      rows.map((r) => r.jobNumber ?? "-").join("+")}`;
    const got = own ? { mine: rows } : await marketingJudged(t, w.client,
      rows, { period: s.period }, subject);
    if (got.ask) untold = { subject, orders: got.ask };
    const d = able.find((x) => x.record === got.mine[0]);
    if (!d) return marketingRefuse("not-found", "nothing to approve");
    const put = await t.replace(w.client, "document",
      { ...d.record, envelope: d.envelope }, d.version);
    return put.ok ? marketingOk() : marketingRefuse("store", put.message);
  });
  if (untold) {
    await marketingAskOrder(ports.store, w.client, untold.subject,
      untold.orders,
      new Date().toISOString());
  }
  return tx.ok;
}

async function tell(ports: ServicePorts, w: ClientWork, s: MarketingStep,
  now: string, kind: string) {
  const id = marketingKeyedId("silence", w.client, s.artifact,
    String(s.version), s.key ?? "-", kind);
  await ports.audit.append(w.client, { who: { kind: "agent",
    agent: "account-manager" }, at: now, kind: "move", refersTo: [id],
  idempotencyKey: marketingKeyedId("audit-silence", id) });
  const owner = await ownerOf(ports, w.client);
  if (owner === undefined) return;
  await ports.notify.put(w.client, { to: { kind: "user", userId: owner,
    role: "client-owner" }, kind: "to-read", refersTo: [id],
  idempotencyKey: marketingKeyedId("tell-silence", id) });
}

/** What the client's revisions say of the previews: the posts revised,
 * and for each document the version its revised post was built from. */
export type Revised = { posts: Set<string>;
  built: Map<string, number> };

/** The preview a piece waits on is the final one when the client has
 * asked a revision of it (LEDGER 4ft: 24 h, then silence approves). */
export function isFinalPreview(s: MarketingStep, r: Revised,
  ids: readonly string[] = s.key === undefined ? [] : [s.key]): boolean {
  if (ids.some((id) => r.posts.has(id))) return true;
  const was = r.built.get(s.artifact);
  return was !== undefined && s.version > was;
}

/** The ids a client change may name for a piece: its slot's, its
 * campaign's, or its own key (a request's id is its key). */
const pieceIds = (client: string, key: string) => [key,
  marketingPieceIdOf(client, key, "slot"),
  marketingPieceIdOf(client, key, "campaign")];

async function revisedPieces(ports: ServicePorts, client: string,
  job: string | undefined): Promise<Revised> {
  const out: Revised = { posts: new Set(), built: new Map() };
  const l = await ports.store.list(client, "client-change");
  if (!l.ok) return out;
  for (const r of l.records) {
    const c = r.record;
    if (c.revision === undefined || c.about.type !== "piece") continue;
    const p = await ports.store.get(client, "post", c.about.post);
    // another order's revision says nothing of this piece
    if (p.ok && job && p.record.jobNumber && p.record.jobNumber !== job) {
      continue;
    }
    out.posts.add(c.about.post);
    for (const b of p.ok ? p.record.builtFrom : []) {
      out.built.set(b.artifact, Math.min(b.version,
        out.built.get(b.artifact) ?? b.version));
    }
  }
  return out;
}

/** Approves each piece that has waited past its client's window. The
 * pieces it approved, in order. */
export async function approveBySilence(ports: ServicePorts,
  records: ServiceRecords, w: ClientWork, now: string):
  Promise<SilenceDone[]> {
  const rules = await rulesOf(records, w.client, ports);
  const unread = rules.unread === true;
  await noteUnread(records, w.client, unread, now);
  const answer = w.view.regulated ? null : chosenHours(rules.silenceHours);
  const done: SilenceDone[] = [];
  const docs = await ports.store.list(w.client, "document");
  for (const s of w.waiting.filter((x) => PIECE_STEPS.includes(x.kind)
    && x.key !== undefined)) {
    const d = docs.ok ? docs.records.find((r) => r.record.key === s.key
      && r.record.envelope.artifact === s.artifact
      && r.record.envelope.version === s.version
      && (!s.period || !r.record.period || r.record.period === s.period))
      : undefined;
    if (!d) continue;
    const revised = await revisedPieces(ports, w.client,
      d.record.jobNumber);
    let since = await shownAt(records, idOf(w.client, s), now);
    let window = rules.silenceHours;
    // every document silence can approve is mailed to the client
    if (marketingIsPieceDocument(s.artifact)
      || MARKETING_SILENCE_DOCUMENTS.includes(s.artifact)) {
      // the client is told their own window, so not while it is unread;
      // and the window runs only from when they were really told
      if (unread) continue;
      const key = `piece/${s.artifact}/${s.version}/${s.key ?? "-"}`;
      const was = await toldAt(records, w.client, `${key}/preview`);
      const waited = was === null ? 0 : Math.max(0, (Date.parse(now)
        - Date.parse(later(since, was))) / 3_600_000);
      await mailPiece(ports, records, w.client, s, now, waited, answer);
      const heard = await clientTold(ports, records, w.client, {
        base: key, keys: [`${key}/preview`], shownAt: since, now,
        hours: answer });
      if (!heard) continue;
      window = heard.window;
      since = heard.since;
    }
    const v = marketingSilenceVerdict({ artifact: s.artifact,
      step: s.kind as "client-approve" | "release",
      approvedBySilence: marketingIsSilenceProof(
        d.record.envelope.clientApproval?.proof),
      shownAt: since, now, window,
      regulated: w.view.regulated,
      stage: (isFinalPreview(s, revised, pieceIds(w.client, s.key!))
        ? "final" : "first") as Stage });
    if (!v.approved && !(v.why === "not-yet"
      && s.kind === "client-approve")) continue;
    const base = `piece/${s.artifact}/${s.version}/${s.key ?? "-"}`;
    if (s.kind === "client-approve" && !await reminded(
      { host: { ports }, records }, w.client, { base, scope: base, now,
        end: Date.parse(since) + Number(window) * 3_600_000 })
      || !v.approved) continue;
    // the silence yes is counted only when the piece could go
    const shut = await marketingTalkShut(ports.store, w.client,
      marketingAboutDocument(d.record));
    await talkHoldRow(records, w.client,
      `silence/${s.artifact}/${s.version}/${s.key}`, shut, now);
    if (shut) continue;
    const proof = marketingSilenceProof(v.window, v.hoursWaited);
    if (!await move(ports, w, s, proof, w.view.today)) continue;
    await tell(ports, w, s, now, s.kind);
    done.push({ artifact: s.artifact, version: s.version, key: s.key!,
      hours: v.hoursWaited, window: v.window, kind: s.kind });
  }
  await watchUnsent(records, w.client, now);
  return done;
}
