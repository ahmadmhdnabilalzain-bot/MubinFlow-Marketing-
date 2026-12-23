// Sending a campaign: one request to Mailgun for each recipient who
// may be written to (so each carries their own unsubscribe address),
// from a domain read back as verified, inside the caller's hours, with
// the weekly cap respected. Writes act once per key. An answer lost on
// the way leaves the recipient `unknown`: never sent again silently.
import { z } from "zod";
import { marketingHolds } from "@payroll/marketing/capability";
import { marketingIsKey } from "@payroll/marketing/card";
import {
  marketingOk, marketingParse, marketingRefuse,
} from "@payroll/marketing/common";
import type { EmailCtx } from "./ctx";
import { classify, Recipient, sourceOk, type Left } from "./consent";
import { judgeDomain } from "./domain";
import { checkHours, DEFAULT_HOURS, DEFAULT_WEEKLY_CAP, Hours }
  from "./hours";
import { whoIs } from "./ledger";
import {
  call, isDomain, openKey, type Ans, type Code,
} from "./mailgun";
import { once, replay, type Steps } from "./once";
import { listsOf } from "./suppress";
import { hasLink, Unsub, unsubFields, urlFor, withLink } from "./unsub";

const ADDR = /^[^\s@<>",;]{1,64}@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/;
const Line = z.string().min(1).max(200).regex(/^[^\r\n]+$/);
export const SendInput = z.strictObject({
  idempotencyKey: z.string(),
  domain: z.string(),
  from: z.strictObject({ address: z.string().regex(ADDR),
    name: z.string().max(120).regex(/^[^"<>\r\n]*$/).optional() }),
  subject: Line, html: z.string().max(200_000).optional(),
  text: z.string().max(100_000).optional(),
  campaign: z.string().regex(/^[a-z0-9][a-z0-9-]{1,62}$/),
  /** Where the list came from; see `consent.ts`. */
  listSource: z.string().max(60),
  recipients: z.array(Recipient).min(1).max(1000),
  hours: Hours.optional(),
  weeklyCap: z.number().int().min(1).max(14).optional(),
  unsubscribe: Unsub, testMode: z.boolean().optional(),
}).refine((i) => i.html !== undefined || i.text !== undefined,
{ message: "html or text" });
export type SendInput = z.infer<typeof SendInput>;

const bad = (m: string) => marketingRefuse("invalid-input", m);
const WEEK = 7 * 86_400_000;

/** Checks that need no request. Returns the parsed call. */
function shapeCheck(raw: unknown):
{ ok: true; i: SendInput } | ReturnType<typeof bad> {
  const p = marketingParse(SendInput, raw, "invalid-input");
  if (!p.ok) return p;
  const i = p.value;
  const fd = i.from.address.split("@")[1]?.toLowerCase() ?? "";
  const ids = new Set(i.recipients.map((r) => r.id));
  const adr = new Set(i.recipients.map((r) => r.address.toLowerCase()));
  if (!isDomain(i.domain)) return bad("domain: not a domain name");
  if (fd !== i.domain && !i.domain.endsWith(`.${fd}`)) return bad(
    "from: the address must be on the sending domain (or its parent)");
  if (ids.size !== i.recipients.length || adr.size !== ids.size) {
    return bad("recipients: an id or an address appears twice");
  }
  if ([i.html, i.text].some((b) => b !== undefined && !hasLink(b))) {
    return bad("every body needs {unsubscribe}, the visible link");
  }
  return { ok: true, i };
}

function fieldsFor(i: SendInput, r: Recipient, left: number):
[string, string][] {
  const url = urlFor(i.unsubscribe.urlTemplate, r.id) ?? "";
  const name = i.from.name ? `${i.from.name} ` : "";
  const within = `${Math.floor(Math.min(left, 24 * 60) / 60)}h`
    + `${Math.min(left, 24 * 60) % 60}m`;
  return [["from", `${name}<${i.from.address}>`], ["to", r.address],
    ["subject", i.subject], ["o:tag", i.campaign],
    ["o:deliver-within", within],
    ...(i.testMode ? [["o:testmode", "yes"] as [string, string]] : []),
    ...(i.html !== undefined ? [["html", withLink(i.html, url)] as
      [string, string]] : []),
    ...(i.text !== undefined ? [["text", withLink(i.text, url)] as
      [string, string]] : []),
    ...unsubFields(i.unsubscribe, r.id)];
}

type Tally = { sent: { id: string; messageId: string }[];
  unknown: string[]; refused: Left[] };
type Stop = { ok: false; code: Code; message: string } | undefined;

/** No answer, a server error or an unreadable answer: not known. */
const UNSURE = /^Mailgun( gave no answer| said: HTTP 5|'s answer)/;
/** The shortest `o:deliver-within` Mailgun takes, in minutes. */
const MIN_WINDOW = 5;
const tooLate = (at: string) => marketingRefuse("outside-hours",
  `under ${MIN_WINDOW} minutes of the sending hours are left at ${at}; `
  + "nothing more was sent");
/** One recipient: claim them in the ledger first, then ask, then write
 * what Mailgun said. A claim already there is left as it is (`pending`
 * reads as unknown). A 429 or a lapsed key sent nothing: it clears. */
async function sendOne(ctx: EmailCtx, client: string, key: string,
  i: SendInput, r: Recipient, left: number, steps: Steps,
  now: number): Promise<Stop> {
  const h = whoIs(client, r.address);
  if (steps.get(h) || !await steps.claim(h)) return undefined;
  const a = await call(ctx, client, key, { method: "POST",
    path: `/v3/${encodeURIComponent(i.domain)}/messages`,
    fields: fieldsFor(i, r, left) });
  if (a.ok) {
    await steps.set(h, `sent:${String(a.json.id ?? "")}`);
    await ctx.ledger.note(client, h, now);
  } else if (UNSURE.test(a.message)) {
    // It may have gone: said so, and counted towards the weekly cap.
    await steps.set(h, "unknown");
    await ctx.ledger.note(client, h, now);
  } else if (a.code === "rate-limited" || a.code === "token-lapsed") {
    await steps.clear(h);
    return a;
  } else await steps.set(h, `refused:${a.message}`);
  return undefined;
}

/** Sends to one person if the hours still hold at this moment. */
async function inTime(ctx: EmailCtx, client: string, key: string,
  i: SendInput, r: Recipient, steps: Steps): Promise<Stop> {
  const t = await ctx.o.clock.now();
  if (!t.ok) return marketingRefuse("platform-error", "no time");
  const h = checkHours(t.instant, i.hours ?? DEFAULT_HOURS);
  if (!h.ok) return marketingRefuse("outside-hours", h.message);
  if (h.left < MIN_WINDOW) return tooLate(t.instant);
  return sendOne(ctx, client, key, i, r, h.left, steps,
    Date.parse(t.instant));
}
function tally(rs: Recipient[], client: string, steps: Steps): Tally {
  const t: Tally = { sent: [], unknown: [], refused: [] };
  for (const r of rs) {
    const s = steps.get(whoIs(client, r.address)) ?? "";
    if (s.startsWith("sent:")) t.sent.push({ id: r.id,
      messageId: s.slice(5) });
    else if (s === "unknown" || s === "pending") t.unknown.push(r.id);
    else if (s.startsWith("refused:")) t.refused.push({ id: r.id,
      reason: s.slice(8) });
  }
  return t;
}

/** `send`: see the head of this file. The worker capability and the
 * key are checked first, then everything that needs no request, then
 * the domain and the lists; only then is anything sent. */
export async function send(ctx: EmailCtx, cap: unknown, client: string,
  raw: unknown): Ans<object> {
  if (!marketingHolds(cap, "worker")) return marketingRefuse(
    "not-permitted", "the action worker alone writes");
  if (!marketingIsKey((raw as { idempotencyKey?: unknown })
    ?.idempotencyKey)) return bad("idempotency key");
  const seen = await replay(ctx, client,
    (raw as SendInput).idempotencyKey, "send", raw);
  if (seen) return seen;
  const c = shapeCheck(raw);
  if (!c.ok) return c;
  const i = c.i;
  if (!sourceOk(i.listSource)) return marketingRefuse("list-refused",
    "the list has no consent source of the client's own "
    + `(${OWN_LIST}); it is refused whole`);
  const t = await ctx.o.clock.now();
  if (!t.ok) return marketingRefuse("platform-error", "no time");
  const h = checkHours(t.instant, i.hours ?? DEFAULT_HOURS);
  if (!h.ok) return marketingRefuse("outside-hours", h.message);
  if (h.left < MIN_WINDOW) return tooLate(t.instant);
  return afterChecks(ctx, client, i, raw, t.instant);
}
const OWN_LIST = "own-signups, own-customers, event-registrations";

async function afterChecks(ctx: EmailCtx, client: string, i: SendInput,
  raw: unknown, nowIso: string): Ans<object> {
  const k = await openKey(ctx, client);
  if (!k.ok) return k;
  const d = await judgeDomain(ctx, client, k.key, i.domain);
  if (!d.ok) return d;
  if (!d.judgement.verified) return marketingRefuse("domain-unverified",
    `${i.domain} is not verified: ${d.judgement.reasons.join("; ")}`);
  const gone = await listsOf(ctx, client, k.key, i.domain);
  if (!gone.ok) return gone;
  const now = Date.parse(nowIso);
  const week = new Map<string, number>();
  for (const r of i.recipients) week.set(r.id, await ctx.ledger.count(
    client, whoIs(client, r.address), now - WEEK));
  const cap = i.weeklyCap ?? DEFAULT_WEEKLY_CAP;
  const split = classify(i.recipients, nowIso, gone.withdrawals, week, cap);
  return once(ctx, client, i.idempotencyKey, "send", raw, async (steps) => {
    const done = () => tally(i.recipients, client, steps);
    const reached = (id: string) => i.recipients.some((r) => r.id === id
      && steps.get(whoIs(client, r.address)));
    for (const r of split.send) {
      const stop = steps.get(whoIs(client, r.address))
        ? await sendOne(ctx, client, k.key, i, r, 0, steps, now)
        : await inTime(ctx, client, k.key, i, r, steps);
      if (stop) return marketingRefuse(stop.code, `${stop.message} `
        + `${done().sent.length} sent so far; repeat with the same key `
        + "to go on");
    }
    await steps.refresh();
    return marketingOk({ ...done(), domain: i.domain, weeklyCap: cap,
      leftOut: split.left.filter((l) => !reached(l.id)),
      testMode: i.testMode === true });
  });
}
