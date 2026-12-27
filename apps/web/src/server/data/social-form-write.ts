// The content order's form, filed from the client's page (SOC-17, LEDGER
// 4uk, 4ul): which platforms and handles, the preset goal, package 1 or
// 2. The checks and the writer are the host's own (host-prod), loaded
// by file address as Node loads it, never bundled; this file holds the
// seat checks and the order check. The form record holds no price: the
// order's package names it (4vf).
import { orderWaits } from "../talk-shut";
import { closeOpenPage } from "../pay-page";
import { loadServer } from "../load";
import type { HostKit } from "../kit";
import type { Seat } from "../seat";
import { signupWorld } from "../signup";
import { moneyOf } from "./mine-money";
import { no, seatFor, yes, type Result } from "./common";

type Form = typeof import(
  "../../../../../packages/host-prod/src/social-form");
export type FormInput = import(
  "../../../../../packages/host-prod/src/social-form").SocialFormInput;
export type Filed = import(
  "../../../../../packages/host-prod/src/social-form").SocialForm;

/** The service id of the content package at sign-up. */
export const SOCIAL_SERVICE = "organic-social";
const OWN = ["client-owner", "client-member"] as const;
const form = () => loadServer<Form>(
  "../../../../packages/host-prod/src/social-form.ts");

/** The seat's own client and one of its own content orders, or why
 * not; `paid` says whether the order is paid. */
async function mine(seat: Seat, order: string) {
  const client = seat.client;
  if (!client) return no("not-found", "this is for a client's own order");
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return s;
  const m = await moneyOf(seat, client);
  const o = m.ok ? m.value.orders.find((x) => x.id === order
    && x.service === SOCIAL_SERVICE) : undefined;
  if (!o) return no("not-found", "that order is not yours");
  return yes({ client, kit: s.value, paid: o.state === "paid" });
}

/** Whether one of the seat's own content orders is paid: the page
 * study starts only then. */
export async function orderPaid(seat: Seat, order: string) {
  const o = await mine(seat, order);
  return o.ok && o.value.paid;
}

/** The form already filed for an order of the seat's own client. */
export async function filedForm(seat: Seat, order: string):
Promise<Result<Filed | undefined>> {
  const o = await mine(seat, order);
  if (!o.ok) return o;
  const f = await form();
  const r = f.socialFormRecords(o.value.kit.prod);
  return yes(r ? await f.readSocialForm(r, o.value.client, order)
    : undefined);
}

/** The languages of the client's last filed form on another order: the
 * page shows them ticked, to be saved or changed (5bf). */
export async function lastLanguages(seat: Seat, orders: string[],
  order: string): Promise<string[] | undefined> {
  for (const o of orders.filter((x) => x !== order)) {
    const f = await filedForm(seat, o);
    const asked = f.ok ? f.value?.answers.languages : undefined;
    if (asked) return asked;
  }
  return undefined;
}

/** The client's own content orders, newest first, for the page to
 * offer: picked by the order's service id, never by its position. */
export async function ordersOf(seat: Seat): Promise<string[]> {
  if (!seat.client) return [];
  const m = await moneyOf(seat, seat.client);
  return m.ok ? m.value.orders.filter((o) => o.service === SOCIAL_SERVICE)
    .map((o) => o.id) : [];
}

/** Keeps the package on the order, or says why it may not. A fault is
 * logged and refused: no form is filed beside an unstamped order. */
async function stamp(client: string, order: string, pkg: 1 | 2) {
  try {
    const r = await (await signupWorld()).stampPackage(client, order, pkg);
    return r.ok ? undefined : r;
  } catch (e) {
    console.error("package not put on the order", client, order,
      (e as Error).message);
    return { code: "unavailable", message: "Your package could not be "
      + "recorded, so your form was not saved. Please send it again." };
  }
}

/** Files the form of one of the seat's own orders, once. Refusals
 * say why in the host's own words and name the platform at fault.
 * The study is queued only for a paid order: an unpaid order's form
 * is kept and the answer says the study waits (`studyWaits`). */
export async function fileSocialForm(seat: Seat, order: string,
  input: FormInput):
Promise<Result<Filed> & { field?: string; studyWaits?: true }> {
  const o = await mine(seat, order);
  if (!o.ok) return o;
  const f = await form();
  const r = f.socialFormRecords(o.value.kit.prod);
  if (!r) return no("not-connected", "the form cannot be kept yet");
  // a form that will not be taken changes nothing: no page, no package
  const c = f.checkSocialForm(input);
  if (c.ok && !await f.readSocialForm(r, o.value.client, order)) {
    const refused = await stamp(o.value.client, order, c.form.package)
      ?? (o.value.paid ? undefined
        : await closeOpenPage(o.value.client, SOCIAL_SERVICE));
    if (refused) return no(refused.code, refused.message);
  }
  const w = await f.writeSocialForm(r, o.value.client, order, input);
  // the form is once-only: a queue that refused the study at the first
  // filing is asked again here (the unit's key keeps it to one)
  if (!w.ok && w.code === "already-filed") {
    const kept = await f.readSocialForm(r, o.value.client, order);
    if (kept) await stamp(o.value.client, order, kept.package);
    if (o.value.paid) await startStudy(o.value.kit, o.value.client, order);
  }
  if (!w.ok) return { ...no(w.code, w.message),
    ...(w.field ? { field: w.field } : {}) };
  // the study spends page reads and model calls: not before payment
  // (the host queues it itself when the payment arrives)
  if (!o.value.paid) return { ...yes(w.form), studyWaits: true };
  await startStudy(o.value.kit, o.value.client, order);
  return yes(w.form);
}

/** The order's study step, queued once after the form is filed (the
 * unit's key is the order's). A host with no queue keeps the form and
 * the study waits; a refusal of the queue never undoes the filing. */
export async function startStudy(k: { prod?: { queue: { enqueue(w: {
  client: string; kind: string; key: string; payload: unknown }):
  Promise<unknown> } } }, client: string, order: string) {
  if (!k.prod) return;
  try {
    await k.prod.queue.enqueue({ client, kind: "profile-study",
      key: `study:${order}`, payload: { order } });
  } catch { /* the form stays filed; the study can be queued again */ }
}

/** The chat's port over the form records, for the briefing of a
 * content order (the same records the form is filed in); none where
 * the host keeps no records. */
export async function chatSocialPort(prod: HostKit["prod"]) {
  const f = await form();
  const r = f.socialFormRecords(prod);
  return r ? f.socialChatPort(r) : undefined;
}

type Study = typeof import(
  "../../../../../packages/host-prod/src/study-record");
export type StudyView = import(
  "../../../../../packages/host-prod/src/study-record").StudyRecord;

/** The profile study of one of the seat's own orders: undefined while
 * the step has not kept one. */
export async function studyOf(seat: Seat, order: string):
Promise<Result<StudyView | undefined>> {
  const o = await mine(seat, order);
  if (!o.ok) return o;
  const f = await form();
  const r = f.socialFormRecords(o.value.kit.prod);
  const s = await loadServer<Study>(
    "../../../../packages/host-prod/src/study-record.ts");
  const held = await orderWaits(o.value.kit.ports.store, o.value.client,
    order);
  return yes(r && !held
    ? await s.readStudy(r, o.value.client, order) : undefined);
}
