// The seats' answers to support entries as a hook of the service tick
// (LEDGER 4rm): every host that builds the service passes this one, so
// no host leaves entries waiting.
import {
  marketingAnswerSupport, type MarketingNotify, type MarketingStore,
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
};

/** `createService({ support })`: one pass of the seats at each tick. */
export function supportHook(host: { ports: { store: MarketingStore;
    notify?: MarketingNotify } },
  o: SupportHookOptions): (at: string) => Promise<unknown> {
  const draft = o.draft ?? claudeSeatDrafter(o.root, o.jobs);
  const days = Number(process.env["MARKETING_OWNER_REPLY_DAYS"]) || 0;
  return (at) => marketingAnswerSupport({ store: host.ports.store,
    now: () => at, ...(days ? { ownerDays: days } : {}),
    ...(host.ports.notify ? { notify: host.ports.notify }
      : {}) }, draft);
}
