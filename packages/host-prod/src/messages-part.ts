// Email and WhatsApp behind the tool host's one door. The audience is
// customers the tool has already cleared by consent; this part reads
// their addresses and consent records from the Store, makes the send
// the connector asks for and gives it the key, so a send acts once
// (the connectors keep it, in the host's ledger). With a sender not
// connected, or a client with no sending set-up, it says so by name.
import {
  marketingOk, marketingRefuse, type MarketingMessagePart,
  type MarketingPorts, type MarketingSendRequest,
  type MarketingWorkerCapability,
} from "@payroll/marketing/marketing";
import type { Vendors } from "./vendors";
import type { HostConfig } from "./config";

type Deps = { ports: MarketingPorts; vendors: Vendors; config: HostConfig;
  worker: MarketingWorkerCapability };

const not = (what: string) => marketingRefuse("not-connected", what);
const HOW = { written: "paper", form: "website", message: "sms",
  "double-opt-in": "website", "recorded-spoken": "ivr" } as const;

async function people(d: Deps, client: string, r: MarketingSendRequest) {
  const out: { id: string; address: string; consent: any }[] = [];
  for (const id of r.audience) {
    const c = await d.ports.people.customer(client, id);
    const k = await d.ports.people.consent(client, id,
      r.channel === "email" ? "marketing-email" : "marketing-messages");
    if (c.ok && k.ok) out.push({ id, address: c.customer.reach.addressData,
      consent: k.consent });
  }
  return out;
}

async function email(d: Deps, client: string, r: MarketingSendRequest) {
  const mail = d.vendors.email, s = d.config.email.sending;
  const origin = d.config.app?.origin;
  if (!mail) return not("email: the sender is off or has no key");
  if (!s || !origin) return not("email: no sending domain or no "
    + "application origin is configured");
  const who = await people(d, client, r);
  const a = await (mail as any).send(d.worker, client, {
    idempotencyKey: r.key, domain: s.domain, from: { address:
      s.fromAddress, ...(s.fromName ? { name: s.fromName } : {}) },
    subject: r.subject ?? r.campaign, text: `${r.body}\n\n{unsubscribe}`,
    campaign: r.campaign.toLowerCase().replace(/[^a-z0-9-]/g, "-")
      .slice(0, 60), listSource: "own-customers",
    recipients: who.map((p) => ({ id: p.id, address: p.address,
      consent: { consent: "marketing-email", givenAt: p.consent.givenAt,
        how: p.consent.how, ...(p.consent.withdrawnAt ? { withdrawnAt:
          p.consent.withdrawnAt } : {}) } })),
    unsubscribe: { urlTemplate: `${new URL(origin).origin}/unsubscribe/`
      + "{id}" } });
  return a.ok ? marketingOk({ sent: Number(a.sent ?? 0), unknown:
    Number(a.unknown ?? 0), replayed: a.replayed === true })
    : marketingRefuse(a.code === "not-linked" ? "not-connected"
      : "send-refused", String(a.message));
}

async function whatsapp(d: Deps, client: string, r: MarketingSendRequest) {
  const wa = d.vendors.whatsapp;
  if (!wa) return not("whatsapp: the sender is off or has no token");
  if (!r.template) return marketingRefuse("send-refused", "a WhatsApp "
    + "send names an approved template");
  const who = await people(d, client, r);
  const a = await (wa as any).send(d.worker, client, {
    idempotencyKey: r.key, listSource: { kind: "own-collected",
      description: "the client's own customers" },
    template: { name: r.template, language: "ar" },
    recipients: who.map((p) => ({ phone: p.address, consent: {
      channel: "whatsapp", what: "marketing messages from the client",
      purpose: "marketing", givenAt: p.consent.givenAt,
      how: HOW[p.consent.how as keyof typeof HOW] ?? "other",
      source: `consent record of ${p.id}`, ...(p.consent.withdrawnAt
        ? { withdrawnAt: p.consent.withdrawnAt } : {}) } })) });
  return a.ok ? marketingOk({ sent: Number(a.sent?.length ?? a.sent ?? 0),
    unknown: 0, replayed: a.replayed === true })
    : marketingRefuse(a.code === "not-connected" ? "not-connected"
      : "send-refused", String(a.message));
}

/** We run no email or WhatsApp campaign for anyone (4uf, 4hq). */
export const campaignRefused = () => marketingRefuse("send-refused",
  "we run no email or WhatsApp campaign for anyone (4uf)");

/** The senders, by channel. A campaign never leaves this door: a
 * connected sender is not called, one that is off answers so. */
export function messagesPart(d: Deps): MarketingMessagePart {
  return { send: async (client, r) => {
    if (d.vendors[r.channel]) return campaignRefused();
    const got = await (r.channel === "email"
      ? email(d, client, r) : whatsapp(d, client, r));
    // no answer is not a no: the outcome is unknown, and the key holds
    if (!got.ok && /time[ -]?out|timed out/i.test(got.message)) {
      throw new Error("the sender did not answer");
    }
    return got;
  } };
}
