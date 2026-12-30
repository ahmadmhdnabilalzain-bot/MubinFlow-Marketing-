// The client's own steps of the logo order (LEDGER 4rn, 4ry, 4sy): the
// same as every other service. Each concept and each card draft is
// mailed at once with a link to its page (`/client/chat?piece=`); one
// reminder goes after 24 hours of the kit waiting; 48 hours of silence
// approve it, never for a regulated client; the delivery is told with
// the link to the zip. The windows are the engine's own constants and
// verdict (marketingSilenceVerdict), not a second reading. A line is
// said once (the key keeps it from being said twice).
import { noteNudge, reminded } from "./silence-nudge";
import {
  marketingSilenceVerdict, MARKETING_FIRST_WINDOW_HOURS,
  MARKETING_REMINDER_HOURS,
} from "@payroll/engine/marketing";
import { marketingClientLine } from "@payroll/contract";
import { marketingLogoApproved } from "@payroll/marketing/marketing";
import { queueClientMessage } from "./client-messages";
import { clientTold } from "./client-told";
import { rulesOf } from "./silence";
import type { JobEnv } from "./jobs";
import { logoState, PICK_CHANGE_MS } from "./logo-order";
import type { LogoEvents } from "./logo-ports";
import { cardDraftIds, workOf } from "./logo-standin";
import { logoFileOf } from "./logo-store";

export const logoLine = (id: string, vars: Record<string,
  string | number> = {}) => marketingClientLine(`logo.msg.${id}`, vars);

/** The page of one piece the client signs in to open. */
export const logoPieceLink = (order: string, _piece: string) =>
  `/client/logo/${order}`;
export const logoDeliveryLink = (order: string) =>
  `/client/messages/download/${encodeURIComponent(order)}/1`;

type Review = { shownAt: string; stage: "first" | "final";
  reminded: boolean;
  /** Which approved kit is in front of the client. */
  round?: number };

/** The key's mark of a review: a later kit's mail is said again. */
const tagOf = (stage: "first" | "final", round: number) =>
  round > (stage === "first" ? 1 : 2) ? `${stage}-${round}` : stage;
const HOUR = 3_600_000;
const hoursSince = (from: string, now: string) =>
  (Date.parse(now) - Date.parse(from)) / 3_600_000;

type Say = (key: string, kind: string, id: string, link?: string,
  vars?: Record<string, string | number>) => Promise<boolean>;

const sayer = (e: JobEnv, client: string, order: string, at: string):
Say => (key, kind, id, link, vars) => queueClientMessage(e, {
  client, key: `logo/${order}/${key}`, kind, at, ...logoLine(id, vars),
  ...(link ? { link } : {}) });

/** Every concept and card draft is mailed once, with its page. */
async function previews(e: JobEnv, say: Say, client: string,
  order: string, stage: string) {
  const w = await workOf(e.records, client, order);
  for (const s of w.sets) for (const c of s.concepts) {
    await say(`${c.id}/preview`, "preview", "concept",
      logoPieceLink(order, c.id), { n: c.name.replace("Concept ", "") });
  }
  if (!w.kit) return;
  for (const [i, id] of cardDraftIds().entries()) {
    await say(`${id}/preview/${stage}`, "preview", "card",
      logoPieceLink(order, id), { n: i + 1 });
  }
}

/** The kit waits for the client: the reminder, then silence. */
async function watchReview(e: JobEnv, ev: LogoEvents, say: Say,
  client: string, order: string, at: string, stage: "first" | "final",
  round: number) {
  const key = `${client}/${order}`;
  const tag = tagOf(stage, round);
  let r = await e.records.get<Review>("logo-review", key);
  if (!r || r.stage !== stage || (r.round ?? round) !== round) {
    r = { shownAt: at, stage, reminded: false, round };
  }
  const file = await logoFileOf(e.records, client, order);
  // silence counts only once every card's mail was really sent
  const rules = await rulesOf(e.records, client, e.host.ports);
  const heard = await clientTold(e.host.ports, e.records, client, {
    base: `logo/${order}/kit/${tag}`, keys: cardDraftIds().map((id) =>
      `logo/${order}/${id}/preview/${tagOf(stage, round)}`),
    shownAt: r.shownAt, now: at });
  const v = heard && marketingSilenceVerdict({ artifact:
    "design-deliverable", step: "client-approve", shownAt: heard.since,
  now: at, window: heard.window, regulated: file?.regulated ?? true,
  stage });
  const base = `logo/${order}/${tag}`;
  const end = Date.parse(heard?.since ?? r.shownAt) + HOUR
    * (heard?.window ?? MARKETING_FIRST_WINDOW_HOURS);
  if (v?.approved && !await reminded(e, client,
    { base, scope: `logo/${order}`, end, now: at })) {
    r = { ...r, reminded: true };
  } else if (v?.approved) {
    await ev.add(client, order, { kind: "accepted", at });
    await logoWake(e, client, order, at);
    await say(`silence/${tag}`, "stage", "silence", undefined,
      { hours: MARKETING_FIRST_WINDOW_HOURS });
  } else if (!r.reminded
    && hoursSince(r.shownAt, at) >= MARKETING_REMINDER_HOURS) {
    r = { ...r, reminded: true };
    // a regulated client's silence never approves: its line says so
    const regulated = (file?.regulated ?? true)
      || rules.silenceHours === "never";
    await say(`reminder/${tag}`, "reminder",
      regulated ? "reminder-regulated" : "reminder",
      logoPieceLink(order, "kit"), { hours: MARKETING_FIRST_WINDOW_HOURS });
    if (!regulated && heard) await noteNudge(e.records, client, base, { at,
      key: `logo/${order}/reminder/${tag}`,
      until: new Date(end).toISOString() });
  } else if (heard && !(file?.regulated ?? true)) {
    await reminded(e, client,
      { base, scope: `logo/${order}`, end, now: at });
  }
  await e.records.put("logo-review", key, r);
}

/** Stand-in work never reaches a client: with any in the order's work,
 * nothing of it is announced (the order waits for a real maker). */
const standsIn = (w: { sets: { concepts: object[] }[];
  kitBin?: unknown }) => !w.kitBin && w.sets.some((s) => s.concepts.some(
  (c) => "standIn" in c && c.standIn === true));

/** What the order owes the client at this moment, for every order. */
export async function logoClientSteps(e: JobEnv, ev: LogoEvents,
  client: string, at: string) {
  for (const order of await ev.orders(client)) {
    if (standsIn(await workOf(e.records, client, order))) continue;
    const list = await ev.list(client, order);
    const st = logoState(list, at);
    const say = sayer(e, client, order, at);
    const stage = list.some((x) => x.kind === "revision-made")
      ? "final" : "first";
    const round = list.filter((x) => x.kind === "approved").length;
    await previews(e, say, client, order, tagOf(stage, round));
    if (st.step === "review") {
      await watchReview(e, ev, say, client, order, at, stage, round);
    }
    if (st.done) {
      await say("delivery", "stage", "delivery", logoDeliveryLink(order));
    }
  }
}

/** The line that tells a client how long a pick can be changed. */
export const pickLockedLine = () => logoLine("pick-locked",
  { minutes: PICK_CHANGE_MS / 60_000 });

/** Approval wakes what waited for the logo: the chats hold it now and
 * the client is told once (LEDGER 4lu). */
export async function logoWake(e: Parameters<typeof queueClientMessage>[0],
  client: string, order: string, at: string): Promise<void> {
  const waiting = await marketingLogoApproved(e.host.ports.store, client, at);
  if (waiting.length === 0) return;
  await queueClientMessage(e, { client, key: `logo/${order}/wake`,
    kind: "stage", at, ...logoLine("wake") });
}
