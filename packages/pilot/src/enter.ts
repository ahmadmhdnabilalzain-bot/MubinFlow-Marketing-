// Enters what the decisions file holds, through the same services a
// screen would call, signed in as the person who gave each decision.
// Nothing is invented: a decision enters when what it answers waits.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import {
  marketingIsPieceDocument, marketingScreenOf, type MarketingStep,
} from "@payroll/engine/marketing";
import type { Decision, Decisions } from "./decisions";
import type { Pilot } from "./host";
import {
  noteAttached, noteEntered, readEntered, type Entered,
} from "./ledger";

/** `early`: not a fault, the decision waits for what it answers. */
type Out = { ok: true; result: string }
  | { ok: false; message: string; early?: boolean };
const fail = (message: string): Out => ({ ok: false, message });
const said = (a: { ok: boolean; message?: unknown; code?: unknown }) =>
  `${String(a.code ?? "refused")}: ${String(a.message ?? "")}`;

/** A uuid made from a decision's id, so entering twice is one act. */
export function uuidOf(id: string): string {
  const h = createHash("sha256").update(`pilot:${id}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${
    h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** The signed-in sessions of a pilot, one for each person. */
export function sessions(p: Pilot, d: Decisions) {
  const held = new Map<string, string>();
  return (by: string): string | undefined => {
    const person = d.people[by];
    if (!person) return undefined;
    const have = held.get(by);
    if (have) return have;
    const r = p.host.test.identity.signIn(person,
      person.role === "operator" ? null : d.client);
    if (!r.ok) return undefined;
    held.set(by, r.session);
    return r.session;
  };
}
export type SessionOf = ReturnType<typeof sessions>;

const same = (s: MarketingStep, x: { artifact: string;
  version?: number | undefined; key?: string | undefined }) =>
  s.artifact === x.artifact && (x.version === undefined
    || s.version === x.version) && (x.key === undefined || s.key === x.key);

async function document(p: Pilot, d: Decisions, x: Decision & {
  kind: "approve-document" | "release-document" }, s: string,
  waiting: readonly MarketingStep[]): Promise<Out> {
  const want = x.kind === "approve-document" ? "client-approve"
    : "release";
  const step = waiting.find((w) => w.kind === want && same(w, x));
  if (!step) return fail(`nothing waits for ${x.artifact}`
    + `${x.version ? ` version ${x.version}` : ""} to be ${
      want === "release" ? "released" : "approved"} by the client`);
  const call = want === "release" ? p.queue.releaseDocument
    : p.queue.approveDocument;
  const a = await call({ session: s, client: d.client,
    artifact: step.artifact, version: step.version,
    ...(x.proof ? { proof: x.proof } : {}),
    ...(x.tier ? { tier: x.tier } : {}),
    ...(step.period ? { period: step.period } : {}),
    ...(step.key ? { key: step.key } : {}) });
  return a.ok ? { ok: true, result: `${want} ${step.artifact} version ${
    step.version}` } : fail(said(a));
}

async function release(p: Pilot, d: Decisions, x: Decision & {
  kind: "release" }, s: string): Promise<Out> {
  const q = await p.queue.list({ session: s, client: d.client });
  if (!q.ok) return fail(said(q));
  const hit = q.entries.filter((e) => e.kind === "action" && e.canAct
    && e.prepared["classId"] === x.action
    && (x.item === undefined || (e.prepared["item"] as
      { id?: string } | null)?.id === x.item));
  if (hit.length === 0) return fail(`no action of kind "${x.action}"${
    x.item ? ` for ${x.item}` : ""} waits for this person`);
  const shown = hit.map((e) => ({ action: e.id, hash: (e.prepared[
    "payload"] as { hash: string }).hash }));
  const a = await p.queue.release({ session: s, client: d.client, shown });
  return a.ok ? { ok: true, result: `released ${shown.length} of ${
    x.action}` } : fail(said(a));
}

async function plan(p: Pilot, d: Decisions, x: Decision & {
  kind: "plan" }, s: string): Promise<Out> {
  const card = await p.ports.payments.saveCard(d.client,
    { providerRef: x.card });
  if (!card.ok) return fail(said(card));
  const docs = x.documents ?? await planDocuments(p, d.client);
  if (docs.length === 0) return waitsForPlanDocuments(x.id);
  const a = await p.plan.approve({ session: s, client: d.client,
    id: uuidOf(x.id), period: d.period, cardRef: card.cardRef,
    documents: docs });
  let settled = a.ok ? String((a as { settled?: string }).settled) : "";
  if (a.ok && settled !== "done") {
    const again = await p.plan.settle(p.host.capabilities.billing,
      { client: d.client, period: d.period });
    settled = again.ok ? "done" : `${again.code}: ${again.message}`;
  }
  if (!a.ok && String(a.code) === "documents-missing") {
    return { ok: false, early: true, message: "it waits for the "
      + `documents it approves, which are still to come: ${a.message}` };
  }
  return a.ok ? { ok: true, result: `plan approved with ${docs.length} `
    + `documents; the plan is ${settled === "done" ? "in force"
      : `not yet in force (${settled})`}` } : fail(said(a));
}

/** The plan's documents are not there yet: the decision waits for
 * them, and the message says which they are. */
function waitsForPlanDocuments(id: string): Out {
  const names = MARKETING_ARTIFACTS.filter((a) =>
    marketingScreenOf(a.id as never) === "plan").map((a) => a.id);
  return { ok: false, early: true, message: `it waits for the documents `
    + `it approves, which are not signed off yet (${names.join(", ")})` };
}

async function planDocuments(p: Pilot, client: string) {
  const l = await p.ports.store.list(client, "document");
  const best = new Map<string, number>();
  if (l.ok) {
    for (const r of l.records) {
      const e = r.record.envelope;
      if (marketingScreenOf(e.artifact as never) !== "plan") continue;
      if (e.status !== "signed-off" && e.status !== "released") continue;
      best.set(e.artifact, Math.max(best.get(e.artifact) ?? 0,
        e.version));
    }
  }
  return [...best].map(([artifact, version]) => ({ artifact, version }));
}

async function expert(p: Pilot, d: Decisions, x: Decision & {
  kind: "expert-decides" }, s: string): Promise<Out> {
  const a = await p.switches.chooseExpert({ session: s, client: d.client,
    end: x.end });
  return a.ok ? { ok: true, result: `the client lets the expert decide `
    + `until ${x.end}${(a as { already?: boolean }).already
      ? " (it was already so)" : ""}` } : fail(said(a));
}

async function change(p: Pilot, d: Decisions, x: Decision, s: string):
  Promise<Out> {
  const base = { session: s, client: d.client };
  const a = x.kind === "review"
    ? await p.switches.setReview({ ...base, review: x.review })
    : x.kind === "pause"
      ? await p.switches.pause({ ...base, reason: x.reason })
      : await p.switches.resume(base);
  return a.ok ? { ok: true, result: `${x.kind} entered` } : fail(said(a));
}

/** Enters one decision, if what it answers is there. */
export async function enterOne(p: Pilot, d: Decisions, x: Decision,
  s: string, waiting: readonly MarketingStep[]): Promise<Out> {
  switch (x.kind) {
    case "approve-document": case "release-document":
      return document(p, d, x, s, waiting);
    case "release": return release(p, d, x, s);
    case "plan": return plan(p, d, x, s);
    case "expert-decides": return expert(p, d, x, s);
    default: return change(p, d, x, s);
  }
}

/** The approvals the standing choice covers, for what waits now: each
 * a dated decision of the person who made the choice. Plan documents
 * go in with the plan decision, never here. With "let the expert
 * decide" on file the product's own rule decides the pieces, so a
 * piece document is left to it. */
function covered(d: Decisions, waiting: readonly MarketingStep[]):
  Decision[] {
  const st = d.standing;
  if (!st) return [];
  const out: Decision[] = [];
  const rule = d.decisions.some((x) => x.kind === "expert-decides");
  for (const s of waiting) {
    if (rule && marketingIsPieceDocument(s.artifact)) continue;
    const kind = s.kind === "client-approve" ? "approve-document"
      : s.kind === "release" ? "release-document" : undefined;
    if (!kind || !st.covers.includes(kind) || s.screen === "plan"
      || s.artifact === "agency-recommendation") continue;
    out.push({ kind, id: `standing-${kind}-${s.artifact}-${s.version}${
      s.key ? `-${s.key}` : ""}`, by: st.by, at: st.at,
    authority: st.words, artifact: s.artifact, version: s.version,
    ...(s.key ? { key: s.key } : {}) });
  }
  return out;
}

/** Enters every decision that can go in now, in the file's order. The
 * switches go in order: a later one waits for the one before it. */
export async function enterDecisions(p: Pilot, d: Decisions,
  sessionOf: SessionOf, waiting: readonly MarketingStep[]) {
  const done = new Set(readEntered(p.folder).map((e) => e.id));
  const entered: Entered[] = [];
  const pending: { id: string; message: string; early?: boolean }[] = [];
  let laneOpen = true;
  for (const x of [...d.decisions, ...covered(d, waiting)]) {
    const lane = x.kind === "review" || x.kind === "pause"
      || x.kind === "resume";
    if (done.has(x.id)) continue;
    if (lane && !laneOpen) {
      pending.push({ id: x.id, message: "an earlier switch decision "
        + "has not gone in yet" });
      continue;
    }
    const s = sessionOf(x.by);
    const r = s ? await enterOne(p, d, x, s, waiting)
      : fail(`${x.by} cannot be signed in`);
    if (r.ok) {
      const n: Entered = { id: x.id, kind: x.kind, by: x.by,
        person: d.people[x.by]?.name ?? x.by, givenAt: x.at,
        enteredAt: new Date().toISOString(), result: r.result,
        ...(x.note ? { note: x.note } : {}),
        ...(x.authority ? { authority: x.authority } : {}),
        ...(x.id.startsWith("standing-") ? { standing: true } : {}) };
      noteEntered(p.folder, n);
      entered.push(n);
    } else {
      pending.push({ id: x.id, message: r.message,
        ...(r.early ? { early: true } : {}) });
      if (lane) laneOpen = false;
    }
  }
  return { entered, pending };
}

/** Enters the intake once: files, then the details. */
export async function enterIntake(p: Pilot, d: Decisions,
  sessionOf: SessionOf): Promise<Out> {
  const i = d.intake;
  if (!i) return { ok: true, result: "no intake on file" };
  if (readEntered(p.folder).some((e) => e.id === "intake")) {
    return { ok: true, result: "already entered" };
  }
  const s = sessionOf(i.by);
  if (!s) return fail(`${i.by} cannot be signed in`);
  const files: { purpose: string; ref: string }[] = [];
  for (const f of i.files ?? []) {
    const abs = path.resolve(p.folder, f.path);
    if (!abs.startsWith(path.resolve(p.folder) + path.sep)) {
      return fail(`${f.path} lies outside the run folder`);
    }
    const bytes = new Uint8Array(readFileSync(abs));
    noteAttached(p.folder, { id: createHash("sha256").update(bytes)
      .digest("hex").slice(0, 12), path: f.path, purpose: f.purpose });
    const put = await p.ports.files.put(d.client, { purpose: f.purpose as
      never, bytes, extension: path.extname(abs).slice(1).toLowerCase() });
    if (!put.ok) return fail(said(put));
    files.push({ purpose: f.purpose, ref: put.ref });
  }
  if (files.length > 0) {
    p.newIntake();
    const a = await p.intake.attach({ session: s, client: d.client,
      files });
    if (!a.ok) return fail(said(a));
  }
  const keep = { ...(i.website ? { website: i.website } : {}),
    ...(i.socialLinks ? { socialLinks: i.socialLinks } : {}),
    ...(i.notes ? { notesData: i.notes } : {}) };
  if (Object.keys(keep).length > 0) {
    const a = await p.intake.saveDetails({ session: s, client: d.client,
      ...keep });
    if (!a.ok) return fail(said(a));
    if (i.notes) {
      const sorted = await p.intake.sortNotes({ session: s,
        client: d.client });
      if (!sorted.ok) return fail(`the notes were not sorted: ${said(
        sorted)}`);
    }
  }
  noteEntered(p.folder, { id: "intake", kind: "intake", by: i.by,
    person: d.people[i.by]?.name ?? i.by, givenAt: i.at,
    enteredAt: new Date().toISOString(),
    result: `${files.length} files, details kept` });
  return { ok: true, result: "intake entered" };
}
