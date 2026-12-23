// `message_send`: the CRM and email specialist sends an email or
// WhatsApp campaign of a signed plan. The release rules for sends are
// asked first (a person releases a one-off send); consent is read
// for every customer named and only those who gave it are written
// to; a key makes the send act once. A send a person must release is
// held, not stored: the product has no stored form for it yet.
import {
  MARKETING_ACTION_CLASSES, type MarketingMessageSendInput,
} from "@payroll/contract";
import {
  marketingAsksPerson, marketingCarriesArabic,
} from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import { marketingKeyedId } from "./common";
import { marketingReadView } from "./orchestrator-facts";
import { marketingAuditMove } from "./toolhost-moves";
import { judge } from "./toolhost-release";
import { PARTS_NOTICE, partsDoor, signedDoc } from "./toolhost-parts-gate";
import { marketingMessagesOff } from "./toolhost-parts-types";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

type Input = MarketingMessageSendInput;
const KIND = { email: "marketing-email",
  whatsapp: "marketing-messages" } as const;

/** Who may be written to: those whose consent of the kind is given and
 * not withdrawn. A people port that is off refuses the whole send. */
async function consented(env: MarketingToolEnv, i: Input) {
  const yes: string[] = []; const no = { none: 0, withdrawn: 0 };
  for (const id of [...new Set(i.audience)]) {
    const c = await env.ports.people.consent(i.client, id, KIND[i.channel]);
    if (!c.ok && c.code === "not-connected") return null;
    if (!c.ok) no.none += 1;
    else if (c.consent.withdrawnAt !== undefined) no.withdrawn += 1;
    else yes.push(id);
  }
  return { yes, no };
}

async function decide(env: MarketingToolEnv, i: Input) {
  const v = await marketingReadView(env.ports, env.ports.store,
    env.run.client, env.run.task.period);
  if (!v.ok) return marketingToolNo("facts-unreadable", v.message);
  const action = i.flow ? "send-in-approved-flow" : "send-one-off-campaign";
  const built = { type: "report", ref: "-", hash: "-", arabic:
    marketingCarriesArabic(i.body), item: { type: "campaign",
      id: `${i.campaign.artifact}-${i.campaign.version}` } } as never;
  const d = await judge(env, env.ports.store, v.view, { client: i.client,
    action, summary: "a message send", ...(i.standingRelease === undefined
      ? {} : { standingRelease: i.standingRelease }) } as never, built, []);
  if (d.ok) return null;
  const c = MARKETING_ACTION_CLASSES.find((x) => x.id === action);
  return marketingAsksPerson(d.code)
    ? marketingOk({ output: { sent: false, state: "held",
      waitsFor: "a-person", person: c?.person ?? "client",
      why: `${d.code}: ${d.message}`, notice: PARTS_NOTICE } })
    : marketingToolNo("action-refused", `${d.code}: ${d.message}`);
}

/** `message_send`. */
export async function marketingToolMessage(env: MarketingToolEnv,
  i: Input): Promise<MarketingToolAnswer> {
  const early = partsDoor(env, "message_send", i.client);
  if (early) return early;
  const g = await signedDoc(env, i.campaign);
  if ("no" in g) return g.no;
  const text = JSON.stringify(g.doc.body);
  if (![i.channel, "mixed"].some((c) => text.includes(`"channel":"${c}"`))) {
    return marketingToolNo("plan-refused", `the signed plan has no `
      + `${i.channel} campaign`);
  }
  const held = await decide(env, i);
  if (held) return held;
  const who = await consented(env, i);
  if (who === null) {
    return marketingToolNo("not-connected", "people's consent cannot "
      + "be read: nothing was sent", "unavailable");
  }
  if (who.yes.length === 0) {
    return marketingToolNo("no-consent", "no one named has given consent "
      + `(${who.no.none} without, ${who.no.withdrawn} withdrawn)`);
  }
  const flagged = await flags(env, i);
  return flagged ?? send(env, i, who.yes, who.no);
}

/** The same flagger as a release: a flag, or flags that cannot be read,
 * holds the send for a person. */
async function flags(env: MarketingToolEnv, i: Input):
  Promise<MarketingToolAnswer | null> {
  const subject = marketingKeyedId("send", i.client, i.key);
  const f = await env.flagger.flagSend({ client: i.client, subject,
    agent: env.run.agent });
  const found = f.ok && "flags" in f ? f.flags.map((x) => x.id as string)
    : undefined;
  if (found && found.length === 0) return null;
  if (!found) {
    await env.ports.notify.put(i.client, { to: { kind: "operator" },
      kind: "operator-advice", refersTo: [subject],
      idempotencyKey: `unflagged-${subject}` });
  }
  return marketingOk({ output: { sent: false, state: "held",
    waitsFor: "a-person", person: "client", flags: found ?? [],
    why: found ? `flagged: ${found.join(", ")}`
      : "the flags cannot be read", notice: PARTS_NOTICE } });
}

async function send(env: MarketingToolEnv, i: Input, to: string[],
  no: { none: number; withdrawn: number }): Promise<MarketingToolAnswer> {
  const part = env.opts.parts?.messages ?? marketingMessagesOff();
  let r;
  try {
    r = await part.send(i.client, { key: i.key, channel: i.channel,
      campaign: `${i.campaign.artifact}-${i.campaign.version}`,
      audience: to, body: i.body,
      ...(i.subject === undefined ? {} : { subject: i.subject }),
      ...(i.template === undefined ? {} : { template: i.template }) });
  } catch {
    return marketingToolNo("internal", "the sender failed; do not send "
      + "again until its record is read", "unavailable");
  }
  if (!r.ok) {
    return r.code === "not-connected" ? marketingToolNo("not-connected",
      "the sender is not connected", "unavailable")
      : marketingToolNo("action-refused", `the sender says: `
        + r.message.slice(0, 500));
  }
  const a = await marketingAuditMove(env.ports, i.client, env.run.agent,
    ["send", i.key]);
  if (!a.ok) return marketingToolNo("store-failed", a.message);
  return marketingOk({ output: { sent: true, count: r.sent,
    unknown: r.unknown, replayed: r.replayed, excluded: { noConsent:
      no.none, withdrawn: no.withdrawn }, notice: PARTS_NOTICE } });
}
