// Template sends. Consent, hours, the weekly cap and the template's
// approval are all checked before the first request that sends; each
// recipient is claimed in the ledger before it is sent to, so a
// repeat sends nothing and an unknown outcome is never retried.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import {
  call, nowMs, type Ans, type Ctx, type Json,
} from "./api";
import { whoOf } from "./ledger";
import { finish, openKey, validKey } from "./once";
import { admit, inHours } from "./rules";
import { readTemplates, type TemplateState } from "./templates";
import type { SendInput, WaAccount } from "./types";

export type SendAnswer = {
  sent: { phone: string; wamid: string }[];
  leftOut: { phone: string; why: string }[];
  refused: { phone: string; code: string; message: string }[];
  /** No answer came: not retried; read the events. */
  unknown: { phone: string }[];
  /** Never tried, because a limit or the token stopped the batch. */
  notAttempted: { phone: string }[];
  replayed?: boolean;
};

const MAX_RECIPIENTS = 1000;

const bodyCount = (t: TemplateState): number => {
  const b = t.components.find((c) => c.type === "BODY");
  return new Set(String(b?.text ?? "").match(/\{\{[^}]+\}\}/g)).size;
};

/** The `components` of a template message, or why it cannot be built. */
function parts(t: TemplateState, params: unknown): Json[] | string {
  if (t.components.some((c) => (c.type === "HEADER"
    && c.format !== "TEXT") || (c.type === "BUTTONS"
    && JSON.stringify(c.buttons).includes("{{")))) {
    return "this template has a media header or a button that needs "
      + "values; this release sends body values only";
  }
  const list = Array.isArray(params) ? params.map((text) => ({ text }))
    : Object.entries((params ?? {}) as Record<string, string>)
      .map(([parameter_name, text]) => ({ parameter_name, text }));
  if (list.length !== bodyCount(t)) {
    return `the template takes ${bodyCount(t)} values, not ${list.length}`;
  }
  return list.length === 0 ? [] : [{ type: "body", parameters:
    list.map((p) => ({ type: "text", ...p })) }];
}

type Plan = { t: TemplateState; marketing: boolean };

async function plan(ctx: Ctx, client: string, a: WaAccount, i: SendInput):
  Ans<Plan> {
  const r = await readTemplates(ctx, client, a, i.template.name);
  if (!r.ok) return r;
  const t = r.templates.find((x) => x.name === i.template.name
    && x.language === i.template.language);
  if (!t || !t.approved) {
    return marketingRefuse("template-not-approved", t
      ? `the template is ${t.status}, not APPROVED`
      : "no template of that name and language");
  }
  return marketingOk({ t, marketing: t.category === "MARKETING" });
}

export async function sendTemplate(ctx: Ctx, client: string,
  a: WaAccount, i: SendInput): Ans<SendAnswer> {
  const n = i.recipients?.length ?? 0;
  if (!validKey(i.idempotencyKey) || n < 1 || n > MAX_RECIPIENTS
    || !i.template?.name || !i.template.language) {
    return marketingRefuse("invalid-input", "a send needs a key, a "
      + `template and 1 to ${MAX_RECIPIENTS} recipients`);
  }
  if (i.listSource?.kind !== "own-collected"
    || !i.listSource.description?.trim()) {
    return marketingRefuse("list-refused", "a list is sent to only "
      + "when it names where its consent was collected and was not "
      + "bought");
  }
  const o = await openKey(ctx, client, i.idempotencyKey, "send", i);
  if (!o.ok) return o;
  if (o.first) return marketingOk({ ...o.first, replayed: true } as
    SendAnswer);
  const p = await plan(ctx, client, a, i);
  if (!p.ok) return p;
  const now = await nowMs(ctx);
  if (now === undefined) return marketingRefuse("platform-error",
    "the clock gave no time, so nothing was sent");
  if (p.marketing && inHours(now, i.rules ?? {}) !== true) {
    return marketingRefuse("outside-hours", "marketing messages go "
      + "only inside the allowed hours (Gulf time unless set)");
  }
  return run(ctx, client, a, i, p, o.items, now);
}

async function run(ctx: Ctx, client: string, a: WaAccount, i: SendInput,
  p: Plan, items: Record<string, import("./ledger").Item>, now: number):
  Ans<SendAnswer> {
  const fresh = i.recipients.filter((r) =>
    !items[whoOf(client, (r.phone ?? "").replace(/\D/g, ""))]);
  const who = await admit(ctx.ledger, client, fresh, p.marketing, now,
    i.rules ?? {});
  const out: SendAnswer = { sent: [], leftOut: who.out, refused: [],
    unknown: [], notAttempted: [] };
  const limit = ctx.limits.get(client);
  if (p.marketing && limit !== undefined && who.ok.length > limit) {
    return marketingRefuse("rate-limited", `${who.ok.length} people `
      + `is more than the messaging limit last read (${limit})`);
  }
  let stopped = false;
  for (const w of who.ok) {
    const at = stopped ? undefined : await openAt(ctx, i, p);
    const r = at === undefined ? "stop"
      : await one(ctx, client, a, i, p, w, at);
    if (r === "stop") { stopped = true;
      out.notAttempted.push({ phone: w.phone }); continue; }
    if (r !== "raced") r.into(out);
  }
  const open = await settle(ctx, client, i, out);
  // While another run holds a claim, the answer is not the last word.
  if (out.notAttempted.length === 0 && !open) {
    await finish(ctx, client, i.idempotencyKey, out);
  }
  return marketingOk(out);
}

/** The time of the next message, or nothing when a marketing send has
 * run past the allowed hours. */
async function openAt(ctx: Ctx, i: SendInput, p: Plan):
  Promise<number | undefined> {
  const now = await nowMs(ctx);
  return now === undefined || (p.marketing
    && inHours(now, i.rules ?? {}) !== true) ? undefined : now;
}
/** Adds what other runs of this key did, as the ledger has it now.
 * A person nobody has a line for was not attempted. `true` while a
 * claim is still open. */
async function settle(ctx: Ctx, client: string, i: SendInput,
  out: SendAnswer): Promise<boolean> {
  const items = await ctx.ledger.items(client, i.idempotencyKey);
  const said = new Set([out.sent, out.leftOut, out.refused, out.unknown,
    out.notAttempted].flat().map((x) => x.phone));
  let open = false;
  for (const r of i.recipients) {
    const it = items[whoOf(client, (r.phone ?? "").replace(/\D/g, ""))];
    open ||= it?.state === "claimed";
    if (said.has(r.phone)) continue;
    if (!it) out.notAttempted.push({ phone: r.phone });
    else if (it.state === "done") out.sent.push({ phone: r.phone,
      wamid: it.wamid });
    else if (it.state === "refused") out.refused.push({ phone: r.phone,
      code: it.code, message: it.message });
    else out.unknown.push({ phone: r.phone });
  }
  return open;
}

type Who = { phone: string; digits: string;
  r: SendInput["recipients"][number] };

type Step = "stop" | "raced" | { into: (o: SendAnswer) => void };

const payload = (i: SendInput, to: string, comp: Json[]) => ({
  messaging_product: "whatsapp", recipient_type: "individual", to,
  type: "template", template: { name: i.template.name,
    language: { code: i.template.language },
    ...(comp.length ? { components: comp } : {}) } });

async function one(ctx: Ctx, client: string, a: WaAccount, i: SendInput,
  p: Plan, w: Who, now: number): Promise<Step> {
  const comp = parts(p.t, w.r.params);
  const id = whoOf(client, w.digits);
  if (typeof comp === "string") return { into: (o) => o.refused.push({
    phone: w.phone, code: "invalid-input", message: comp }) };
  if (!await ctx.ledger.claimItem(client, i.idempotencyKey, id)) {
    return "raced";
  }
  const r = await call(ctx, client, a, { method: "POST",
    path: `${a.phoneNumberId}/messages`,
    body: payload(i, w.digits, comp) });
  const key = i.idempotencyKey;
  if (r.ok) {
    const wamid = String(r.json.messages?.[0]?.id ?? "");
    await ctx.ledger.setItem(client, key, id, { state: "done", wamid });
    await ctx.ledger.note(client, id, "sent", now);
    return { into: (o) => o.sent.push({ phone: w.phone, wamid }) };
  }
  if (r.code === "outcome-unknown") {
    // It may have gone, so it counts towards the weekly cap.
    await ctx.ledger.setItem(client, key, id, { state: "unknown" });
    await ctx.ledger.note(client, id, "sent", now);
    return { into: (o) => o.unknown.push({ phone: w.phone }) };
  }
  if (["rate-limited", "token-lapsed", "not-connected"].includes(r.code)) {
    await ctx.ledger.releaseItem(client, key, id);
    return "stop";
  }
  await ctx.ledger.setItem(client, key, id, { state: "refused",
    code: r.code, message: r.message });
  return { into: (o) => o.refused.push({ phone: w.phone, code: r.code,
    message: r.message }) };
}
