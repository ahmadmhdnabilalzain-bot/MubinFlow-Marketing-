// Nothing is done before the decision's talk is confirmed: a decided act
// waits here, tied to that talk. A yes does it once, a ruling for a hold
// withdraws it. Each act is safe to ask twice after a lost run.
import { marketingTeamTalkId } from "@payroll/marketing/marketing";
import { checkClientMessage, queueClientMessage }
  from "@payroll/marketing-worker-service";
import { actNow, type Choice, type DecideDeps } from "./team-decide";
import type { QueueSource } from "./team-queue";

const HELD = "team-told-client";

export type Held = { client: string; key: string; of: string;
  /** The seat that decided, and what it chose, for a lost run. */
  seat: string; choice: Choice;
  /** The matter's own order and kind, which a later act needs. */
  order?: string; kind?: string;
  state: "waiting" | "sent" | "withdrawn" };

const talkId = (key: string, m: QueueSource) =>
  marketingTeamTalkId(m.client, key, m.at);

/** A decision, kept until its talk is confirmed. */
export async function holdAct(d: DecideDeps, key: string,
  m: QueueSource, seat: string, choice: Choice): Promise<void> {
  if (choice.act === "tell-client") {
    await checkClientMessage({ client: m.client,
      key: `team/${key}/${m.at}`, kind: "delay", at: d.at,
      en: choice.en!, ar: choice.ar! });
  }
  await d.records.put(HELD, talkId(key, m), { client: m.client, key,
    of: m.at, seat, choice, ...m.order ? { order: m.order } : {},
    kind: m.kind, state: "waiting" } satisfies Held);
}

export async function waitingMessage(d: DecideDeps, key: string,
  m: QueueSource): Promise<Held | undefined> {
  const held = await d.records.get<Held>(HELD, talkId(key, m));
  return held?.state === "waiting" ? held : undefined;
}

/** A later choice of a hold: what waited is not to be done. */
export async function withdrawMessage(d: DecideDeps, key: string,
  m: QueueSource): Promise<void> {
  const held = await waitingMessage(d, key, m);
  if (held) {
    await d.records.put(HELD, talkId(key, m),
      { ...held, state: "withdrawn" } satisfies Held);
  }
}

/** Does each waiting act whose talk is now confirmed. */
export async function actConfirmed(d: DecideDeps): Promise<void> {
  for (const { key: id, value: h } of await d.records.list<Held>(HELD)) {
    if (h.state !== "waiting") continue;
    try {
      const talk = await d.store.get(h.client, "consult", id);
      if (!talk.ok || talk.record.state !== "confirmed") continue;
      await actNow(d, h.key, { client: h.client, at: h.of,
        order: h.order, kind: h.kind } as QueueSource, h.choice);
      await d.records.put(HELD, id, { ...h, state: "sent" } satisfies Held);
    } catch (x) {
      console.error(`decision not carried out yet: ${id}: ${String(x)}`);
    }
  }
}
