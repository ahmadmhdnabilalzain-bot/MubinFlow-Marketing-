// The client is told nothing before the decision's talk is confirmed: a
// decided message waits here, tied to that talk. A yes sends it once, a
// ruling for anything else withdraws it. The queued message's own key
// stops a second send after a lost run.
import { marketingTeamTalkId } from "@payroll/marketing/marketing";
import { checkClientMessage, queueClientMessage }
  from "@payroll/marketing-worker-service";
import type { Choice, DecideDeps } from "./team-decide";
import type { QueueSource } from "./team-queue";

const HELD = "team-told-client";

export type Held = { client: string; key: string; of: string;
  /** The seat that decided, and what it chose, for a lost run. */
  seat: string; choice: Choice;
  state: "waiting" | "sent" | "withdrawn" };

const talkId = (key: string, m: QueueSource) =>
  marketingTeamTalkId(m.client, key, m.at);

const messageOf = (key: string, of: string, client: string, c: Choice,
  at: string) => ({ client, key: `team/${key}/${of}`,
  kind: "delay" as const, at, en: c.en!, ar: c.ar! });

/** A decision to tell the client, kept until its talk is confirmed. */
export async function holdMessage(d: DecideDeps, key: string,
  m: QueueSource, seat: string, choice: Choice): Promise<void> {
  await checkClientMessage(messageOf(key, m.at, m.client, choice, d.at));
  await d.records.put(HELD, talkId(key, m), { client: m.client, key,
    of: m.at, seat, choice, state: "waiting" } satisfies Held);
}

export async function waitingMessage(d: DecideDeps, key: string,
  m: QueueSource): Promise<Held | undefined> {
  const held = await d.records.get<Held>(HELD, talkId(key, m));
  return held?.state === "waiting" ? held : undefined;
}

/** A later choice of anything else: the client is not to be told. */
export async function withdrawMessage(d: DecideDeps, key: string,
  m: QueueSource): Promise<void> {
  const held = await waitingMessage(d, key, m);
  if (held) {
    await d.records.put(HELD, talkId(key, m),
      { ...held, state: "withdrawn" } satisfies Held);
  }
}

/** Sends each waiting message whose talk is now confirmed. */
export async function sendConfirmed(d: DecideDeps): Promise<void> {
  for (const { key: id, value: h } of await d.records.list<Held>(HELD)) {
    if (h.state !== "waiting") continue;
    try {
      const talk = await d.store.get(h.client, "consult", id);
      if (!talk.ok || talk.record.state !== "confirmed") continue;
      await queueClientMessage({ host: d.host, records: d.records },
        messageOf(h.key, h.of, h.client, h.choice, d.at));
      await d.records.put(HELD, id, { ...h, state: "sent" } satisfies Held);
    } catch (x) {
      console.error(`client not told yet: ${id}: ${String(x)}`);
    }
  }
}
