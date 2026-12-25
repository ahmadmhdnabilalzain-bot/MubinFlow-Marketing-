// Publishing a Page post (Posts, MultiImage, Images, Videos and
// Documents pages, read 2026-12-07): text, one picture, several
// pictures (2 to 20), a film with optional thumbnail and captions, a
// document, or an article link with its own title and thumbnail. The
// post goes out PUBLIC on the main feed; LinkedIn's pages show no
// way to schedule one, so a post goes when this is called.
import { classed } from "../../../tools/lib/frame-rate.mjs";
import type { MarketingPost } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { isPost, send, type Ans } from "./api";
import * as up from "./assets";
import type { LiCtx } from "./ctx";
import { sendOnce, unknownOutcome, type Steps } from "./ledger";
import { kindOfFile } from "./media";
import { little, type Extra } from "./plan";
import type { Session } from "./session";

type Done = { platformPostId: string; status: "published" };
const bad = (m: string) => marketingRefuse("invalid-input", m);
const no = (m: string) => marketingRefuse("operation-not-offered", m);
type Content = Record<string, unknown> | undefined;

async function create(ctx: LiCtx, client: string, s: Session,
  p: MarketingPost, x: Extra, content: Content, st: Steps): Ans<Done> {
  const r = await sendOnce(st, "post", async () => {
    const a = await send(ctx, client, s.token, { method: "POST",
      path: "posts", json: { author: s.org, commentary: little(p.words!),
        visibility: "PUBLIC", distribution: { feedDistribution:
          "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels:
          [] }, ...(content ? { content } : {}), lifecycleState:
          "PUBLISHED", isReshareDisabledByAuthor: x.noReshare } });
    // Accepted with no usable name: it may be up, so the note stays.
    return a.ok && !isPost(a.headers["x-restli-id"]) ? unknownOutcome() : a;
  });
  if (!r.ok) return r;
  const id = r.headers["x-restli-id"]!;
  return marketingOk({ platformPostId: id, status: "published" as const });
}

async function pictures(u: up.Up, p: MarketingPost, x: Extra):
  Ans<{ content: Content }> {
  const ids: { id: string; altText?: string }[] = [];
  for (const [i, f] of p.media.entries()) {
    const r = await up.image(u, `image${i}`, f);
    if (!r.ok) return r;
    const a = x.alt(i);
    ids.push({ id: r.urn, ...(a ? { altText: a } : {}) });
  }
  if (ids.length === 1) return marketingOk({ content: { media: ids[0] } });
  if (ids.length > 20) return bad("several pictures: 2 to 20");
  return marketingOk({ content: { multiImage: { images: ids } } });
}

async function article(u: up.Up, p: MarketingPost, x: Extra):
  Ans<{ content: Content }> {
  if (!x.link || !x.title) return bad("an article needs the platform "
    + "fields link and title: LinkedIn does not read the page itself");
  const first = p.media[0];
  const thumb = x.thumb ?? (first && kindOfFile(first) === "image"
    ? first : undefined);
  const t = thumb ? await up.image(u, "thumb", thumb) : undefined;
  if (t && !t.ok) return t;
  return marketingOk({ content: { article: { source: x.link,
    title: x.title, ...(x.description ? { description: x.description }
      : {}), ...(t?.ok ? { thumbnail: t.urn } : {}) } } });
}

async function content(u: up.Up, p: MarketingPost, x: Extra):
  Ans<{ content: Content }> {
  const kinds = new Set(p.media.map((f) => kindOfFile(f)));
  if (kinds.has(undefined)) return bad("a file of a kind LinkedIn's "
    + "pages do not list (pictures, mp4, pdf, word, powerpoint)");
  if (p.kind === "article") return article(u, p, x);
  if (p.media.length === 0) return marketingOk({ content: undefined });
  if (kinds.size > 1) return bad("one kind of file in a post");
  const k = [...kinds][0];
  if (k === "image") return pictures(u, p, x);
  if (p.media.length !== 1) return bad("one film or one document");
  const f = p.media[0]!;
  if (k === "video") {
    const v = await up.video(u, f, { ...(x.cover ? { cover: x.cover }
      : {}), ...(x.captions ? { captions: x.captions } : {}) });
    return v.ok ? marketingOk({ content: { media: { id: v.urn,
      ...(x.title ? { title: x.title } : {}) } } }) : v;
  }
  const d = await up.document(u, "document", f);
  return d.ok ? marketingOk({ content: { media: { id: d.urn,
    title: x.title ?? f.split("/").pop()! } } }) : d;
}

const KINDS = ["text", "image", "carousel", "infographic",
  "testimonial", "article", "short-video", "long-video"];

/** Publishes one post; resumes from the steps noted. */
export async function liPublish(ctx: LiCtx, client: string, s: Session,
  p: MarketingPost, x: Extra, steps: Steps): Ans<Done> {
  ctx = classed(ctx, p.rateClass, p.holds);
  if (!KINDS.includes(p.kind)) return no(`LinkedIn: no page read shows `
    + `how to publish "${p.kind}"`);
  if (p.platformFields.privacy !== undefined
    && p.platformFields.privacy !== "public") return no("LinkedIn: "
    + "Page posts go out PUBLIC; no page read lets a Page post be "
    + "limited to followers or kept private");
  if (p.platformFields.generatedContentLabel === true) return no(
    "LinkedIn: no field for a generated-content label was read on "
    + "the Posts page, so the post is not sent unlabelled");
  if (!p.words) return bad("LinkedIn's Posts page requires commentary");
  const c = await content({ ctx, client, s, steps }, p, x);
  if (!c.ok) return c;
  return create(ctx, client, s, p, x, c.content, steps);
}
