// A send that waits for a person is kept as an ordinary held action, so
// the release queue shows it and a person lets it go or says no. Its id
// is made of the key and everything that would be read and by whom, so
// a change needs a release of its own. It stays held until this tool
// sends it: the action worker never carries a message.
import {
  marketingPayloadHash, type MarketingAction,
  type MarketingMessageSendInput,
} from "@payroll/contract";
import { marketingCarriesArabic } from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse } from "../ports";
import { marketingKeyedId } from "./common";
import { marketingJudge } from "./queue-judge";
import { heldBasis } from "./toolhost-release";
import type { MarketingToolEnv } from "./toolhost-types";

type Input = MarketingMessageSendInput;
const HOURS_OPEN = 168;

/** The send as it would be read, and the ids that stand for it. */
export function marketingSendOf(i: Input) {
  const body = { type: "send" as const, key: i.key, channel: i.channel,
    ...(i.standingRelease === undefined ? {}
      : { standingRelease: i.standingRelease }),
    campaign: `${i.campaign.artifact}-${i.campaign.version}`,
    audience: [...new Set(i.audience)].sort(), words: i.body,
    ...(i.subject === undefined ? {} : { subject: i.subject }),
    ...(i.template === undefined ? {} : { template: i.template }) };
  const hash = marketingPayloadHash("send", body);
  return { body, hash,
    id: marketingKeyedId("send", i.client, i.key, hash),
    ref: marketingKeyedId("payload", i.client, hash) };
}
export type MarketingSend = ReturnType<typeof marketingSendOf>;

export const marketingSendClass = (i: Input) =>
  i.flow ? "send-in-approved-flow" : "send-one-off-campaign";

/** Keeps the send as a held action, once. */
export async function marketingHoldSend(env: MarketingToolEnv, i: Input,
  s: MarketingSend) {
  const { store, clock } = env.ports;
  const now = await clock.now();
  if (!now.ok) return marketingRefuse("facts-unreadable", "no clock");
  return store.transaction(i.client, async (tx) => {
    const had = await tx.get(i.client, "action", s.id);
    if (had.ok) return marketingOk();
    const payload = { type: "send" as const, ref: s.ref, hash: s.hash };
    const kept = await tx.create(i.client, "payload",
      { client: i.client, ref: payload, body: s.body });
    if (!kept.ok && kept.code !== "exists") return kept;
    const made = await tx.create(i.client, "action", { id: s.id,
      client: i.client, classId: marketingSendClass(i),
      agent: env.run.agent, payload,
      carriesArabic: marketingCarriesArabic(`${i.subject ?? ""} ${i.body}`),
      dueAt: now.instant, notAfter: new Date(Date.parse(now.instant)
        + HOURS_OPEN * 3_600_000).toISOString(),
      idempotencyKey: `send-${s.id}`,
      allowedBy: heldBasis(marketingSendClass(i)), state: "held",
      attempts: 0, answerData: { period: env.run.task.period } } as
      MarketingAction);
    return made.ok ? marketingOk() : made;
  });
}

/** Whether a person's standing release still carries the action. */
export async function marketingSendReleased(env: MarketingToolEnv,
  a: MarketingAction): Promise<boolean> {
  if (a.state !== "held" || a.allowedBy.by !== "person") return false;
  const l = await env.ports.store.list(a.client, "release",
    (r) => r.withdrawnAt === undefined);
  if (!l.ok) return false;
  const j = await marketingJudge(env.ports.store, env.ports, a.client, [a],
    l.records.map((x) => x.record));
  return j.ok && j.judged[0]?.answer.ok === true;
}

/** Records that a kept send went, so it is never sent again. */
export async function marketingSendDone(env: MarketingToolEnv, i: Input,
  id: string, sent: number) {
  const { store, clock } = env.ports;
  const now = await clock.now();
  const a = await store.get(i.client, "action", id);
  if (!now.ok || !a.ok) return false;
  // held only because the flags could not be read: the send's own basis
  const allowedBy = a.record.allowedBy.by === "person" ? a.record.allowedBy
    : i.standingRelease === undefined ? { by: "alone" as const }
      : { by: "standing" as const, record: i.standingRelease };
  const w = await store.replace(i.client, "action", { ...a.record,
    allowedBy, state: "done", attempts: 1,
    answerData: { at: now.instant, outcome: "done", sent } }, a.version);
  return w.ok;
}
