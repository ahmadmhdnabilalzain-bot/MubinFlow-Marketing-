// `message_send` is refused to the specialist: we sell no campaigns
// (LEDGER 4uf), and the order flow sends the order service mail. The
// path below is for a send a person had already released: the release
// rules for sends are asked first (a person releases a one-off send); consent is read
// for every customer named and only those who gave it are written
// to; a key makes the send act once. A send a person must release, or
// one the flagger holds, waits in the release queue.
import { marketingPolicyDoor, marketingWordsOf } from "./policy-door";
import { marketingUnread } from "./common";
import {
  MARKETING_ACTION_CLASSES, type MarketingAction,
  type MarketingMessageSendInput,
} from "@payroll/contract";
import {
  marketingAsksPerson, marketingCarriesArabic,
} from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import { marketingReadView } from "./orchestrator-facts";
import { marketingAuditMove } from "./toolhost-moves";
import {
  marketingHoldSend, marketingSendClass, marketingSendDone,
  marketingSendOf, marketingSendReleased, type MarketingSend,
} from "./toolhost-message-held";
import { judge } from "./toolhost-release";
import { PARTS_NOTICE, partsDoor, signedDoc } from "./toolhost-parts-gate";
import { marketingMessagesOff } from "./toolhost-parts-types";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

type Input = MarketingMessageSendInput;
type Waits = { person: string; why: string };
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

/** What the release rules say: null lets it go alone, `waits` asks a
 * person, `refused` is the answer. */
async function decide(env: MarketingToolEnv, i: Input): Promise<
  { refused: MarketingToolAnswer } | { waits: Waits } | null> {
  const v = await marketingReadView(env.ports, env.ports.store,
    env.run.client, env.run.task.period);
  if (!v.ok) {
    return { refused: marketingToolNo("facts-unreadable", v.message) };
  }
  const action = marketingSendClass(i);
  const built = { type: "send", ref: "-", hash: "-", arabic:
    marketingCarriesArabic(i.body), item: { type: "campaign",
      id: `${i.campaign.artifact}-${i.campaign.version}` } } as never;
  const d = await judge(env, env.ports.store, v.view, { client: i.client,
    action, summary: "a message send", ...(i.standingRelease === undefined
      ? {} : { standingRelease: i.standingRelease }) } as never, built, []);
  if (d.ok) return null;
  const c = MARKETING_ACTION_CLASSES.find((x) => x.id === action);
  return marketingAsksPerson(d.code)
    ? { waits: { person: c?.person ?? "client",
      why: `${d.code}: ${d.message}` } }
    : { refused: marketingToolNo("action-refused",
      `${d.code}: ${d.message}`) };
}

/** `message_send`: the only mail we send is the order service mail to
 * the person who ordered, so every send asked here is refused. */
export async function marketingToolMessage(env: MarketingToolEnv,
  i: Input): Promise<MarketingToolAnswer> {
  return partsDoor(env, "message_send", i.client)
    ?? marketingToolNo("action-refused", "we sell no email or WhatsApp "
      + "campaign (4uf): only the order service mail goes out, to the "
      + "person who ordered, and the order flow sends it");
}

/** Every rule of a send, from the signed plan to the sender: the path
 * of the pass that carries a released send. */
export async function marketingCarrySend(env: MarketingToolEnv,
  i: Input): Promise<MarketingToolAnswer> {
  const g = await signedDoc(env, i.campaign);
  if ("no" in g) return g.no;
  const text = JSON.stringify(g.doc.body);
  if (![i.channel, "mixed"].some((c) => text.includes(`"channel":"${c}"`))) {
    return marketingToolNo("plan-refused", `the signed plan has no `
      + `${i.channel} campaign`);
  }
  const ruled = await decide(env, i);
  if (ruled && "refused" in ruled) return ruled.refused;
  const policy = await sendPolicy(env, i);
  if (policy.kind === "barred") {
    return marketingToolNo("action-refused", `policy: ${policy.why}`);
  }
  return gated(env, i, ruled?.waits ?? (policy.kind === "hold"
    ? { person: "client", why: `policy: ${policy.why}` } : undefined));
}

/** The policy gate over the words and subject this send carries. */
async function sendPolicy(env: MarketingToolEnv, i: Input) {
  const day = await env.ports.clock.localDate();
  if (!day.ok) return { kind: "hold" as const, why: "no date" };
  return marketingPolicyDoor(env.ports.store, i.client,
    marketingWordsOf([i.subject, i.body]), day.date);
}

/** The kept send's own state, then the flags, then the holding. */
async function gated(env: MarketingToolEnv, i: Input,
  waits: Waits | undefined): Promise<MarketingToolAnswer> {
  const s = marketingSendOf(i);
  const had = await env.ports.store.get(i.client, "action", s.id);
  if (marketingUnread(had)) {
    return marketingToolNo("store-failed", "the send's record cannot be "
      + "read: nothing was sent", "unavailable");
  }
  const kept = had.ok ? had.record : undefined;
  if (kept?.state === "done") return already(kept);
  if (kept?.state === "refused") {
    return marketingOk({ output: { sent: false, state: "refused",
      action: s.id, why: "a person said no to this send",
      notice: PARTS_NOTICE } });
  }
  const flags = await flagged(env, i, s.id);
  const released = kept !== undefined
    && await marketingSendReleased(env, kept);
  if (flags === undefined || (!released && (waits || flags.length > 0))) {
    return held(env, i, s, waits, flags);
  }
  const who = await consented(env, i);
  if (who === null) {
    return marketingToolNo("not-connected", "people's consent cannot "
      + "be read: nothing was sent", "unavailable");
  }
  if (who.yes.length === 0) {
    return marketingToolNo("no-consent", "no one named has given consent "
      + `(${who.no.none} without, ${who.no.withdrawn} withdrawn)`);
  }
  return send(env, i, who.yes, who.no, kept ? s.id : undefined);
}

/** A send that already went, as its record says. */
function already(a: MarketingAction): MarketingToolAnswer {
  const sent = (a.answerData as { sent?: number } | null)?.sent ?? 0;
  return marketingOk({ output: { sent: true, count: sent, replayed: true,
    action: a.id, notice: PARTS_NOTICE } });
}

/** The same flagger as a release, under the send's own id; undefined
 * when the flags cannot be read, and then the operator is told. */
async function flagged(env: MarketingToolEnv, i: Input, subject: string) {
  const f = await env.flagger.flagSend({ client: i.client, subject,
    agent: env.run.agent });
  if (f.ok && "flags" in f) return f.flags.map((x) => x.id as string);
  await env.ports.notify.put(i.client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo: [subject],
    idempotencyKey: `unflagged-${subject}` });
  return undefined;
}

async function held(env: MarketingToolEnv, i: Input, s: MarketingSend,
  waits: Waits | undefined, flags: string[] | undefined):
  Promise<MarketingToolAnswer> {
  const kept = await marketingHoldSend(env, i, s);
  if (!kept.ok) return marketingToolNo("store-failed", kept.message);
  return marketingOk({ output: { sent: false, state: "held",
    action: s.id, waitsFor: "a-person", person: waits?.person ?? "client",
    flags: flags ?? [], why: flags === undefined
      ? "the flags cannot be read" : waits?.why
        ?? `flagged: ${flags.join(", ")}`, notice: PARTS_NOTICE } });
}

async function send(env: MarketingToolEnv, i: Input, to: string[],
  no: { none: number; withdrawn: number }, kept: string | undefined):
  Promise<MarketingToolAnswer> {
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
  if (kept && !await marketingSendDone(env, i, kept, r.sent)) {
    return marketingToolNo("store-failed", "it was sent and the record "
      + "of it failed: send again with the same key to record it");
  }
  return marketingOk({ output: { sent: true, count: r.sent,
    unknown: r.unknown, replayed: r.replayed, excluded: { noConsent:
      no.none, withdrawn: no.withdrawn }, notice: PARTS_NOTICE } });
}
