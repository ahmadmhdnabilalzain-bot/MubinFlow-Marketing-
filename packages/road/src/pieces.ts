// WHERE THE ROAD ENTERS WHAT A PART WOULD HAVE LEFT. The piece chain
// of documents cannot start by the product's own rules (nothing
// starts `creative-direction`), so no agent's `release_request`
// stores a post. The road enters the records that call would store:
// a post that is ready, and an action that waits for the client. Every
// later step (the client's release, the worker, the platform, the
// figures) is the product's own.
import { marketingPayloadHash } from "@payroll/contract";
import type { World } from "./world";

const uid = (n: number) =>
  `00000000-0000-4000-8000-${(0xc00000 + n).toString(16)
    .padStart(12, "0")}`;

export type PieceInput = { n: number; platform: "x" | "tiktok"
  | "instagram";
  kind: string; media: string[]; words: string; dueAt: string;
  fields?: Record<string, unknown>; slot: string };

/** Enters one piece: its post, and the action that asks the client. */
export async function enterPiece(w: World, client: string, p: PieceInput) {
  const post = { id: uid(p.n), client, platform: p.platform, kind: p.kind,
    builtFrom: [{ artifact: "content-calendar", version: 1 }],
    media: p.media, words: p.words, dueAt: p.dueAt, state: "ready",
    platformFields: p.fields ?? {} };
  const made = await w.ports.store.create(client, "post", post as never);
  if (!made.ok) throw new Error(`post: ${made.message}`);
  const { state: _s, ...body } = post;
  const action = { id: uid(p.n + 500), client, agent: "social-media-manager",
    classId: "publish-post-made-after-calendar-release",
    platform: p.platform, item: { type: "calendar-slot", id: p.slot },
    carriesArabic: false, payload: { type: "post", ref: post.id,
      hash: marketingPayloadHash("post", body as never) },
    dueAt: p.dueAt, notAfter: new Date(Date.parse(p.dueAt) + 72 * 3_600_000)
      .toISOString(), idempotencyKey: `road-piece-${p.n}`,
    allowedBy: { by: "awaiting", person: "client" }, state: "held",
    attempts: 0 };
  const a = await w.ports.store.create(client, "action", action as never);
  if (!a.ok) throw new Error(`action: ${a.message}`);
  return { post, action };
}

/** WHERE THE ROAD DOES A PART'S WORK (gap 12). A person's release is
 * stored as a `release` record, but the action keeps `awaiting`, which
 * the worker's batch door refuses once it is leased. Nothing in the
 * product turns `awaiting` into `person`; the road does, naming the
 * release, so the worker can go on. */
export async function bindRelease(w: World, client: string,
  action: string) {
  const rel = await w.ports.store.list(client, "release");
  if (!rel.ok) throw new Error(rel.message);
  const r = rel.records.find((x) => x.record.withdrawnAt === undefined
    && x.record.actions.some((a) => a.action === action));
  if (!r) throw new Error(`no release names ${action}`);
  const a = await w.ports.store.get(client, "action", action);
  if (!a.ok) throw new Error(a.message);
  const put = await w.ports.store.replace(client, "action", { ...a.record,
    allowedBy: { by: "person", release: r.record.id } } as never,
  a.version);
  if (!put.ok) throw new Error(put.message);
  return r.record.id;
}
