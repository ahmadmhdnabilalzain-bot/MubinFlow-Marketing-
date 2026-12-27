// An entry whose support seat is still to draft, with the client's mail
// and the rows as a test reads them.
import { marketingTalkConfirm } from "@payroll/engine/marketing";
import {
  marketingAnswerSupport, marketingFileSupport,
} from "../../src/marketing";
import {
  marketingMemoryChannel, marketingSendQueued,
} from "../../src/marketing/services/client-send";
import { tryCounter } from "./try-counter-kit";
import { CLIENT, m2aRig } from "./services/m2a-kit";

const T0 = Date.parse("2026-12-06T09:00:00.000Z");

export async function silentSeat() {
  const r = await m2aRig(), store = r.ports.store;
  let minute = 0;
  const now = () => new Date(T0 + minute * 60_000).toISOString();
  const env = { limit: tryCounter(), store, now, fallbackClient: CLIENT };
  const f = await marketingFileSupport(env, { client: CLIENT,
    topic: "delivery", visitor: "v-1", lang: "en",
    email: "v@placeholder.example", message: "Where is my refund?" });
  if (!f.ok) throw new Error(f.message);
  const open = async () => {
    const a = await store.list(CLIENT, "alarm",
      (y) => y.kind === "talk-held" && y.closedAt === undefined);
    return a.ok ? a.records : [];
  };
  const sent = async () => {
    const channel = marketingMemoryChannel();
    await marketingSendQueued(env as never, CLIENT, channel,
      async () => null);
    return channel.sent.filter((m) => m.reason === "support-reply");
  };
  return { r, env, open, sent, at: (m: number) => { minute = m; } };
}

export type SilentSeat = Awaited<ReturnType<typeof silentSeat>>;

/** The reading seat passes what is answered; then one tick. */
export async function passed(x: SilentSeat) {
  const l = await x.r.ports.store.list(CLIENT, "consult",
    (c) => c.channel === "support" && c.state === "answered");
  if (!l.ok) throw new Error(l.message);
  for (const { record, version } of l.records) {
    const m = marketingTalkConfirm(record, record.asker, "Received.",
      x.env.now());
    if (m.ok) {
      await x.r.ports.store.replace(CLIENT, "consult", m.talk, version);
    }
  }
  await marketingAnswerSupport(x.env,
    async () => ({ ok: false, message: "nobody is asked" }));
}
