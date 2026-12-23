// The contact form's post: the limit per connection, then the form
// handler of packages/site-forms (spam guard first) with the inbox door
// that holds a request until the mailbox has it.
import { marketingMintCapabilities } from "@payroll/marketing/capability";
import { createFormHandler, MAX_FILL_MS }
  from "@payroll/marketing-site-forms";
import type { Doors, InboxPort, SubmitAnswer }
  from "@payroll/marketing-site-forms";
import type { D1 } from "../d1-count";
import type { Keys } from "../seal";
import { d1Held, holdingInbox, retryHeld } from "../hold";
import { mailDoor, type MailEnv } from "./cloudflare-mail";
import { beat, readiness } from "./form-ready";

/** Cloudflare's rate limiting binding: it counts, we keep nothing. */
export type Limit = { limit(o: { key: string }):
  Promise<{ success: boolean }> };
/** Only an explicit "preview" drops enquiries: a live site whose stage
 * was left unset refuses them instead of losing them. */
export type Env = MailEnv & { COUNTS: D1; STAGE?: "live" | "preview";
  LIMIT?: Limit;
  /** The site-wide cap of counted clicks: no address is used. */
  CLICKS?: Limit;
  /** KV: one key per held request (seal.ts). */
  HOLD_KEYS?: Keys;
  /** Set by each launch: the mark of its one test request. */
  LAUNCH_TEST?: string };
export type MailOf = (env: Env) => InboxPort | undefined;
export type FormConfig = { id: string; client?: string };

/** The connection's address goes to the form's limiter and nowhere
 * else, as the Privacy page says of sending the form. */
export async function limited(req: Request, env: Env): Promise<boolean> {
  if (!env.LIMIT) return false;
  const key = req.headers.get("cf-connecting-ip") ?? "unknown";
  return !(await env.LIMIT.limit({ key })).success;
}

/** Counted clicks are capped for the whole site: nothing of the
 * visitor's is read. */
export async function busy(env: Env): Promise<boolean> {
  return env.CLICKS
    ? !(await env.CLICKS.limit({ key: "click:site" })).success : false;
}

const worker = () => {
  const made = marketingMintCapabilities({}, []);
  return made.ok ? made.capabilities.worker : undefined;
};
const clock = { now: async () => ({ ok: true,
  instant: new Date().toISOString() }) } as Doors["clock"];

/** Preview takes a send and drops it. Live needs the mail door and the
 * limiter; without either there is no door at all. */
function doorsFor(env: Env, mailOf: MailOf): Doors | undefined {
  const cap = worker();
  if (env.STAGE === "preview") return { cap, clock, inbox: {
    deliver: async () => ({ ok: true, ref: "preview" }) } };
  const mail = env.STAGE === "live" && env.LIMIT ? mailOf(env) : undefined;
  if (!mail || !env.HOLD_KEYS) return undefined;
  return { cap, clock, inbox: holdingInbox(
    d1Held(env.COUNTS, env.HOLD_KEYS), mail, Date.now) };
}

const digest = async (v: string) => new Uint8Array(
  await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v)));

/** A request of ours: it carries the secret the launch set. Both sides
 * are hashed first and every byte compared, so time tells nothing. */
export async function isOurs(req: Request, env: Env): Promise<boolean> {
  const [a, b] = await Promise.all([digest(env.LAUNCH_TEST ?? ""),
    digest(req.headers.get("x-mf-launch-test") ?? "")]);
  let differ = 0;
  for (let i = 0; i < a.length; i += 1) differ |= a[i]! ^ b[i]!;
  return Boolean(env.LAUNCH_TEST) && differ === 0;
}

/** Takes the test into the hold and removes it: storage is proved and
 * nothing is mailed. */
function removedAtOnce(env: Env): NonNullable<Doors["inbox"]> {
  const store = d1Held(env.COUNTS, env.HOLD_KEYS!);
  return { async deliver(_cap, _client, note) {
    await store.add(note, Date.now());
    await store.remove(note.idempotencyKey);
    return { ok: true, ref: "launch-test" };
  } };
}

/** The visitor's clock never counts: the page says only how long the
 * form was open, and the times are the server's own. */
export function serverTimes(post: Record<string, string>, now: number) {
  const { filledMs, openedAt: _o, consentAt: _c, ...rest } = post;
  // a page left open for days still sends: it counts as 23 hours
  const took = /^\d{1,12}$/.test(filledMs ?? "")
    ? Math.min(Number(filledMs), MAX_FILL_MS - 3_600_000) : 0;
  return { ...rest, openedAt: String(now - took), consentAt: String(now) };
}

/** Whether this host could take a real enquiry now. */
export const formReady = (env: Env, mailOf: MailOf = mailDoor) =>
  readiness(env.COUNTS, env.STAGE === "live"
    && doorsFor(env, mailOf) !== undefined
    && Boolean(env.SITE_FORM_INBOX), Date.now());

/** The form's spec with the mailbox from the host's setting: the
 * address is never in the build or a page. */
export function takeForm(config: FormConfig, env: Env,
  mailOf: MailOf = mailDoor, test = false) {
  const ready = doorsFor(env, mailOf);
  if (!ready) return undefined;
  const doors = test && env.HOLD_KEYS
    ? { ...ready, inbox: removedAtOnce(env) } : ready;
  const to = env.STAGE === "preview" ? "preview@site.invalid"
    : env.SITE_FORM_INBOX;
  return async (post: Record<string, string>): Promise<SubmitAnswer> =>
    createFormHandler({ ...config, inbox: { to } }, doors)
      .submit(serverTimes(post, Date.now()));
}

/** The scheduled run: retry what is held, delete what is 7 days old. */
export async function runHeld(config: FormConfig, env: Env,
  mailOf: MailOf = mailDoor) {
  const mail = mailOf(env) ?? { deliver: async () => ({ ok: false,
    code: "not-connected", message: "sending is off" }) } as InboxPort;
  if (env.HOLD_KEYS) {
    await retryHeld(d1Held(env.COUNTS, env.HOLD_KEYS), { mail,
      cap: worker(), client: config.client ?? "site",
      alertTo: env.SITE_FORM_INBOX }, Date.now());
  }
  await beat(env.COUNTS, Date.now());
}
