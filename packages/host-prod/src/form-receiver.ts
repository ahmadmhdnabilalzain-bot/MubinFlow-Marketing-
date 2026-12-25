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
  createFormHandler, FormSpec, notice, type InboxPort, type Lang,
} from "@payroll/marketing-site-forms";
import { callerOf, limited } from "./form-limits";
import { addressOf, keep, NAMED, type Keeping } from "./form-overflow";
import { mailTransportOf } from "./mail-transport";

type Env = Record<string, string | undefined>;
export type Receiving = Keeping & {
  config: { app?: { origin: string } | undefined } };

const AREA = "form-site";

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
  /** The address the client named for enquiries, when they named one. */
  named?: string | null;
  files: SiteFile[] }, env: Env = process.env):
  Promise<{ ok: true; files: SiteFile[] } | { ok: false;
    message: string }> {
  const ids = localFormIds(i.files);
  if (!ids.length) return { ok: true, files: i.files };
  const base = receiverBase(h, env);
  if (!base) return { ok: false, message: "the site has a form and the "
    + "host has no public address (app.origin) to receive it" };
  const email = i.named || await i.email();
  if (!email) return { ok: false, message: "the site has a form and "
    + "no e-mail address of the client is on file" };
  const site = i.job.toLowerCase();
  const specs = ids.map((id) => [id, { ...specOf(i.orderDir, i.client, id),
    destination: "inbox", inbox: { to: email } }] as const);
  const bad = specs.flatMap(([id, spec]) => {
    const r = FormSpec.safeParse(spec);
    return r.success ? [] : [`${id} (${r.error.issues
      .map((x) => x.path.join(".")).join(", ")})`];
  });
  if (bad.length) return { ok: false, message: "the site's form settings "
    + `cannot be used: ${bad.join("; ")}` };
  if (i.named) {
    await h.db.query("insert into host_kv values ($1, $2, '1', $3) on "
      + "conflict (area, key) do nothing",
    [NAMED, `${i.client}/${i.named}`, h.time.iso()]);
  }
  for (const [id, spec] of specs) {
    await h.db.query("insert into host_kv values ($1, $2, $3, $4) on "
      + "conflict (area, key) do update set value = excluded.value, "
      + "updated_at = excluded.updated_at",
    [AREA, `${site}/${id}`, JSON.stringify(spec), h.time.iso()]);
  }
  return { ok: true, files: receiverFiles(i.files, { base, site }) };
}

/** The door: kept in the database before the visitor is told "sent". */
const outboxDoor = (h: Receiving, site: string,
  source: string): InboxPort => ({
  async deliver(_cap, client, note) {
    try {
      const kept = await keep(h, site, note.idempotencyKey, source, {
        client,
        to: note.to, subject: note.subject, reason: "enquiry",
        en: note.text });
      return kept ? { ok: true, ref: note.idempotencyKey } : { ok: false,
        code: "day-full", message: "no more today" };
    } catch {
      console.error("an enquiry could not be stored");
      return { ok: false, code: "platform-error", message: "not stored" };
    }
  } });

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

/** Over a limit: said, never dropped without a word, and truly. */
const later = (req: Request, lang: Lang, full = false) =>
  reply(req, lang, 429, { ok: false,
    code: full ? "day-full" : "rate-limited",
    notice: notice(full ? "full" : "held", lang) });

type Spec = { client: string; inbox: { to: string } };

async function take(h: Receiving, req: Request, site: string, id: string,
  spec: Spec, env: Env): Promise<Response> {
  const sent = split(await readPost(req));
  if (!sent) return reply(req, "en", 422, { ok: false });
  const post = completed(req, id, sent.rest);
  const lang: Lang = post["lang"] === "ar" ? "ar" : "en";
  const source = callerOf(req, env);
  if (limited(`${site} ${source}`, h.time.ms())) return later(req, lang);
  const minted = marketingMintCapabilities({}, []);
  const to = await addressOf(h, spec.client, spec.inbox.to);
  const handler = createFormHandler({ ...spec, inbox: { to } }, {
    cap: minted.ok ? minted.capabilities.worker : undefined,
    clock: { now: async () => ({ ok: true, instant: h.time.iso() }) } as
      never,
    inbox: outboxDoor(h, site, source) });
  const answer = await handler.submit(timed(post, h.time.ms()));
  if (!answer.ok && answer.hold?.failed
    .some((f) => f.reason === "day-full")) return later(req, lang, true);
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
      const missing = [...(!spec ? ["this form (not registered)"]
        : FormSpec.safeParse(spec).success ? []
          : ["this form (its settings cannot be used)"]),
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
