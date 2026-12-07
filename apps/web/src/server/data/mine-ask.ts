// What waits for the client: the queue service's own answer, newest
// first, each document or piece with what is needed to show it as it
// will appear. The queue decides who is asked; nothing here does.
import { documentsOf } from "./docs";
import { catalogue, no, seatFor, yes, type Result } from "./common";
import { services } from "../services";
import type { Seat } from "../seat";
import type { Ask, PostView } from "./mine-types";

type Entry = { client: string; kind: string; id: string; for: string;
  canAct: boolean; why: { message: string };
  prepared: Record<string, any> };

function postOf(p: Record<string, any> | null): PostView | null {
  if (!p || typeof p.id !== "string") return null;
  return { id: p.id, platform: String(p.platform), kind: String(p.kind),
    words: String(p.words ?? ""), media: Array.isArray(p.media)
      ? p.media.map(String) : [], dueAt: String(p.dueAt ?? ""),
    state: String(p.state ?? "") };
}

/** Every entry of the queue that is the client's to act on. */
export async function asksOf(seat: Seat, client: string):
  Promise<Result<Ask[]>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const r = await (await services()).queue.list({ session: seat.session,
    client });
  if (!r.ok) return no(r.code, r.message);
  const docs = await documentsOf(s.value, client, "client");
  const dates = new Map(docs.ok ? docs.value.map((d) =>
    [`${d.envelope.artifact}/${d.envelope.version}`, d.envelope.date])
    : []);
  const list = (r as unknown as { entries: Entry[] }).entries
    .filter((e) => e.for === "client" && e.kind !== "blocked-task");
  const out: (Ask & { sort: string })[] = [];
  for (const e of list) {
    const p = e.prepared;
    if (e.kind === "document") {
      const held = p.document as { body?: Record<string, unknown> } | null;
      out.push({ type: "document", id: e.id, artifact: p.artifact,
        name: catalogue(p.artifact).name, version: p.version,
        move: String(p.move), tier: p.artifact === "agency-recommendation",
        ...(p.period ? { period: p.period } : {}),
        date: dates.get(e.id) ?? "", body: held?.body ?? {},
        why: e.why.message, sort: dates.get(e.id) ?? "" });
      continue;
    }
    const post = p.payload?.type === "post" ? postOf(p.payloadRecord)
      : null;
    out.push(post ? { type: "piece", action: e.id,
      hash: p.payload.hash, why: e.why.message, post,
      sort: post.dueAt } : { type: "other", action: e.id,
      hash: p.payload?.hash ?? "", what: String(p.class ?? p.classId),
      why: e.why.message, sort: String(p.dueAt ?? "") });
  }
  out.sort((a, b) => b.sort.localeCompare(a.sort));
  return yes(out.map(({ sort: _s, ...x }) => x as Ask));
}

/** One piece the client is asked about, or why not. */
export async function pieceOf(seat: Seat, client: string, id: string):
  Promise<Result<{ post: PostView; ask: Ask | null }>> {
  const a = await asksOf(seat, client);
  if (!a.ok) return a;
  const hit = a.value.find((x) => x.type === "piece"
    && x.post.id === id);
  if (hit && hit.type === "piece") {
    return yes({ post: hit.post, ask: hit });
  }
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const g = await s.value.ports.store.get(client, "post", id);
  const post = g.ok ? postOf(g.record) : null;
  return post ? yes({ post, ask: null })
    : no("not-found", "No such piece for this client.");
}
