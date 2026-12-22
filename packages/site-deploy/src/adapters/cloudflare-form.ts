// The contact form's post: the limit per connection, then the form
// handler of packages/site-forms (spam guard first) with the inbox door
// that holds a request until the mailbox has it.
import { marketingMintCapabilities } from "@payroll/marketing/capability";
import { createFormHandler } from "@payroll/marketing-site-forms";
import type { Doors, InboxPort, SubmitAnswer }
  from "@payroll/marketing-site-forms";
import type { D1 } from "../d1-count";
import { d1Held, holdingInbox, retryHeld } from "../hold";
import { mailDoor, type MailEnv } from "./cloudflare-mail";

/** Cloudflare's rate limiting binding: it counts, we keep nothing. */
export type Limit = { limit(o: { key: string }):
  Promise<{ success: boolean }> };
/** Only an explicit "preview" drops enquiries: a live site whose stage
 * was left unset refuses them instead of losing them. */
export type Env = MailEnv & { COUNTS: D1; STAGE?: "live" | "preview";
  LIMIT?: Limit };
export type MailOf = (env: Env) => InboxPort | undefined;
export type FormConfig = { id: string; client?: string };

/** The connection's address goes to the limiter and nowhere else. */
export async function limited(req: Request, env: Env): Promise<boolean> {
  if (!env.LIMIT) return false;
  const key = req.headers.get("cf-connecting-ip") ?? "unknown";
  return !(await env.LIMIT.limit({ key })).success;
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
  if (!mail) return undefined;
  return { cap, clock, inbox: holdingInbox(d1Held(env.COUNTS), mail,
    Date.now) };
}

/** The form's spec with the mailbox from the host's setting: the
 * address is never in the build or a page. */
export function takeForm(config: FormConfig, env: Env,
  mailOf: MailOf = mailDoor) {
  const doors = doorsFor(env, mailOf);
  if (!doors) return undefined;
  const to = env.STAGE === "preview" ? "preview@site.invalid"
    : env.SITE_FORM_INBOX;
  return async (post: unknown): Promise<SubmitAnswer> =>
    createFormHandler({ ...config, inbox: { to } }, doors).submit(post);
}

/** The scheduled run: retry what is held, delete what is 7 days old. */
export async function runHeld(config: FormConfig, env: Env,
  mailOf: MailOf = mailDoor) {
  const mail = mailOf(env) ?? { deliver: async () => ({ ok: false,
    code: "not-connected", message: "sending is off" }) } as InboxPort;
  await retryHeld(d1Held(env.COUNTS), { mail, cap: worker(),
    client: config.client ?? "site" }, Date.now());
}
