// The seats' answers to support entries as a hook of the service tick
// (LEDGER 4rm): every host that builds the service passes this one, so
// no host leaves entries waiting.
import {
  marketingAnswerSupport, marketingSupportPromises, type MarketingNotify,
  type MarketingStore,
  type MarketingSupportDrafter,
} from "@payroll/marketing/marketing";
import { claudeSeatDrafter } from "./support-draft";

export type SupportHookOptions = {
  /** The repository root (where tools/claude-seat.mjs is). */
  root: string;
  /** The usage gateway's jobs folder. */
  jobs: string;
  /** Replaces the model drafter (tests). */
  draft?: MarketingSupportDrafter;
  /** Also keep the promised days: for a host with no runner step. */
  promises?: true;
};

/** `createService({ support })`: one pass of the seats at each tick. */
export function supportHook(host: { ports: { store: MarketingStore;
    notify?: MarketingNotify } },
  o: SupportHookOptions): (at: string) => Promise<unknown> {
  const draft = o.draft ?? claudeSeatDrafter(o.root, o.jobs,
    host.ports.store);
  const days = Number(process.env["MARKETING_OWNER_REPLY_DAYS"]) || 0;
  return async (at) => {
    const env = { store: host.ports.store, now: () => at,
      ...(days ? { ownerDays: days } : {}),
      ...(host.ports.notify ? { notify: host.ports.notify } : {}) };
    const got = await marketingAnswerSupport(env, draft);
    if (o.promises) await marketingSupportPromises(env, draft);
    return got;
  };
}
