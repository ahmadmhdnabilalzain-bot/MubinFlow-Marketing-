// The one road for a client whose pass could not be made: its work waits,
// the operator is told, the account manager has one row after the third
// failure, and the other clients go on. A row that cannot be written is
// the service's own fault: logged for us, never put to the client.
import {
  marketingReadGood, marketingUnreadNote, marketingUnreadTell,
} from "@payroll/marketing/marketing";
import { idFrom, logError } from "./error-log";
import type { statusKeeper } from "./status";
import type { ServiceHost } from "./types";

/** A pass, or a walk, that failed for any reason but a counted read. */
export const PASS = "the client's work";
export const WALK = "the client's steps";

export function clientReads(host: ServiceHost,
  keep: ReturnType<typeof statusKeeper>, log: (line: string) => void) {
  const tell = (client: string, at: string) =>
    marketingUnreadTell(host.ports.store, client, at).catch((x) => {
      logError(x, { correlationId: idFrom(client, "unread", at), client,
        ts: at });
      return host.unreadable?.(client, String((x as Error)?.message ?? x));
    }).catch((x) => log(`${client}: ${String(x)}`));
  return {
    async lost(client: string, why: string, at: string, what = PASS) {
      // a read that says so was counted where it failed
      if (!why.endsWith("could not be read")) {
        marketingUnreadNote(client, what);
      }
      await host.unreadable?.(client, why)
        .catch((x) => log(`${client}: ${String(x)}`));
      await keep.client(client, at, { state: "unreadable", why });
      await tell(client, at);
    },
    async passed(client: string, at: string, what = PASS) {
      marketingReadGood(client, what);
      await tell(client, at);
    },
  };
}
