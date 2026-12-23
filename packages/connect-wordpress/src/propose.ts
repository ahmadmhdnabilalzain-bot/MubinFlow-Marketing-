// Proposing a change set: read what the site holds now, work out what
// each change would make it, and hand back the set as a diff. Nothing
// is written. A change that cannot be made (a field the site does not
// expose, a heading that is not there) refuses the whole set, naming
// the line, so the client never approves half a thought.
import { randomUUID } from "node:crypto";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { Ans, Code, Json } from "./call";
import {
  digestOf, type Change, type ChangeSet, type Made,
} from "./changes";
import type { Ctx } from "./ctx";
import { editHeading, editLink } from "./edit";
import { valueOf, type Target } from "./fields";
import { checkTarget, record } from "./read";
import { seoOf } from "./seo";
import { redirectBefore } from "./redirect";

type Req = Json;
type Seen = Map<string, string>;
const MAX = 50, TEXT = /^[^\u0000-\u001f\u007f]{1,300}$/u;
const bad = (n: number, m: string) => marketingRefuse("invalid-input",
  `change ${n + 1}: ${m}`);
/** The site's refusal under its own code, with the change named. */
const at = (n: number, r: { code: Code; message: string }) =>
  marketingRefuse(r.code, `change ${n + 1}: ${r.message}`);
const txt = (v: unknown): v is string => typeof v === "string"
  && TEXT.test(v);


/** The value now, remembering earlier changes in this same set. */
async function current(ctx: Ctx, client: string, t: Target, f: string,
  n: number, seen: Seen):
  Promise<{ v: string; rec: Json } | Extract<Made, { err: unknown }>> {
  const key = `${t.type}:${t.id}:${f}`;
  const r = await record(ctx, client, t);
  if (!r.ok) return { err: at(n, r) };
  const v = seen.get(key) ?? valueOf(r.data, f);
  return v === undefined ? { err: bad(n, `the site does not show ${f}`) }
    : { v, rec: r.data };
}

/** A path or an address that a browser would open on this site. */
function sameHost(ctx: Ctx, client: string, url: string): boolean {
  try {
    const base = new URL(ctx.o.site(client)?.baseUrl ?? "");
    const u = url.startsWith("/") ? new URL(url, base) : new URL(url);
    return u.host === base.host && /^https?:$/.test(u.protocol);
  } catch { return false; }
}

async function simple(ctx: Ctx, client: string, q: Req, n: number,
  seen: Seen, field: string, to: unknown): Promise<Made> {
  const t = checkTarget(q);
  if (!("type" in t)) return { err: bad(n, t.message) };
  if (!txt(to)) return { err: bad(n, "to: text, 1 to 300 characters") };
  const c = await current(ctx, client, t, field, n, seen);
  if ("err" in c) return c;
  return { change: { kind: q.kind, target: t, field, before: c.v,
    after: to, diff: `- ${c.v}\n+ ${to}` },
  seen: [`${t.type}:${t.id}:${field}`, to] };
}

async function seoField(ctx: Ctx, client: string, q: Req, n: number,
  seen: Seen): Promise<Made> {
  const t = checkTarget(q);
  if (!("type" in t) || t.type === "media") return { err: bad(n,
    "target: { type: page or post; id }") };
  const r = await record(ctx, client, t);
  if (!r.ok) return { err: at(n, r) };
  const key = seoOf(r.data).descKey;
  if (!key) return { err: marketingRefuse("not-exposed", `change ${n + 1}`
    + ": the site does not expose a Yoast or Rank Math description "
    + "field over REST; the client or the site's developer registers it") };
  return simple(ctx, client, q, n, seen, `meta:${key}`, q.to);
}

async function inContent(ctx: Ctx, client: string, q: Req, n: number,
  seen: Seen): Promise<Made> {
  const t = checkTarget(q);
  if (!("type" in t) || t.type === "media") return { err: bad(n,
    "target: { type: page or post; id }") };
  const c = await current(ctx, client, t, "content", n, seen);
  if ("err" in c) return c;
  const e = q.kind === "heading"
    ? editHeading(c.v, Number(q.level), String(q.from), String(q.to))
    : editLink(c.v, String(q.anchor), String(q.url));
  if (!e.ok) return { err: bad(n, e.why) };
  return { change: { kind: q.kind, target: t, field: "content",
    before: c.v, after: e.text, diff: e.diff },
  seen: [`${t.type}:${t.id}:content`, e.text] };
}

function valid(ctx: Ctx, client: string, q: Req, n: number) {
  if (q.kind === "heading" && !(Number.isInteger(q.level) && q.level >= 1
    && q.level <= 6 && txt(q.from) && txt(q.to))) return bad(n,
    "heading: level 1 to 6, from and to as text");
  if (q.kind === "internal-link" && !(txt(q.anchor) && txt(q.url)
    && sameHost(ctx, client, q.url))) return bad(n, "internal-link: an "
    + "anchor text and a url on the client's own site");
  return null;
}

async function make(ctx: Ctx, client: string, q: Req, n: number,
  seen: Seen): Promise<Made> {
  const err = valid(ctx, client, q, n);
  if (err) return { err };
  switch (q?.kind) {
    case "title": return simple(ctx, client, q, n, seen, "title", q.to);
    case "alt-text": return simple(ctx, client, { ...q, type: "media" },
      n, seen, "alt_text", q.to);
    case "meta-description": return seoField(ctx, client, q, n, seen);
    case "heading": case "internal-link":
      return inContent(ctx, client, q, n, seen);
    case "redirect": return seen.has(`redirect:${q.from}`)
      ? { err: bad(n, "this set already redirects that path") }
      : redirectBefore(ctx, client, q, n);
    default: return { err: bad(n, "kind: title, meta-description, "
      + "heading, alt-text, internal-link or redirect") };
  }
}

export async function propose(ctx: Ctx, client: string,
  input: Json | null | undefined): Ans<{ set: ChangeSet }> {
  const qs: Req[] = input?.changes;
  if (!Array.isArray(qs) || qs.length < 1 || qs.length > MAX) {
    return marketingRefuse("invalid-input",
      `changes: a list of 1 to ${MAX}`);
  }
  const seen: Seen = new Map(), out: Change[] = [];
  for (const [n, q] of qs.entries()) {
    const m = await make(ctx, client, q, n, seen);
    if ("err" in m) return m.err;
    if (m.seen) seen.set(...m.seen);
    out.push({ id: `c${n + 1}`, ...m.change });
  }
  return marketingOk({ set: { id: randomUUID(), client, changes: out,
    digest: digestOf(out) } });
}
