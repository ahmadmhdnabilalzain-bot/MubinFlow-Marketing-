// Publishing a post, from the create-post, media and metadata pages
// (read 2026-12-07): words alone, up to four pictures, one GIF or one
// film. Each file is checked, then uploaded; alt text is attached by
// the metadata call; then `POST /2/tweets` makes the post. Each step
// taken is noted, so a repeat resumes and never posts twice.
import { classed } from "../../../tools/lib/frame-rate.mjs";
import type { MarketingPost } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { send, isId, type Ans } from "./call";
import type { XCtx } from "./ctx";
import { sendOnce, type Steps } from "./ledger";
import { kindOfFile, upload, type FileKind } from "./media";
import type { Session } from "./session";

type Done = { platformPostId: string; status: "published" };
const bad = (m: string) => marketingRefuse("invalid-input", m);
const REPLY_SETTINGS = ["following", "mentionedUsers", "subscribers",
  "verified"];
/** The page's limit for an account without Premium; it states no
 * limit for one with, and no rule for weighted characters. */
export const TEXT_MAX = 280;

type Plan = { kinds: FileKind[]; alt: (i: number) => string | undefined;
  reply?: string; paid?: boolean; tagged: string[] };

/** What the post asks for, or why it is refused. */
function plan(p: MarketingPost): Plan | string {
  const o = (p.platformFields.other ?? {}) as Record<string,
    string | number | boolean>;
  if (p.platformFields.privacy && p.platformFields.privacy !== "public") {
    return "X's pages offer no private or followers-only post";
  }
  const kinds = p.media.map((m) => kindOfFile(m));
  if (kinds.some((k) => !k)) return "a file X takes is JPEG, PNG, WEBP, "
    + "GIF or MP4";
  const ks = kinds as FileKind[];
  const pics = ks.filter((k) => k === "image").length;
  const ok = ks.length === 0 || (pics === ks.length && pics <= 4)
    || (ks.length === 1);
  if (!ok) return "a post holds up to 4 pictures, or 1 GIF, or 1 film";
  if (p.words !== undefined && [...p.words].length > TEXT_MAX) {
    return `words over ${TEXT_MAX} characters: the page gives no limit `
      + "for a Premium account, so none is assumed";
  }
  const rs = o.replySettings;
  if (rs !== undefined && !REPLY_SETTINGS.includes(String(rs))) {
    return "replySettings";
  }
  const tagged = String(o.taggedUserIds ?? "").split(",")
    .filter(Boolean);
  if (tagged.length > 10 || tagged.some((t) => !isId(t))) {
    return "taggedUserIds: at most 10 ids";
  }
  const alt = (k: string) => typeof o[k] === "string"
    && (o[k] as string).length <= 1000 ? o[k] as string : undefined;
  return { kinds: ks, tagged, alt: (i) => alt(`altText${i + 1}`)
    ?? (i === 0 ? alt("altText") : undefined),
  ...(rs ? { reply: String(rs) } : {}),
  ...(typeof o.paidPartnership === "boolean"
    ? { paid: o.paidPartnership } : {}) };
}

async function mediaIds(ctx: XCtx, client: string, s: Session,
  p: MarketingPost, x: Plan, steps: Steps): Ans<{ ids: string[] }> {
  const ids: string[] = [];
  for (const [i, ref] of p.media.entries()) {
    let id = steps.get(`media${i}`);
    if (!id) {
      const u = await upload(ctx, client, s.user, x.kinds[i]!, ref);
      if (!u.ok) return u;
      id = u.id;
      await steps.set(`media${i}`, id);
    }
    const text = x.alt(i);
    if (text && !steps.get(`alt${i}`)) {
      const a = await send(ctx, { client }, s.user, { method: "POST",
        path: "2/media/metadata", json: { id, metadata: { alt_text:
          { text } } } });
      if (!a.ok) return a;
      await steps.set(`alt${i}`, "1");
    }
    ids.push(id);
  }
  return marketingOk({ ids });
}

/** Publishes one post. */
export async function xPublish(ctx: XCtx, client: string, s: Session,
  p: MarketingPost, steps: Steps): Ans<Done> {
  ctx = classed(ctx, p.rateClass, p.holds);
  const x = plan(p);
  if (typeof x === "string") return bad(x);
  const have = steps.get("post");
  if (have) return marketingOk({ platformPostId: have,
    status: "published" as const });
  const m = await mediaIds(ctx, client, s, p, x, steps);
  if (!m.ok) return m;
  const body = { ...(p.words ? { text: p.words } : {}),
    ...(m.ids.length ? { media: { media_ids: m.ids,
      ...(x.tagged.length ? { tagged_user_ids: x.tagged } : {}) } } : {}),
    ...(x.reply ? { reply_settings: x.reply } : {}),
    ...(p.platformFields.generatedContentLabel !== undefined
      ? { made_with_ai: p.platformFields.generatedContentLabel } : {}),
    ...(x.paid !== undefined ? { paid_partnership: x.paid } : {}) };
  const r = await sendOnce(steps, "post", "X said:", () => send(ctx,
    { client }, s.user, { method: "POST", path: "2/tweets", json: body }));
  if (!r.ok) return r;
  const id = r.json.data?.id;
  if (!isId(id)) return marketingRefuse("platform-error", "X's answer "
    + "carried an identifier that is not safe to use");
  await steps.set("post", id);
  return marketingOk({ platformPostId: id, status: "published" as const });
}
