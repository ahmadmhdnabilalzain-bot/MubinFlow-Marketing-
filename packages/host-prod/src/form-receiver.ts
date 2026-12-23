// The receiver for the forms of client sites hosted anywhere (cPanel,
// WordPress, any host). An enquiry is "sent" to the visitor only once
// it is in the mail outbox of the database, from which the mail sender
// takes it to the client and keeps trying; anything else is shown as
// failed. The mailed copy is removed from the database; one that could
// not be mailed stays and is tried again. A card number is refused.
import fs from "node:fs";
import path from "node:path";
import { marketingMintCapabilities } from "@payroll/marketing/capability";
import {
  localFormIds, readPost, receiverFiles, serverTimes, split, FORM_SERVER,
  type SiteFile,
} from "@payroll/marketing-site-deploy";
import {
  createFormHandler, notice, type InboxPort, type Lang,
} from "@payroll/marketing-site-forms";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { queueTeamAlert } from "./runner-outbox";
import { mailTransportOf } from "./mail-transport";

type Env = Record<string, string | undefined>;
export type Receiving = { db: SqlRunner;
  time: { iso(): string; ms(): number };
  config: { app?: { origin: string } | undefined } };

const AREA = "form-site";
const RATE = "form-rate";
const PER_MINUTE = 5;
/** What one client's mailbox may be sent, whoever sends. */
export const SITE_HOUR = 30;
export const SITE_DAY = 100;
const seen = new Map<string, number[]>();

/** The application's public address, with its base path. */
export function receiverBase(h: Receiving, env: Env = process.env):
  string | null {
  if (!h.config.app) return null;
  const base = (env.MARKETING_BASE_PATH ?? "/marketing")
    .replace(/^\/+|\/+$/g, "");
  return new URL(h.config.app.origin).origin + (base ? `/${base}` : "");
}

/** The form's spec: the build's own server file, or the plain one. */
function specOf(orderDir: string, client: string, id: string): object {
  try {
    const f = JSON.parse(fs.readFileSync(path.join(orderDir,
      "build.server.json"), "utf8")) as { form?: Record<string, unknown> };
    if (f.form?.["id"] === id) return { ...f.form, client };
  } catch { /* a site built without one */ }
  // the page's own words are not known here, so none are quoted as theirs
  const beside = "the one shown beside the tick box on your page";
  return { id, client, business: { en: client, ar: client },
    consentText: { en: beside, ar: beside },
    languages: ["en", "ar"], action: "/api/forms/x", destination: "inbox" };
}

/** Before a built site is delivered: each of its forms is registered
 * with the client's mailbox and pointed at the receiver. */
export async function receiveSite(h: Receiving, i: { client: string;
  job: string; orderDir: string;
  /** Read only when the site has a form. */
  email: () => Promise<string | null>;
  files: SiteFile[] }, env: Env = process.env):
  Promise<{ ok: true; files: SiteFile[] } | { ok: false;
    message: string }> {
  const ids = localFormIds(i.files);
  if (!ids.length) return { ok: true, files: i.files };
  const base = receiverBase(h, env);
  if (!base) return { ok: false, message: "the site has a form and the "
    + "host has no public address (app.origin) to receive it" };
  const email = await i.email();
  if (!email) return { ok: false, message: "the site has a form and "
    + "no e-mail address of the client is on file" };
  const site = i.job.toLowerCase();
  for (const id of ids) {
    const spec = { ...specOf(i.orderDir, i.client, id),
      destination: "inbox", inbox: { to: email } };
    await h.db.query("insert into host_kv values ($1, $2, $3, $4) on "
      + "conflict (area, key) do update set value = excluded.value, "
      + "updated_at = excluded.updated_at",
    [AREA, `${site}/${id}`, JSON.stringify(spec), h.time.iso()]);
  }
  return { ok: true, files: receiverFiles(i.files, { base, site }) };
}

/** The door: one row of the outbox, one for each enquiry. */
const outboxDoor = (h: Receiving, site: string): InboxPort => ({
  async deliver(_cap, client, note) {
    try {
      if (await siteFull(h, site)) return { ok: false,
        code: "rate-limited", message: "the site is over its ceiling" };
      await h.db.query("insert into host_kv values ('outbox', $1, $2, $3) "
        + "on conflict (area, key) do nothing",
      [`form/${site}/${note.idempotencyKey}`, JSON.stringify({ client,
        to: note.to, subject: note.subject, reason: "enquiry",
        en: note.text.replace(/\n+Stop these notices: \{unsubscribe\}$/,
          "") }), h.time.iso()]);
      return { ok: true, ref: note.idempotencyKey };
    } catch {
      console.error("an enquiry could not be stored");
      return { ok: false, code: "platform-error", message: "not stored" };
    }
  } });

/** The caller's address as our own proxy saw it: the entry it added, at
 * the right (MARKETING_TRUSTED_HOPS names more proxies, as for the app).
 * What the sender wrote stands to the left and is never read. */
function callerOf(req: Request, env: Env): string {
  const hops = Math.max(1, Number(env.MARKETING_TRUSTED_HOPS) || 1);
  const parts = (req.headers.get("x-forwarded-for") ?? "").split(",")
    .map((p) => p.trim()).filter(Boolean);
  return parts[Math.max(0, parts.length - hops)] ?? "local";
}

function limited(who: string, now: number): boolean {
  if (seen.size > 5000) seen.clear();
  const recent = (seen.get(who) ?? []).filter((t) => now - t < 60_000);
  seen.set(who, [...recent, now]);
  return recent.length >= PER_MINUTE;
}

/** Counts one enquiry for the site in the database, so every process
 * and a restart see the same number; true when it is over a ceiling. */
async function siteFull(h: Receiving, site: string): Promise<boolean> {
  const at = h.time.iso();
  for (const [span, max] of [[at.slice(0, 13), SITE_HOUR],
    [at.slice(0, 10), SITE_DAY]] as const) {
    const r = await h.db.query("insert into host_kv values ($1, $2, '1', "
      + "$3) on conflict (area, key) do update set value = "
      + "(host_kv.value::int + 1)::text returning value",
    [RATE, `${site}/${span}`, at]);
    if (Number(r.rows[0]?.value) > max) return true;
  }
  return false;
}

const HEAD = { "access-control-allow-origin": "*",
  "cache-control": "no-store" };
const json = (body: object, status = 200) =>
  Response.json(body, { status, headers: HEAD });

/** A browser that posted the form itself is answered with a page. */
function reply(req: Request, lang: Lang, status: number,
  body: { ok: boolean; code?: string; notice?: string }): Response {
  if (!(req.headers.get("accept") ?? "").includes("text/html")) {
    return json(body, status);
  }
  const words = body.notice ?? notice("held", lang);
  const ar = /[\u0600-\u06FF]/.test(words);
  return new Response(`<!doctype html><html lang="${ar ? "ar" : "en"}" `
    + `dir="${ar ? "rtl" : "ltr"}"><meta charset="utf-8"><meta `
    + 'name="viewport" content="width=device-width,initial-scale=1">'
    + `<title>${words}</title><p>${words}</p>`, { status, headers: {
    ...HEAD, "content-type": "text/html; charset=utf-8" } });
}

/** A post without the script has no ids and no times of its own. */
function completed(req: Request, id: string,
  post: Record<string, string>): Record<string, string> {
  const native = (req.headers.get("accept") ?? "").includes("text/html");
  const lang = post["lang"] || (/[\u0600-\u06FF]/
    .test(post["message"] ?? "") ? "ar" : "en");
  return { ...post, formId: post["formId"] || id, lang,
    submissionId: post["submissionId"] || crypto.randomUUID(),
    ...(native && !post["filledMs"] && !post["openedAt"]
      ? { filledMs: "60000" } : {}) };
}

/** A sender without `filledMs` says when it opened, by its own clock. */
function timed(post: Record<string, string>, now: number) {
  const opened = Number(post["openedAt"]);
  return serverTimes(post["filledMs"] || !opened ? post
    : { ...post, filledMs: String(Math.max(0, now - opened)) }, now);
}

/** Over a ceiling: said, never dropped without a word. */
const later = (req: Request, lang: Lang) => reply(req, lang, 429,
  { ok: false, code: "rate-limited", notice: notice("held", lang) });

async function take(h: Receiving, req: Request, site: string, id: string,
  spec: object, env: Env): Promise<Response> {
  const sent = split(await readPost(req));
  if (!sent) return reply(req, "en", 422, { ok: false });
  const post = completed(req, id, sent.rest);
  const lang: Lang = post["lang"] === "ar" ? "ar" : "en";
  if (limited(`${site} ${callerOf(req, env)}`, h.time.ms())) {
    return later(req, lang);
  }
  const minted = marketingMintCapabilities({}, []);
  const handler = createFormHandler(spec, {
    cap: minted.ok ? minted.capabilities.worker : undefined,
    clock: { now: async () => ({ ok: true, instant: h.time.iso() }) } as
      never,
    inbox: outboxDoor(h, site) });
  const answer = await handler.submit(timed(post, h.time.ms()));
  if (!answer.ok && answer.hold?.failed
    .some((f) => f.reason === "rate-limited")) return later(req, lang);
  return reply(req, lang, answer.ok ? 200 : 422, answer);
}

/** `GET` says whether a send would reach the client; `POST` takes one. */
export async function formRequest(h: Receiving, req: Request,
  site: string, id: string, env: Env = process.env): Promise<Response> {
  try {
    const r = await h.db.query("select value from host_kv where area = $1 "
      + "and key = $2", [AREA, `${site}/${id}`]);
    const spec = r.rows[0] ? JSON.parse(String(r.rows[0].value)) : null;
    if (req.method === "GET") {
      const missing = [...(spec ? [] : ["this form (not registered)"]),
        ...(mailTransportOf(env).transport ? [] : ["mail sending"])];
      return json({ handler: FORM_SERVER, ready: !missing.length,
        missing });
    }
    if (!spec) return reply(req, "en", 404, { ok: false });
    return await take(h, req, site, id, spec, env);
  } catch {
    return reply(req, "en", 503, { ok: false });
  }
}

/** Removes the copy of each mailed enquiry; one that was given up is
 * queued for another round and our team is told once. */
export async function tidyForms(h: Receiving, team: string | undefined):
  Promise<{ removed: number; requeued: number }> {
  const r = await h.db.query("select o.key, d.value from host_kv o join "
    + "host_kv d on d.area = 'mail-done' and d.key = o.key where o.area = "
    + "'outbox' and starts_with(o.key, 'form/') and (d.value = 'sent' or "
    + "d.updated_at < $1)", [new Date(h.time.ms() - 3_600_000)
    .toISOString()]);
  const out = { removed: 0, requeued: 0 };
  await h.db.query("delete from host_kv where area = $1 and updated_at < $2",
    [RATE, new Date(h.time.ms() - 2 * 86_400_000).toISOString()]);
  for (const row of r.rows) {
    const key = String(row.key);
    if (row.value === "sent") {
      await h.db.query("delete from host_kv where area = 'outbox' and "
        + "key = $1", [key]);
      out.removed += 1;
      continue;
    }
    await h.db.query("delete from host_kv where (area = 'mail-done' and "
      + "key = $1) or (area = 'mail-try' and starts_with(key, $2))",
    [key, `${key}/`]);
    out.requeued += 1;
    if (team) await queueTeamAlert(h.db, { id: `form-unsent/${key}`,
      to: team, subject: "A website enquiry could not be e-mailed",
      text: `The enquiry ${key} was not accepted by the mail provider. It `
        + "is kept and tried again every hour. Check the client's "
        + "address and the mail settings." }, h.time.iso());
  }
  return out;
}
