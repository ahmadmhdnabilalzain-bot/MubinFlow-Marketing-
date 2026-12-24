// WHERE THE ROAD ENTERS PIECES FOR ITS OWN TIMING. The agents' released
// films become posts by the service's step (approved-posts). The later
// steps need pieces due within hours, a picture and two X posts, which
// the month's calendar does not hold: the road enters those, a post
// that is ready and an action that waits for the client.
import { marketingPayloadHash } from "@payroll/contract";
import type { World } from "./world";

const uid = (n: number) =>
  `00000000-0000-4000-8000-${(0xc00000 + n).toString(16)
    .padStart(12, "0")}`;

export type PieceInput = { n: number; platform: "x" | "tiktok"
  | "instagram";
  kind: string; media: string[]; words: string; dueAt: string;
  fields?: Record<string, unknown>; slot: string;
  /** A film names its frame-rate class, or it is not delivered. */
  rateClass?: "animation" | "cinematic" | "film" };

/** Enters one piece: its post, and the action that asks the client. */
export async function enterPiece(w: World, client: string, p: PieceInput) {
  const post = { id: uid(p.n), client, platform: p.platform, kind: p.kind,
    builtFrom: [{ artifact: "content-calendar", version: 1 }],
    media: p.media, words: p.words, dueAt: p.dueAt, state: "ready",
    platformFields: p.fields ?? {},
    ...(p.rateClass ? { rateClass: p.rateClass } : {}) };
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

/** WHERE THE ROAD ENTERS A VERDICT. A trade licence read gives the
 * client's regulated answer; a client who has not sent one is "unsure",
 * which a person must release. The road states what a licence read and
 * the operator's confirmation would have kept on the profile. */
export async function stateVerdict(w: World, client: string,
  verdict: "not-regulated" | "unsure") {
  const p = await w.ports.store.get(client, "profile", client);
  if (!p.ok) throw new Error(p.message);
  const regulated = verdict === "unsure"
    ? { verdict, source: "client-stated" as const, sectors: [],
      decidedAt: w.time.iso() }
    : { verdict, value: false, source: "operator" as const, sectors: [],
      decidedAt: w.time.iso(), earlier: "unsure" as const,
      confirmedBy: { userId: "operator-1", name: "Operator",
        role: "operator" as const } };
  const put = await w.ports.store.replace(client, "profile",
    { ...p.record, regulated } as never, p.version);
  if (!put.ok) throw new Error(put.message);
}
