// The three chats of a paid order, run by their own services with their
// own gates; `heard` is a turn tried again, whose words are recorded.
import type { TalkName } from "./chat-desk-engine";
import type { DeskSaid } from "./chat-desk";
import type { HostKit } from "./kit";
import type { Seat } from "./seat";
import { loadServer } from "./load";

type OrderTalk = Exclude<TalkName, { kind: "intake" }>;

async function concept(k: HostKit, seat: Seat,
  n: Extract<OrderTalk, { kind: "concept" }>, text: string,
  heard: boolean): Promise<DeskSaid> {
  const d = await import("./data/mine-concept-chat");
  const client = seat.client!;
  const body = await d.conceptsBody(k as never, client, n.job);
  if (!body) return { ok: false, code: "no-concepts",
    message: "no concepts are ready yet" };
  const locked = await d.lockedPick(k, client, n.job);
  const say = await loadServer<typeof import("./concept-say")>(
    "concept-say.ts");
  const r = await say.conceptSay(k, seat, client, n.job, text,
    d.limitedTo(body, locked), locked ?? undefined, heard);
  return r.ok ? { ok: true } : { ok: false, code: r.code,
    message: r.message };
}

export async function orderChat(k: HostKit, seat: Seat, n: OrderTalk,
  text: string, heard: boolean): Promise<DeskSaid> {
  if (n.kind === "concept") return concept(k, seat, n, text, heard);
  const c = await loadServer<typeof import("./job-change")>(
    "job-change.ts");
  const f = new FormData();
  f.set("words", text);
  const say = n.kind === "adjust" ? c.adjustSay : c.sceneSay;
  const r = await say(k, seat, seat.client!, n.job, f, heard);
  return r.ok ? { ok: true } : { ok: false, code: r.code,
    message: r.message };
}
