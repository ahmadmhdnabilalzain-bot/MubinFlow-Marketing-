// Publishing: a local post (standard, event or offer) with a photo,
// scheduled when its time is ahead, or a photo or film for the gallery.
// Both are `POST` calls with a JSON body (pages read 2026-12-07). A
// file is checked, then given a short-lived public address Google
// fetches; the call is made once for each key.
import type { MarketingPost } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { asClient, under } from "./api";
import { nowMs, type Ans } from "./call";
import { HOSTS, type GbpCtx } from "./ctx";
import { sendOnce, type Steps } from "./ledger";
import { addressOf } from "./media";
import { accessFor } from "./oauth";
import type { Plan } from "./plan";
import { locName, type Session } from "./session";

type Item = Extract<Plan, { ok: true }>;
const LEAF = "[A-Za-z0-9_-]{1,200}";

/** A name Google gave is used only if it is under this location. */
export function ownName(s: Session, name: unknown, edge: string):
  name is string {
  return typeof name === "string" && new RegExp(`^${locName(s).replace(
    /\//g, "\\/")}\\/${edge}\\/${LEAF}$`).test(name);
}

const done = (name: string, extra: object = {}) => marketingOk({
  platformPostId: name, status: "published" as const, ...extra });

/** Time ahead of now, as an instant, for a scheduled post. */
async function ahead(ctx: GbpCtx, dueAt: string) {
  const now = await nowMs(ctx), due = Date.parse(dueAt);
  return now !== undefined && due - now > 60_000
    ? new Date(due).toISOString() : undefined;
}

async function postItem(ctx: GbpCtx, client: string, s: Session,
  post: MarketingPost, p: Extract<Item, { as: "post" }>, steps: Steps):
  Ans<object> {
  const kept = steps.get("created");
  if (kept) return done(kept);
  let media: unknown[] | undefined;
  if (p.file) {
    const a = await addressOf(ctx, client, "image", p.file);
    if (!a.ok) return a;
    media = [{ mediaFormat: "PHOTO", sourceUrl: a.url }];
  }
  const at = await ahead(ctx, post.dueAt);
  // The token first: only the post itself is marked as sent.
  const t = await accessFor(ctx, client, s.refresh);
  if (!t.ok) return t;
  const r = await sendOnce(steps, "post", "Google said:", () => asClient(ctx,
    client, s, { method: "POST", url: under(HOSTS.v4, s, "localPosts"),
      json: { topicType: p.topic, ...p.fields,
        ...(post.words ? { summary: post.words } : {}),
        ...(media ? { media } : {}),
        ...(at ? { scheduledTime: at } : {}) } }));
  if (!r.ok) return r;
  if (!ownName(s, r.json.name, "localPosts")) return marketingRefuse(
    "platform-error", "Google gave no usable id for the post");
  await steps.set("created", r.json.name);
  if (r.json.state === "REJECTED") return marketingRefuse("platform-error",
    "Google said: the post was rejected for breaking its content policy");
  return done(r.json.name, { state: String(r.json.state ?? ""),
    ...(at ? { scheduledFor: at } : {}) });
}

async function galleryItem(ctx: GbpCtx, client: string, s: Session,
  p: Extract<Item, { as: "gallery" }>, steps: Steps): Ans<object> {
  const kept = steps.get("created");
  if (kept) return done(kept);
  const a = await addressOf(ctx, client, p.format === "VIDEO" ? "video"
    : "image", p.file);
  if (!a.ok) return a;
  const t = await accessFor(ctx, client, s.refresh);
  if (!t.ok) return t;
  const r = await sendOnce(steps, "item", "Google said:", () => asClient(ctx,
    client, s, { method: "POST", url: under(HOSTS.v4, s, "media"),
      json: { mediaFormat: p.format, sourceUrl: a.url,
        locationAssociation: { category: p.category },
        ...(p.words ? { description: p.words } : {}) } }));
  if (!r.ok) return r;
  if (!ownName(s, r.json.name, "media")) return marketingRefuse(
    "platform-error", "Google gave no usable id for the item");
  await steps.set("created", r.json.name);
  return done(r.json.name);
}

/** Makes the item the plan names. */
export function publishItem(ctx: GbpCtx, client: string, s: Session,
  post: MarketingPost, plan: Item, steps: Steps): Ans<object> {
  return plan.as === "post" ? postItem(ctx, client, s, post, plan, steps)
    : galleryItem(ctx, client, s, plan, steps);
}
