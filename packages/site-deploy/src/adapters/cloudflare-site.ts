// The one server part of a built site on Cloudflare (LEDGER 4hs): the
// contact form's post, handed to packages/site-forms (spam guard first),
// and the site's own count. Everything else is static files. It sets no
// cookie, keeps no address and logs nothing a visitor typed.
import { d1Store } from "../d1-count";
import { createCounter, type Events, type Values } from "../site-count";
import { plain, readPost, split } from "../site-post";
import { busy, formReady, isOurs, limited, runHeld, takeForm,
  type Env, type FormConfig, type MailOf } from "./cloudflare-form";

export type { Env } from "./cloudflare-form";
export type SiteWorkerConfig = {
  /** The FormSpec of the contact form (packages/site-forms), without
   * its mailbox: the host's SITE_FORM_INBOX setting gives that. */
  form: FormConfig;
  events: Events; values: Values;
};
/** Server-counted events end "_sent"; the browser's end "_clicked". */
const SENT = /_sent$/;
const CLICKED = /_clicked$/;

const json = (body: unknown, status = 200) => new Response(
  JSON.stringify(body), { status, headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store" } });

export function createSiteWorker(config: SiteWorkerConfig,
  mailOf?: MailOf) {
  const counter = (env: Env) => createCounter({ events: config.events,
    values: config.values, store: d1Store(env.COUNTS) });
  const named = (re: RegExp) => Object.keys(config.events)
    .filter((e) => re.test(e));
  /** A counting fault never undoes a delivered enquiry. */
  async function countSent(env: Env, product: string, language: string,
    sendId: string, test: boolean): Promise<void> {
    try {
      for (const event of named(SENT)) {
        await counter(env)({ event, sendId,
          params: { product, language },
          test: test || env.STAGE === "preview" });
      }
    } catch { console.error("count failed after a delivered enquiry"); }
  }
  async function form(req: Request, env: Env): Promise<Response> {
    const test = await isOurs(req, env);
    const submit = takeForm(config.form, env, mailOf, test);
    if (!submit) return json({ ok: false, code: "not-connected" }, 503);
    if (await limited(req, env)) return json(
      { ok: false, code: "rate-limited" }, 429);
    const sent = split(await readPost(req));
    if (!sent) return json({ ok: false, code: "invalid-input" }, 422);
    const { product, rest } = sent;
    // a product the site does not sell is not passed on in the mail
    if (product && !config.values["product"]?.includes(product)) {
      return json({ ok: false, code: "invalid-input" }, 422);
    }
    const answer = await submit(rest);
    if (!answer.ok) return json(answer, 422);
    await countSent(env, product, rest["lang"] ?? "",
      answer.receipt.submissionId, test);
    return json(answer);
  }
  async function click(req: Request, env: Env): Promise<Response> {
    if (env.STAGE !== "preview" && !env.CLICKS) {
      return json({ ok: false, code: "not-connected" }, 503);
    }
    if (await busy(env)) {
      return json({ ok: false, code: "rate-limited" }, 429);
    }
    const { event = "", language = "", sendId } = await readPost(req);
    if (!named(CLICKED).includes(event)
      || (sendId && !plain(sendId))) return json({ ok: false }, 422);
    await counter(env)({ event, params: { language },
      ...(sendId ? { sendId } : {}),
      test: env.STAGE === "preview" });
    return new Response(null, { status: 204 });
  }
  return {
    async fetch(req: Request, env: Env): Promise<Response> {
      const url = new URL(req.url);
      const is = url.pathname === `/api/forms/${config.form.id}` ? form
        : url.pathname === "/api/count" ? click : undefined;
      if (!is) return json({ ok: false }, 404);
      // the go-live test request: reads only. Why it is not ready, and
      // how many requests are stuck, are for our own callers alone
      if (is === form && req.method === "GET") {
        const all = await formReady(env, mailOf);
        return json(await isOurs(req, env) ? all
          : { handler: all.handler, ready: all.ready });
      }
      if (req.method !== "POST") return json({ ok: false }, 405);
      const from = req.headers.get("origin");
      if (from && from !== url.origin) return json({ ok: false }, 403);
      try { return await is(req, env); } catch {
        return json({ ok: false, code: "invalid-input" }, 400);
      }
    },
    async scheduled(_event: unknown, env: Env): Promise<void> {
      await runHeld(config.form, env, mailOf);
    },
  };
}
