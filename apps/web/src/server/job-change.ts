// The adjustment chat on the host (LEDGER 4lo, 4ea, 4qy): after
// delivery the client talks to the account manager; a revision opens a
// round, and a request outside the order is answered with the plain
// line that it can be added as a new order. No price is set, quoted or
// paid here. Loaded by file address.
import {
  marketingAdjustChat, type MarketingAdjustAgent,
} from "@payroll/marketing/marketing";
import { loadServer } from "./load";
import type { HostKit } from "./kit";
import { guardChange } from "./change-guard";
import type { Seat } from "./seat";
import { serviceOfJob, withUsage } from "../../../../tools/lib/usage.mjs";

const byClient = (s: Seat) => ({ kind: "client" as const,
  id: s.signer.userId });
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const slot = globalThis as unknown as { __mubinAdjust?: MarketingAdjustAgent };

/** The host sets who holds the adjustment chat. */
export const setAdjustAgent = (a: MarketingAdjustAgent) => {
  slot.__mubinAdjust = a;
};

const noAgent: MarketingAdjustAgent = async () => {
  throw new Error("no adjustment agent is set on this host");
};

async function agentOf(): Promise<MarketingAdjustAgent> {
  if (slot.__mubinAdjust) return slot.__mubinAdjust;
  const model = process.env["MARKETING_CHAT_MODEL"];
  if (!model) return noAgent;
  const m = await loadServer<typeof import("./chat-people")>(
    "chat-people.ts");
  return (slot.__mubinAdjust = m.runnerAdjustAgentOf(model));
}

/** The client says something in the adjustment chat. A request outside
 * the order is recorded and answered with the plain line (LEDGER 4qy):
 * nothing is priced, quoted or paid. */
export async function adjustSay(k: HostKit, seat: Seat, client: string,
  job: string, f: FormData) {
  const g = await guardChange(k, seat, client, job, text(f, "words"));
  if (g) return g;
  const chat = marketingAdjustChat({ ports: k.ports,
    agent: await agentOf() });
  // the call names its job, step and role: the door (4sk) needs them
  return withUsage({ job, step: "adjust-chat", role: "account-manager",
    service: serviceOfJob(process.env["MF_JOBS_ROOT"], job) },
    () => chat.reply(client, job, text(f, "words"), byClient(seat)));
}
