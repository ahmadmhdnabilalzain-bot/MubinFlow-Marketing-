// WhatsApp Business connector (Meta's Cloud API): approved templates,
// template sends to people with consent on record, free-form replies
// inside the service window, call-backs read back, health read back.
import {
  marketingGuard, marketingHolds, marketingOk, marketingRefuse,
  type MarketingWorkerCapability,
} from "@payroll/marketing/marketing";
import { VERSION, nowMs, type Ans, type Ctx } from "./api";
import { readCallback, verifyChallenge } from "./events";
import { fetchHttp, withTimeout } from "./http";
import { memoryLedger } from "./ledger";
import { finish, openKey, validKey } from "./once";
import { sendTemplate } from "./send";
import { health, reply, type ReplyInput } from "./service";
import {
  createTemplate, readTemplates, type CreateInput,
} from "./templates";
import type { WaAccount, WhatsAppOptions, SendInput } from "./types";

export * from "./types";
export { estimate, type RateTable } from "./estimate";
export type { Http, HttpRequest, HttpResponse } from "./http";
export { fetchHttp, withTimeout } from "./http";
export { memoryLedger, type WaLedger } from "./ledger";
export type { WaEvent } from "./events";

type W = MarketingWorkerCapability;

export function createWhatsAppConnector(o: WhatsAppOptions) {
  const ctx: Ctx = { o, version: o.version ?? VERSION,
    http: withTimeout(o.http ?? fetchHttp, o.timeoutMs ?? 30_000),
    blocked: new Map(), known: new Set(), ledger: o.ledger
      ?? memoryLedger(), limits: new Map() };
  const acct = async <T extends object>(client: string,
    f: (a: WaAccount) => Ans<T>): Ans<T> => {
    const a = await o.account(client);
    return a ? f(a) : marketingRefuse("not-connected",
      "no WhatsApp account is connected for this client");
  };
  const write = async <T extends object>(cap: unknown, f: () => Ans<T>):
    Ans<T> => marketingHolds(cap, "worker") ? f()
    : marketingRefuse("not-permitted", "the action worker alone writes");
  const port = {
    health: (client: string) => acct(client, (a) =>
      health(ctx, client, a)),
    templates: (client: string, name?: string) => acct(client, (a) =>
      readTemplates(ctx, client, a, name)),
    createTemplate: (cap: W, client: string, i: CreateInput) =>
      write(cap, () => acct(client, (a) => created(ctx, client, a, i))),
    send: (cap: W, client: string, i: SendInput) =>
      write(cap, () => acct(client, (a) =>
        sendTemplate(ctx, client, a, i))),
    reply: (cap: W, client: string, i: ReplyInput) =>
      write(cap, () => acct(client, (a) => reply(ctx, client, a, i))),
    callback: (client: string, body: string, signature?: string) =>
      readCallback(ctx, client, body, signature),
    verifyChallenge: (q: Record<string, string>) =>
      Promise.resolve(verifyChallenge(ctx, q)),
    now: async () => marketingOk({ at: await nowMs(ctx) }),
  };
  return marketingGuard(port, "invalid-input");
}

async function created(ctx: Ctx, client: string, a: WaAccount,
  i: CreateInput) {
  if (!validKey(i.idempotencyKey)) return marketingRefuse(
    "invalid-input", "a key is 1 to 128 printable characters");
  const o = await openKey(ctx, client, i.idempotencyKey, "template", i);
  if (!o.ok) return o;
  if (o.first) return marketingOk({ ...o.first, replayed: true } as unknown as
    { id: string; status: string; category: string });
  const claimed = await ctx.ledger.claimItem(client, i.idempotencyKey,
    "create");
  if (!claimed) return marketingRefuse("outcome-unknown", "an earlier "
    + "try of this key did not finish; read the templates to see");
  const r = await createTemplate(ctx, client, a, i);
  if (!r.ok) {
    if (r.code !== "outcome-unknown") await ctx.ledger.releaseItem(
      client, i.idempotencyKey, "create");
    return r;
  }
  const { ok: _o, ...value } = r;
  await finish(ctx, client, i.idempotencyKey, value);
  return r;
}
