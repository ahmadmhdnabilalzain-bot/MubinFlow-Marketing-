// Publishing a post, from the posts, publishing-reference and
// troubleshooting pages (read 2026-12-10): a container is made (a
// picture or film as an address Threads fetches), looked at until it
// is `FINISHED`, then `threads_publish` makes the post. A carousel is
// one container for each item, then one for the whole. Each step is
// noted, so a repeat resumes and never posts twice (the page: a
// second publish of one `creation_id` returns the same post).
import { classed } from "../../../tools/lib/frame-rate.mjs";
import type { MarketingPost } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { isId, send, type Ans } from "./call";
import type { ThreadsCtx } from "./ctx";
import type { Steps } from "./ledger";
import { LIMITS } from "./pages";
import type { FileKind, Plan } from "./plan";
import type { Session } from "./session";

type Done = { platformPostId: string; status: "published" };
type Form = Record<string, string | number | boolean>;
type Cx = { ctx: ThreadsCtx; client: string; s: Session; steps: Steps };
const bad = (m: string) => marketingRefuse("invalid-input", m);
const unsafe = () => marketingRefuse("platform-error", "Threads' answer "
  + "carried an identifier that is not safe to use");

/** The page's limit of posts in 24 hours, read before a publication. */
async function quota(c: Cx): Ans<object> {
  if (c.steps.get("quota")) return marketingOk();
  const r = await send(c.ctx, c, c.s.user, { method: "GET",
    path: `${c.s.id}/threads_publishing_limit`,
    query: { fields: "quota_usage,config" } });
  if (!r.ok) return r;
  const d = Array.isArray(r.json.data) ? r.json.data[0] : undefined;
  const used = d?.quota_usage, total = d?.config?.quota_total;
  if (typeof used !== "number" || typeof total !== "number") {
    return marketingRefuse("platform-error", "the publishing quota "
      + "could not be read, so nothing was published");
  }
  if (used >= total) return marketingRefuse("rate-limited", "Threads "
    + `allows ${total} posts in a rolling 24 hours and ${used} are `
    + "used; come back within 24 hours");
  await c.steps.set("quota", `${used}/${total}`);
  return marketingOk();
}

/** A checked file's public address; nothing unchecked is sent. */
async function addressOf(c: Cx, kind: FileKind, ref: string):
  Ans<{ url: string }> {
  const o = c.ctx.o;
  if (!o.files) return marketingRefuse("operation-not-offered",
    "no file store was given, so no file can be sent");
  if (!o.check) return marketingRefuse("operation-not-offered",
    "no file checker was given, so no file is sent unchecked");
  const f = await o.files.read(c.client, ref);
  if (!f.ok) return bad(`the file ${ref} could not be read: ${f.message}`);
  const max = kind === "image" ? LIMITS.imageBytes : LIMITS.videoBytes;
  if (f.bytes.length > max) return bad(`the file ${ref} is over `
    + `${max} bytes`);
  const k = await o.check({ client: c.client, platform: "threads", kind,
    file: ref, bytes: f.bytes });
  if (!k.ok) return bad(`the file ${ref} fails its profile: `
    + k.differences.join("; "));
  const a = await o.files.publicAddress(c.client, ref,
    o.addressTtlSeconds ?? 3600);
  return a.ok ? marketingOk({ url: a.url }) : bad(
    `the host gave no address for ${ref}: ${a.message}`);
}

/** Makes one container once: a noted one is reused. */
async function container(c: Cx, name: string, form: Form):
  Ans<{ id: string }> {
  const have = c.steps.get(name);
  if (have) return marketingOk({ id: have });
  const r = await send(c.ctx, c, c.s.user, { method: "POST",
    path: `${c.s.id}/threads`, form });
  if (!r.ok) return r;
  if (!isId(r.json.id)) return unsafe();
  await c.steps.set(name, r.json.id);
  return marketingOk({ id: r.json.id });
}

/** Looks at a container until it is ready: at most `max` looks. */
async function ready(c: Cx, id: string): Ans<object> {
  const sleep = c.ctx.o.sleep ?? ((ms) => new Promise((r) =>
    setTimeout(r, ms)));
  const { max, everyMs } = c.ctx.o.polls ?? { max: 5, everyMs: 60_000 };
  for (let n = 0; n < max; n++) {
    const r = await send(c.ctx, c, c.s.user, { method: "GET", path: id,
      query: { fields: "status,error_message" } });
    if (!r.ok) return r;
    const st = r.json.status;
    if (st === "FINISHED" || st === "PUBLISHED") return marketingOk();
    if (st === "ERROR" || st === "EXPIRED") return marketingRefuse(
      "platform-error", "Threads said: the container ended as "
      + `${st}${r.json.error_message ? ` (${String(r.json.error_message)
        .replace(/[^A-Z_]/g, "")})` : ""}`);
    await sleep(everyMs);
  }
  return marketingRefuse("platform-error", "the container was still "
    + "in progress after the looks allowed; repeat with the key");
}

async function parts(c: Cx, p: MarketingPost, x: Plan):
  Ans<{ form: Form }> {
  const common: Form = { ...x.extra, ...(p.words ? { text: p.words }
    : {}) };
  if (x.kind === "TEXT") return marketingOk({ form: { ...common,
    media_type: "TEXT" } });
  const single = x.kind !== "CAROUSEL";
  const ids: string[] = [];
  for (const [i, f] of x.files.entries()) {
    const a = await addressOf(c, f.kind, f.ref);
    if (!a.ok) return a;
    const alt = x.alt(i);
    const item: Form = { media_type: f.kind === "image" ? "IMAGE"
      : "VIDEO", [f.kind === "image" ? "image_url" : "video_url"]:
      a.url, ...(alt ? { alt_text: alt } : {}) };
    if (single) return marketingOk({ form: { ...common, ...item } });
    const r = await container(c, `child${i}`, { ...item,
      is_carousel_item: true });
    if (!r.ok) return r;
    ids.push(r.id);
  }
  return marketingOk({ form: { ...common, media_type: "CAROUSEL",
    children: ids.join(",") } });
}

/** Publishes one post. */
export async function threadsPublish(ctx: ThreadsCtx, client: string,
  s: Session, p: MarketingPost, x: Plan, steps: Steps): Ans<Done> {
  ctx = classed(ctx, p.rateClass, p.holds);
  const have = steps.get("post");
  if (have) return marketingOk({ platformPostId: have,
    status: "published" as const });
  const c: Cx = { ctx, client, s, steps };
  const q = await quota(c);
  if (!q.ok) return q;
  const f = await parts(c, p, x);
  if (!f.ok) return f;
  // The label goes on the whole post, never on a carousel item.
  const label = p.platformFields.generatedContentLabel;
  const main = await container(c, "main", { ...f.form,
    ...(label === undefined ? {} : { is_made_with_ai: label }) });
  if (!main.ok) return main;
  if (x.kind !== "TEXT") {
    const w = await ready(c, main.id);
    if (!w.ok) return w;
  }
  const r = await send(ctx, c, s.user, { method: "POST",
    path: `${s.id}/threads_publish`, form: { creation_id: main.id } });
  if (!r.ok) return r;
  if (!isId(r.json.id)) return unsafe();
  await steps.set("post", r.json.id);
  return marketingOk({ platformPostId: r.json.id,
    status: "published" as const });
}
