// The one server part of a site we host on Cloudflare (LEDGER 4hs): the
// contact form's post, handed to packages/site-forms (spam guard first),
// and the site's own count. Everything else is static files. It sets no
// cookie, reads no address and logs nothing a visitor typed.
import { marketingMintCapabilities }
  from "@payroll/marketing/capability";
import { createFormHandler } from "@payroll/marketing-site-forms";
import type { Doors, SubmitAnswer } from "@payroll/marketing-site-forms";
import { d1Store, type D1 } from "../d1-count";
import { createCounter, type Events, type Values } from "../site-count";

export type SiteWorkerConfig = {
  /** The FormSpec of the contact form (packages/site-forms). */
  form: { id: string };
  events: Events; values: Values;
};
/** Only an explicit "preview" drops enquiries: a live site whose stage
 * was left unset refuses them instead of losing them. */
export type Env = { COUNTS: D1; STAGE?: "live" | "preview" };

const MAX_BYTES = 10_000;
/** Server-counted events end "_sent"; the browser's end "_clicked". */
const SENT = /_sent$/;
const CLICKED = /_clicked$/;

const json = (body: unknown, status = 200) => new Response(
  JSON.stringify(body), { status, headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store" } });

async function read(req: Request): Promise<Record<string, string>> {
  const text = await req.text();
  if (text.length > MAX_BYTES) throw new Error("too large");
  if ((req.headers.get("content-type") ?? "").includes("json")) {
    return JSON.parse(text) as Record<string, string>;
  }
  return Object.fromEntries(new URLSearchParams(text));
}

/** Preview has no inbox yet: a send is taken and goes nowhere. */
function doorsFor(env: Env, live: Doors | undefined): Doors | undefined {
  if (env.STAGE !== "preview") return live;
  const made = marketingMintCapabilities({}, []);
  if (!made.ok) return undefined;
  return { cap: made.capabilities.worker, clock: { now: async () => ({
    ok: true, instant: new Date().toISOString() }) } as Doors["clock"],
  inbox: { deliver: async () => ({ ok: true, ref: "preview" }) } };
}

/** The product and the enquiry type travel at the top of the message:
 * the form handler takes its own fields only. */
function split(post: Record<string, string>) {
  const { product = "", kind = "", message = "", ...rest } = post;
  const head = [product && `product: ${product}`,
    kind && `type: ${kind}`].filter(Boolean).join(", ");
  const out: Record<string, string> = { ...rest,
    message: [head, message].filter(Boolean).join("\n") };
  return { product, rest: out };
}

export function createSiteWorker(config: SiteWorkerConfig,
  live?: Doors) {
  const counter = (env: Env) => createCounter({ events: config.events,
    values: config.values, store: d1Store(env.COUNTS) });
  const named = (re: RegExp) => Object.keys(config.events)
    .filter((e) => re.test(e));
  async function form(req: Request, env: Env): Promise<Response> {
    const doors = doorsFor(env, live);
    if (!doors) return json({ ok: false, code: "not-connected" }, 503);
    const { product, rest } = split(await read(req));
    const answer: SubmitAnswer = await createFormHandler(config.form,
      doors).submit(rest);
    if (!answer.ok) return json(answer, 422);
    for (const event of named(SENT)) {
      await counter(env)({ event, sendId: answer.receipt.submissionId,
        params: { product, language: rest["lang"] ?? "" },
        test: env.STAGE === "preview" });
    }
    return json(answer);
  }
  async function click(req: Request, env: Env): Promise<Response> {
    const { event = "", language = "", sendId } = await read(req);
    if (!named(CLICKED).includes(event)) return json({ ok: false }, 422);
    await counter(env)({ event, params: { language },
      ...(sendId ? { sendId } : {}),
      test: env.STAGE === "preview" });
    return new Response(null, { status: 204 });
  }
  return { async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const is = url.pathname === `/api/forms/${config.form.id}` ? form
      : url.pathname === "/api/count" ? click : undefined;
    if (!is) return json({ ok: false }, 404);
    if (req.method !== "POST") return json({ ok: false }, 405);
    const from = req.headers.get("origin");
    if (from && from !== url.origin) return json({ ok: false }, 403);
    try { return await is(req, env); } catch {
      return json({ ok: false, code: "invalid-input" }, 400);
    }
  } };
}
