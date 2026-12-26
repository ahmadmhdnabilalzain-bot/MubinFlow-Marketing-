// The client's logo screen (LEDGER 4rf, 4rn): only an order of the
// signed-in client's own, which is a logo order, is ever read or acted
// on. Refusals are the client's words, held by their code.
import { orderHeld } from "./made-work";
import { jobTalkShut, orderWaits } from "./talk-shut";
import { tooLong } from "@payroll/marketing-client-api/limits";
import { marketingCardRefusal } from "@payroll/marketing/marketing";
import type { LogoAct } from "@payroll/marketing-worker-service";
import { kit } from "./host";
import { loadServer } from "./load";
import type * as Node from "./logo-view-node";
import type { Seat } from "./seat";
import { no, seatFor, yes, type Result } from "./data/common";

const node = () => loadServer<typeof Node>("logo-view-node.ts");

async function own(seat: Seat, client: string, order: string,
  roles: readonly ("client-owner" | "client-member")[]) {
  const s = await seatFor(seat, client, [...roles]);
  if (!s.ok) return s;
  const o = await s.value.ports.store.get(client, "signup-order", order);
  return o.ok && o.record.service === "logo-identity" ? yes(s.value)
    : no("not-found", "there is no such logo order");
}

export async function logoScreen(seat: Seat, client: string,
  order: string):
  Promise<Result<Node.LogoScreen & { finishing?: true }>> {
  const s = await own(seat, client, order,
    ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const v = await (await node()).screenOf(client, order);
  if (!v) return no("not-found", "there is no such logo order");
  const talk = await jobTalkShut(s.value.ports.store, client, order);
  return yes(talk || await orderHeld(s.value.ports.store, client, order)
    ? { ...v, ...(talk ? { finishing: true as const } : {}),
      ideas: [], files: [], zip: false, picked: null,
      canPick: false, canMore: false, canFeedback: false,
      canChange: false, canAccept: false } : v);
}

export async function ideaPicture(seat: Seat, client: string,
  order: string, id: string) {
  const s = await own(seat, client, order,
    ["client-owner", "client-member"]);
  return s.ok && !await orderWaits(s.value.ports.store, client, order)
    ? (await node()).pictureOfIdea(client, order, id) : undefined;
}

/** The client's logo order that waits for a fact of theirs, if any. */
export async function orderAskingFact(seat: Seat, client: string) {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok) return undefined;
  const all = await s.value.ports.store.list(client, "signup-order",
    (o) => o.service === "logo-identity");
  for (const { record } of all.ok ? all.records : []) {
    if (await (await node()).waitsForFact(client, record.id)) {
      return record.id;
    }
  }
  return undefined;
}

/** The client's logo order whose brief waits for their yes, if any. */
export async function orderAwaitingBrief(seat: Seat, client: string) {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok) return undefined;
  const all = await s.value.ports.store.list(client, "signup-order",
    (o) => o.service === "logo-identity");
  for (const { record } of all.ok ? all.records : []) {
    const v = await (await node()).screenOf(client, record.id);
    if (v?.brief) return { order: record.id, text: v.brief };
  }
  return undefined;
}

/** The code of a refusal the client has words for, or "ok". */
export async function logoDo(seat: Seat, client: string, order: string,
  a: LogoAct): Promise<string> {
  const s = await own(seat, client, order, ["client-owner"]);
  if (!s.ok) return "owner-only";
  // a new choice waits while a talk about the work is open
  if ((a.kind === "pick" || a.kind === "accept")
    && await jobTalkShut(s.value.ports.store, client, order)) {
    return "finishing";
  }
  const text = "text" in a ? a.text ?? "" : "";
  if ("text" in a && !text.trim()) return "say-what";
  if (tooLong(text, "chat")) return "too-long";
  if (marketingCardRefusal(text)) return "card";
  const r = await (await node()).act((await kit()).ports, client, order, a);
  return r.ok ? "ok" : r.code;
}
