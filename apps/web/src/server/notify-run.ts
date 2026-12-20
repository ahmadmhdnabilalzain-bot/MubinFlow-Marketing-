// The process's notifier: the real port when the keys are set, none
// when they are not (the bell still works), over the host's own store.
// `pushedChannel` is what the scheduler is given as its send channel;
// `runNotifyWatchNow` is the run the scheduler's timer calls with it.
import type { MarketingSendChannel } from "@payroll/marketing/marketing";
import { BASE_PATH } from "../lib/base-path";
import { kit } from "./host";
import { pushChannel, runNotifyWatch, tellerOf } from "./notify-hooks";
import { offPort, webPushPort, type NotifyDeps } from "./notify-port";
import { theNotifyStore } from "./notify-store";
import { vapidOf } from "./vapid";

export function liveNotifyDeps(): NotifyDeps {
  const v = vapidOf();
  return { store: theNotifyStore(), port: v ? webPushPort(v) : offPort,
    base: BASE_PATH };
}

/** The scheduler's channel with the client's devices told as well. */
export const pushedChannel = (inner: MarketingSendChannel) =>
  pushChannel(inner, tellerOf(liveNotifyDeps()));

/** What is new in the flow, told; what was held, sent. */
export async function runNotifyWatchNow() {
  const k = await kit();
  return runNotifyWatch({ ...liveNotifyDeps(), ops: k.ports.store,
    clients: async () => {
      const r = await k.ports.store.operatorViewClientIds();
      return r.ok ? r.clients : [];
    } });
}
